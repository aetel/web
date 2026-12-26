---
title: "Series importantes y alternadas"
tipo: apunte
tema: "Tema 4 · Series numéricas"
orden: 4020
resumen: "Series geométrica, armónica y telescópica (con su suma) y series de términos alternados con el criterio de Leibniz."
keywords: [serie geométrica, serie armónica, serie telescópica, series alternadas, Leibniz, suma de series]
---

## 1. Serie geométrica

<p class="eq" data-tex>\sum_{n=n_0}^{\infty}a\,r^n</p>

`$a$` es el coeficiente y `$r$` la razón. **Converge si `$\lvert r\rvert<1$`**, y entonces

<p class="eq" data-tex>\sum_{n=n_0}^{\infty}a\,r^n=\frac{a\,r^{n_0}}{1-r}=\frac{\text{primer término}}{1-r}</p>

**Ejemplos**

- `$\displaystyle\sum_{n=0}^{\infty}\frac{2^n+3^n}{5^n}=\sum\Bigl(\frac25\Bigr)^n+\sum\Bigl(\frac35\Bigr)^n=\frac{1}{1-\frac25}+\frac{1}{1-\frac35}=\frac53+\frac52=\frac{25}{6}$`
- `$\displaystyle\sum_{n=2}^{\infty}\frac{3^n}{4^{n+2}}=\sum\frac1{16}\Bigl(\frac34\Bigr)^n=\dfrac{\frac1{16}\cdot\frac9{16}}{1-\frac34}=\frac{9}{64}$`

## 2. Serie armónica generalizada

<p class="eq" data-tex>\sum_{n=n_0}^{\infty}\frac{1}{n^{\alpha}}\quad\begin{cases}\alpha>1&\text{converge}\quad\bigl(\sum\frac1{n^2}\bigr)\\ \alpha\le1&\text{diverge}\quad\bigl(\sum\frac1{\sqrt n},\ \sum\frac1n\bigr)\end{cases}</p>

## 3. Serie telescópica

<p class="eq" data-tex>\sum_{n=1}^{\infty}(x_n-x_{n+1})=x_1-\lim_{n\to\infty}x_n\qquad\qquad \sum_{n=1}^{\infty}(x_{n+1}-x_n)=\lim_{n\to\infty}x_n-x_1</p>

Convergen si `$x_n$` converge. Para llegar a esa forma se suele **descomponer en fracciones simples**.

**Ejemplo.** `$\displaystyle\sum_{n=1}^{\infty}\frac{1}{n^4+2n^3+n^2}$`. Como `$n^4+2n^3+n^2=n^2(n+1)^2$`:

<p class="eq" data-tex>\frac{1}{n^2(n+1)^2}=\frac1{n^2}-\frac1{(n+1)^2}\ \Rightarrow\ \sum=x_1-\lim x_n=1-0=1\quad\bigl(x_n=\tfrac1{n^2}\bigr)</p>

**Ejemplo con logaritmos.** `$\displaystyle\sum_{n=1}^{\infty}\ln\frac{\cos\frac1{n+1}}{\cos\frac1n}=\sum\bigl(x_{n+1}-x_n\bigr)$` con `$x_n=\ln\cos\frac1n$`: la suma es `$\lim x_n-x_1=\ln\cos0-\ln\cos1=-\ln(\cos1)$`.

## 4. Series de términos alternados

`$\displaystyle\sum_{n=n_0}^{\infty}(-1)^n a_n$` con `$a_n>0$`: los términos son positivos y negativos de forma alternada.

**Criterio de Leibniz.** Si

1. `$\displaystyle\lim_{n\to\infty}\lvert a_n\rvert=0$`, y
2. `$\lvert a_{n+1}\rvert<\lvert a_n\rvert$` (la sucesión decrece, al menos a partir de cierto `$n$`),

entonces la serie **converge**.

Si falla la primera condición, la serie diverge (condición necesaria). Para probar la segunda se puede comparar `$\lvert a_{n+1}\rvert$` y `$\lvert a_n\rvert$` directamente.

**Ejemplo.** `$\displaystyle\sum(-1)^n\frac{2n}{n^2+n+25}$`: el límite es 0 y `$\dfrac{2(n+1)}{(n+1)^2+(n+1)+25}<\dfrac{2n}{n^2+n+25}$` se reduce a `$n^2+n>25$`, que se cumple desde `$n=5$`. Converge por Leibniz.
