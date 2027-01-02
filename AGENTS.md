# Guía rápida para asistentes (LLM)

Lee esto y el `README.md` antes de explorar el repositorio.

## Qué es
Web de AETEL (aetel.org), asociación de estudiantes de ETSIST-UPM. Eleventy 3, estática, publicada en GitHub Pages al hacer push a `main`. Incluye `/subjects/`: apuntes, herramientas, ejercicios y tests por asignatura.

## Órdenes
- `npm run serve` (desarrollo), `npm run build` (salida en `_site/`). Node 20+.

## Mapa de los apuntes
| Qué | Dónde |
|---|---|
| Páginas | `src/subjects/<id>/*.md` (se procesan con Nunjucks) |
| Datos de asignatura | `src/subjects/<id>/<id>.json` |
| Layout y versión de caché | `src/_includes/recurso.njk` |
| Estilos | `src/assets/css/subjects.css` |
| Cargador (widgets, fórmulas, índice lateral) | `src/assets/js/subjects/loader.js` |
| Registro de widgets | `widgets/index.js` y `widgets/<id>/index.js`, bajo `src/assets/js/subjects/` |
| Utilidades | `lib/core.js` (layout, slider, select, canvas, setup, rows, el, C), `lib/rich.js` (typeset) |

Propagación de Ondas: id `propagacion-ondas`, prefijo `po-`. Por tema hay apunte, ejercicios y test (`po-tN-*`) y una preparación (`po-prep-tN-*`). Widgets en `index.js`, `operadores.js` (T1), `acustica.js` (T2, T3), `conductores.js` (T7) y `examen.js`.

## Convenciones
- Front matter: `title`, `tipo` (apunte|herramienta|ejercicio|test), `tema`, `orden`, `resumen`, `keywords`.
- Fórmulas: en línea `` `$...$` ``; en bloque `<p class="eq" data-tex>...</p>` (en una sola línea; `<` como `&lt;`).
- En TeX evita `{{`, `{%` y `{#`: Nunjucks los interpreta.
- `<details class="calc">` para desarrollos, `<details class="think">` para preguntas. Dejar líneas en blanco alrededor del Markdown interior.
- Figuras: `<figure class="fig">` con SVG sin líneas en blanco; clases `f1` y `f2` para color.
- Widget: `<div data-widget="nombre"></div>`; la función recibe `root` y devuelve su redibujado.
- Código con tabuladores y llaves K&R.
- Texto en español, explicado con detalle (no telegráfico), con figuras e interactivos.

## Errores frecuentes
- Si un `import` de widgets falla, **ninguna** fórmula ni widget carga en ninguna página de apuntes.
- `git diff` omite archivos nuevos: usar `git add -N <archivo>` antes de generar un patch.
- Al cambiar JS o CSS, subir `?v=` en `recurso.njk`.
- KaTeX viene de jsDelivr: sin red, las fórmulas no se renderizan.

## Estado (enero 2027)
Apuntes T1 a T9 ampliados. Sin ampliar: ejercicios, tests y páginas `po-prep-*`.
