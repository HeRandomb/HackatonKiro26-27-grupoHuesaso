"""Carga datos 100 % sintéticos (nombres, NIF y domicilios inventados).

Uso:  python scripts/seed.py            (falla si ya hay datos)
      python scripts/seed.py --reset    (borra los datos actuales y carga el ejemplo)
"""
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app, validadores  # noqa: E402
from app.db import get_db  # noqa: E402

LETRAS_DNI = validadores.LETRAS_DNI


def dni_sintetico(numero):
    """Número de 8 dígitos -> DNI con letra de control correcta (documento inventado)."""
    return f"{numero:08d}{LETRAS_DNI[numero % 23]}"


def nie_sintetico(prefijo, numero):
    return f"{prefijo}{numero:07d}{LETRAS_DNI[('XYZ'.index(prefijo) * 10**7 + numero) % 23]}"


def cif_sintetico(letra, digitos):
    """Letra de entidad + 7 dígitos -> CIF con control correcto (documento inventado)."""
    c = validadores._control_cif(digitos)
    control = validadores.CONTROL_CIF[c] if letra in "PQRSNW" else str(c)
    return f"{letra}{digitos}{control}"


ENTIDAD = {"denominacion": "Asociación Ejemplo Solidaria (ficticia)", "nif": cif_sintetico("G", "2812345"),
           "ley49": 1, "domicilio": "Calle de la Esperanza 12, 28000 Madrid"}

DONANTES = [
    ("F", "Ana Pérez Gómez", dni_sintetico(12345678), "Calle Mayor 1, 2ºA", "28001", "Madrid", "Madrid"),
    ("F", "Luis García Ruiz", dni_sintetico(87654321), "Avenida del Mar 45", "46001", "Valencia", "Valencia"),
    ("F", "Mary Johnson", nie_sintetico("X", 1234567), "Calle Sol 8", "29001", "Málaga", "Málaga"),
    ("J", "Panadería La Espiga S.L. (ficticia)", cif_sintetico("B", "7654321"), "Polígono Norte, nave 3", "08001", "Barcelona", "Barcelona"),
    ("J", "Fundación Luz Azul (ficticia)", cif_sintetico("G", "9876543"), "Plaza Nueva 5", "41001", "Sevilla", "Sevilla"),
]

# (índice de donante, fecha, importe en céntimos, forma de pago)
DONACIONES = [
    (0, "2024-02-10", 5000, "transferencia"), (0, "2025-02-10", 6000, "domiciliacion"),
    (0, "2025-06-01", 12050, "tarjeta"), (1, "2025-03-15", 3000, "efectivo"),
    (1, "2024-05-05", 2500, "tarjeta"), (2, "2025-11-20", 20000, "transferencia"),
    (3, "2025-12-01", 150000, "transferencia"), (4, "2024-12-15", 80075, "otro"),
]


def cargar():
    db = get_db()
    ids = []
    db.execute("INSERT INTO entidad (id, denominacion, nif, ley49, domicilio) VALUES (1, :denominacion, :nif, :ley49, :domicilio)", ENTIDAD)
    for tipo, nombre, nif, calle, cp, municipio, provincia in DONANTES:
        cur = db.execute(
            """INSERT INTO donante (tipo, nombre, nif, calle, cp, municipio, provincia, consentimiento_fecha, politica_version)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'borrador-1')""",
            (tipo, nombre, nif, calle, cp, municipio, provincia, date.today().isoformat()))
        ids.append(cur.lastrowid)
    for indice, fecha, importe, forma in DONACIONES:
        db.execute("INSERT INTO donacion (donante_id, fecha, importe_cent, forma_pago) VALUES (?, ?, ?, ?)",
                   (ids[indice], fecha, importe, forma))
    db.commit()


def main():
    app = create_app()
    with app.app_context():
        db = get_db()
        hay_datos = db.execute("SELECT (SELECT COUNT(*) FROM donante) + (SELECT COUNT(*) FROM entidad) AS n").fetchone()["n"]
        if hay_datos and "--reset" not in sys.argv:
            print("La base de datos ya tiene datos. Usa --reset para sustituirlos.")
            return 1
        for tabla in ("donacion", "donante", "entidad"):
            db.execute(f"DELETE FROM {tabla}")
        cargar()
    print(f"Datos de ejemplo cargados: {len(DONANTES)} donantes y {len(DONACIONES)} donaciones.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
