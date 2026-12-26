---
title: "Series numéricas: convergencia y criterios"
tipo: apunte
tema: "Tema 4 · Series numéricas"
orden: 4010
resumen: "Sucesiones y series, condición necesaria de convergencia, propiedades y criterios para series de términos no negativos: D'Alembert (cociente), Raabe y Cauchy (raíz)."
keywords: [series, sucesión, convergencia, divergencia, D'Alembert, cociente, Raabe, Cauchy, raíz, términos no negativos]
---

## 1. Definiciones

Una **sucesión** `$a_n$` es un conjunto ordenado de números (por ejemplo `$1,1,2,3,5,8,13,\dots$`); puede darse en función de la posición: `$a_n=n+3$`.

Una **serie** es la sucesión de las **sumas parciales** de otra: `$S_n=a_1+a_2+\dots+a_n$`, y se escribe `$\displaystyle\sum_{n=n_0}^{\infty}a_n$`.

- **Convergente**: `$\sum a_n=K\in\mathbb R$` (las sumas parciales tienen límite finito).
- **Divergente**: `$\sum a_n\to\infty$` (o no tiene límite).

### Condición necesaria

<p class="eq" data-tex>\sum a_n\ \text{converge}\ \Longrightarrow\ \lim_{n\to\infty}a_n=0\qquad\Longleftrightarrow\qquad \lim a_n\ne0\ \Longrightarrow\ \sum a_n\ \text{diverge}</p>

El recíproco es **falso**: `$\sum\frac1n$` tiene `$a_n\to0$` y diverge.

### Propiedades

- Linealidad: `$\sum(\alpha a_n+\beta b_n)=\alpha\sum a_n+\beta\sum b_n$` (si ambas convergen).
- Asociativa: `$\sum(a_n+b_n)+c_n=\sum a_n+(b_n+c_n)$`.
- Quitar o añadir un número finito de términos no cambia el carácter (sí cambia la suma).

## 2. Series de términos no negativos

`$\sum a_n$` con `$a_n\ge0$` para todo `$n$`. Hay criterios «automáticos».

### Criterio de D'Alembert (cociente)

<p class="eq" data-tex>L=\lim_{n\to\infty}\frac{a_{n+1}}{a_n}\qquad\begin{cases}L<1&\text{converge}\\L=1&\text{no informa}\\L>1&\text{diverge}\end{cases}</p>

Ideal con factoriales y exponenciales. Ejemplo: `$\displaystyle\sum\frac{2^n}{n!}$`: `$\dfrac{a_{n+1}}{a_n}=\dfrac{2}{n+1}\to0<1$`, **converge**.

### Criterio de Raabe

Se usa cuando D'Alembert da `$L=1$` (típico en cocientes de polinomios):

<p class="eq" data-tex>R=\lim_{n\to\infty}n\Bigl(1-\frac{a_{n+1}}{a_n}\Bigr)\qquad\begin{cases}R<1&\text{diverge}\\R=1&\text{no informa}\\R>1&\text{converge}\end{cases}</p>

Ejemplo: `$\displaystyle\sum\frac{2n+1}{n^3+3}$`. D'Alembert da 1. Con Raabe:

<p class="eq" data-tex>n\Bigl(1-\frac{a_{n+1}}{a_n}\Bigr)=n\cdot\frac{4n^3+9n^2+5n-5}{2n^4+7n^3+9n^2+11n+4}\to2>1</p>

**Converge.** (Es lo esperable: `$a_n\sim 2/n^2$`.)

### Criterio de Cauchy (raíz)

<p class="eq" data-tex>L=\lim_{n\to\infty}\sqrt[n]{a_n}\qquad\begin{cases}L<1&\text{converge}\\L=1&\text{no informa}\\L>1&\text{diverge}\end{cases}</p>

Ideal cuando todo el término está elevado a `$n$`. Ejemplo: `$\displaystyle\sum\frac{\bigl(\frac{n+1}{n}\bigr)^{2n}}{3^n}$`:

<p class="eq" data-tex>\sqrt[n]{a_n}=\frac{\bigl(\frac{n+1}{n}\bigr)^{2}}{3}\to\frac13<1\ \Rightarrow\ \text{converge}</p>

## 3. Comparación en el infinito

Si `$a_n\sim b_n$` cuando `$n\to\infty$` (`$\lim a_n/b_n=k\in(0,\infty)$`) y ambas son positivas, `$\sum a_n$` y `$\sum b_n$` **tienen el mismo carácter**. Se compara con la serie armónica generalizada `$\sum 1/n^\alpha$` (ver la página siguiente). Ejemplo: `$\dfrac{1}{n+1}\sim\dfrac1n$` diverge.

## 4. Elegir el criterio

| El término tiene… | Prueba primero |
|---|---|
| factoriales, `$a^n$`, productos | D'Alembert |
| todo elevado a `$n$` | Cauchy (raíz) |
| cociente de polinomios o raíces | comparación con `$1/n^\alpha$`; si D'Alembert da 1, Raabe |
| `$(-1)^n$` | serie alternada: Leibniz (página siguiente) |
