"""Acceso a SQLite con `sqlite3` (sin ORM, para mantenerlo simple).

Se abre una conexión por petición y se guarda en `flask.g`; se cierra sola al
terminar la petición (ver `create_app`). Todas las consultas SQL del proyecto
usan parámetros (`?`) para evitar inyección SQL.
"""
import sqlite3

from flask import current_app, g


def get_db():
    """Devuelve la conexión de la petición actual, creándola si hace falta."""
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE"])
        g.db.row_factory = sqlite3.Row            # permite fila["columna"]
        g.db.execute("PRAGMA foreign_keys = ON")  # SQLite lo desactiva por defecto
    return g.db


def cerrar_db(_error=None):
    """Cierra la conexión al terminar la petición (gancho `teardown_appcontext`)."""
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    """Crea las tablas si no existen (`schema.sql` usa CREATE ... IF NOT EXISTS)."""
    with current_app.open_resource("schema.sql") as f:
        get_db().executescript(f.read().decode("utf-8"))
