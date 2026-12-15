"""Rutas del CRUD de donantes: listado, alta, edición y borrado (con confirmación)."""
from flask import Blueprint, abort, flash, redirect, render_template, request, url_for

from app import validadores
from app.rutas.util import leer
from app.servicios import donantes

bp = Blueprint("donantes", __name__, url_prefix="/donantes")

# Campos de texto del formulario y valores iniciales de un alta (persona física por defecto).
CAMPOS = ("tipo", "nombre", "nif", "calle", "cp", "municipio", "provincia")
VACIO = {c: "" for c in CAMPOS} | {"tipo": "F"}


@bp.route("/")
def listado():
    return render_template("donantes/listado.html", donantes=donantes.listar())


def _leer_datos():
    """Lee el formulario: textos, NIF normalizado y estado de la casilla de consentimiento."""
    datos = leer(*CAMPOS)
    datos["nif"] = validadores.normalizar_nif(datos["nif"])
    datos["consentimiento"] = "consentimiento" in request.form
    return datos


@bp.route("/nuevo", methods=["GET", "POST"])
def nuevo():
    """Alta de donante. El consentimiento es obligatorio y empieza sin marcar."""
    datos, errores = dict(VACIO), {}
    if request.method == "POST":
        datos = _leer_datos()
        errores = donantes.validar(datos, requiere_consentimiento=True)
        if not errores:
            donantes.crear(datos)
            flash("Donante creado.", "exito")
            return redirect(url_for("donantes.listado"))
    return render_template("donantes/formulario.html", datos=datos, errores=errores, donante=None)


@bp.route("/<int:donante_id>/editar", methods=["GET", "POST"])
def editar(donante_id):
    """Edición de un donante existente (no vuelve a pedir el consentimiento)."""
    donante = donantes.obtener(donante_id) or abort(404)
    datos, errores = dict(donante), {}
    if request.method == "POST":
        datos = _leer_datos()
        errores = donantes.validar(datos, donante_id=donante_id)
        if not errores:
            donantes.actualizar(donante_id, datos)
            flash("Donante actualizado.", "exito")
            return redirect(url_for("donantes.listado"))
    return render_template("donantes/formulario.html", datos=datos, errores=errores, donante=donante)


@bp.route("/<int:donante_id>/borrar", methods=["GET", "POST"])
def borrar(donante_id):
    """GET muestra una página de confirmación (sin JavaScript); POST borra."""
    donante = donantes.obtener(donante_id) or abort(404)
    if request.method == "POST":
        if donantes.borrar(donante_id):
            flash("Donante eliminado.", "exito")
        else:
            flash("No se puede eliminar: el donante tiene donaciones. Elimina antes sus donaciones.", "error")
        return redirect(url_for("donantes.listado"))
    return render_template("confirmar.html", titulo="Eliminar donante", objeto=donante["nombre"],
                           volver=url_for("donantes.listado"))
