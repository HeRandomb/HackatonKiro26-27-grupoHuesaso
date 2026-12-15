# Accesibilidad (WCAG 2.1 AA) – mínimos en cada pantalla

- Uso completo con teclado, orden de tabulación lógico, foco siempre visible.
- Contraste ≥ 4,5:1 en texto (3:1 en texto grande y componentes de interfaz).
- Cada campo con `<label>`; errores con `aria-describedby`, icono y texto (no solo color); resumen de errores con `role="alert"`.
- Imágenes con `alt` (`alt=""` si son decorativas).
- Un solo `h1`, jerarquía sin saltos; landmarks `header`, `nav`, `main`, `footer`; enlace "Saltar al contenido".
- `<html lang="es">` y `<title>` descriptivo por página.
- Tablas con `<caption>` y `<th scope>`.
- Estados y gráficos: nunca solo color; añadir icono, texto o patrón.
- Extras por orden: `prefers-reduced-motion`, alto contraste/modo oscuro, zoom 200 %, botón "Escuchar" (Web Speech API), lectura fácil, prueba con lector de pantalla documentada.
