"""Utilidades comunes a las rutas."""
from flask import request


def leer(*campos):
    """Lee los campos de texto indicados del formulario, sin espacios sobrantes.

    Siempre devuelve todas las claves (cadena vacía si falta), así que el resto
    del código no necesita comprobar si existen.
    """
    return {c: request.form.get(c, "").strip() for c in campos}
