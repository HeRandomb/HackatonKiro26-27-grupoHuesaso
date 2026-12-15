"""Fábrica de la aplicación Flask.

Punto de entrada: `create_app()` construye la app, registra la seguridad
(CSRF y cabeceras), los filtros de formato para las plantillas y los blueprints
de cada sección. Se usa con `flask --app app run`.
"""
import os
from pathlib import Path

from flask import Flask, redirect, url_for

from app import db, formato, seguridad


def create_app(config=None):
    """Crea y configura la aplicación.

    `config` (dict opcional) sobrescribe la configuración; los tests lo usan
    para apuntar a una base de datos temporal.
    """
    app = Flask(__name__, instance_relative_config=True, template_folder="plantillas")

    # `instance/` guarda lo que no se versiona: base de datos y clave secreta.
    Path(app.instance_path).mkdir(parents=True, exist_ok=True)
    app.config["SECRET_KEY"] = seguridad.obtener_clave_secreta(app.instance_path)
    # La ruta de la base de datos puede venir del entorno (.env); si no, instance/.
    app.config["DATABASE"] = os.environ.get("DATABASE") or str(Path(app.instance_path) / "donaciones.db")
    # La cookie de sesión (que guarda el token CSRF) no es accesible desde JavaScript.
    app.config["SESSION_COOKIE_HTTPONLY"] = True
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
    app.config.update(config or {})

    # Ciclo de vida de la base de datos y capas de seguridad.
    app.teardown_appcontext(db.cerrar_db)
    app.before_request(seguridad.comprobar_csrf)   # valida el token en todos los POST
    app.after_request(seguridad.cabeceras_seguras)  # CSP y otras cabeceras

    # Disponibles en todas las plantillas: token CSRF y filtros de formato es-ES.
    app.jinja_env.globals["csrf_token"] = seguridad.token_csrf
    app.jinja_env.filters.update(euros=formato.euros, fecha=formato.fecha, fecha_larga=formato.fecha_larga,
                                 nif_parcial=formato.nif_parcial)

    # Importación tardía: los blueprints necesitan que `app` ya esté definido.
    from app.rutas import certificados, donaciones, donantes, entidad, legal
    for modulo in (entidad, donantes, donaciones, certificados, legal):
        app.register_blueprint(modulo.bp)

    with app.app_context():
        db.init_db()  # crea las tablas la primera vez

    @app.route("/")
    def inicio():
        """La portada es el listado de donantes."""
        return redirect(url_for("donantes.listado"))

    return app
