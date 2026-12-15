"""Pruebas de la Fase 1: entidad, donantes, donaciones, certificado y seguridad."""
from datetime import date, timedelta

from app.servicios import donantes as srv_donantes
from conftest import DONANTE_OK

ENTIDAD_OK = {"denominacion": "ONG Ejemplo", "nif": "G28123453", "domicilio": "Calle Esperanza 12, 28000 Madrid", "ley49": "on"}


SIN_LEY49 = {k: v for k, v in ENTIDAD_OK.items() if k != "ley49"}  # casilla sin marcar: no se envía


def texto(resp):
    return resp.get_data(as_text=True)


# ---------- Entidad
def test_entidad_nif_invalido_no_guarda(cliente):
    r = cliente.post("/entidad/", {**ENTIDAD_OK, "nif": "G28123450"})
    assert r.status_code == 200 and 'id="nif-error"' in texto(r) and "no es válido" in texto(r)
    assert "ONG Ejemplo" not in texto(cliente.get("/entidad/"))


def test_entidad_obligatorios(cliente):
    r = cliente.post("/entidad/", {})
    assert texto(r).count('class="error"') >= 3 and 'role="alert"' in texto(r)


def test_entidad_registro_unico_se_sobrescribe(cliente, app):
    cliente.post("/entidad/", ENTIDAD_OK)
    cliente.post("/entidad/", {**ENTIDAD_OK, "denominacion": "Otra"})
    with app.app_context():
        from app.db import get_db
        filas = get_db().execute("SELECT * FROM entidad").fetchall()
    assert len(filas) == 1 and filas[0]["denominacion"] == "Otra"


# ---------- Donantes
def test_entidad_sin_ley49_no_guarda(cliente):
    """Sin marcar la Ley 49/2002 el formulario no se guarda y avisa junto a la casilla."""
    r = cliente.post("/entidad/", SIN_LEY49)
    assert r.status_code == 200 and 'id="ley49-error"' in texto(r) and "Ley 49/2002" in texto(r)
    assert "ONG Ejemplo" not in texto(cliente.get("/entidad/"))
    assert 'id="ley49" name="ley49" required' in texto(cliente.get("/entidad/")), "también se exige en el navegador"
    assert cliente.post("/entidad/", ENTIDAD_OK).status_code == 302


def test_donante_alta_valida(con_entidad):
    r = con_entidad.post("/donantes/nuevo", DONANTE_OK, follow_redirects=True)
    assert "Donante creado" in texto(r) and "Ana Pérez" in texto(r)
    assert "12345678Z" not in texto(r) and "1234****Z" in texto(r), "NIF oculto parcialmente en listado"


def test_donante_sin_consentimiento(cliente):
    datos = {k: v for k, v in DONANTE_OK.items() if k != "consentimiento"}
    r = cliente.post("/donantes/nuevo", datos)
    assert 'id="consentimiento-error"' in texto(r)
    assert "Ana Pérez" not in texto(cliente.get("/donantes/"))


def test_donante_formulario_casilla_sin_marcar(cliente):
    html = texto(cliente.get("/donantes/nuevo"))
    assert 'id="consentimiento"' in html and "checked" not in html.split('id="consentimiento"')[1].split(">")[0]


def test_donante_nif_y_cp_invalidos(cliente):
    r = cliente.post("/donantes/nuevo", {**DONANTE_OK, "nif": "12345678A", "cp": "123"})
    assert 'id="nif-error"' in texto(r) and 'id="cp-error"' in texto(r)


def test_donante_tipo_y_documento(cliente):
    r = cliente.post("/donantes/nuevo", {**DONANTE_OK, "tipo": "J"})
    assert "persona jurídica debe tener un CIF" in texto(r)
    r = cliente.post("/donantes/nuevo", {**DONANTE_OK, "nif": "B76543214"})
    assert "persona física debe tener DNI o NIE" in texto(r)
    r = cliente.post("/donantes/nuevo", {**DONANTE_OK, "tipo": "J", "nif": "B76543214"}, follow_redirects=True)
    assert "Donante creado" in texto(r)


def test_donante_nif_duplicado(con_donante):
    r = con_donante.post("/donantes/nuevo", {**DONANTE_OK, "nombre": "Otra"})
    assert "Ya existe un donante" in texto(r)


def test_donante_editar(con_donante):
    assert "Ana Pérez" in texto(con_donante.get("/donantes/1/editar"))
    r = con_donante.post("/donantes/1/editar", {**DONANTE_OK, "nombre": "Ana Editada"}, follow_redirects=True)
    assert "Ana Editada" in texto(r)


