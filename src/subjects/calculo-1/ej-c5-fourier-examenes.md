---
title: "Series de Fourier: ejercicios de examen (2012–2016)"
tipo: ejercicio
tema: "Tema 5 · Series de potencias y de Fourier"
orden: 5050
resumen: "Cinco desarrollos de Fourier (impares, pares, ni uno ni otro y periodicidad) y cómo usarlos para sumar series numéricas hasta obtener π/4."
keywords: [ejercicio, Fourier, coeficientes, función impar, onda cuadrada, suma de series, Enero 2016, Enero 2015, Enero 2014, Enero 2013, Enero 2012]
---

## Ejercicio 1 (Enero 2016)

`$f(x)=x$` si `$-\pi<x<\pi$`, `$T=2\pi$`. Halla la serie de Fourier y úsala para sumar `$\displaystyle\sum_{n=1}^{\infty}\frac{(-1)^{n+1}}{2n-1}$`.

<details>
<summary>Solución</summary>

`$f$` es impar: `$a_0=a_n=0$` y

<p class="eq" data-tex>b_n=\frac4{2\pi}\int_0^{\pi}x\operatorname{sen}(nx)\,dx=\frac2\pi\Bigl[-\frac{x\cos nx}{n}+\frac{\operatorname{sen}nx}{n^2}\Bigr]_0^\pi=\frac{2}{\pi}\cdot\frac{-\pi(-1)^n}{n}=\frac{2(-1)^{n+1}}{n}</p>

<p class="eq" data-tex>F(x)=\sum_{n=1}^{\infty}\frac{2(-1)^{n+1}}{n}\operatorname{sen}(nx)</p>

En `$x=\pi/2$` (punto de continuidad, `$F=\pi/2$`): `$\operatorname{sen}\frac{n\pi}2=0$` para `$n$` par y `$\operatorname{sen}\frac{(2k-1)\pi}{2}=(-1)^{k+1}$`:

<p class="eq" data-tex>\frac\pi2=2\sum_{k=1}^{\infty}\frac{(-1)^{k+1}}{2k-1}\ \Rightarrow\ \sum_{k=1}^{\infty}\frac{(-1)^{k+1}}{2k-1}=\frac\pi4</p>

</details>

## Ejercicio 2 (Enero 2015)

`$f(x)=0$` en `$-\pi\le x<0$`, `$f(x)=1$` en `$0\le x<\pi$`, `$T=2\pi$` (onda cuadrada). Halla su serie.

<details>
<summary>Solución</summary>

No es par ni impar. `$a_0=\frac1{2\pi}\int_0^\pi1\,dx=\frac12$`. `$a_n=\frac1\pi\int_0^\pi\cos nx\,dx=\frac{\operatorname{sen}n\pi}{n\pi}=0$`. `$b_n=\frac1\pi\int_0^\pi\operatorname{sen}nx\,dx=\frac{1-(-1)^n}{n\pi}$`: es 0 si `$n$` par y `$\frac2{n\pi}$` si `$n$` impar. Con `$n=2k-1$`:

<p class="eq" data-tex>F(x)=\frac12+\sum_{k=1}^{\infty}\frac{2}{\pi(2k-1)}\operatorname{sen}\bigl((2k-1)x\bigr)</p>

En los saltos (`$x=0,\pm\pi,\dots$`) la serie vale la media de los límites laterales, `$\tfrac12$`.

</details>

## Ejercicio 3 (Enero 2014)

`$f(x)=2x$` en `$(-\pi,\pi)$`, `$T=2\pi$`. Halla la serie y deduce la suma de `$\sum_{n\ge0}\dfrac{(-1)^n}{2n+1}$`.

<details>
<summary>Solución</summary>

Impar: `$b_n=\frac4{2\pi}\int_0^\pi2x\operatorname{sen}nx\,dx=\dfrac{4(-1)^{n+1}}{n}$`, luego `$F(x)=\sum\dfrac{4(-1)^{n+1}}{n}\operatorname{sen}nx$` (el doble de la del ejercicio 1).

