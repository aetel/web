---
title: "EDO: lineales y Bernoulli en exámenes (2012–2016)"
tipo: ejercicio
tema: "Tema 3 · Ecuaciones diferenciales"
orden: 3030
resumen: "Problemas de Cauchy lineales, Bernoulli y ecuaciones integrales que se convierten en EDO, con las constantes ajustadas."
keywords: [ejercicio, EDO, lineal, Bernoulli, problema de Cauchy, ecuación integral, Enero 2016, Enero 2015, Julio 2013, Enero 2013, Julio 2012, Julio 2014, Enero 2014]
---

## Ejercicio 1 (Enero 2016)

Determina `$f$` en `$(-\pi/2,\pi/2)$` con `$f(0)=1$` y `$f'(x)-f(x)\operatorname{tg}x=\cos x$`.

<details>
<summary>Solución</summary>

Lineal con `$y=uv$`: `$u'-u\operatorname{tg}x=0\Rightarrow\ln u=-\ln\cos x\Rightarrow u=\dfrac1{\cos x}$`. Entonces `$\dfrac{1}{\cos x}v'=\cos x\Rightarrow v'=\cos^2x$`, así que

<p class="eq" data-tex>v=\int\cos^2x\,dx=\frac x2+\frac14\operatorname{sen}2x+C\quad\Rightarrow\quad f(x)=\frac1{\cos x}\Bigl(\frac x2+\frac14\operatorname{sen}2x+C\Bigr)</p>

`$f(0)=1\Rightarrow C=1$`.

</details>

## Ejercicio 2 (Enero 2015)

`$f$` cumple `$\displaystyle\int_0^xf(t)\,dt=\frac{x^2}{2}-x-f(x)$`. **a)** Demuestra que `$f'+f=x-1$` y `$f(0)=0$`. **b)** Determina `$f$`.

<details>
<summary>Solución</summary>

**a)** Se deriva (TFC): `$f(x)=x-1-f'(x)\Rightarrow f'+f=x-1$`. En `$x=0$` la integral vale 0: `$0=0-0-f(0)\Rightarrow f(0)=0$`.

**b)** Lineal con `$u=e^{-x}$`: `$e^{-x}v'=x-1\Rightarrow v'=(x-1)e^x\Rightarrow v=(x-2)e^x+C$`. Entonces `$f(x)=x-2+Ce^{-x}$`, y con `$f(0)=0$`, `$C=2$`:

<p class="eq" data-tex>f(x)=x-2+2e^{-x}</p>

</details>

## Ejercicio 3 (Julio 2013)

Sea `$f$` en `$[0,2]$` con `$3\displaystyle\int_0^xf(t)\,dt=\bigl(f(x)+2f(0)\bigr)x$`, `$f(1)=0$`, `$f(2)=3$`. Halla `$f$`.

<details>
<summary>Solución</summary>

Se deriva: `$3f=f'x+f+2f(0)\Rightarrow xf'-2f=-2f(0)$`, es decir `$f'-\dfrac2xf=-\dfrac{2f(0)}{x}$`. Con `$u=x^2$` (de `$u'-\frac{2u}{x}=0$`): `$x^2v'=-\dfrac{2f(0)}{x}\Rightarrow v=\dfrac{f(0)}{x^2}+C$`, luego

<p class="eq" data-tex>f(x)=Cx^2+f(0)</p>

Con `$f(1)=0$`: `$C=-f(0)$`. Con `$f(2)=3$`: `$4C+f(0)=3\Rightarrow-3f(0)=3\Rightarrow f(0)=-1$`, `$C=1$`. **`$f(x)=x^2-1$`.**

Comprobación: `$3\int_0^x(t^2-1)dt=x^3-3x=(x^2-1-2)x$` ✓.

> En los apuntes el enunciado aparece con `$-2f(0)$`. Con ese signo el problema no tiene solución (da `$f(0)=-f(0)$`, luego `$f\equiv Cx^2$`, incompatible con las condiciones), y la respuesta `$x^2-1$` solo cuadra con `$+2f(0)$`. Por eso se ha resuelto con `$+$`.

