---
title: "Teorema fundamental del cálculo (exámenes 2012–2016)"
tipo: ejercicio
tema: "Tema 2 · Integrales"
orden: 2050
resumen: "Seis problemas de examen: límites con integrales, extremos de una función integral, constancia, comparación de integrales y cálculo de f a partir de una ecuación integral."
keywords: [ejercicio, teorema fundamental del cálculo, función integral, extremos, límite, par, constante, Junio 2012, Enero 2016, Julio 2015, Julio 2012, Julio 2014]
---

## Ejercicio 1 (Junio 2012)

`$f(x)=\dfrac{1}{x^3}\displaystyle\int_0^x t^2\operatorname{sen}t\,dt$` para `$x\ne0$`, `$f(0)=k$`. **a)** Halla `$k$` para que `$f$` sea continua. **b)** ¿Es derivable en 0? Calcula `$f'(0)$`.

<details>
<summary>Solución</summary>

**a)** `$\displaystyle\lim_{x\to0}\frac{\int_0^xt^2\operatorname{sen}t\,dt}{x^3}$` es `$\frac00$`. L'Hôpital (el TFC deriva la integral): `$\lim\dfrac{x^2\operatorname{sen}x}{3x^2}=\lim\dfrac{\operatorname{sen}x}{3}=0$`. Para que sea continua, **`$k=0$`**.

**b)** Por definición:

<p class="eq" data-tex>f'(0)=\lim_{x\to0}\frac{f(x)-0}{x}=\lim\frac{\int_0^xt^2\operatorname{sen}t\,dt}{x^4}\overset{L'H}{=}\lim\frac{x^2\operatorname{sen}x}{4x^3}=\lim\frac{\operatorname{sen}x}{4x}=\frac14</p>

**Derivable en 0 y `$f'(0)=\tfrac14$`.**

</details>

## Ejercicio 2 (Enero 2016)

`$f(x)=\displaystyle\int_0^{x^2}\frac{t-1}{t^2+1}e^t\,dt$`. **a)** Continuidad y derivabilidad. **b)** Máximos y mínimos. **c)** `$\displaystyle\lim_{x\to0}\frac{f(x)}{e^{x^2}-1}$`.

<details>
<summary>Solución</summary>

**a)** El integrando `$g(t)=\frac{t-1}{t^2+1}e^t$` es continuo en `$\mathbb R$` y el límite superior `$h(x)=x^2$` es derivable. Por el TFC `$f$` es continua y derivable en `$\mathbb R$`, con

<p class="eq" data-tex>f'(x)=2x\cdot\frac{x^2-1}{x^4+1}\,e^{x^2}</p>

**b)** `$f'(x)=0\iff x(x^2-1)=0\iff x=0,\ \pm1$` (los otros factores nunca se anulan). Signo de `$f'$` = signo de `$x(x^2-1)$`:

- `$x<-1$`: `$-$` · `$-1<x<0$`: `$+$` · `$0<x<1$`: `$-$` · `$x>1$`: `$+$`.

Luego **mínimos en `$x=-1$` y `$x=1$`** y **máximo en `$x=0$`**. (Con la segunda derivada: `$f''(0)=-2<0$`, `$f''(\pm1)=e>0$`.)

**c)** `$\frac00$`: `$\displaystyle\lim\frac{f'(x)}{2x\,e^{x^2}}=\lim\frac{2x(x^2-1)e^{x^2}}{(x^4+1)\cdot2x\,e^{x^2}}=\lim\frac{x^2-1}{x^4+1}=-1$`.

</details>

## Ejercicio 3 (Enero 2016)

Si `$\displaystyle\int_0^xf(t)\,dt=x^2(1+x)$` con `$f$` continua, calcula `$f(2)$`.

<details>
<summary>Solución</summary>

Se deriva con el TFC: `$f(x)=2x(1+x)+x^2=3x^2+2x$`. Entonces **`$f(2)=16$`**.

