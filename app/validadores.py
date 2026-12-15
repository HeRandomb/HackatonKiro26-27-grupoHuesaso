"""Validadores puros: sin Flask ni base de datos, fáciles de probar.

Reglas de los documentos de identificación españoles:
- DNI: 8 dígitos + letra. La letra es `LETRAS_DNI[numero % 23]`.
- NIE: X, Y o Z + 7 dígitos + letra. X/Y/Z equivalen a 0/1/2 y luego se aplica la regla del DNI.
- CIF: letra de tipo de entidad + 7 dígitos + carácter de control (dígito o letra según el tipo).
"""
import re
from datetime import date

LETRAS_DNI = "TRWAGMYFPDXBNJZSQVHLCKE"
CONTROL_CIF = "JABCDEFGHI"  # letra de control del CIF para los valores 0..9


def normalizar_nif(valor):
    """Mayúsculas y sin espacios, puntos ni guiones: ' 12.345.678-z ' -> '12345678Z'."""
    return re.sub(r"[\s.\-]", "", valor or "").upper()


def _control_cif(digitos):
    """Calcula el control (0-9) de los 7 dígitos centrales de un CIF.

    Se suman los dígitos en posiciones pares tal cual y los de posiciones
    impares duplicados (sumando las cifras del resultado). El control es lo que
    falta para llegar a la decena siguiente.
    """
    suma = 0
    for i, c in enumerate(digitos):
        n = int(c)
        if i % 2 == 0:  # 1.ª, 3.ª, 5.ª y 7.ª posición (índices 0, 2, 4, 6): se duplican
            n *= 2
            n = n // 10 + n % 10
        suma += n
    return (10 - suma % 10) % 10


def tipo_nif(valor):
    """Devuelve 'DNI', 'NIE' o 'CIF' si el documento es válido; si no, None.

    Comprueba el formato y también la letra o dígito de control.
    """
    nif = normalizar_nif(valor)
    if re.fullmatch(r"\d{8}[A-Z]", nif):
        return "DNI" if LETRAS_DNI[int(nif[:8]) % 23] == nif[8] else None
    if re.fullmatch(r"[XYZ]\d{7}[A-Z]", nif):
        # X/Y/Z se sustituyen por 0/1/2 delante de los 7 dígitos.
        numero = "XYZ".index(nif[0]) * 10**7 + int(nif[1:8])
        return "NIE" if LETRAS_DNI[numero % 23] == nif[8] else None
    if re.fullmatch(r"[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]", nif):
        c = _control_cif(nif[1:8])
        letra, digito = CONTROL_CIF[c], str(c)
        if nif[0] in "PQRSNW":    # estos tipos exigen letra de control
            valido = nif[8] == letra
        elif nif[0] in "ABEH":    # estos tipos exigen dígito de control
            valido = nif[8] == digito
        else:                     # el resto admite cualquiera de los dos
            valido = nif[8] in (letra, digito)
        return "CIF" if valido else None
    return None


def cp_valido(valor):
    """Código postal español: exactamente 5 dígitos."""
    return bool(re.fullmatch(r"\d{5}", (valor or "").strip()))


def fecha_valida(texto):
    """Devuelve un `date` si el texto es una fecha ISO (AAAA-MM-DD) real; si no, None."""
    try:
        return date.fromisoformat(texto or "")
    except ValueError:
        return None
