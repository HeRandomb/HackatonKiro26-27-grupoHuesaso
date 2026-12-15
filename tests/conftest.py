"""Fixtures compartidas por las pruebas.

Cada test usa una base de datos SQLite temporal, así que nunca toca datos reales.
"""
import sys
from pathlib import Path

import pytest

# Permite `from app import ...` ejecutando pytest desde cualquier carpeta.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app  # noqa: E402

TOKEN = "token-de-prueba"


class Cliente:
    """Cliente de pruebas que añade el token CSRF a cada POST.

    Para probar la protección CSRF, `post(..., csrf=False)` lo omite.
    """

    def __init__(self, client):
        self.client = client
        with client.session_transaction() as s:  # fija el token en la sesión
            s["csrf"] = TOKEN

    def get(self, url, **kw):
        return self.client.get(url, **kw)

    def post(self, url, data=None, csrf=True, **kw):
        datos = dict(data or {})
        if csrf:
            datos["csrf_token"] = TOKEN
        return self.client.post(url, data=datos, **kw)


@pytest.fixture
def app(tmp_path):
    """Aplicación con base de datos temporal."""
    return create_app({"TESTING": True, "DATABASE": str(tmp_path / "test.db"), "SECRET_KEY": "test"})


@pytest.fixture
def cliente(app):
    return Cliente(app.test_client())


@pytest.fixture
def con_entidad(cliente):
    """Cliente con la ficha de la entidad ya creada (acogida a la Ley 49/2002)."""
    cliente.post("/entidad/", {"denominacion": "ONG Ejemplo", "nif": "G28123453",
                               "domicilio": "Calle Esperanza 12, 28000 Madrid", "ley49": "on"})
    return cliente


# Datos válidos de un donante (persona física con DNI de ejemplo).
DONANTE_OK = {"tipo": "F", "nombre": "Ana Pérez", "nif": "12345678Z", "calle": "Calle Mayor 1",
              "cp": "28001", "municipio": "Madrid", "provincia": "Madrid", "consentimiento": "on"}


@pytest.fixture
def con_donante(con_entidad):
    """Cliente con entidad y un donante (id 1) ya creados."""
    con_entidad.post("/donantes/nuevo", DONANTE_OK)
    return con_entidad
