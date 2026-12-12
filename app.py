import json
import unicodedata
from pathlib import Path

from flask import Flask, jsonify

# Creación de la aplicación Flask
app = Flask(__name__)

RUTA_DATOS = Path(__file__).parent / "datos" / "muebles.json"
with RUTA_DATOS.open(encoding="utf-8") as archivo_datos:
    MUEBLES = json.load(archivo_datos)


@app.route('/', methods=['GET'])
def indice():
    return jsonify({
        "mensaje": "API de muebles",
        "rutas": {
            "todos_los_muebles": "/muebles",
            "filtrar_por_id_nombre_o_categoria": [
                "/muebles/MUE-001",
                "/muebles/Brisa",
                "/muebles/Sofá"
            ]
        }
    })


@app.route('/muebles', methods=['GET'])
def obtener_muebles():
    return jsonify(MUEBLES)


def normalizar_texto(texto):
    texto = unicodedata.normalize("NFD", texto.casefold())
    return "".join(caracter for caracter in texto if not unicodedata.combining(caracter))


@app.route('/muebles/<filtro>', methods=['GET'])
def filtrar_muebles(filtro):
    filtro_normalizado = normalizar_texto(filtro)
    muebles_filtrados = [
        mueble for mueble in MUEBLES
        if filtro_normalizado in {
            normalizar_texto(mueble["id_mueble"]),
            normalizar_texto(mueble["nombre"]),
            normalizar_texto(mueble["categoria"])
        }
    ]

    if not muebles_filtrados:
        return jsonify({"error": f"No se encontraron muebles para '{filtro}'"}), 404

    return jsonify(muebles_filtrados)


if __name__ == '__main__':
    app.run(debug=True, port=5001)