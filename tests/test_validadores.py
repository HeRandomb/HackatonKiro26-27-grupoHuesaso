"""Pruebas unitarias de validadores (NIF/NIE/CIF, CP, fecha) y de formato (importes, fechas, euros)."""
import pytest

from app import formato, validadores


@pytest.mark.parametrize("nif,esperado", [
    ("12345678Z", "DNI"), ("12345678-z", "DNI"), ("12345678A", None),
    ("X1234567L", "NIE"), ("Y7654321G", "NIE"), ("Z0000001Y", "NIE"), ("X1234567A", None),
    ("G28123453", "CIF"), ("B76543214", "CIF"), ("A12345674", "CIF"),
    ("Q2826000H", "CIF"), ("Q28260008", None), ("Q2826000A", None), ("G28123454", None),
    ("", None), ("123", None), ("ABCDEFGHI", None),
])
def test_tipo_nif(nif, esperado):
    assert validadores.tipo_nif(nif) == esperado


def test_cp():
    assert validadores.cp_valido("28001")
    assert not validadores.cp_valido("2800")
    assert not validadores.cp_valido("2800a")


def test_fecha_valida():
    assert validadores.fecha_valida("2025-02-28")
    assert validadores.fecha_valida("2025-02-30") is None
    assert validadores.fecha_valida("28/02/2025") is None


@pytest.mark.parametrize("texto,esperado", [
    ("12,50", 1250), ("10", 1000), ("0.1", 10), ("1,5", 150), ("0,00", 0),
    ("abc", None), ("1,234", None), ("-5", None), ("", None), ("1.234,50", None),
])
def test_parsear_importe(texto, esperado):
    assert formato.parsear_importe(texto) == esperado


def test_formato_local():
    assert formato.euros(123456) == "1.234,56 €"
    assert formato.euros(5) == "0,05 €"
    assert formato.fecha("2025-06-01") == "01/06/2025"
    assert formato.fecha_larga("2025-06-01") == "1 de junio de 2025"
    assert formato.nif_parcial("12345678Z") == "1234****Z"
    assert formato.importe_a_texto(12050) == "120,50"
