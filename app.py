import csv
import difflib
import io
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

from flask import Flask, Response, jsonify, render_template, request

app = Flask(__name__)
app.json.ensure_ascii = False
app.json.sort_keys = False

RUTA_DATOS = Path(__file__).parent / "datos" / "muebles.json"
with RUTA_DATOS.open(encoding="utf-8") as archivo_datos:
    MUEBLES = json.load(archivo_datos)

POR_ID = {m["id_mueble"]: m for m in MUEBLES}


# ───────────────────────── Utilidades ─────────────────────────

def normalizar_texto(texto):
    texto = unicodedata.normalize("NFD", str(texto).casefold())
    return "".join(c for c in texto if not unicodedata.combining(c))


def palabras(texto):
    return re.findall(r"[a-z0-9]+", normalizar_texto(texto))


# ───────────────────────── Índice de búsqueda ─────────────────────────

PESOS_CAMPO = {
    "id": 10, "nombre": 10, "categoria": 8, "subcategoria": 6, "etiquetas": 4, "color": 4,
    "material": 4, "estilo": 3, "marca": 3, "habitaciones": 3, "caracteristicas": 3, "descripcion": 2,
}

SINONIMOS = {
    "sillon": ["butaca"], "tele": ["tv"], "television": ["tv"], "ropero": ["armario"],
    "cajonera": ["comoda"], "libreria": ["estanteria"], "mesilla": ["mesita"], "velador": ["mesita"],
    "escritorio": ["mesa trabajo"], "barato": ["oferta"], "economico": ["oferta"], "ecologico": ["eco"],
    "sostenible": ["eco"], "jardin": ["exterior"], "terraza": ["exterior"], "recibidor": ["entrada"],
}


def campos_busqueda(m):
    return {
        "id": palabras(m["id_mueble"]),
        "nombre": palabras(m["nombre"]),
        "categoria": palabras(m["categoria"]),
        "subcategoria": palabras(m["subcategoria"]),
        "etiquetas": palabras(" ".join(m["etiquetas"])),
        "color": palabras(f'{m["color"]} {m["familia_color"]}'),
        "material": palabras(f'{m["material_principal"]} {m["familia_material"]} {" ".join(m["materiales"])}'),
        "estilo": palabras(m["estilo"]),
        "marca": palabras(f'{m["marca"]} {m["coleccion"]}'),
        "habitaciones": palabras(" ".join(m["habitaciones"])),
        "caracteristicas": palabras(" ".join(m["caracteristicas"])),
        "descripcion": palabras(m["descripcion"]),
    }


INDICE = {m["id_mueble"]: campos_busqueda(m) for m in MUEBLES}
VOCABULARIO = sorted({p for campos in INDICE.values() for lista in campos.values() for p in lista if len(p) > 2})


def puntuar_token(campos, token):
    mejor = 0
    for campo, lista in campos.items():
        peso = PESOS_CAMPO[campo]
        for p in lista:
            if p == token:
                s = peso * 3
            elif len(token) >= 2 and p.startswith(token):
                s = peso * 2
            elif len(token) >= 3 and token in p:
                s = peso * 1.2
            elif len(token) >= 4 and difflib.SequenceMatcher(None, token, p).ratio() >= 0.82:
                s = peso
            else:
                continue
            mejor = max(mejor, s)
    return mejor


def puntuar(m, tokens):
    """Todos los tokens deben encontrar algo (AND). Devuelve 0 si alguno falla."""
    campos = INDICE[m["id_mueble"]]
    total = 0
    for token in tokens:
        alternativas = [token] + [w for sin in SINONIMOS.get(token, []) for w in palabras(sin)[:1]]
        mejor = max(puntuar_token(campos, alt) for alt in alternativas)
        if mejor == 0:
            return 0
        total += mejor
    return total


# ───────────────────────── Filtros ─────────────────────────

def lista_param(nombre):
    valores = []
    for crudo in request.args.getlist(nombre):
        valores += [v.strip() for v in crudo.split(",") if v.strip()]
    return valores


def num_param(nombre, tipo=float):
    crudo = request.args.get(nombre)
    if crudo in (None, ""):
        return None
    try:
        return tipo(crudo)
    except ValueError:
        return None


