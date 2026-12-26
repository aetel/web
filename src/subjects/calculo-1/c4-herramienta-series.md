---
title: "Herramienta: sumas parciales y criterios de convergencia"
tipo: herramienta
tema: "Tema 4 · Series numéricas"
orden: 4050
resumen: "Dibuja las sumas parciales de una serie y calcula numéricamente el cociente, la raíz y el índice de Raabe en n = 10, 100 y 1000."
keywords: [series, sumas parciales, D'Alembert, Cauchy, Raabe, convergencia, herramienta]
---

Elige una serie. La gráfica muestra `$S_N$` y la tabla da los números de los criterios para que veas hacia dónde tienden.

<div data-widget="series-criterios"></div>

**Qué observar**

- `$\sum\frac1{n^2}$` y `$\sum\frac1n$` tienen cociente y raíz tendiendo a 1 (**no informan**), pero una converge y la otra no: ahí hace falta otro criterio (armónica, Raabe).
- Con `$\sum\frac{2^n}{n!}$` el cociente baja a 0: D'Alembert basta.
- Con `$\sum\frac{2n+1}{n^3+3}$` el cociente tiende a 1 y el índice de Raabe a **2**: converge.
- Una serie con `$a_n\to1$` no puede converger, aunque sus sumas parciales «parezcan» estables un rato.
