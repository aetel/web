---
title: "Herramienta: campo de direcciones y problema de Cauchy"
tipo: herramienta
tema: "Tema 3 · Ecuaciones diferenciales"
orden: 3050
resumen: "Muestra el campo de pendientes de una EDO de primer orden y la solución que pasa por la condición inicial elegida."
keywords: [EDO, campo de direcciones, problema de Cauchy, Runge-Kutta, condición inicial, herramienta, soluciones]
---

Haz clic en el gráfico para fijar la condición inicial `$(x_0,y_0)$`. La curva roja es la solución de ese problema de Cauchy.

<div data-widget="edo-campo"></div>

**Qué probar**

- `$y'=y(1-y)$`: las soluciones con `$0<y_0<1$` suben hacia 1 y las de `$y_0>1$` bajan hacia 1. `$y=0$` e `$y=1$` son soluciones constantes (las que se pierden al dividir por `$g(y)$`).
- `$y'=-x/y$`: las curvas son circunferencias `$x^2+y^2=K$`. Verifica que `$K$` coincide con `$x_0^2+y_0^2$`.
- `$y'=xy^3-2xy$` (Bernoulli): las soluciones tienden a `$\pm\sqrt2$` o a 0 según el punto de partida.
- En las lineales, todas las soluciones tienden a la **particular** y las constantes `$C$` solo cambian el transitorio `$Ce^{-x}$`.
