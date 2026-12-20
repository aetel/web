# JS de los recursos (assets/js/subjects)

Todo son módulos ES. `loader.js` es el único punto de entrada de las páginas: monta cada `[data-widget]` con el registro de `widgets/index.js`.

```
loader.js          monta los widgets de la página y los redibuja al cambiar de ancho
buscar.js          buscador del índice de recursos
lib/               utilidades compartidas (sin conocer ninguna asignatura)
  core.js            punto de entrada: reexporta los cuatro módulos siguientes
  matematicas.js     polinomios, raíces, simulación de respuestas al escalón, medidas
  dibujo.js          colores del tema, plot() de curvas y drawPlane() del plano s/z (con lugar de raíces)
  ui.js              el(), slider(), select(), rows(), canvas(), layout(), panelK() (planta + ganancia K)
  util.js            fmt/sg (números con coma), mezcla()
  rich.js            texto enriquecido (markdown ligero, fórmulas, código) para preguntas y explicaciones
  grupos.js          agrupación de preguntas por bloque en los tests
  progreso.js        XP, logros e historial en localStorage
  regimen.js         teoría de errores en régimen permanente (sin DOM): tipo, Kp/Kv, error ante escalón/rampa
quiz/              motor de tests (estáticos y dinámicos usan el mismo)
  quiz.js            widget del test; sesión, puntuación y tipos de pregunta
  generador.js       plantillas con parámetros aleatorios -> preguntas concretas
  expr.js            evaluador de expresiones de las plantillas (sel, si, f, pt…)
  figuras.js         figuras en canvas generadas por código: step2, sistemas3, polos_resp, bloques (lazo continuo/discreto con perturbación),
                     script, lugar (lugar de las raíces), curvasRP (c(t) y e(t)), polos (plano s/z), captura (medida con ruido)
widgets/           una carpeta por asignatura (mismo id que src/subjects/<id>/)
  index.js           registro nombre -> widget (incluye "figura" para pintar una figura en una página)
  progreso.js        panel "Mi progreso"
  sbm/               microprocesadores (index.js)
  sistemas-control/  index.js reúne: tema2, ejercicios, discreto, lazo, anatomia, juego, p3_rp (práctica 3), p4_barrido, p4_prueba (práctica 4)
                     ev34.js: ejercicios evaluables de los temas 3 y 4 (ev34-ldr, ev34-pi, ev34-truxal, ev34-comprobar; se configuran con data-cfg JSON)
```

Figuras en una página: `<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","num":[...],"den":[...],"Kmax":100,"marcas":[...]}'></div>`.
Figuras en un test: campo `figura` (en la pregunta) o `figuraExp` (al revelar la explicación) con valores `"=expresión"` evaluados con los parámetros de la plantilla.

Datos de los tests (src/subjects/<id>/quiz/, URL /subjects/<id>/quiz/…): un test estático es una lista de preguntas con `correcta`; uno dinámico es `{ titulo, numero, preguntas: [plantillas] }`.
Ambos se montan con el mismo widget (`quiz` / `quiz-dinamico`) y pueden mezclarse en un mismo fichero.
