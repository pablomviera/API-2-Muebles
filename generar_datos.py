"""Genera datos/muebles.json con métricas completas (determinista)."""
import datetime
import json
import math
import random
from pathlib import Path

random.seed(2000)
HOY = datetime.date(2026, 12, 1)

MONTAJE = {  # dificultad (0 ninguno, 1 fácil, 2 media, 3 difícil), minutos, personas
    "Sofá": (1, 15, 1), "Butaca": (1, 10, 1), "Mesa de comedor": (1, 25, 2),
    "Mesa de centro": (1, 20, 1), "Silla de comedor": (1, 10, 1), "Silla de oficina": (1, 20, 1),
    "Estantería": (2, 45, 2), "Cama": (2, 70, 2), "Mesita de noche": (1, 25, 1),
    "Armario": (3, 120, 2), "Escritorio": (2, 50, 2), "Cómoda": (2, 60, 2), "Banco": (1, 20, 1),
    "Mueble TV": (2, 50, 2), "Aparador": (2, 60, 2), "Zapatero": (2, 35, 1), "Espejo": (1, 10, 1),
    "Perchero": (1, 10, 1), "Consola": (1, 25, 1),
}
BASE_SOST = {"Madera": 70, "Bambú": 85, "Tablero": 40, "Tela": 42, "Piel": 35, "Metal": 55, "Mármol": 45}
MARCAS = ["Nórdika", "Casa Taller", "Hogar Norte", "Madera Viva", "Atelier Sur", "Brisa Home", "Dehesa & Co"]
COLECCIONES = ["Costa", "Nórdica", "Taller", "Dehesa", "Atlántico", "Urbana", "Meseta"]
PAISES = ["España", "Portugal", "Italia", "Polonia", "Rumanía", "Vietnam"]

# id, nombre, cat, sub, desc, precio, (ancho,fondo,alto), color, hex, fam_color, material, fam_mat,
# materiales, estilo, habitaciones, peso, extras
M = []


def m(*a, **kw):
    M.append((a, kw))


m("MUE-001", "Brisa", "Sofá", "Sofá 3 plazas", "Sofá de tres plazas con funda lavable", 499, (210, 88, 82),
  "Gris claro", "#c9cdd1", "Gris", "Tela de poliéster", "Tela", ["Poliéster", "Estructura de pino", "Espuma HR"],
  "Escandinavo", ["Salón"], 58, plazas=3, lavable=True, carac=["Funda lavable", "Patas de madera"], stock=12)
m("MUE-002", "Robledal", "Mesa de comedor", "Extensible", "Mesa extensible de madera de roble", 329, (140, 85, 75),
  "Roble natural", "#c8a46e", "Madera", "Roble", "Madera", ["Roble macizo", "Chapa de roble"],
  "Rústico", ["Comedor", "Cocina"], 42, plazas=6, extensible=True, carac=["Extensible hasta 200 cm"], stock=7)
m("MUE-003", "Nube", "Estantería", "Modular", "Estantería modular con cinco baldas", 89, (80, 30, 190),
  "Blanco", "#f4f4f0", "Blanco", "Melamina", "Tablero", ["Melamina", "Tablero de partículas"],
  "Minimalista", ["Salón", "Despacho", "Dormitorio"], 28, modular=True, carga=75,
  carac=["5 baldas regulables", "Anclaje a pared incluido"], stock=18)
m("MUE-004", "Oliva", "Silla de comedor", "Respaldo curvado", "Silla de comedor con respaldo curvado", 69, (46, 52, 82),
  "Verde oliva", "#6b7b3a", "Verde", "Haya y terciopelo", "Tela", ["Terciopelo", "Patas de haya"],
  "Mid-century", ["Comedor"], 5.5, plazas=1, carga=110, carac=["Apilable"], stock=14)
m("MUE-005", "Lunera", "Cama", "Cama doble", "Estructura de cama doble con cabecero", 279, (160, 200, 95),
  "Madera clara", "#d9b98a", "Madera", "Pino", "Madera", ["Pino macizo", "Somier de láminas"],
  "Nórdico", ["Dormitorio"], 46, plazas=2, carga=300, carac=["Incluye cabecero", "Somier de láminas"], stock=6)
m("MUE-006", "Nogalina", "Mesita de noche", "Con cajón", "Mesita de noche con cajón y balda inferior", 59, (45, 38, 55),
  "Nogal", "#5c4033", "Marrón", "Chapa de nogal", "Madera", ["Chapa de nogal", "MDF"],
  "Mid-century", ["Dormitorio"], 9, carac=["Cajón con guías suaves"], stock=11)
