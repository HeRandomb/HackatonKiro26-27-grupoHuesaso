"""Servicio de donaciones en dinero: validación y acceso a datos."""
from datetime import date

from app import formato, validadores
from app.db import get_db

# Clave guardada en la base de datos -> texto que ve el usuario.
FORMAS_PAGO = {
    "transferencia": "Transferencia",
    "tarjeta": "Tarjeta",
    "efectivo": "Efectivo",
    "domiciliacion": "Domiciliación",
    "otro": "Otro",
}

# Consulta base: cada donación con el nombre y NIF de su donante.
_SELECT = """SELECT d.*, n.nombre AS donante_nombre, n.nif AS donante_nif
             FROM donacion d JOIN donante n ON n.id = d.donante_id"""


def listar(donante_id=None, anio=None):
    """Donaciones más recientes primero, con filtros opcionales por donante y año.

    El SQL se construye añadiendo condiciones fijas; los valores del usuario
    siempre viajan como parámetros (`?`), nunca concatenados.
    """
    sql, params = _SELECT + " WHERE 1=1", []
    if donante_id:
        sql += " AND d.donante_id = ?"
        params.append(donante_id)
    if anio:
        sql += " AND substr(d.fecha, 1, 4) = ?"  # el año son los 4 primeros caracteres de la fecha ISO
        params.append(str(anio))
    sql += " ORDER BY d.fecha DESC, d.id DESC"
    return get_db().execute(sql, params).fetchall()


def obtener(donacion_id):
    """Una donación (con datos básicos del donante) por id, o None."""
    return get_db().execute(_SELECT + " WHERE d.id = ?", (donacion_id,)).fetchone()


def anios():
    """Años con donaciones, del más reciente al más antiguo (para el filtro)."""
    filas = get_db().execute("SELECT DISTINCT substr(fecha, 1, 4) AS a FROM donacion ORDER BY a DESC").fetchall()
    return [f["a"] for f in filas]


def total_centimos(donaciones):
    """Suma exacta en céntimos enteros (sin errores de coma flotante)."""
    return sum(d["importe_cent"] for d in donaciones)


def validar(datos):
    """Valida el formulario. Devuelve (errores, importe_en_centimos).

    `errores` es {campo: mensaje}; `importe_en_centimos` solo es útil si no hay errores.
    """
    errores = {}
    # El donante debe existir de verdad (no basta con que el id sea un número).
    if not datos["donante_id"].isdigit() or get_db().execute(
            "SELECT 1 FROM donante WHERE id = ?", (datos["donante_id"],)).fetchone() is None:
        errores["donante_id"] = "Selecciona un donante."
    f = validadores.fecha_valida(datos["fecha"])
    if f is None:
        errores["fecha"] = "Indica una fecha válida."
    elif f > date.today():
        errores["fecha"] = "La fecha no puede ser futura."
    importe = formato.parsear_importe(datos["importe"])
    if importe is None:
        errores["importe"] = "Indica un importe numérico con hasta 2 decimales (ejemplo: 25,50)."
    elif importe <= 0:
        errores["importe"] = "El importe debe ser mayor que 0."
    if datos["forma_pago"] not in FORMAS_PAGO:
        errores["forma_pago"] = "Selecciona la forma de pago."
    return errores, importe


def crear(datos, importe_cent):
    """Inserta una donación ya validada y devuelve su id."""
    db = get_db()
    cur = db.execute("INSERT INTO donacion (donante_id, fecha, importe_cent, forma_pago) VALUES (?, ?, ?, ?)",
                     (int(datos["donante_id"]), datos["fecha"], importe_cent, datos["forma_pago"]))
    db.commit()
    return cur.lastrowid


def actualizar(donacion_id, datos, importe_cent):
    """Actualiza una donación ya validada."""
    db = get_db()
    db.execute("UPDATE donacion SET donante_id=?, fecha=?, importe_cent=?, forma_pago=? WHERE id=?",
               (int(datos["donante_id"]), datos["fecha"], importe_cent, datos["forma_pago"], donacion_id))
    db.commit()


def eliminar(donacion_id):
    """Elimina una donación."""
    db = get_db()
    db.execute("DELETE FROM donacion WHERE id = ?", (donacion_id,))
    db.commit()
