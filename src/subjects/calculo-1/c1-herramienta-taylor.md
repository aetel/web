---
title: "Herramienta: polinomio de Taylor frente a la función"
tipo: herramienta
tema: "Tema 1 · Funciones de una variable"
orden: 1080
resumen: "Dibuja una función y su polinomio de Maclaurin de grado n, y calcula el error en un punto. Sirve para ver el radio de convergencia."
keywords: [Taylor, Maclaurin, polinomio, error, radio de convergencia, aproximación, herramienta]
---

Elige una función, sube el grado `$n$` y compara el polinomio con la función en la ventana.

<div data-widget="taylor-calc"></div>

**Qué probar**

- `$e^x$`, `$\operatorname{sen}x$` y `$\cos x$`: con `$n$` pequeño el polinomio solo es bueno cerca de 0, pero al subir `$n$` el ajuste se extiende a todo el intervalo (radio infinito).
- `$\ln(1+x)$`, `$\dfrac1{1-x}$`, `$\operatorname{arctg}x$`: el polinomio **se separa de la función** para `$\lvert x\rvert>1$` por grande que sea `$n$` (radio 1). Comprueba que en `$x=0{,}5$` el error baja rápido y en `$x=1{,}5$` crece al subir `$n$`.
- Cambia el punto de evaluación para comparar el error real con la cota `$\dfrac{M}{(n+1)!}\lvert x\rvert^{n+1}$`.