m("MUE-007", "Albor", "Armario", "2 puertas", "Armario de dos puertas con barra para colgar", 349, (100, 58, 200),
  "Blanco", "#f4f4f0", "Blanco", "MDF lacado", "Tablero", ["MDF lacado", "Tablero de partículas"],
  "Minimalista", ["Dormitorio", "Recibidor"], 62, carga=60, carac=["Barra para colgar", "Balda superior"], stock=5)
m("MUE-008", "Tilo", "Escritorio", "Compacto", "Escritorio compacto con cajón integrado", 129, (110, 55, 74),
  "Roble claro", "#d8bf94", "Madera", "Tablero chapado en roble", "Tablero", ["Tablero chapado en roble"],
  "Escandinavo", ["Despacho", "Dormitorio"], 19, carac=["Cajón integrado", "Pasacables"], stock=9)
m("MUE-009", "Candela", "Cómoda", "3 cajones", "Cómoda de tres cajones con tiradores de madera", 159, (80, 42, 85),
  "Crema", "#efe4cc", "Beige", "Madera lacada", "Madera", ["Pino lacado", "Tiradores de madera"],
  "Vintage", ["Dormitorio", "Recibidor"], 24, carac=["3 cajones amplios"], stock=8)
m("MUE-010", "Ribera", "Banco", "Banco de madera", "Banco de madera para recibidor o comedor", 99, (100, 35, 45),
  "Madera natural", "#b88a5a", "Madera", "Pino macizo", "Madera", ["Pino macizo"],
  "Rústico", ["Recibidor", "Comedor"], 8, plazas=2, carga=200, stock=10)

m("MUE-011", "Duna", "Sofá", "Chaise longue", "Sofá de cuatro plazas con chaise longue y tapizado de bouclé", 899,
  (260, 160, 85), "Beige arena", "#d8c3a5", "Beige", "Bouclé", "Tela", ["Bouclé", "Estructura de haya"],
  "Contemporáneo", ["Salón"], 85, plazas=4, modular=True, carac=["Chaise longue reversible"])
m("MUE-012", "Cobalto", "Sofá", "2 plazas", "Sofá de dos plazas en terciopelo con patas de madera", 429, (150, 85, 80),
  "Azul petróleo", "#1f4e5f", "Azul", "Terciopelo", "Tela", ["Terciopelo", "Patas de roble"],
  "Mid-century", ["Salón", "Despacho"], 38, plazas=2)
m("MUE-013", "Marea", "Sofá", "Sofá cama", "Sofá cama click-clack con arcón de almacenaje", 649, (200, 95, 85),
  "Gris antracita", "#4a4f55", "Gris", "Tela", "Tela", ["Tela antimanchas", "Estructura metálica"],
  "Contemporáneo", ["Salón", "Despacho"], 62, plazas=3, carac=["Convertible en cama", "Arcón de almacenaje"])
m("MUE-014", "Ceniza", "Butaca", "Butaca", "Butaca envolvente tapizada en bouclé", 249, (75, 80, 95),
  "Gris ceniza", "#8c8f94", "Gris", "Bouclé", "Tela", ["Bouclé", "Patas de acero"],
  "Contemporáneo", ["Salón", "Dormitorio"], 14, plazas=1)
m("MUE-015", "Mirto", "Butaca", "Reclinable", "Butaca reclinable de piel con reposapiés oculto", 399, (80, 90, 100),
  "Cuero coñac", "#9a5b2e", "Marrón", "Piel", "Piel", ["Piel vacuna", "Estructura de madera"],
  "Clásico", ["Salón"], 26, plazas=1, carac=["Respaldo reclinable"])
m("MUE-016", "Alcor", "Mesa de centro", "Rectangular", "Mesa de centro de nogal con balda inferior", 119, (100, 55, 40),
  "Nogal", "#5c4033", "Marrón", "Nogal", "Madera", ["Chapa de nogal"],
  "Mid-century", ["Salón"], 14, carac=["Balda inferior"])
m("MUE-017", "Marmolina", "Mesa de centro", "Redonda", "Mesa de centro redonda con sobre de mármol", 189, (90, 90, 38),
  "Mármol blanco", "#ececec", "Blanco", "Mármol", "Mármol", ["Sobre de mármol", "Patas de acero"],
  "Contemporáneo", ["Salón"], 32, stock=0)
