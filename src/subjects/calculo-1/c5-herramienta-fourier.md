---
title: "Herramienta: Fourier, sumas parciales"
tipo: herramienta
tema: "Tema 5 · Series de potencias y de Fourier"
orden: 5070
resumen: "Compara una función periódica con la suma parcial de su serie de Fourier y evalúa la serie en un punto, incluyendo los saltos."
keywords: [Fourier, suma parcial, Gibbs, convergencia puntual, onda cuadrada, herramienta]
---

Cambia el número de armónicos `$N$` y el punto de evaluación.

<div data-widget="fourier-parcial"></div>

**Qué probar**

- En la **onda cuadrada**, evalúa en `$x=0$` (salto): la serie vale `$\tfrac12$`, la media de los límites laterales, aunque `$f(0)$` valga 0.
- Sube `$N$`: el error baja en los puntos de continuidad, pero el **pico de Gibbs** junto al salto no desaparece.
- El **triángulo** y la **parábola** (continuas y suaves) convergen mucho más rápido que el diente de sierra, porque sus coeficientes decaen como `$1/n^2$` y no como `$1/n$`.
- Con el ejercicio de **Enero 2012** comprueba que `$a_0=\pi/4$` (el valor medio es positivo).
