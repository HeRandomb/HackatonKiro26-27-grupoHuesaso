# Seguridad y RGPD

- Sin secretos en el código ni en el repositorio: `SECRET_KEY` por entorno (`.env`, ver `.env.example`) o fichero local en `instance/` (ignorado por git).
- Solo los datos necesarios: identificación, NIF, domicilio fiscal e importes. Nada más.
- Sin datos personales en logs (no registrar nombres, NIF ni domicilios).
- Consultas SQL siempre parametrizadas. Protección CSRF en todos los POST. Autoescape de Jinja activo.
- Cabeceras seguras (CSP sin inline, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`).
- Aviso legal y política de privacidad enlazados en el pie de **todas** las páginas, marcados como borrador orientativo.
- Formularios con datos personales: información básica (primera capa) y casilla de consentimiento **sin marcar** y obligatoria.
- Datos de demostración: solo sintéticos, nunca personales reales.
- Extras: versión y fecha de la política aceptada; consultar, exportar y borrar datos de un donante; NIF parcialmente oculto en listados.