m("MUE-018", "Encina", "Mesa de comedor", "Redonda", "Mesa redonda de roble macizo para cuatro", 459, (120, 120, 75),
  "Roble oscuro", "#7a5a3a", "Marrón", "Roble macizo", "Madera", ["Roble macizo"],
  "Escandinavo", ["Comedor"], 38, plazas=4)
m("MUE-019", "Sauce", "Mesa de comedor", "Fija", "Mesa de comedor fija para seis con patas de acero", 549, (180, 90, 75),
  "Negro", "#2b2b2b", "Negro", "Metal y madera", "Metal", ["Sobre de DM lacado", "Patas de acero"],
  "Industrial", ["Comedor"], 55, plazas=6)
m("MUE-020", "Pino Real", "Silla de comedor", "Clásica", "Silla de comedor de pino con asiento de enea", 49, (42, 50, 85),
  "Madera natural", "#c9a173", "Madera", "Pino", "Madera", ["Pino macizo", "Enea"],
  "Rústico", ["Comedor", "Cocina"], 4.2, plazas=1, carga=100)
m("MUE-021", "Ergon", "Silla de oficina", "Ergonómica", "Silla de oficina ergonómica con respaldo de malla", 229, (65, 65, 115),
  "Negro", "#222222", "Negro", "Malla y aluminio", "Metal", ["Malla transpirable", "Base de aluminio"],
  "Moderno", ["Despacho"], 14, plazas=1, carga=120, carac=["Soporte lumbar", "Reposabrazos 3D", "Altura regulable"])
m("MUE-022", "Taller", "Escritorio", "Regulable en altura", "Escritorio de pie con motor eléctrico", 389, (140, 70, 75),
  "Blanco", "#f2f2f2", "Blanco", "Metal y melamina", "Metal", ["Melamina", "Estructura de acero"],
  "Moderno", ["Despacho"], 38, carga=80, carac=["Regulable de 72 a 120 cm", "Motor eléctrico", "Memoria de alturas"])
m("MUE-023", "Atlas", "Escritorio", "En L", "Escritorio en L para dos pantallas", 219, (160, 120, 75),
  "Roble oscuro", "#7a5a3a", "Marrón", "Tablero", "Tablero", ["Melamina", "Patas metálicas"],
  "Industrial", ["Despacho"], 41, carac=["Sitio para dos monitores", "Pasacables"])
m("MUE-024", "Faro", "Mueble TV", "Con puertas", "Mueble de TV con dos puertas y hueco abierto", 279, (180, 40, 50),
  "Roble claro", "#d8bf94", "Madera", "Roble", "Madera", ["Chapa de roble"],
  "Escandinavo", ["Salón"], 34, carga=50, carac=["Hasta TV de 65\""])
m("MUE-025", "Bruma", "Mueble TV", "Flotante", "Mueble de TV flotante lacado mate", 199, (150, 35, 30),
  "Gris humo", "#6e7378", "Gris", "Lacado mate", "Tablero", ["MDF lacado"],
  "Minimalista", ["Salón"], 22, carac=["Instalación en pared"])
m("MUE-026", "Cántaro", "Aparador", "Aparador", "Aparador de mango macizo con tres puertas", 589, (160, 40, 85),
  "Verde bosque", "#2f4f3a", "Verde", "Mango macizo", "Madera", ["Mango macizo"],
  "Vintage", ["Comedor", "Salón"], 52, stock=0)
m("MUE-027", "Zafiro", "Estantería", "Librería de pared", "Librería de pared de metal y madera", 249, (120, 32, 200),
  "Negro", "#2b2b2b", "Negro", "Metal y madera", "Metal", ["Acero", "Madera de pino"],
  "Industrial", ["Despacho", "Salón"], 48, carga=150, carac=["Anclaje a pared incluido"])
m("MUE-028", "Hilo", "Estantería", "De escalera", "Estantería de escalera de bambú", 79, (60, 36, 170),
  "Bambú", "#d9c28f", "Madera", "Bambú", "Bambú", ["Bambú"],
  "Escandinavo", ["Salón", "Baño", "Cocina"], 12, carga=40)
m("MUE-029", "Zurrón", "Zapatero", "Con puertas abatibles", "Zapatero estrecho con puertas abatibles", 89, (80, 30, 100),
  "Blanco", "#f4f4f0", "Blanco", "Melamina", "Tablero", ["Melamina"],
  "Minimalista", ["Recibidor"], 17, carac=["Capacidad para 12 pares"])
