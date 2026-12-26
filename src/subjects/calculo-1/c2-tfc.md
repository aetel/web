---
title: "Teorema fundamental del cálculo"
tipo: apunte
tema: "Tema 2 · Integrales"
orden: 2030
resumen: "Derivada de una función definida por una integral, con límites variables (regla de Leibniz) y patrones de examen: continuidad, extremos, límites con L'Hôpital y constancia."
keywords: [teorema fundamental del cálculo, TFC, función integral, derivada de una integral, límites de integración variables, Leibniz]
---

## 1. Enunciado

Si `$f$` es integrable en `$[a,b]$`, se define `$F(x)=\displaystyle\int_a^x f(t)\,dt$`. El **teorema fundamental del cálculo** dice que si `$f$` es **continua** en `$[a,b]$`, entonces `$F$` es derivable y

<p class="eq" data-tex>F'(x)=f(x)</p>

**Forma general (límites variables).** Si `$f$` es continua y `$g,h$` son derivables:

<p class="eq" data-tex>F(x)=\int_{h(x)}^{g(x)}f(t)\,dt\quad\Longrightarrow\quad F'(x)=g'(x)\,f\bigl(g(x)\bigr)-h'(x)\,f\bigl(h(x)\bigr)</p>

Es la regla de la cadena aplicada a los dos extremos. Ejemplo: `$\displaystyle F(x)=\int_0^{x^2}\frac{e^t}{1+\cos^2t}dt\Rightarrow F'(x)=2x\,\frac{e^{x^2}}{1+\cos^2x^2}$` (el límite inferior es constante y aporta 0).

## 2. Patrones de examen

**Continuidad y derivabilidad de `$F$`.** Si el integrando y los límites son continuos (y los límites derivables), `$F$` es continua y derivable en todo el dominio. Se justifica nombrando el teorema y comprobando esas hipótesis.

**Extremos y monotonía.** Se calcula `$F'$` con el TFC, se iguala a 0 y se estudia el signo. Si `$F'$` es negativa a la izquierda de un punto y positiva a la derecha, es mínimo. Para clasificar se puede usar también `$F''$`.

**Límites.** `$\displaystyle\lim_{x\to0}\frac{\int_0^x f}{x^k}$` es `$0/0$`: L'Hôpital deriva el numerador **con el TFC**, y la integral desaparece.

**Función constante.** Para probar que `$F$` es constante se prueba que `$F'(x)=0$` en un intervalo. El valor de la constante se obtiene evaluando en un punto cómodo.

**Hallar `$f$` a partir de una ecuación integral.** Si `$\int_0^x f(t)\,dt=\text{expresión}$`, se deriva a ambos lados (TFC) y aparece `$f(x)$`. Si en la ecuación hay `$f$` fuera de la integral, aparece una **ecuación diferencial** (ver Tema 3).

**Comparación.** Para estimar el límite de una integral cuando no se sabe calcular, se acota el integrando por una función más simple (ejemplo de Julio 2012 en los ejemplos del tema).