</details>

## Ejercicio 4 (Julio 2014)

Prueba que `$f(x)=\displaystyle\int_0^{1/x}\frac{dt}{1+t^2}+\int_0^x\frac{dt}{1+t^2}$` es constante para `$x>0$`.

<details>
<summary>Solución</summary>

Basta ver que `$f'(x)=0$`:

<p class="eq" data-tex>f'(x)=-\frac1{x^2}\cdot\frac{1}{1+\frac1{x^2}}+\frac1{1+x^2}=-\frac{1}{x^2+1}+\frac1{1+x^2}=0</p>

Luego `$f$` es constante (de hecho `$f=\operatorname{arctg}\frac1x+\operatorname{arctg}x=\frac\pi2$`).

</details>

## Ejercicio 5 (Julio 2015)

`$f(x)=\displaystyle\int_x^{x+\pi}\lvert\operatorname{sen}t\rvert\,dt$`. **a)** `$f(0)$`. **b)** Prueba que `$f'(x)=0$` para todo `$x$`. **c)** Calcula `$f(x)$`.

<details>
<summary>Solución</summary>

**a)** `$f(0)=\int_0^\pi\operatorname{sen}t\,dt=[-\cos t]_0^\pi=2$` (el seno es positivo en `$(0,\pi)$`).

**b)** TFC (integrando continuo, límites derivables): `$f'(x)=\lvert\operatorname{sen}(x+\pi)\rvert-\lvert\operatorname{sen}x\rvert=\lvert-\operatorname{sen}x\rvert-\lvert\operatorname{sen}x\rvert=0$`.

**c)** `$f'=0$` en todo `$\mathbb R$` → `$f$` constante, y `$f(0)=2$`: **`$f(x)=2$`** para todo `$x$`.

</details>

## Ejercicio 6 (Julio 2012)

`$f(x)=\displaystyle\int_0^{x^2}\frac{e^t}{1+\cos^2t}\,dt$`. **a)** Crecimiento y mínimo absoluto. **b)** Justifica `$\displaystyle\int_0^{x^2}\frac{e^t}{1+\cos^2t}dt\ge\int_0^{x^2}\frac{e^t}{2}dt$` y deduce `$\lim_{x\to\infty}f$`. **c)** Prueba que `$f$` es par y calcula `$\lim_{x\to-\infty}f$`. **d)** ¿Tiene `$f(x)=100$` solución? ¿Cuántas?

<details>
<summary>Solución</summary>

**a)** `$f'(x)=2x\dfrac{e^{x^2}}{1+\cos^2x^2}$`. El factor `$\dfrac{e^{x^2}}{1+\cos^2x^2}$` es positivo, luego el signo es el de `$x$`: `$f$` **decrece si `$x<0$` y crece si `$x>0$`**. Mínimo absoluto en `$x=0$`, con `$f(0)=0$`.

**b)** Como `$0\le\cos^2t\le1$`, `$1\le1+\cos^2t\le2$` y `$\dfrac1{1+\cos^2t}\ge\dfrac12$`; multiplicando por `$e^t>0$` y integrando se obtiene la desigualdad. Además

<p class="eq" data-tex>\int_0^{x^2}\frac{e^t}2dt=\frac{e^{x^2}-1}{2}\xrightarrow[x\to\infty]{}\infty\ \Rightarrow\ \lim_{x\to\infty}f(x)=\infty</p>

**c)** `$f(-x)=\int_0^{(-x)^2}\dots=\int_0^{x^2}\dots=f(x)$`: **par**. Por simetría `$\lim_{x\to-\infty}f=\infty$`.

**d)** `$f$` es continua, `$f(0)=0<100$` y `$f\to\infty$`. Por Bolzano (valores intermedios) existe una solución con `$x>0$`; es **única** en `$x>0$` porque `$f$` es estrictamente creciente. Por ser par, `$-x$` también lo es. **Exactamente dos soluciones.**

</details>
