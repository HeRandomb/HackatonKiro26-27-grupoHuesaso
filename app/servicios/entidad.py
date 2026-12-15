"""Servicio de la ficha de la entidad (registro único, siempre id = 1)."""
from app import validadores
from app.db import get_db


def obtener():
    """Devuelve la ficha de la entidad, o None si aún no se ha creado."""
    return get_db().execute("SELECT * FROM entidad WHERE id = 1").fetchone()


def validar(datos):
    """Valida los datos del formulario. Devuelve {campo: mensaje}; vacío si todo es correcto."""
    errores = {}
    if not datos["denominacion"]:
        errores["denominacion"] = "La denominación es obligatoria."
    if not datos["nif"]:
        errores["nif"] = "El NIF es obligatorio."
    elif validadores.tipo_nif(datos["nif"]) is None:
        errores["nif"] = "El NIF no es válido. Revisa la letra o el dígito de control."
    if not datos["domicilio"]:
        errores["domicilio"] = "El domicilio es obligatorio."
    # Sin acogerse a la Ley 49/2002 la entidad no puede emitir certificados: se exige marcarla.
    if not datos["ley49"]:
        errores["ley49"] = "Debes marcar que la entidad está acogida al régimen fiscal de la Ley 49/2002."
    return errores


def guardar(datos):
    """Crea la ficha o actualiza la existente (upsert sobre la fila única id = 1)."""
    db = get_db()
    db.execute(
        """INSERT INTO entidad (id, denominacion, nif, ley49, domicilio) VALUES (1, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET denominacion = excluded.denominacion, nif = excluded.nif,
           ley49 = excluded.ley49, domicilio = excluded.domicilio""",
        (datos["denominacion"], datos["nif"], int(datos["ley49"]), datos["domicilio"]),
    )
    db.commit()
