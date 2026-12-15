# Diseño

**Stack:** Flask + Jinja2 + `sqlite3`. Se evita ORM y Flask-WTF para reducir dependencias: CSRF propio (token en sesión) y validadores puros.

```
app/
  __init__.py        fábrica create_app, cabeceras de seguridad, filtros Jinja
  db.py  schema.sql  conexión por petición, init_db
  seguridad.py       CSRF, SECRET_KEY
  formato.py         euros, fecha, parseo de importes (Decimal), NIF enmascarado
  validadores.py     NIF/NIE/CIF, CP, fecha, importe
  servicios/         entidad, donantes, donaciones (SQL + reglas)
  rutas/             entidad, donantes, donaciones, certificados, legal
  plantillas/        base, componentes, legal/, certificados/
  static/css/        tokens.css (solo colores), estilos.css
  static/js/         app.js (imprimir, tema, validación cliente, escuchar)
config/              parámetros fiscales por ejercicio (Fase 3)
scripts/seed.py      datos sintéticos
tests/               pytest
```

## Datos (SQLite)
- `entidad(id=1 CHECK, denominacion, nif, ley49, domicilio)`
- `donante(id, tipo F|J, nombre, nif UNIQUE, calle, cp, municipio, provincia, consentimiento_fecha, politica_version)`
- `donacion(id, donante_id FK, fecha, importe_cent INTEGER CHECK>0, forma_pago, periodica_id NULL)`
- Fase 2: `periodica(id, donante_id, importe_cent, forma_pago, frecuencia, inicio, fin)`

## Rutas (Fase 1)
`/entidad` · `/donantes` (+`/nuevo`, `/<id>/editar`, `/<id>/borrar`) · `/donaciones` (+`?donante=&anio=`, `/nueva`, `/<id>/editar`, `/<id>/borrar`) · `/certificados/<donacion_id>` · `/aviso-legal` · `/privacidad`

## Decisiones
- Importes: céntimos enteros en BD, `Decimal` en código.
- Validación servidor es la fuente de verdad; el cliente refuerza (`required`, `pattern`) con mensajes accesibles.
- Certificado: plantilla `certificados/individual.html` con texto en `legal/certificado_individual.html` (editable).
- CSP estricta: sin scripts ni estilos en línea.
- Tema oscuro: `data-theme` en `<html>`; variables en `tokens.css`; preferencia en `localStorage`.