def test_donante_borrar_y_proteccion(con_donante):
    con_donante.post("/donaciones/nueva", {"donante_id": "1", "fecha": "2025-01-10", "importe": "10", "forma_pago": "tarjeta"})
    r = con_donante.post("/donantes/1/borrar", follow_redirects=True)
    assert "tiene donaciones" in texto(r) and "Ana Pérez" in texto(r)
    con_donante.post("/donaciones/1/borrar")
    r = con_donante.post("/donantes/1/borrar", follow_redirects=True)
    assert "Donante eliminado" in texto(r)


def test_escapa_html(con_entidad):
    con_entidad.post("/donantes/nuevo", {**DONANTE_OK, "nombre": "<img src=x onerror=alert(1)>"})
    html = texto(con_entidad.get("/donantes/"))
    assert "<img src=x" not in html and "&lt;img" in html


# ---------- Donaciones
def alta(c, **kw):
    datos = {"donante_id": "1", "fecha": "2025-01-15", "importe": "25,50", "forma_pago": "tarjeta"} | kw
    return c.post("/donaciones/nueva", datos)


def test_donacion_alta_y_centimos(con_donante, app):
    r = alta(con_donante)
    assert r.status_code == 302
    with app.app_context():
        from app.db import get_db
        assert get_db().execute("SELECT importe_cent FROM donacion").fetchone()[0] == 2550
    assert "25,50 €" in texto(con_donante.get("/donaciones/"))


def test_donacion_importes_invalidos(con_donante):
    for importe in ("0", "0,00", "-5", "abc", "", "1,234"):
        r = alta(con_donante, importe=importe)
        assert r.status_code == 200 and 'id="importe-error"' in texto(r), importe


def test_donacion_fecha_futura_y_obligatorios(con_donante):
    futura = (date.today() + timedelta(days=2)).isoformat()
    r = alta(con_donante, fecha=futura, donante_id="", forma_pago="")
    html = texto(r)
    assert all(f'id="{c}-error"' in html for c in ("fecha", "donante_id", "forma_pago"))


def test_donacion_formas_de_pago(con_donante):
    for forma in ("transferencia", "tarjeta", "efectivo", "domiciliacion", "otro"):
        assert alta(con_donante, forma_pago=forma).status_code == 302
    assert alta(con_donante, forma_pago="bitcoin").status_code == 200


def test_donacion_filtros_y_total(con_donante):
    con_donante.post("/donantes/nuevo", {**DONANTE_OK, "nombre": "Luis", "nif": "87654321X"})
    alta(con_donante, fecha="2024-05-05", importe="10")
    alta(con_donante, fecha="2025-02-10", importe="60")
    alta(con_donante, fecha="2025-06-01", importe="120,50")
    alta(con_donante, donante_id="2", fecha="2025-03-15", importe="30")
    todo = texto(con_donante.get("/donaciones/"))
    assert "220,50 €" in todo
    assert "180,50 €" in texto(con_donante.get("/donaciones/?donante=1&anio=2025"))
    assert "30,00 €" in texto(con_donante.get("/donaciones/?donante=2"))
    assert "No hay donaciones" in texto(con_donante.get("/donaciones/?anio=1999"))
    assert "Total" in todo


def test_donacion_total_sin_error_de_coma_flotante(con_donante):
    alta(con_donante, importe="0,10")
    alta(con_donante, importe="0,20")
    assert "0,30 €" in texto(con_donante.get("/donaciones/"))


def test_donacion_editar_y_borrar(con_donante):
    alta(con_donante)
    assert 'value="25,50"' in texto(con_donante.get("/donaciones/1/editar"))
    con_donante.post("/donaciones/1/editar", {"donante_id": "1", "fecha": "2025-01-15", "importe": "99,99", "forma_pago": "otro"})
    assert "99,99 €" in texto(con_donante.get("/donaciones/"))
    con_donante.post("/donaciones/1/borrar")
    assert "No hay donaciones" in texto(con_donante.get("/donaciones/"))


# ---------- Certificado
def test_certificado_contenido_art24(con_donante):
    alta(con_donante, fecha="2025-06-01", importe="120,50", forma_pago="tarjeta")
    html = texto(con_donante.get("/certificados/1?lugar=Madrid&fecha=2026-01-05"))
    for esperado in ("G28123453", "ONG Ejemplo", "12345678Z", "Ana Pérez", "Calle Mayor 1", "28001",
                     "entidades beneficiarias del mecenazgo", "artículo 16 de la Ley 49/2002",
                     "120,50 €", "1 de junio de 2025", "irrevocable", "Firma y sello",
                     "en Madrid, a 5 de enero de 2026", 'data-accion="imprimir"', "Imprimir"):
        assert esperado in html, esperado
    assert "{{" not in html


