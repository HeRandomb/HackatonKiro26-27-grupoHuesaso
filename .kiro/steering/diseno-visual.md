# Diseño visual: azules y morados oscuros

Todos los colores son variables CSS en `app/static/css/tokens.css`. **Ningún color suelto** (hex, rgb, nombre) en el resto del CSS ni en plantillas.

| Variable | Valor | Uso |
|---|---|---|
| `--azul-noche` | #0F1B3D | Cabecera, pie y navegación |
| `--azul-profundo` | #1E3A8A | Primario: botones principales |
| `--indigo` | #312E81 | Hover y estados activos |
| `--morado-oscuro` | #4C1D95 | Secundario: títulos, enlaces y foco |
| `--morado-medio` | #6D28D9 | Acentos: botones secundarios, insignias, gráficos |
| `--lavanda-fondo` | #F5F3FF | Fondo de página y tarjetas alternas |
| `--superficie` | #FFFFFF | Tarjetas, formularios y tablas |
| `--texto` | #1B1B3A | Texto principal |
| `--texto-suave` | #4B4B6B | Texto secundario |
| `--borde` | #C4B5FD | Bordes decorativos y separadores |
| `--error` | #B91C1C | Errores (con icono y texto) |
| `--exito` | #166534 | Confirmaciones (con icono y texto) |
| `--foco-claro` | #4C1D95 | Foco sobre fondos claros |
| `--foco-oscuro` | #FDE68A | Foco sobre fondos oscuros |

Reglas:
- Cabecera y pie en `--azul-noche` con texto blanco. Contenido sobre `--lavanda-fondo` y `--superficie`.
- Botón primario: `--azul-profundo` + blanco. Secundario: `--morado-oscuro` o `--morado-medio` + blanco.
- Enlaces en `--morado-oscuro`, siempre subrayados.
- Foco: `outline: 3px solid var(--foco-claro); outline-offset: 2px;` (con `--foco-oscuro` en cabecera y pie).
- `--borde` (#C4B5FD) no llega a 3:1 sobre blanco: solo para separadores decorativos. Los bordes de campos usan `--texto-suave`.
- Pares de texto ≥ 4,5:1 (3:1 componentes y texto grande). Lo verifica `tests/test_contraste.py`.
- Nada de información solo con color: icono + texto.
- Impresión: fondo blanco, texto negro o azul noche; se admite un filete o título en `--azul-profundo`.
- Gráficos y tablas: gama azul-morado con diferencias claras de luminosidad, más etiquetas o patrones.
- Modo oscuro / alto contraste (`prefers-color-scheme` + botón): fondo #0B1020, superficie #151B33, texto #E5E7F5, primario #A5B4FC, acento #C4B5FD, bordes #4C4F7A. Se añaden variables propias para borde de control y texto suave que cumplan contraste.