def flag(nombre):
    return request.args.get(nombre, "").lower() in {"1", "true", "si", "sí", "on"}


def aplicar_filtros():
    a = request.args
    q = a.get("q", "").strip()
    tokens = palabras(q)

    categorias = {normalizar_texto(v) for v in lista_param("categoria")}
    colores = {normalizar_texto(v) for v in lista_param("color")}
    materiales = {normalizar_texto(v) for v in lista_param("material")}
    estilos = {normalizar_texto(v) for v in lista_param("estilo")}
    habitaciones = {normalizar_texto(v) for v in lista_param("habitacion")}
    marcas = {normalizar_texto(v) for v in lista_param("marca")}

    n = {k: num_param(k) for k in (
        "precio_min", "precio_max", "ancho_min", "ancho_max", "fondo_max", "alto_max", "peso_max",
        "valoracion_min", "entrega_max", "garantia_min", "montaje_max", "sostenibilidad_min", "plazas_min")}

    resultado = []
    for m in MUEBLES:
        d = m["dimensiones_cm"]
        if categorias and normalizar_texto(m["categoria"]) not in categorias:
            continue
        if colores and normalizar_texto(m["familia_color"]) not in colores:
            continue
        if materiales and normalizar_texto(m["familia_material"]) not in materiales:
            continue
        if estilos and normalizar_texto(m["estilo"]) not in estilos:
            continue
        if marcas and normalizar_texto(m["marca"]) not in marcas:
            continue
        if habitaciones and not habitaciones & {normalizar_texto(h) for h in m["habitaciones"]}:
            continue
        if n["precio_min"] is not None and m["precio"] < n["precio_min"]:
            continue
        if n["precio_max"] is not None and m["precio"] > n["precio_max"]:
            continue
        if n["ancho_min"] is not None and d["ancho"] < n["ancho_min"]:
            continue
        if n["ancho_max"] is not None and d["ancho"] > n["ancho_max"]:
            continue
        if n["fondo_max"] is not None and d["fondo"] > n["fondo_max"]:
            continue
        if n["alto_max"] is not None and d["alto"] > n["alto_max"]:
            continue
        if n["peso_max"] is not None and m["peso_kg"] > n["peso_max"]:
            continue
        if n["valoracion_min"] is not None and m["valoracion"]["media"] < n["valoracion_min"]:
            continue
        if n["entrega_max"] is not None and m["plazo_entrega_dias"] > n["entrega_max"]:
            continue
        if n["garantia_min"] is not None and m["garantia_anios"] < n["garantia_min"]:
            continue
        if n["montaje_max"] is not None and m["montaje"]["dificultad"] > n["montaje_max"]:
            continue
        if n["sostenibilidad_min"] is not None and m["sostenibilidad"]["puntuacion"] < n["sostenibilidad_min"]:
            continue
        if n["plazas_min"] is not None and (m["plazas"] or 0) < n["plazas_min"]:
            continue
        if flag("en_stock") and m["stock"] <= 0:
            continue
        if flag("oferta") and not m["descuento_pct"]:
            continue
        if flag("envio_gratis") and not m["envio_gratis"]:
            continue
        if flag("modular") and not m["modular"]:
            continue
        if flag("extensible") and not m["extensible"]:
            continue
        if flag("exterior") and not m["apto_exterior"]:
            continue
        if flag("nuevo") and "nuevo" not in m["etiquetas"]:
            continue
        relevancia = 0
        if tokens:
            relevancia = puntuar(m, tokens)
            if not relevancia:
                continue
        resultado.append((m, relevancia))
    return resultado, tokens


CLAVES_ORDEN = {
    "precio": lambda m: m["precio"],
    "valoracion": lambda m: (m["valoracion"]["media"], m["valoracion"]["num_resenas"]),
    "novedad": lambda m: m["fecha_alta"],
    "ventas": lambda m: m["ventas_30d"],
    "descuento": lambda m: m["descuento_pct"],
    "sostenibilidad": lambda m: m["sostenibilidad"]["puntuacion"],
    "ancho": lambda m: m["dimensiones_cm"]["ancho"],
    "fondo": lambda m: m["dimensiones_cm"]["fondo"],
    "alto": lambda m: m["dimensiones_cm"]["alto"],
    "volumen": lambda m: m["volumen_m3"],
    "peso": lambda m: m["peso_kg"],
    "stock": lambda m: m["stock"],
    "entrega": lambda m: m["plazo_entrega_dias"],
    "nombre": lambda m: normalizar_texto(m["nombre"]),
    "categoria": lambda m: (normalizar_texto(m["categoria"]), normalizar_texto(m["nombre"])),
}
ORDEN_DESC_POR_DEFECTO = {"valoracion", "novedad", "ventas", "descuento", "sostenibilidad", "stock"}


