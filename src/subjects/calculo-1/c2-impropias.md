---
title: "Integrales impropias"
tipo: apunte
tema: "Tema 2 · Integrales"
orden: 2040
resumen: "Integrales impropias de primera especie (intervalo no acotado) y de segunda especie (integrando no acotado): definición por límites, convergencia y criterio de las integrales de potencias."
keywords: [integrales impropias, primera especie, segunda especie, convergencia, divergencia, límite]
---

Una integral es **impropia** cuando falla alguna de las condiciones de la integral definida normal: el intervalo no está acotado o el integrando se va a infinito en algún punto. Se define con un **límite**. Si el límite es un número real, la integral es **convergente** y ese número es su valor; si no, es **divergente**.

## 1. Primera especie: intervalo no acotado

<p class="eq" data-tex>\int_a^{\infty}f(x)\,dx=\lim_{M\to\infty}\int_a^M f(x)\,dx\qquad(f\text{ continua en }[a,\infty))</p>
<p class="eq" data-tex>\int_{-\infty}^{b}f(x)\,dx=\lim_{M\to-\infty}\int_M^b f(x)\,dx</p>

Para `$\int_{-\infty}^{\infty}f$` se **parte** en un punto `$c$` en dos integrales, cada una con su límite independiente: `$\int_{-\infty}^c f+\int_c^{\infty}f$`. Solo converge si convergen las dos.

> El límite simétrico `$\lim_{M\to\infty}\int_{-M}^{M}f$` es el *valor principal*. Puede existir aunque la integral impropia diverja (por ejemplo con `$f(x)=x$`), así que no es la definición.

## 2. Segunda especie: integrando no acotado

El intervalo es acotado, pero `$f\to\infty$` en un punto del intervalo.

- Si `$f\to\infty$` en `$a$`: `$\displaystyle\int_a^b f=\lim_{M\to a^+}\int_M^b f$`.
- Si `$f\to\infty$` en `$b$`: `$\displaystyle\int_a^b f=\lim_{M\to b^-}\int_a^M f$`.
- Si `$f\to\infty$` en `$c\in(a,b)$`: se parte, `$\displaystyle\int_a^b f=\lim_{M\to c^-}\int_a^M f+\lim_{N\to c^+}\int_N^b f$`, y deben converger las dos.

## 3. Método

1. Identifica la especie (¿dónde está el problema: en el infinito o en un punto?).
2. Calcula una **primitiva** (muchas veces por partes).
3. Evalúa en los extremos con el límite. Los `$0\cdot\infty$` que aparezcan se resuelven con L'Hôpital.

### Ejemplos

**a)** `$\displaystyle\int_2^{\infty}\frac{\ln x}{x}dx=\lim_{M\to\infty}\frac{\ln^2x}{2}\Bigr|_2^M=\lim\Bigl(\frac{\ln^2M}{2}-\frac{\ln^22}{2}\Bigr)=\infty$` → **diverge**.

**b)** `$\displaystyle\int_0^1x\ln x\,dx$` es de 2.ª especie (`$\ln x\to-\infty$` en 0). Por partes con `$u=\ln x,\ dv=x\,dx$`:

<p class="eq" data-tex>\int_M^1x\ln x\,dx=\Bigl[\frac{x^2}{2}\ln x-\frac{x^2}{4}\Bigr]_M^1=-\frac14-\frac{M^2}{2}\ln M+\frac{M^2}{4}\xrightarrow[M\to0^+]{}-\frac14</p>

porque `$M^2\ln M\to0$` (L'Hôpital sobre `$\frac{\ln M}{1/M^2}$`). **Converge** a `$-\tfrac14$`.

**c)** `$\displaystyle\int_1^{\infty}\frac{dx}{2x^2}=\lim_{M\to\infty}\Bigl(-\frac{1}{2x}\Bigr)\Bigr|_1^M=\frac12$` → **converge** a `$\tfrac12$`.

## 4. Integrales de potencias (para comparar)

<p class="eq" data-tex>\int_1^{\infty}\frac{dx}{x^{\alpha}}\ \text{converge}\iff\alpha>1,\qquad \int_0^{1}\frac{dx}{x^{\alpha}}\ \text{converge}\iff\alpha<1</p>
