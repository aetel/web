---
title: "Desarrollos en serie, sumas y EDO (exámenes 2010–2015)"
tipo: ejercicio
tema: "Tema 5 · Series de potencias y de Fourier"
orden: 5040
resumen: "Desarrollar funciones racionales, deducir derivadas de orden alto, sumar series con x/(1−x)², derivar e integrar series y recuperar la función resolviendo una EDO."
keywords: [ejercicio, desarrollo en serie, Maclaurin, suma de series, EDO, derivación término a término, Julio 2013, Julio 2012, Junio 2015, Enero 2013, Enero 2012, Julio 2010]
---

## Ejercicio 1 (Julio 2013)

Desarrolla `$f(x)=\dfrac{x^3-2x^2+5x-3}{x-1}$` en serie de potencias de `$x$`, da el intervalo de convergencia y deduce `$f^{(7)}(0)$`.

<details>
<summary>Solución</summary>

Se divide: `$x^3-2x^2+5x-3=(x-1)(x^2-x+4)+1$`, luego

<p class="eq" data-tex>f(x)=x^2-x+4+\frac1{x-1}=x^2-x+4-\sum_{n=0}^{\infty}x^n=3-2x-\sum_{n=3}^{\infty}x^n</p>

(los términos en `$1,x,x^2$` se combinan: `$4-1=3$`, `$-x-x=-2x$`, `$x^2-x^2=0$`.) Es geométrica: converge si `$\lvert x\rvert<1$`; en `$x=\pm1$` el término `$x^n\not\to0$`. **Intervalo: `$(-1,1)$`.**

Como el coeficiente de `$x^7$` es `$-1=\dfrac{f^{(7)}(0)}{7!}$`: **`$f^{(7)}(0)=-7!=-5040$`.**

(Comprobación con derivadas: `$f(0)=3$`, `$f'(0)=-2$`, `$f''(0)=0$`, `$f'''(0)=-6$`, `$f^{(4)}(0)=-24$`, … = `$-n!$` para `$n\ge3$`.)

</details>

## Ejercicio 2 (Julio 2012)

**a)** Desarrolla `$f(x)=\dfrac{x}{(1-x)^2}$` en serie de potencias de `$x$` y da su intervalo de convergencia. **b)** Calcula `$\displaystyle\sum_{n=1}^{\infty}n\Bigl(\frac9{10}\Bigr)^n$`.

<details>
<summary>Solución</summary>

**a)** `$f(0)=0$`, `$f'=\frac{1+x}{(1-x)^3}\Rightarrow1$`, `$f''=\frac{4+2x}{(1-x)^4}\Rightarrow4$`, `$f'''(0)=18$`, `$f^{(4)}(0)=96$`. Los coeficientes `$\frac{f^{(n)}(0)}{n!}$` son `$1,2,3,4,\dots$`:

<p class="eq" data-tex>f(x)=\sum_{n=1}^{\infty}n\,x^n</p>

`$r=1$`; en `$x=\pm1$` el término `$n\,x^n$` no tiende a 0. **Intervalo `$(-1,1)$`.**

**b)** Es `$f(9/10)=\dfrac{9/10}{(1/10)^2}=90$`.

</details>

## Ejercicio 3 (Julio 2010)

Descompón `$\dfrac{1}{1-13x+42x^2}$` en fracciones simples y úsalo para desarrollarla en serie.

<details>
<summary>Solución</summary>

`$42x^2-13x+1=(6x-1)(7x-1)$` y

<p class="eq" data-tex>\frac1{1-13x+42x^2}=\frac{6}{6x-1}-\frac{7}{7x-1}=\frac{7}{1-7x}-\frac{6}{1-6x}=\sum_{n=0}^{\infty}\bigl(7^{n+1}-6^{n+1}\bigr)x^n</p>

(`$1,\ 13,\ 127,\ 1105,\dots$`). Converge para `$\lvert x\rvert<\frac17$`.

</details>

## Ejercicio 4 (Junio 2015)

`$f(x)=2+\displaystyle\sum_{n=1}^{\infty}\frac{(-1)^n2^n}{n!}x^n$`. **a)** Dominio. **b)** Comprueba que `$f'+2f=2$`, `$f(0)=2$`. **c)** Deduce `$f$`.

<details>
<summary>Solución</summary>

**a)** `$\frac1r=\lim\frac2{n+1}=0$`: converge en todo `$\mathbb R$`.

**b)** `$f'=-2+\dfrac{2^2}{1!}x-\dfrac{2^3}{2!}x^2+\dots$` y `$2f=4-4x+\dfrac{2^3}{2!}x^2-\dots$`: al sumar se cancelan los términos y queda `$2$`. Además `$f(0)=2$`.

**c)** `$y'+2y=2$` es separable: `$\dfrac{dy}{1-y}=2\,dx\Rightarrow y=1-Ae^{-2x}$`. Con `$y(0)=2$`: `$A=-1$`:

<p class="eq" data-tex>f(x)=1+e^{-2x}</p>

(Efectivamente `$e^{-2x}=\sum\frac{(-2x)^n}{n!}=1+\sum_{n\ge1}\dots$`.)

</details>

## Ejercicio 5 (Enero 2013)

`$f(x)=\displaystyle\sum_{n=1}^{\infty}\frac{n+1}{n\cdot n!}x^n$`. **a)** Dominio. **b)** `$h(x)=\displaystyle\int_0^xt\,f'(t)\,dt$` como serie. **c)** Exprésala con `$e^x$`.

<details>
<summary>Solución</summary>

**a)** `$r=\infty$` (ver el ejercicio anterior del tema).

**b)** `$f'(t)=\sum\dfrac{n+1}{n\cdot n!}\,n\,t^{n-1}=\sum\dfrac{n+1}{n!}t^{n-1}$`, así que `$t f'(t)=\sum\dfrac{n+1}{n!}t^n$` y, integrando término a término,

<p class="eq" data-tex>h(x)=\sum_{n=1}^{\infty}\frac{n+1}{n!}\cdot\frac{x^{n+1}}{n+1}=\sum_{n=1}^{\infty}\frac{x^{n+1}}{n!}</p>

**c)** `$h(x)=x\sum_{n\ge1}\frac{x^n}{n!}=x\,(e^x-1)$`.

</details>

## Ejercicio 6 (Enero 2012)

`$f(x)=1+\displaystyle\sum_{n=1}^{\infty}\frac{x^{2n}}{(2n)!}$`. **a)** Dominio. **b)** Comprueba que `$f+f'=e^x$`. **c)** Deduce `$f$`.

<details>
<summary>Solución</summary>

**a)** Todo `$\mathbb R$`. **b)** `$f=1+\frac{x^2}{2!}+\frac{x^4}{4!}+\dots$`, `$f'=\frac{x}{1!}+\frac{x^3}{3!}+\dots$` (solo potencias impares); la suma contiene todas las potencias: `$e^x=1+\sum_{n\ge1}\frac{x^n}{n!}$`. **c)** `$y'+y=e^x$`: `$u=e^{-x}$`, `$e^{-x}v'=e^x\Rightarrow v=\tfrac12e^{2x}+C$`, `$y=\tfrac12e^x+Ce^{-x}$`; con `$f(0)=1$`, `$C=\tfrac12$`:

<p class="eq" data-tex>f(x)=\frac{e^x+e^{-x}}{2}=\cosh x</p>

</details>
