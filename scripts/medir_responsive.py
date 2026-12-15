"""Comprueba que ninguna página tiene scroll horizontal y genera capturas.

Herramienta de desarrollo (no forma parte de la aplicación). Requisitos:
    pip install playwright     (usa el Edge instalado, no descarga navegadores)
    la aplicación en marcha con datos de ejemplo:
        python scripts/seed.py --reset
        flask --app app run --port 5055

Uso:  python scripts/medir_responsive.py
Imprime "DESBORDA <ancho> <ruta>" por cada problema y guarda capturas en docs/capturas/.
"""
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:5055"
RUTAS = ["/entidad/", "/donantes/", "/donantes/nuevo", "/donaciones/", "/donaciones/nueva", "/privacidad"]
ANCHOS = (320, 360, 768, 1200)  # móvil pequeño, móvil, tableta, escritorio
CAPTURAS = Path(__file__).resolve().parent.parent / "docs" / "capturas"


def medir_desbordamiento(navegador):
    """Una página desborda si su ancho de contenido supera el de la ventana."""
    for ancho in ANCHOS:
        pagina = navegador.new_page(viewport={"width": ancho, "height": 900})
        for ruta in RUTAS:
            pagina.goto(BASE + ruta)
            if pagina.evaluate("document.documentElement.scrollWidth") > ancho:
                print("DESBORDA", ancho, ruta)
        pagina.close()


def capturar(navegador, ruta, ancho, fichero, **opciones):
    """Guarda una captura de `ruta` con el ancho indicado."""
    pagina = navegador.new_page(viewport={"width": ancho, "height": 900})
    if opciones.get("oscuro"):
        pagina.emulate_media(color_scheme="dark")
    pagina.goto(BASE + ruta)
    pagina.screenshot(path=str(CAPTURAS / fichero), full_page=not opciones.get("oscuro"))
    pagina.close()


def main():
    CAPTURAS.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        navegador = p.chromium.launch(channel="msedge")
        medir_desbordamiento(navegador)
        capturar(navegador, "/donaciones/", 320, "donaciones-movil.png")
        capturar(navegador, "/donaciones/", 1100, "donaciones-escritorio.png")
        capturar(navegador, "/donaciones/", 1100, "donaciones-oscuro.png", oscuro=True)
        navegador.close()
    print("Medición terminada.")


if __name__ == "__main__":
    main()
