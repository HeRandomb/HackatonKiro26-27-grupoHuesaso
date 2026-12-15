"""Rutas de donaciones: listado con filtros, alta, edición y borrado (con confirmación)."""
from datetime import date

from flask import Blueprint, abort, flash, redirect, render_template, request, url_for

from app import formato
from app.rutas.util import leer
from app.servicios import donaciones, donantes

bp = Blueprint("donaciones", __name__, url_prefix="/donaciones")

CAMPOS = ("donante_id", "fecha", "importe", "forma_pago")


def _entero_o_none(texto):
    """'12' -> 12; cualquier otra cosa -> None (los parámetros de la URL no son de fiar)."""
    return int(texto) if texto and texto.isdigit() else None


def _opciones_donantes():
    """Pares (id, nombre) para los desplegables de donante."""
    return [(d["id"], d["nombre"]) for d in donantes.listar()]


@bp.route("/")
def listado():
    """Listado filtrable con `?donante=<id>&anio=<aaaa>`; muestra también el total filtrado."""
    donante_id = _entero_o_none(request.args.get("donante"))
    anio = request.args.get("anio", "")
    anio = anio if anio.isdigit() and len(anio) == 4 else ""  # año inválido = sin filtro
    lista = donaciones.listar(donante_id, anio or None)
    return render_template("donaciones/listado.html", donaciones=lista, total=donaciones.total_centimos(lista),
                           opciones_donantes=_opciones_donantes(),
                           opciones_anios=[(a, a) for a in donaciones.anios()],
                           filtro_donante=donante_id, filtro_anio=anio)


def _formulario(datos, errores, donacion):
    """Pinta el formulario (alta o edición) con los datos y errores indicados."""
    return render_template("donaciones/formulario.html", datos=datos, errores=errores, donacion=donacion,
                           opciones_donantes=_opciones_donantes(), formas=donaciones.FORMAS_PAGO,
                           hoy=date.today().isoformat())  # `hoy` es el máximo del campo fecha


@bp.route("/nueva", methods=["GET", "POST"])
def nueva():
    """Alta de donación. Sin donantes no se puede registrar: se redirige a crear uno."""
    if not donantes.listar():
        flash("Primero debes dar de alta un donante.", "info")
        return redirect(url_for("donantes.nuevo"))
    # `?donante=<id>` permite preseleccionar el donante desde su listado.
    datos = {"donante_id": request.args.get("donante", ""), "fecha": date.today().isoformat(),
             "importe": "", "forma_pago": ""}
    errores = {}
    if request.method == "POST":
        datos = leer(*CAMPOS)
        errores, importe = donaciones.validar(datos)
        if not errores:
            donaciones.crear(datos, importe)
            flash("Donación registrada.", "exito")
            return redirect(url_for("donaciones.listado"))
    return _formulario(datos, errores, None)


@bp.route("/<int:donacion_id>/editar", methods=["GET", "POST"])
def editar(donacion_id):
    """Edición de una donación existente."""
    donacion = donaciones.obtener(donacion_id) or abort(404)
    datos = {"donante_id": str(donacion["donante_id"]), "fecha": donacion["fecha"],
             "importe": formato.importe_a_texto(donacion["importe_cent"]), "forma_pago": donacion["forma_pago"]}
    errores = {}
    if request.method == "POST":
        datos = leer(*CAMPOS)
        errores, importe = donaciones.validar(datos)
        if not errores:
            donaciones.actualizar(donacion_id, datos, importe)
            flash("Donación actualizada.", "exito")
            return redirect(url_for("donaciones.listado"))
    return _formulario(datos, errores, donacion)


@bp.route("/<int:donacion_id>/borrar", methods=["GET", "POST"])
def borrar(donacion_id):
    """GET muestra la confirmación; POST elimina la donación."""
    donacion = donaciones.obtener(donacion_id) or abort(404)
    if request.method == "POST":
        donaciones.eliminar(donacion_id)
        flash("Donación eliminada.", "exito")
        return redirect(url_for("donaciones.listado"))
    objeto = f"{formato.fecha(donacion['fecha'])} · {formato.euros(donacion['importe_cent'])} · {donacion['donante_nombre']}"
    return render_template("confirmar.html", titulo="Eliminar donación", objeto=objeto,
                           volver=url_for("donaciones.listado"))
