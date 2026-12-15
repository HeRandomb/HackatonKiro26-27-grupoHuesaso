"""Páginas legales (aviso legal y política de privacidad).

Son borradores orientativos; el texto está en `plantillas/legal/` para poder editarlo.
"""
from flask import Blueprint, render_template

bp = Blueprint("legal", __name__)


@bp.route("/aviso-legal")
def aviso_legal():
    return render_template("legal/aviso_legal.html")


@bp.route("/privacidad")
def privacidad():
    return render_template("legal/privacidad.html")
