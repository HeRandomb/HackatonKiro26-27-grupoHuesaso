"""Certificado individual de donativo (art. 24 de la Ley 49/2002).

La página es HTML con estilos de impresión (@media print, A4). El texto legal
está en `plantillas/legal/certificado_individual.html`.
"""
import re
from datetime import date

from flask import Blueprint, abort, render_template, request

from app import validadores
from app.servicios import donaciones, donantes, entidad

bp = Blueprint("certificados", __name__, url_prefix="/certificados")


def _lugar_por_defecto(domicilio):
    """Propone el municipio que sigue al código postal: 'Calle X 1, 28000 Madrid' -> 'Madrid'."""
    m = re.search(r"\d{5}\s+([^,]+)$", domicilio or "")
    return m.group(1).strip() if m else ""


@bp.route("/<int:donacion_id>")
def individual(donacion_id):
    """Muestra el certificado de una donación.

    `?lugar=` y `?fecha=` (AAAA-MM-DD) permiten ajustar el lugar y la fecha de
    emisión sin JavaScript. Si la entidad no está acogida a la Ley 49/2002 no
    se emite y se responde 409 con una explicación.
    """
    donacion = donaciones.obtener(donacion_id) or abort(404)
    ficha = entidad.obtener()
    if ficha is None or not ficha["ley49"]:
        return render_template("certificados/bloqueado.html", sin_ficha=ficha is None), 409
    donante = donantes.obtener(donacion["donante_id"])
    lugar = request.args.get("lugar", "").strip()[:80] or _lugar_por_defecto(ficha["domicilio"])
    emision = validadores.fecha_valida(request.args.get("fecha", "")) or date.today()
    return render_template("certificados/individual.html", donacion=donacion, donante=donante, entidad=ficha,
                           lugar=lugar, emision=emision.isoformat(), formas=donaciones.FORMAS_PAGO)