</details>

## Ejercicio 4 (Enero 2013)

`$f(x)\in[-\pi/2,\pi/2]$` con `$\displaystyle\int_0^x\frac{\operatorname{tg}t}{f(t)}dt+\frac1{f(x)}=9+\cos2x$`. **a)** Demuestra que `$f'-f\operatorname{tg}x=2f^2\operatorname{sen}2x$` y `$f(0)=\tfrac1{10}$`. **b)** Determina `$f$`.

<details>
<summary>Solución</summary>

**a)** Se deriva: `$\dfrac{\operatorname{tg}x}{f}-\dfrac{f'}{f^2}=-2\operatorname{sen}2x$`. Multiplicando por `$-f^2$`: `$f'-f\operatorname{tg}x=2f^2\operatorname{sen}2x$`. En `$x=0$`: `$\frac1{f(0)}=9+1=10$`.

**b)** Es Bernoulli con `$n=2$`. Con `$z=\dfrac1f$`, `$z'=-\dfrac{f'}{f^2}$`: `$z'+z\operatorname{tg}x=-2\operatorname{sen}2x$`. Con `$z=uv$`: `$u=\cos x$`, `$\cos x\,v'=-2\operatorname{sen}2x\Rightarrow v'=-4\operatorname{sen}x\Rightarrow v=4\cos x+C$`.

`$z=\cos x\,(4\cos x+C)$`, y `$z(0)=10\Rightarrow C=6$`:

<p class="eq" data-tex>f(x)=\frac{1}{\cos x\,(4\cos x+6)}</p>

</details>

## Ejercicio 5 (Julio 2012)

**a)** Demuestra que `$y=\dfrac{10}{x^2}\bigl[G(x)-G(1)\bigr]$`, con `$G(x)=\displaystyle\int_0^x\dfrac{\operatorname{sen}t}{t}dt$`, resuelve `$x^3y'+2x^2y=10\operatorname{sen}x$`, `$y(1)=0$`. **b)** Resuelve `$y''+y'=x$`.

<details>
<summary>Solución</summary>

**a)** `$y(1)=0$` es inmediato. Con el TFC, `$G'(x)=\frac{\operatorname{sen}x}{x}$` y

<p class="eq" data-tex>y'=-\frac{20}{x^3}\bigl[G(x)-G(1)\bigr]+\frac{10}{x^2}\frac{\operatorname{sen}x}{x}\ \Rightarrow\ x^3y'+2x^2y=-20[\dots]+10\operatorname{sen}x+20[\dots]=10\operatorname{sen}x\ \checkmark</p>

**b)** Con `$Y=y'$`: `$Y'+Y=x$`. Lineal: `$u=e^{-x}$`, `$e^{-x}v'=x\Rightarrow v=(x-1)e^x+C$`, `$Y=x-1+Ce^{-x}$`. Integrando una vez más:

<p class="eq" data-tex>y=\frac{x^2}{2}-x-Ce^{-x}+A\qquad(C,A\in\mathbb R)</p>

</details>

## Ejercicio 6 (Julio 2014 y Enero 2014)

Resuelve **a)** `$y'+y\operatorname{tg}x=\operatorname{sen}2x$` y **b)** `$y'+xy=x\,e^{-x^2/2}$`.

<details>
<summary>Soluciones</summary>

**a)** `$u=\cos x$`, `$\cos x\,v'=\operatorname{sen}2x\Rightarrow v'=2\operatorname{sen}x\Rightarrow v=-2\cos x+C$`: **`$y=\cos x\,(C-2\cos x)$`**.

**b)** `$u=e^{-x^2/2}$`, `$u\,v'=x\,e^{-x^2/2}\Rightarrow v'=x\Rightarrow v=\frac{x^2}{2}+C$`: **`$y=e^{-x^2/2}\bigl(\frac{x^2}{2}+C\bigr)$`**.

</details>
