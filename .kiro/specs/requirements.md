# Requisitos

## Suposiciones
- Un usuario por instalación, uso local (`127.0.0.1`); sin login. Si se publica, hay que añadir autenticación.
- Una entidad por instalación. Moneda EUR. UI en español.
- Textos legales orientativos. Datos de demo 100 % sintéticos.
- Persona física: DNI/NIE. Persona jurídica: CIF.

## Fase 1 – Núcleo
- **R1 Entidad.** Registro único: denominación, NIF, check Ley 49/2002, domicilio.
  - Dado un NIF inválido, no se guarda y se muestra el error junto al campo.
- **R2 Donantes (CRUD).** Tipo física/jurídica, nombre o razón social, NIF (DNI/NIE/CIF con control), calle, CP (5 dígitos), municipio, provincia.
  - NIF único. No se borra un donante con donaciones.
  - Alta exige casilla de consentimiento sin marcar por defecto.
- **R3 Donaciones.** Donante, fecha (no futura), importe Decimal > 0 (máx. 2 decimales), forma de pago (transferencia, tarjeta, efectivo, domiciliación, otro).
  - Listado filtrable por donante y año, con total.
- **R4 Certificado individual (art. 24).** HTML A4 imprimible con: NIF e identificación de donante y entidad; mención de entidad beneficiaria del mecenazgo (art. 16); fecha e importe; carácter irrevocable; lugar, fecha de emisión, firma/sello; botón Imprimir.
  - Texto en plantilla editable. No se emite si la entidad no marcó Ley 49/2002.
- **R5 Transversales.** WCAG 2.1 AA, responsive 320 px, paleta de `diseno-visual.md`, enlaces legales en el pie, CSRF, SQL parametrizado, validación servidor y cliente.

## Fase 2 – Mejoras
- **R6** Certificado anual por donante y ejercicio (detalle por fecha e importe y total).
- **R7** Exportación a PDF de ambos certificados.
- **R8** Donaciones periódicas (mensual, trimestral, anual): generan donaciones hasta una fecha.
- **R9** Histórico por donante: donaciones, total por ejercicio y acumulado.

## Fase 3 – Desafío
- **R10** Simulador IRPF (persona física) con parámetros en `config/` por ejercicio, verificados contra normativa vigente; detecta recurrentes; desglose y aviso orientativo; indica que Sociedades no está cubierto.
- **R11** Exportación modelo 182 según diseño oficial AEAT; si no es verificable, CSV de apoyo y marca "pendiente de verificar".

## Extras de accesibilidad y RGPD (por orden de coste)
`prefers-reduced-motion`, modo oscuro/alto contraste con botón, zoom 200 %, botón "Escuchar", NIF parcialmente oculto en listados, exportar/borrar datos de un donante, versión de política aceptada.
