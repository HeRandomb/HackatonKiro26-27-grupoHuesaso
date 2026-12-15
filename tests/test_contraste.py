"""Verifica contraste WCAG de la paleta (claro y oscuro) y que no hay colores sueltos."""
import re
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parent.parent / "app"
TOKENS = (RAIZ / "static/css/tokens.css").read_text(encoding="utf-8")


def _bloques():
    css = re.sub(r"/\*.*?\*/", "", TOKENS, flags=re.S)
    return {sel.strip(): dict(re.findall(r"(--[\w-]+)\s*:\s*([^;]+);", cuerpo))
            for sel, cuerpo in re.findall(r"([^{}]+)\{([^{}]*)\}", css)}


def _resolver(variables, nombre):
    valor = variables[nombre].strip()
    m = re.fullmatch(r"var\((--[\w-]+)\)", valor)
    return _resolver(variables, m.group(1)) if m else valor


def _luminancia(hex_):
    r, g, b = (int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5))
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in (r, g, b)]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def contraste(a, b):
    la, lb = sorted((_luminancia(a), _luminancia(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def _tema(nombre):
    bloques = _bloques()
    base = dict(bloques[":root"])
    if nombre == "oscuro":
        base.update(bloques[':root[data-theme="dark"]'])
    elif nombre == "impresion":
        base.update(bloques[":root:root:root"])
    return {k: _resolver(base, k) for k in base}


TEXTO = 4.5
UI = 3.0
FONDOS = ("--c-fondo", "--c-superficie", "--c-alterna")
PARES = (
    [("--c-texto", f, TEXTO) for f in FONDOS]
    + [("--c-texto-suave", f, TEXTO) for f in FONDOS]
    + [("--c-enlace", f, TEXTO) for f in FONDOS]
    + [("--c-titulo", f, TEXTO) for f in FONDOS]
    + [("--c-error", f, TEXTO) for f in FONDOS]
    + [("--c-exito", f, TEXTO) for f in FONDOS]
    + [("--c-btn1-fg", "--c-btn1-bg", TEXTO), ("--c-btn1-fg", "--c-btn1-hover", TEXTO),
       ("--c-btn2-fg", "--c-btn2-bg", TEXTO), ("--c-btn2-fg", "--c-btn2-hover", TEXTO),
       ("--c-insignia-fg", "--c-insignia-bg", TEXTO),
       ("--c-cab-fg", "--c-cab-bg", TEXTO), ("--c-cab-activo-fg", "--c-cab-activo-bg", TEXTO),
       ("--c-foco", "--c-fondo", UI), ("--c-foco", "--c-superficie", UI), ("--c-foco-cab", "--c-cab-bg", UI),
       ("--c-borde-control", "--c-superficie", UI), ("--c-borde-control", "--c-fondo", UI)]
)


@pytest.mark.parametrize("tema", ["claro", "oscuro", "impresion"])
@pytest.mark.parametrize("fg,bg,minimo", PARES)
def test_pares_de_color(tema, fg, bg, minimo):
    if tema == "impresion" and fg.startswith(("--c-btn", "--c-insignia")):
        pytest.skip("los botones no se imprimen")
    colores = _tema(tema)
    ratio = contraste(colores[fg], colores[bg])
    assert ratio >= minimo, f"{tema}: {fg} sobre {bg} = {ratio:.2f} (mínimo {minimo})"


def test_tema_oscuro_por_sistema_igual_al_forzado():
    bloques = _bloques()
    assert bloques[':root:not([data-theme="light"])'] == bloques[':root[data-theme="dark"]']


def test_informe_de_contraste(capsys):
    """Imprime la tabla de contrastes (usar `pytest -s tests/test_contraste.py -k informe`)."""
    for tema in ("claro", "oscuro"):
        colores = _tema(tema)
        for fg, bg, minimo in PARES:
            print(f"{tema:7} {fg:22} {bg:20} {contraste(colores[fg], colores[bg]):5.2f} (>= {minimo})")


NOMBRES = r"\b(white|black|red|green|blue|gray|grey|purple|orange|yellow|pink|navy|silver|teal|maroon|violet|indigo)\b"


def test_sin_colores_sueltos():
    ficheros = [RAIZ / "static/css/estilos.css", *RAIZ.rglob("*.html"), *RAIZ.glob("static/js/*.js")]
    for f in ficheros:
        texto = f.read_text(encoding="utf-8")
        if f.suffix != ".html":  # en HTML, # es también ancla
            assert not re.search(r"(?<![\w&])#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?\b(?![\w-])", texto), f
        assert not re.search(r"\b(rgb|rgba|hsl|hsla)\(", texto), f
        if f.suffix == ".css":
            assert not re.search(r"(?:color|background|border[\w-]*|outline[\w-]*)\s*:[^;]*" + NOMBRES, texto, re.I), f