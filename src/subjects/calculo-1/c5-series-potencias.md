---
title: "Series de potencias"
tipo: apunte
tema: "Tema 5 · Series de potencias y de Fourier"
orden: 5010
resumen: "Radio y campo de convergencia (con estudio de extremos), desarrollos en serie de funciones racionales y de exponencial, derivación e integración término a término y suma de series."
keywords: [series de potencias, radio de convergencia, campo de convergencia, centro, desarrollo en serie, derivación término a término]
---

## 1. Definición

Una **serie de potencias** es una función que depende de `$x$` y de `$n$`:

<p class="eq" data-tex>f(x)=\sum_{n=n_0}^{\infty}a_n\,(x-c)^n</p>

`$a_n$` son los coeficientes y `$c$` es el **centro**.

## 2. Convergencia

El conjunto de valores de `$x$` donde la serie converge es siempre un intervalo con centro `$c$` y radio `$r$`: `$(c-r,\,c+r)$` más, quizá, alguno de los extremos. Los valores del interior dan series convergentes; en `$x=c\pm r$` hay que **estudiar a mano** las dos series numéricas que resultan.

**Radio de convergencia**

<p class="eq" data-tex>\frac1r=\lim_{n\to\infty}\frac{\lvert a_{n+1}\rvert}{\lvert a_n\rvert}\qquad\text{o}\qquad\frac1r=\lim_{n\to\infty}\sqrt[n]{\lvert a_n\rvert}</p>

`$1/r=0$` significa radio infinito (converge en todo `$\mathbb R$`) y `$1/r=\infty$` radio 0 (solo en el centro).

**Pasos**

1. Identifica `$c$` y `$a_n$`.
2. Calcula `$r$`.
3. Intervalo seguro: `$(c-r,c+r)$`.
4. Sustituye `$x=c-r$` y `$x=c+r$` y analiza cada serie numérica (Leibniz, Raabe, armónica…).
5. Escribe el campo de convergencia con corchetes o paréntesis según cada extremo.

### Ejemplo: `$\displaystyle\sum_{n=1}^{\infty}\frac{x^n}{(n+1)2^n}$`

`$c=0$`, `$\dfrac1r=\lim\dfrac{(n+1)2^n}{(n+2)2^{n+1}}=\dfrac12\Rightarrow r=2$`. Intervalo seguro `$(-2,2)$`.

- `$x=-2$`: `$\sum\dfrac{(-1)^n}{n+1}$`, alternada que cumple Leibniz → converge.
- `$x=2$`: `$\sum\dfrac1{n+1}\sim\sum\dfrac1n$` → diverge.

Campo de convergencia: `$[-2,2)$`.

## 3. Desarrollos en serie que conviene saberse

<p class="eq" data-tex>\frac1{1-x}=\sum_{n=0}^{\infty}x^n\ \ (\lvert x\rvert<1),\qquad e^x=\sum_{n=0}^{\infty}\frac{x^n}{n!}\ \ (x\in\mathbb R)</p>

Derivando `$\frac1{1-x}$` término a término (y multiplicando por `$x$`):

<p class="eq" data-tex>\frac{x}{(1-x)^2}=\sum_{n=1}^{\infty}n\,x^n\qquad(\lvert x\rvert<1)</p>

Un uso típico: `$\displaystyle\sum n\Bigl(\tfrac9{10}\Bigr)^n=\dfrac{9/10}{(1/10)^2}=90$`.

## 4. Derivar e integrar término a término

Dentro del intervalo de convergencia una serie de potencias se puede **derivar** e **integrar** término a término y el radio no cambia (los extremos sí pueden cambiar).

<p class="eq" data-tex>f'(x)=\sum n\,a_n\,x^{n-1},\qquad \int_0^x f(t)\,dt=\sum a_n\frac{x^{n+1}}{n+1}</p>

Con esto se identifican series con funciones conocidas y se **suman** series.

## 5. Desarrollo de una función

Dos caminos:

- **Por derivadas** (Maclaurin): `$a_n=\dfrac{f^{(n)}(0)}{n!}$`. De aquí sale la regla útil: si se conoce el desarrollo, `$f^{(n)}(0)=n!\cdot(\text{coeficiente de }x^n)$`.
- **Por división o fracciones simples**, para funciones racionales (ver los ejemplos).

## 6. Series de potencias y ecuaciones diferenciales

Si una serie `$f(x)$` verifica una EDO (por ejemplo `$f'+2f=2$`), se puede comprobar sustituyendo los desarrollos y luego **resolver la EDO** con los métodos del Tema 3 para identificar la función: así se pasa de una serie a una expresión cerrada.