def test_certificado_bloqueado_sin_ley49(con_donante, app):
    """El formulario ya no permite guardar sin Ley 49/2002, pero se protege también un dato antiguo en la BD."""
    alta(con_donante)
    with app.app_context():
        from app.db import get_db
        get_db().execute("UPDATE entidad SET ley49 = 0")
        get_db().commit()
    r = con_donante.get("/certificados/1")
    assert r.status_code == 409 and "Ley 49/2002" in texto(r) and "mecenazgo" not in texto(r)


def test_certificado_inexistente(con_donante):
    assert con_donante.get("/certificados/99").status_code == 404


def test_certificado_escapa_datos(con_entidad):
    con_entidad.post("/donantes/nuevo", {**DONANTE_OK, "nombre": '<b id="xss">Hack</b>'})
    con_entidad.post("/donaciones/nueva", {"donante_id": "1", "fecha": "2025-01-15", "importe": "5", "forma_pago": "otro"})
    html = texto(con_entidad.get("/certificados/1?lugar=%3Cscript%3E"))
    assert '<b id="xss">' not in html and "<script>" not in html


def test_certificado_css_a4_y_print():
    from pathlib import Path
    css = (Path(__file__).resolve().parent.parent / "app/static/css/estilos.css").read_text(encoding="utf-8")
    assert "@page { size: A4" in css and "@media print" in css


# ---------- Seguridad y estructura
def test_csrf_rechaza_post_sin_token(cliente):
    assert cliente.post("/entidad/", ENTIDAD_OK, csrf=False).status_code == 400


def test_cabeceras_seguras(cliente):
    h = cliente.get("/entidad/").headers
    assert "script-src 'self'" in h["Content-Security-Policy"] and h["X-Content-Type-Options"] == "nosniff"


def test_paginas_con_estructura_accesible(con_donante):
    alta(con_donante)
    for url in ("/entidad/", "/donantes/", "/donantes/nuevo", "/donaciones/", "/donaciones/nueva",
                "/certificados/1", "/aviso-legal", "/privacidad"):
        html = texto(con_donante.get(url))
        assert '<html lang="es">' in html, url
        assert html.count("<h1") == 1, url
        assert 'href="#contenido"' in html and "<main" in html and "<header" in html and "<footer" in html, url
        assert "/aviso-legal" in html and "/privacidad" in html, url
        assert "<title>" in html


def test_formularios_tienen_label_para_cada_campo(con_donante):
    import re
    for url in ("/entidad/", "/donantes/nuevo", "/donaciones/nueva"):
        html = texto(con_donante.get(url))
        ids = re.findall(r'<(?:input|select)[^>]*\bid="([^"]+)"', html)
        ids = [i for i in ids]
        assert ids
        for i in ids:
            assert f'for="{i}"' in html, (url, i)


def test_tablas_con_caption_y_scope(con_donante):
    alta(con_donante)
    for url in ("/donantes/", "/donaciones/"):
        html = texto(con_donante.get(url))
        assert "<caption>" in html and 'scope="col"' in html


def test_seed_genera_nif_validos(tmp_path):
    import importlib.util
    from pathlib import Path
    spec = importlib.util.spec_from_file_location("seed", Path(__file__).resolve().parent.parent / "scripts/seed.py")
    seed = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(seed)
    from app import validadores
    assert validadores.tipo_nif(seed.ENTIDAD["nif"]) == "CIF"
    for tipo, _n, nif, *_ in seed.DONANTES:
        esperado = {'F': ('DNI', 'NIE'), 'J': ('CIF',)}[tipo]
        assert validadores.tipo_nif(nif) in esperado


def test_paginas_enlazan_css_y_js_existentes(con_donante):
    """Cada página debe enlazar hojas de estilo y scripts que el servidor sirve (regresión de «sin estilos»)."""
    import re
    for url in ("/entidad/", "/donantes/", "/donaciones/", "/privacidad"):
        html = texto(con_donante.get(url))
        assert html.startswith("<!DOCTYPE html>"), "nada antes del doctype"
        recursos = re.findall(r'(?:href|src)="(/static/[^"]+)"', html)
        assert "/static/css/tokens.css" in recursos and "/static/css/estilos.css" in recursos, url
        for recurso in recursos:
            r = con_donante.get(recurso)
            assert r.status_code == 200, recurso
            if recurso.endswith(".css"):
                assert r.mimetype == "text/css", recurso