En `$x=\pi/2$`, `$f(\pi/2)=\pi$`: `$\pi=4\sum_{k\ge1}\dfrac{(-1)^{k+1}}{2k-1}$`, y como `$\sum_{n\ge0}\dfrac{(-1)^n}{2n+1}=1-\frac13+\frac15-\dots$` es la misma serie: **suma `$\tfrac\pi4$`**.

</details>

## Ejercicio 4 (Enero 2012)

`$f(x)=-x$` si `$-\pi\le x<0$`, `$f(x)=0$` si `$0<x<\pi$`, `$T=2\pi$`.

<details>
<summary>Solución</summary>

- `$a_0=\dfrac1{2\pi}\displaystyle\int_{-\pi}^0(-x)\,dx=\dfrac1{2\pi}\cdot\dfrac{\pi^2}{2}=\dfrac\pi4$` (positivo, la función es `$\ge0$`).
- `$a_n=\dfrac1\pi\displaystyle\int_{-\pi}^0(-x)\cos nx\,dx=\dfrac{(-1)^n-1}{\pi n^2}$`: 0 para `$n$` par y `$-\dfrac{2}{\pi n^2}$` para `$n$` impar.
- `$b_n=\dfrac1\pi\displaystyle\int_{-\pi}^0(-x)\operatorname{sen}nx\,dx=\dfrac{(-1)^n}{n}$`.

<p class="eq" data-tex>F(x)=\frac\pi4-\sum_{k=1}^{\infty}\frac{2}{\pi(2k-1)^2}\cos\bigl((2k-1)x\bigr)+\sum_{n=1}^{\infty}\frac{(-1)^n}{n}\operatorname{sen}(nx)</p>

> En los apuntes `$a_0$` sale con signo negativo (`$-\pi/4$`): es un error de signo, porque el valor medio de una función no negativa no puede ser negativo.

</details>

## Ejercicio 5 (Enero 2013)

`$g$` tiene periodo 2: `$g(x)=x+2$` en `$-1\le x<0$` y `$g(x)=x$` en `$0\le x<1$`; `$f=g-1$`. **a)** `$f$` es periódica de periodo 2. **b)** `$f$` es impar. **c)** Serie de Fourier de `$f$`. **d)** Suma de `$\sum\dfrac{(-1)^{n+1}}{2n-1}$`.

<details>
<summary>Solución</summary>

**a)** `$f(x+2)=g(x+2)-1=g(x)-1=f(x)$`.

**b)** `$f=x+1$` en `$[-1,0)$` y `$f=x-1$` en `$[0,1)$`. Para `$x\in(0,1)$`: `$f(-x)=-x+1=-(x-1)=-f(x)$` ✓ (y simétricamente en el otro tramo).

**c)** Impar con `$T=2$`: `$a_0=a_n=0$` y

<p class="eq" data-tex>b_n=\frac4T\int_0^{1}f(x)\operatorname{sen}(n\pi x)\,dx=2\int_0^1(x-1)\operatorname{sen}(n\pi x)\,dx=-\frac{2}{n\pi}\quad\Rightarrow\quad F(x)=-\sum_{n=1}^{\infty}\frac{2}{n\pi}\operatorname{sen}(n\pi x)</p>

**d)** En `$x=\tfrac12$`: `$f(\tfrac12)=-\tfrac12$` y `$\operatorname{sen}\frac{n\pi}2$` solo sobrevive con `$n=2k-1$` impar, valiendo `$(-1)^{k+1}$`:

<p class="eq" data-tex>-\frac12=-\frac2\pi\sum_{k=1}^{\infty}\frac{(-1)^{k+1}}{2k-1}\ \Rightarrow\ \sum_{k=1}^{\infty}\frac{(-1)^{k+1}}{2k-1}=\frac\pi4</p>

> Nota: en los apuntes las dos ramas de `$g$` aparecen intercambiadas respecto a lo que luego se calcula. Se ha escrito el enunciado en la forma coherente con la resolución (`$f=x-1$` en `$(0,1)$`).

</details>
