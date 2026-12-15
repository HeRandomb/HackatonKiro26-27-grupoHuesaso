"""Servicio de donantes: reglas de validación y acceso a datos (CRUD)."""
from datetime import date

from app import validadores
from app.db import get_db

# Versión de la política de privacidad que acepta el donante al darse de alta.
POLITICA_VERSION = "borrador-1"


def listar():
    """Todos los donantes ordenados por nombre (sin distinguir mayúsculas)."""
    return get_db().execute("SELECT * FROM donante ORDER BY nombre COLLATE NOCASE").fetchall()


def obtener(donante_id):
    """Un donante por id, o None."""
    return get_db().execute("SELECT * FROM donante WHERE id = ?", (donante_id,)).fetchone()


def contar_donaciones(donante_id):
    """Número de donaciones asociadas (se usa para impedir borrados)."""
    fila = get_db().execute("SELECT COUNT(*) AS n FROM donacion WHERE donante_id = ?", (donante_id,)).fetchone()
    return fila["n"]


def validar(datos, donante_id=None, requiere_consentimiento=False):
    """Valida el formulario. Devuelve {campo: mensaje}; vacío si todo es correcto.

    `donante_id` es el donante que se edita (para que su propio NIF no cuente
    como duplicado). `requiere_consentimiento` es True solo en el alta.
    """
    errores = {}
    if datos["tipo"] not in ("F", "J"):
        errores["tipo"] = "Selecciona el tipo de persona."
    if not datos["nombre"]:
        errores["nombre"] = "La razón social es obligatoria." if datos["tipo"] == "J" else "El nombre y apellidos son obligatorios."
    errores.update(_validar_nif(datos, donante_id))
    for campo, mensaje in (("calle", "La calle es obligatoria."), ("municipio", "El municipio es obligatorio."),
                           ("provincia", "La provincia es obligatoria.")):
        if not datos[campo]:
            errores[campo] = mensaje
    if not validadores.cp_valido(datos["cp"]):
        errores["cp"] = "El código postal debe tener 5 dígitos."
    if requiere_consentimiento and not datos.get("consentimiento"):
        errores["consentimiento"] = "Debes marcar la casilla de información y consentimiento."
    return errores


def _validar_nif(datos, donante_id):
    """Valida el NIF: formato y control, coherencia con el tipo de persona y unicidad."""
    tipo = validadores.tipo_nif(datos["nif"])
    if not datos["nif"]:
        return {"nif": "El NIF es obligatorio."}
    if tipo is None:
        return {"nif": "El NIF/NIE/CIF no es válido. Revisa la letra o el dígito de control."}
    # Persona jurídica -> CIF; persona física -> DNI o NIE.
    if datos["tipo"] == "J" and tipo != "CIF":
        return {"nif": "Una persona jurídica debe tener un CIF."}
    if datos["tipo"] == "F" and tipo == "CIF":
        return {"nif": "Una persona física debe tener DNI o NIE."}
    existente = get_db().execute("SELECT id FROM donante WHERE nif = ?", (datos["nif"],)).fetchone()
    if existente and existente["id"] != donante_id:
        return {"nif": "Ya existe un donante con ese NIF."}
    return {}


def crear(datos):
    """Inserta un donante y registra la fecha del consentimiento y la versión de la política."""
    db = get_db()
    cur = db.execute(
        """INSERT INTO donante (tipo, nombre, nif, calle, cp, municipio, provincia, consentimiento_fecha, politica_version)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (datos["tipo"], datos["nombre"], datos["nif"], datos["calle"], datos["cp"], datos["municipio"],
         datos["provincia"], date.today().isoformat(), POLITICA_VERSION),
    )
    db.commit()
    return cur.lastrowid


def actualizar(donante_id, datos):
    """Actualiza los datos de un donante (no toca el consentimiento original)."""
    db = get_db()
    db.execute(
        "UPDATE donante SET tipo=?, nombre=?, nif=?, calle=?, cp=?, municipio=?, provincia=? WHERE id=?",
        (datos["tipo"], datos["nombre"], datos["nif"], datos["calle"], datos["cp"], datos["municipio"],
         datos["provincia"], donante_id),
    )
    db.commit()


def borrar(donante_id):
    """Elimina un donante. Devuelve False (sin borrar) si tiene donaciones, para no perder historial."""
    if contar_donaciones(donante_id):
        return False
    db = get_db()
    db.execute("DELETE FROM donante WHERE id = ?", (donante_id,))
    db.commit()
    return True
