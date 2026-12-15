"""Pruebas unitarias del servicio app.servicios.entidad."""
from app.servicios import entidad

OK = {"denominacion": "ONG Ejemplo", "nif": "G28123453", "ley49": True,
      "domicilio": "Calle Esperanza 12, 28000 Madrid"}


def test_obtener_sin_ficha_devuelve_none(app):
    with app.app_context():
        assert entidad.obtener() is None


def test_validar_correcto(app):
    assert entidad.validar(OK) == {}


def test_validar_obligatorios(app):
    errores = entidad.validar({"denominacion": "", "nif": "", "ley49": False, "domicilio": ""})
    assert set(errores) == {"denominacion", "nif", "domicilio", "ley49"}


def test_validar_exige_ley49(app):
    assert set(entidad.validar({**OK, "ley49": False})) == {"ley49"}


def test_validar_nif_invalido(app):
    assert "nif" in entidad.validar({**OK, "nif": "G28123450"})


def test_guardar_crea_y_actualiza_fila_unica(app):
    with app.app_context():
        entidad.guardar(OK)
        entidad.guardar({**OK, "denominacion": "Otra", "ley49": False})
        from app.db import get_db
        assert get_db().execute("SELECT COUNT(*) FROM entidad").fetchone()[0] == 1
        ficha = entidad.obtener()
        assert ficha["id"] == 1
        assert ficha["denominacion"] == "Otra"
        assert ficha["ley49"] == 0
