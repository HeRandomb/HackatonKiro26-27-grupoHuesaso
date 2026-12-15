"""Seguridad transversal: clave secreta, protección CSRF y cabeceras HTTP."""
import hmac
import os
import secrets
from pathlib import Path

from flask import abort, request, session

# Content-Security-Policy estricta: solo recursos propios y sin scripts/estilos en
# línea. Por eso todo el JavaScript y CSS vive en ficheros de `static/`.
CSP = (
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; "
    "base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
)


def obtener_clave_secreta(instance_path):
    """Devuelve la clave que firma la sesión.

    Prioridad: variable de entorno SECRET_KEY; si no existe, una clave aleatoria
    que se genera una vez y se guarda en `instance/secret_key` (fuera de git).
    Nunca hay una clave escrita en el código.
    """
    clave = os.environ.get("SECRET_KEY")
    if clave:
        return clave
    fichero = Path(instance_path) / "secret_key"
    if not fichero.exists():
        fichero.parent.mkdir(parents=True, exist_ok=True)
        fichero.write_text(secrets.token_hex(32))
    return fichero.read_text().strip()


def token_csrf():
    """Token CSRF de la sesión actual (se crea la primera vez que se pide).

    Se expone a las plantillas como `csrf_token()` y va en un campo oculto de
    cada formulario POST.
    """
    if "csrf" not in session:
        session["csrf"] = secrets.token_hex(16)
    return session["csrf"]


def comprobar_csrf():
    """Rechaza (400) cualquier POST cuyo token no coincida con el de la sesión.

    Usa `hmac.compare_digest` para comparar en tiempo constante.
    """
    if request.method != "POST":
        return
    enviado = request.form.get("csrf_token", "")
    if not hmac.compare_digest(enviado, session.get("csrf", "")):
        abort(400, "Token CSRF no válido. Recarga la página e inténtalo de nuevo.")


def cabeceras_seguras(respuesta):
    """Añade cabeceras de seguridad a todas las respuestas."""
    respuesta.headers["Content-Security-Policy"] = CSP
    respuesta.headers["X-Content-Type-Options"] = "nosniff"  # no adivinar tipos MIME
    respuesta.headers["Referrer-Policy"] = "same-origin"
    respuesta.headers["X-Frame-Options"] = "DENY"            # anti-clickjacking
    return respuesta
