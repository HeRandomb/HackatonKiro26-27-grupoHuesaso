"""Ruta de la ficha de la entidad (un único formulario)."""
from flask import Blueprint, flash, redirect, render_template, request, url_for

from app import validadores
from app.rutas.util import leer
from app.servicios import entidad

bp = Blueprint("entidad", __name__, url_prefix="/entidad")


@bp.route("/", methods=["GET", "POST"])
def ficha():
    """Muestra y guarda la ficha. En POST valida; si hay errores, vuelve a pintar el formulario."""
    if request.method == "POST":
        datos = leer("denominacion", "nif", "domicilio")
        datos["nif"] = validadores.normalizar_nif(datos["nif"])
        # Una casilla sin marcar no se envía en el formulario: basta comprobar si está la clave.
        datos["ley49"] = "ley49" in request.form
        errores = entidad.validar(datos)
        if not errores:
            entidad.guardar(datos)
            flash("Ficha de la entidad guardada.", "exito")
            return redirect(url_for("entidad.ficha"))  # patrón Post/Redirect/Get
        return render_template("entidad.html", datos=datos, errores=errores)

    actual = entidad.obtener()
    datos = dict(actual) if actual else {"denominacion": "", "nif": "", "domicilio": "", "ley49": False}
    return render_template("entidad.html", datos=datos, errores={})