m("MUE-030", "Mirador", "Espejo", "De pie", "Espejo de pie con marco metálico", 129, (60, 5, 170),
  "Negro", "#222222", "Negro", "Metal", "Metal", ["Acero", "Vidrio"],
  "Contemporáneo", ["Dormitorio", "Recibidor"], 11)
m("MUE-031", "Arrullo", "Cama", "Con canapé", "Cama con canapé abatible y cabecero tapizado", 449, (170, 215, 95),
  "Gris perla", "#b9bcc0", "Gris", "Tela", "Tela", ["Tela", "Tablero"],
  "Contemporáneo", ["Dormitorio"], 88, plazas=2, carga=400, carac=["Canapé abatible", "Cabecero tapizado"])
m("MUE-032", "Pétalo", "Cama", "Individual", "Cama individual metálica de estilo juvenil", 189, (100, 200, 80),
  "Blanco", "#f4f4f0", "Blanco", "Metal", "Metal", ["Acero lacado"],
  "Juvenil", ["Dormitorio"], 22, plazas=1, carga=120)
m("MUE-033", "Brasa", "Mesita de noche", "Industrial", "Mesita de noche de metal y madera", 79, (40, 35, 50),
  "Negro", "#222222", "Negro", "Metal y madera", "Metal", ["Acero", "Pino"],
  "Industrial", ["Dormitorio"], 7)
m("MUE-034", "Cordillera", "Armario", "Puertas correderas", "Armario ropero de tres puertas correderas", 479, (150, 60, 220),
  "Blanco roto", "#ebe8df", "Blanco", "Lacado", "Tablero", ["MDF lacado"],
  "Minimalista", ["Dormitorio"], 94, carga=90, carac=["Puertas correderas", "Espejo interior"])
m("MUE-035", "Rincón", "Cómoda", "6 cajones", "Cajonera de seis cajones lacada", 229, (110, 45, 110),
  "Gris perla", "#b9bcc0", "Gris", "Lacado", "Tablero", ["MDF lacado"],
  "Contemporáneo", ["Dormitorio"], 41, carac=["6 cajones amplios"])
m("MUE-036", "Prado", "Banco", "De jardín", "Banco de jardín de teca para dos", 139, (120, 50, 85),
  "Teca", "#a67c52", "Marrón", "Teca", "Madera", ["Teca maciza"],
  "Rústico", ["Jardín", "Terraza"], 22, plazas=2, carga=250, exterior=True, carac=["Resistente a la intemperie"])
m("MUE-037", "Cala", "Mesa de comedor", "De exterior", "Mesa plegable de aluminio para terraza", 99, (70, 70, 72),
  "Verde mar", "#3f7d5a", "Verde", "Aluminio", "Metal", ["Aluminio"],
  "Mediterráneo", ["Terraza", "Jardín"], 6, plazas=2, exterior=True, carac=["Plegable", "Resistente a la intemperie"])
m("MUE-038", "Cumbre", "Perchero", "De pie", "Perchero de pie con seis colgadores", 45, (45, 45, 175),
  "Negro", "#222222", "Negro", "Metal", "Metal", ["Acero"],
  "Industrial", ["Recibidor"], 3)
m("MUE-039", "Chester", "Sofá", "Chester", "Sofá chester de piel con capitoné", 1290, (200, 90, 75),
  "Cuero marrón", "#6b3e26", "Marrón", "Piel", "Piel", ["Piel vacuna", "Madera maciza"],
  "Clásico", ["Salón"], 80, plazas=3, carac=["Capitoné"])
m("MUE-040", "Pizarra", "Consola", "Recibidor", "Consola estrecha para recibidor con cajón", 109, (100, 28, 80),
  "Gris pizarra", "#5d6770", "Gris", "Tablero", "Tablero", ["Melamina"],
  "Minimalista", ["Recibidor"], 13, carac=["Cajón"])