def ajuste_hueco(m):
    """Cuánto del hueco indicado (ancho×fondo) ocupa el mueble. 1 = lo llena."""
    amax, fmax = num_param("ancho_max"), num_param("fondo_max")
    if not amax or not fmax:
        return 0
    d = m["dimensiones_cm"]
    return (d["ancho"] * d["fondo"]) / (amax * fmax)


def ordenar(resultado, tokens):
    clave = request.args.get("ordenar", "relevancia" if tokens else "nombre")
    direccion = request.args.get("orden")
    if clave == "ajuste":
        return sorted(resultado, key=lambda t: ajuste_hueco(t[0]), reverse=(direccion != "asc"))
    if clave == "relevancia":
        return sorted(resultado, key=lambda t: (-t[1], -t[0]["ventas_30d"]))
    if clave not in CLAVES_ORDEN:
        clave = "nombre"
    desc = (direccion == "desc") if direccion else clave in ORDEN_DESC_POR_DEFECTO
    return sorted(resultado, key=lambda t: CLAVES_ORDEN[clave](t[0]), reverse=desc)


def resumen(ms):
    if not ms:
        return {"total": 0}
    precios = [m["precio"] for m in ms]
    return {
        "total": len(ms),
        "precio_min": min(precios), "precio_max": max(precios),
        "precio_medio": round(sum(precios) / len(precios), 2),
        "valor_catalogo": round(sum(m["precio"] * m["stock"] for m in ms), 2),
        "valoracion_media": round(sum(m["valoracion"]["media"] for m in ms) / len(ms), 2),
        "en_stock": sum(1 for m in ms if m["stock"] > 0),
        "por_categoria": dict(Counter(m["categoria"] for m in ms).most_common()),
    }


# ───────────────────────── Rutas: web ─────────────────────────

@app.route("/")
def web():
    return render_template("index.html")


# ───────────────────────── Rutas: API ─────────────────────────

@app.route("/api")
def indice():
    return jsonify({
        "mensaje": "API de muebles",
        "rutas": {
            "buscar_y_filtrar": "/api/muebles?q=sofa&categoria=Sofá&precio_max=600&ordenar=precio",
            "detalle_con_similares": "/api/muebles/MUE-001",
            "facetas": "/api/facetas",
            "estadisticas": "/api/estadisticas",
            "comparar": "/api/comparar?ids=MUE-001,MUE-002",
            "sugerencias": "/api/sugerencias?q=ro",
            "exportar_csv": "/api/exportar.csv",
            "legacy": ["/muebles", "/muebles/MUE-001", "/muebles/Brisa", "/muebles/Sofá"],
        },
        "filtros": ["q", "categoria", "color", "material", "estilo", "habitacion", "marca",
                    "precio_min", "precio_max", "ancho_min", "ancho_max", "fondo_max", "alto_max", "peso_max",
                    "valoracion_min", "entrega_max", "garantia_min", "montaje_max (0-3)",
                    "sostenibilidad_min", "plazas_min", "en_stock", "oferta", "envio_gratis", "modular",
                    "extensible", "exterior", "nuevo"],
        "orden": sorted(list(CLAVES_ORDEN) + ["relevancia", "ajuste"]),
        "paginacion": ["pagina", "por_pagina (máx. 100)"],
    })


