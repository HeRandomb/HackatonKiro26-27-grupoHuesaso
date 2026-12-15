"""Arranque local de la aplicación:  python run.py

Sirve en http://127.0.0.1:5000 (solo accesible desde este equipo). Las páginas
deben abrirse siempre a través de esta dirección: los ficheros de
`app/plantillas/` son plantillas Jinja2, no HTML independiente.
"""
from app import create_app

app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)