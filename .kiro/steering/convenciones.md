# Convenciones

- Idioma: interfaz, comentarios y mensajes en español (es-ES). Identificadores de código en español claro o inglés técnico, sin mezclar en un mismo módulo.
- Importes: `Decimal` en el código y **céntimos enteros** en la base de datos. Nunca `float`.
- Fechas: se muestran `dd/mm/aaaa`; se guardan ISO `AAAA-MM-DD`.
- Euros con formato local: `1.234,50 €` (filtros Jinja `euros` y `fecha`).
- Funciones pequeñas, una responsabilidad, nombres claros. Sin código muerto.
- Estructura:
  - `app/__init__.py` fábrica de la app. `app/db.py` + `app/schema.sql` acceso a datos.
  - `app/rutas/` blueprints (solo HTTP). `app/servicios/` lógica y SQL. `app/validadores.py` validación pura.
  - `app/plantillas/`, `app/static/{css,js}/`. `config/` parámetros fiscales. `scripts/` seed. `tests/` pytest.
- Las rutas no contienen SQL; los servicios no conocen `request`.
- Textos legales editables en plantillas Jinja (`app/plantillas/legal/`), no en el código Python.
- Cada cambio de comportamiento lleva su test.
