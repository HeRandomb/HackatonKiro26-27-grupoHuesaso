# Skill: revisar-accesibilidad
Antes de dar por terminada una pantalla, comprobar:
1. Teclado: Tab recorre todo en orden lógico y el foco se ve.
2. `lang="es"`, `<title>` único, un `h1`, sin saltos de nivel, landmarks y enlace "Saltar al contenido".
3. Cada campo con `<label for>`; errores con `aria-describedby`, icono y texto; resumen `role="alert"`.
4. Tablas con `<caption>` y `<th scope>`.
5. Sin colores sueltos fuera de `tokens.css`; `pytest tests/test_contraste.py` en verde.
6. 320 px sin scroll horizontal; zoom 200 %; objetivos táctiles ≥ 44 px.
7. Lector de pantalla (NVDA/Narrador): anotar resultado en `docs/checklist-accesibilidad.md`.