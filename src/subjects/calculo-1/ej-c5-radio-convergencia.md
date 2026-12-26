---
title: "Series de potencias: radio y campo de convergencia (2012–2016)"
tipo: ejercicio
tema: "Tema 5 · Series de potencias y de Fourier"
orden: 5030
resumen: "Siete series de potencias de examen: se calcula el radio, se estudian los extremos con Leibniz, Raabe o la armónica y se escribe el campo de convergencia."
keywords: [ejercicio, series de potencias, radio de convergencia, campo de convergencia, extremos, Enero 2016, Enero 2015, Julio 2014, Enero 2014, Junio 2012]
---

Para cada serie: centro, radio, extremos y campo de convergencia.

## Ejercicio 1 (Enero 2016)  `$\displaystyle\sum_{n=1}^{\infty}\frac{x^n}{(n+1)2^n}$`

<details>
<summary>Solución</summary>

`$r=2$`. En `$x=-2$`: `$\sum\frac{(-1)^n}{n+1}$` converge (Leibniz). En `$x=2$`: `$\sum\frac1{n+1}$` diverge. **Campo: `$[-2,2)$`.**

</details>

## Ejercicio 2 (Enero 2015)  `$\displaystyle\sum_{n=1}^{\infty}\frac{2}{n(n+1)}x^n$`

<details>
<summary>Solución</summary>

`$\dfrac1r=\lim\dfrac{n}{n+2}=1\Rightarrow r=1$`. En `$x=-1$`: alternada, converge por Leibniz. En `$x=1$`: `$\sum\frac2{n(n+1)}$`, D'Alembert da 1, Raabe `$n\bigl(1-\frac{n}{n+2}\bigr)=\frac{2n}{n+2}\to2>1$` converge (también es telescópica: `$\sum2\bigl(\frac1n-\frac1{n+1}\bigr)=2$`). **Campo: `$[-1,1]$`.**

</details>

## Ejercicio 3 (Julio 2014)  `$\displaystyle\sum_{n=1}^{\infty}(-1)^n\,3n\,x^{3n-1}$`

<details>
<summary>Solución</summary>

Los términos son `$t_n=(-1)^n3n\,x^{3n-1}$` (solo aparecen los exponentes `$3n-1$`), así que se aplica D'Alembert directamente a `$t_n$`: `$\left\lvert\dfrac{t_{n+1}}{t_n}\right\rvert=\dfrac{n+1}{n}\lvert x\rvert^3\to\lvert x\rvert^3$`, que es `$<1$` si `$\lvert x\rvert<1$`. El radio es **`$r=1$`**.

En `$x=\pm1$` el término general `$\to\infty$` en valor absoluto (`$3n\not\to0$`), luego **ambas series divergen**. **Campo: `$(-1,1)$`.**

</details>

## Ejercicio 4 (Enero 2014)  `$\displaystyle\sum_{k=0}^{\infty}\frac{(x+1)^k}{3^k}$`

<details>
<summary>Solución</summary>

Centro `$-1$`, `$\dfrac1r=\dfrac13\Rightarrow r=3$`, intervalo seguro `$(-4,2)$`. En `$x=2$`: `$\sum1$` diverge. En `$x=-4$`: `$\sum(-1)^k$`, con `$\lvert a_k\rvert=1\not\to0$`: diverge. **Campo: `$(-4,2)$`.** (Es una geométrica de razón `$\frac{x+1}{3}$`.)

</details>

## Ejercicio 5 (Junio 2012)  `$\displaystyle\sum_{n=0}^{\infty}\frac{(-3)^n x^n}{\sqrt{n+1}}$`

<details>
<summary>Solución</summary>

`$\dfrac1r=\lim\dfrac{3\sqrt{n+1}}{\sqrt{n+2}}=3\Rightarrow r=\dfrac13$`.

- `$x=-\tfrac13$`: `$\sum\dfrac1{\sqrt{n+1}}\sim\sum\dfrac1{n^{1/2}}$` diverge (armónica con `$\alpha=\frac12$`).
- `$x=\tfrac13$`: `$\sum\dfrac{(-1)^n}{\sqrt{n+1}}$` converge (Leibniz).

**Campo: `$(-\tfrac13,\tfrac13]$`.**

</details>

## Ejercicio 6 (Junio 2015, Enero 2013, Enero 2012)

Prueba que convergen en todo `$\mathbb R$`: **a)** `$\sum\dfrac{(-1)^n2^n}{n!}x^n$`, **b)** `$\sum\dfrac{n+1}{n\cdot n!}x^n$`, **c)** `$\sum\dfrac{x^{2n}}{(2n)!}$`.

<details>
<summary>Solución</summary>

En las tres, el cociente de coeficientes tiende a 0 (por el factorial): a) `$\frac{2}{n+1}\to0$`; b) `$\frac{(n+2)n}{(n+1)^3}\to0$`; c) `$\frac1{(2n+2)(2n+1)}\to0$`. Radio `$r=\infty$`.

</details>
