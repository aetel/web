# aetel-web

Source for [aetel.org](https://aetel.org), built with [Eleventy](https://www.11ty.dev/).

## Testing locally

Requirements: [Node.js](https://nodejs.org/) 20 or later.

```bash
npm install
npm run serve
```

This starts a local dev server (default `http://localhost:8080`) that rebuilds and
live-reloads as you edit files under `src/`. Stop it with `Ctrl+C`.

To build the static site without serving it (output goes to `_site/`, which is
gitignored):

```bash
npm run build
```

## Estructura del proyecto

Criterio: se agrupa por **dominio** (una asignatura, un emulador) y se separa lo que se usa al **compilar** de lo que se usa en el **navegador**.

```
eleventy.config.js        passthrough, colecciones, filtros de fecha
config/
  subjects.js             filtros de los recursos de estudio (agrupar por tema, contar tipos…)
  urls.js                 orígenes externos del build (Dolibarr, calendario); se sobrescriben con AETEL_CURSOS_URL / AETEL_ICS_URL
src/
  _data/                  datos globales del build
    site.json nav.json    sitio y menú
    tipos.json            tipos de recurso y sus etiquetas (apunte, herramienta, ejercicio, test)
    asignaturas.js        catálogo: lee src/subjects/<id>/<id>.json
    calendario.js cursos.js   datos de Dolibarr/Google en build
  _includes/              base.njk (layout), recurso.njk (layout de recursos), partials/
  subjects/               TODO lo de material de estudio
    subjects.json         datos comunes (layout, noindex, permalink)
    index.njk             /subjects/ (buscador + tarjetas)
    asignatura.njk        /subjects/<id>/ (una por asignatura)
    indice.json.njk       /subjects/indice.json (índice del buscador)
    <id>/
      <id>.json           asignatura: info (nombre, descripción, apuntes, descargas) + tag "recursos"
      *.md                recursos (apuntes, herramientas, ejercicios, tests)
      quiz/*.json         datos de los tests  -> /subjects/<id>/quiz/…
      docs/*              PDFs y descargas    -> /subjects/<id>/docs/…
  noticias/               noticias.json aplica layout post.njk a todas
  assets/                 se copia tal cual y se usa en el navegador
    css/style.css         estilos globales
    css/subjects.css      solo páginas de material de estudio
    css/paginas/          estilos de una sola página
    js/subjects/          widgets (widgets/<id>/index.js por asignatura) y librería
    js/paginas/           scripts de una sola página
    emu/                  emulador (pendiente de reorganizar)
```

### CSS y JS por página

En el front matter de cualquier página o layout:

```yaml
css:
  - /assets/css/paginas/mi-pagina.css
js:
  - /assets/js/paginas/mi-pagina.js          # <script defer>
  - src: /assets/js/subjects/loader.js       # <script type="module">
    module: true
```

`css` se pinta en `<head>`, `js` al final del `<body>`. No hay `<style>` ni `<script>` inline.

### Añadir una asignatura

1. Crear `src/subjects/<id>/<id>.json` copiando el de otra asignatura (`asignatura`, `tags: ["recursos"]` e `info`).
2. Añadir los `.md` en la carpeta. No hace falta `asignatura:` en su front matter; sí `title`, `tipo`, `tema`, `orden`, `resumen`, `keywords`.
3. Tests en `quiz/`, documentos en `docs/` (en `info` las rutas van relativas a la carpeta: `docs/fichero.pdf`).
4. Si tiene widgets propios: `src/assets/js/subjects/widgets/<id>/index.js` exportando un objeto `{ nombre: función }` y registrarlo en `widgets/index.js`.

Aparece sola en `/subjects/`, en su página y en el buscador.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the site
and publishes it to GitHub Pages.
