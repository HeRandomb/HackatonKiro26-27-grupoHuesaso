"""Formato local (es-ES) y conversión de importes.

Los importes son céntimos enteros dentro de la aplicación; `Decimal` se usa solo
para convertir con exactitud. Nunca se usa `float`.
"""
import re
from datetime import date
from decimal import Decimal, InvalidOperation

MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
         "agosto", "septiembre", "octubre", "noviembre", "diciembre"]


def euros(centimos):
    """Céntimos -> texto con formato español: 1234567 -> '12.345,67 €'."""
    texto = f"{Decimal(centimos) / 100:,.2f}"  # '12,345.67' (formato inglés)
    # Se intercambian separadores usando '_' como comodín temporal.
    return texto.replace(",", "_").replace(".", ",").replace("_", ".") + " €"


def fecha(iso):
    """Fecha ISO -> dd/mm/aaaa: '2025-06-01' -> '01/06/2025'."""
    d = date.fromisoformat(iso)
    return f"{d.day:02d}/{d.month:02d}/{d.year}"


def fecha_larga(iso):
    """Fecha ISO -> texto largo: '2025-06-01' -> '1 de junio de 2025'."""
    d = date.fromisoformat(iso)
    return f"{d.day} de {MESES[d.month - 1]} de {d.year}"


def importe_a_texto(centimos):
    """Céntimos -> texto editable en formularios: 12050 -> '120,50'."""
    return f"{Decimal(centimos) / 100:.2f}".replace(".", ",")


def parsear_importe(texto):
    """Texto del usuario -> céntimos (int), o None si no es un importe válido.

    Acepta '12', '12,5' o '12.50' (máximo 2 decimales). No admite separador de
    miles ni signos. Un importe de 0 devuelve 0 (el llamador exige > 0).
    """
    limpio = (texto or "").strip().replace(" ", "")
    if not re.fullmatch(r"\d+([.,]\d{1,2})?", limpio):
        return None
    try:
        valor = Decimal(limpio.replace(",", "."))
    except InvalidOperation:
        return None
    return int(valor * 100)


def nif_parcial(nif):
    """Oculta parcialmente el NIF en los listados: '12345678Z' -> '1234****Z'."""
    if not nif or len(nif) < 6:
        return nif
    return nif[:4] + "*" * (len(nif) - 5) + nif[-1]