@app.route("/api/muebles")
def api_muebles():
    resultado, tokens = aplicar_filtros()
    ordenado = ordenar(resultado, tokens)
    ms = [m for m, _ in ordenado]

    por_pagina = min(max(num_param("por_pagina", int) or 12, 1), 100)
    paginas = max(1, -(-len(ms) // por_pagina))
    pagina = min(max(num_param("pagina", int) or 1, 1), paginas)
    ini = (pagina - 1) * por_pagina

    items = []
    for m, rel in ordenado[ini:ini + por_pagina]:
        item = dict(m)
        if tokens:
            item["relevancia"] = round(rel, 1)
        items.append(item)

    return jsonify({
        "total": len(ms), "pagina": pagina, "paginas": paginas, "por_pagina": por_pagina,
        "resumen": resumen(ms), "resultados": items,
    })


def similares(m, k=4):
    puntuados = []
    for o in MUEBLES:
        if o["id_mueble"] == m["id_mueble"]:
            continue
        s = 0
        s += 4 if o["categoria"] == m["categoria"] else 0
        s += 2 if o["estilo"] == m["estilo"] else 0
        s += 1 if o["familia_color"] == m["familia_color"] else 0
        s += 1 if o["familia_material"] == m["familia_material"] else 0
        s += len(set(o["habitaciones"]) & set(m["habitaciones"]))
        s += 2 * (1 - min(1, abs(o["precio"] - m["precio"]) / max(o["precio"], m["precio"])))
        puntuados.append((s, o))
    puntuados.sort(key=lambda t: -t[0])
    return [o for _, o in puntuados[:k]]


@app.route("/api/muebles/<id_mueble>")
def api_detalle(id_mueble):
    m = POR_ID.get(id_mueble.upper())
    if not m:
        return jsonify({"error": f"No existe el mueble '{id_mueble}'"}), 404
    return jsonify({**m, "similares": similares(m)})


@app.route("/api/comparar")
def api_comparar():
    ids = [i.strip().upper() for i in request.args.get("ids", "").split(",") if i.strip()]
    return jsonify({"muebles": [POR_ID[i] for i in ids if i in POR_ID]})


@app.route("/api/facetas")
def api_facetas():
    def contar(campo, lista=False):
        c = Counter()
        for m in MUEBLES:
            for v in (m[campo] if lista else [m[campo]]):
                c[v] += 1
        return dict(sorted(c.items(), key=lambda kv: (-kv[1], kv[0])))

    colores = {}
    for m in MUEBLES:
        colores.setdefault(m["familia_color"], m["color_hex"])
    precios = [m["precio"] for m in MUEBLES]
    d = [m["dimensiones_cm"] for m in MUEBLES]
    return jsonify({
        "categorias": contar("categoria"), "familias_color": contar("familia_color"), "colores_hex": colores,
        "materiales": contar("familia_material"), "estilos": contar("estilo"),
        "habitaciones": contar("habitaciones", lista=True), "marcas": contar("marca"),
        "rangos": {
            "precio": [min(precios), max(precios)],
            "ancho": [min(x["ancho"] for x in d), max(x["ancho"] for x in d)],
            "fondo": [min(x["fondo"] for x in d), max(x["fondo"] for x in d)],
            "alto": [min(x["alto"] for x in d), max(x["alto"] for x in d)],
        },
    })


@app.route("/api/estadisticas")
def api_estadisticas():
    por_cat = defaultdict(list)
    for m in MUEBLES:
        por_cat[m["categoria"]].append(m)
    tramos = [(0, 100), (100, 200), (200, 400), (400, 700), (700, 5000)]
    histograma = []
    for lo, hi in tramos:
        etiqueta = f"{lo}-{hi} €" if hi < 5000 else f"+{lo} €"
        histograma.append({"tramo": etiqueta, "n": sum(1 for m in MUEBLES if lo <= m["precio"] < hi)})

    def top(clave, k=5, rev=True):
        return [{"id_mueble": m["id_mueble"], "nombre": m["nombre"], "categoria": m["categoria"], "valor": clave(m)}
                for m in sorted(MUEBLES, key=clave, reverse=rev)[:k]]

    return jsonify({
        "totales": {
            "muebles": len(MUEBLES), "unidades_en_stock": sum(m["stock"] for m in MUEBLES),
            "valor_inventario": round(sum(m["precio"] * m["stock"] for m in MUEBLES), 2),
            "precio_medio": round(sum(m["precio"] for m in MUEBLES) / len(MUEBLES), 2),
            "valoracion_media": round(sum(m["valoracion"]["media"] for m in MUEBLES) / len(MUEBLES), 2),
            "en_oferta": sum(1 for m in MUEBLES if m["descuento_pct"]),
            "agotados": sum(1 for m in MUEBLES if m["stock"] == 0),
            "stock_bajo": sum(1 for m in MUEBLES if 0 < m["stock"] <= 5),
            "co2_medio_kg": round(sum(m["sostenibilidad"]["huella_co2_kg"] for m in MUEBLES) / len(MUEBLES), 1),
        },
        "por_categoria": [
            {"categoria": c, "n": len(v), "precio_medio": round(sum(x["precio"] for x in v) / len(v), 1),
             "stock": sum(x["stock"] for x in v)} for c, v in sorted(por_cat.items(), key=lambda kv: -len(kv[1]))
        ],
        "por_estilo": dict(Counter(m["estilo"] for m in MUEBLES).most_common()),
        "por_material": dict(Counter(m["familia_material"] for m in MUEBLES).most_common()),
        "histograma_precio": histograma,
        "top_vendidos": top(lambda m: m["ventas_30d"]),
        "top_valorados": top(lambda m: (m["valoracion"]["media"], m["valoracion"]["num_resenas"])),
        "top_eco": top(lambda m: m["sostenibilidad"]["puntuacion"]),
        "top_baratos": top(lambda m: m["precio"], rev=False),
    })


@app.route("/api/sugerencias")
def api_sugerencias():
    q = normalizar_texto(request.args.get("q", "").strip())
    if len(q) < 1:
        return jsonify([])
    sugerencias = []
    vistos = set()
    for m in MUEBLES:
        for texto, tipo in ((m["nombre"], "nombre"), (m["categoria"], "categoría"), (m["estilo"], "estilo"),
                            (m["color"], "color"), (m["marca"], "marca")):
            if texto not in vistos and normalizar_texto(texto).startswith(q):
                vistos.add(texto)
                sugerencias.append({"texto": texto, "tipo": tipo})
    if not sugerencias and len(q) >= 3:
        for p in difflib.get_close_matches(q, VOCABULARIO, n=4, cutoff=0.7):
            sugerencias.append({"texto": p, "tipo": "¿quisiste decir?"})
    return jsonify(sugerencias[:8])


@app.route("/api/exportar.csv")
def api_exportar_csv():
    resultado, tokens = aplicar_filtros()
    ms = [m for m, _ in ordenar(resultado, tokens)]
    salida = io.StringIO()
    w = csv.writer(salida, delimiter=";")
    w.writerow(["id", "nombre", "categoria", "precio", "ancho", "fondo", "alto", "color", "material", "estilo",
                "stock", "valoracion", "sostenibilidad", "entrega_dias"])
    for m in ms:
        d = m["dimensiones_cm"]
        w.writerow([m["id_mueble"], m["nombre"], m["categoria"], str(m["precio"]).replace(".", ","),
                    d["ancho"], d["fondo"], d["alto"], m["color"], m["familia_material"], m["estilo"],
                    m["stock"], str(m["valoracion"]["media"]).replace(".", ","),
                    m["sostenibilidad"]["puntuacion"], m["plazo_entrega_dias"]])
    return Response("﻿" + salida.getvalue(), mimetype="text/csv",
                    headers={"Content-Disposition": "attachment; filename=muebles.csv"})


@app.errorhandler(404)
def no_encontrado(_):
    if request.path.startswith(("/api", "/muebles")):
        return jsonify({"error": "Ruta no encontrada"}), 404
    return render_template("index.html"), 404


# ───────────────────────── Rutas legacy (las tuyas de antes) ─────────────────────────

@app.route("/muebles")
def obtener_muebles():
    return jsonify(MUEBLES)


@app.route("/muebles/<filtro>")
def filtrar_muebles(filtro):
    f = normalizar_texto(filtro)
    filtrados = [m for m in MUEBLES if f in {
        normalizar_texto(m["id_mueble"]), normalizar_texto(m["nombre"]), normalizar_texto(m["categoria"])}]
    if not filtrados:
        return jsonify({"error": f"No se encontraron muebles para '{filtro}'"}), 404
    return jsonify(filtrados)


if __name__ == "__main__":
    app.run(debug=True, port=5001)
