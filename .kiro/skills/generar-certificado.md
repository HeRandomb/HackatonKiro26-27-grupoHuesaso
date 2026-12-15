# Skill: generar-certificado
Certificado individual (art. 24 Ley 49/2002). Ruta `/certificados/<donacion_id>`.
Contenido obligatorio: NIF e identificación de donante y entidad; mención de entidad beneficiaria del mecenazgo (art. 16); fecha e importe; carácter irrevocable; lugar, fecha de emisión, firma/sello.
- Texto editable: `app/plantillas/legal/certificado_individual.html`.
- Bloquear la emisión si `entidad.ley49` es falso.
- Estilos de impresión en `estilos.css` (`@page` A4, sin color de fondo).
- Probar con `tests/test_certificados.py`.