salida = []
for (a, kw) in M:
    (id_, nombre, cat, sub, desc, precio, dims, color, hexa, fam_c, mat, fam_m, mats, estilo, habs, peso) = a
    ancho, fondo, alto = dims
    vol = round(ancho * fondo * alto / 1_000_000, 3)
    dif, mins, pers = MONTAJE[cat]
    mins = int(mins * random.uniform(0.85, 1.2))
    stock = kw.get("stock", random.choice([3, 4, 6, 8, 9, 11, 14, 17, 20, 24]))

    # descuento
    desc_pct, original = 0, None
    if random.random() < 0.35:
        d = random.choice([10, 15, 20, 25, 30])
        original = math.ceil(precio / (1 - d / 100) / 10) * 10 - 1
        desc_pct = round((1 - precio / original) * 100)

    fsc = fam_m in ("Madera", "Bambú") and random.random() < 0.8
    reciclado = random.choice([0, 0, 10, 20, 30, 40, 60])
    sost = max(0, min(100, BASE_SOST[fam_m] + (10 if fsc else 0) + random.randint(-8, 8) + reciclado // 10))
    certs = []
    if fsc:
        certs.append("FSC")
    if fam_m == "Tela" and random.random() < 0.5:
        certs.append("OEKO-TEX")
    if fam_m == "Tablero":
        certs.append("CARB P2")
    if sost >= 75:
        certs.append("Ecolabel")

    gratis = precio >= 150
    envio = 0 if gratis else (9.9 if vol < 0.15 else 19.9 if vol < 0.5 else 29.9)
    plazo = random.randint(2, 6) if stock > 0 else random.randint(14, 35)
    garantia = 5 if precio > 600 else random.choice([2, 2, 3, 3, 5])
    val = round(min(4.9, max(3.6, random.triangular(3.7, 4.9, 4.45))), 1)
    resenas = random.randint(8, 640)
    ventas = max(1, int(random.randint(5, 60) * (300 / precio) ** 0.35))
    alta = HOY - datetime.timedelta(days=random.randint(5, 900))

    mueble = {
        "id_mueble": id_, "nombre": nombre, "categoria": cat, "subcategoria": sub, "descripcion": desc,
        "marca": random.choice(MARCAS), "coleccion": random.choice(COLECCIONES),
        "precio": float(precio), "precio_original": float(original) if original else None,
        "descuento_pct": desc_pct, "moneda": "EUR",
        "dimensiones_cm": {"ancho": ancho, "fondo": fondo, "alto": alto},
        "volumen_m3": vol, "superficie_suelo_m2": round(ancho * fondo / 10000, 3), "peso_kg": peso,
        "color": color, "color_hex": hexa, "familia_color": fam_c,
        "material_principal": mat, "familia_material": fam_m, "materiales": mats,
        "estilo": estilo, "habitaciones": habs,
        "stock": stock, "plazo_entrega_dias": plazo,
        "envio_gratis": gratis, "coste_envio": envio, "garantia_anios": garantia,
        "montaje": {"dificultad": dif, "minutos": mins, "personas": pers},
        "valoracion": {"media": val, "num_resenas": resenas},
        "sostenibilidad": {"puntuacion": sost, "certificaciones": certs, "material_reciclado_pct": reciclado,
                           "madera_fsc": fsc, "huella_co2_kg": round(peso * random.uniform(1.8, 3.2) + 5, 1)},
        "plazas": kw.get("plazas"), "carga_max_kg": kw.get("carga"),
        "modular": kw.get("modular", False), "extensible": kw.get("extensible", False),
        "apto_exterior": kw.get("exterior", False), "lavable": kw.get("lavable", False),
        "caracteristicas": kw.get("carac", []),
        "ventas_30d": ventas, "fecha_alta": alta.isoformat(),
        "pais_fabricacion": random.choice(PAISES),
    }
    salida.append(mueble)

# Etiquetas derivadas
top_ventas = sorted(x["ventas_30d"] for x in salida)[int(len(salida) * 0.85)]
for x in salida:
    t = []
    if (HOY - datetime.date.fromisoformat(x["fecha_alta"])).days <= 120:
        t.append("nuevo")
    if x["descuento_pct"]:
        t.append("oferta")
    if x["ventas_30d"] >= top_ventas:
        t.append("más vendido")
    if x["valoracion"]["media"] >= 4.7:
        t.append("mejor valorado")
    if x["sostenibilidad"]["puntuacion"] >= 75:
        t.append("eco")
    if x["stock"] == 0:
        t.append("agotado")
    elif x["stock"] <= 5:
        t.append("pocas unidades")
    if x["montaje"]["dificultad"] <= 1:
        t.append("montaje fácil")
    if x["envio_gratis"]:
        t.append("envío gratis")
    if x["apto_exterior"]:
        t.append("exterior")
    if x["modular"]:
        t.append("modular")
    if x["extensible"]:
        t.append("extensible")
    x["etiquetas"] = t

Path("datos/muebles.json").write_text(json.dumps(salida, ensure_ascii=False, indent=2), encoding="utf-8")
print(len(salida), "muebles")
