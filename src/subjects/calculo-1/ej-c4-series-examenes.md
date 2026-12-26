---
title: "Series numéricas: ejercicios de examen (2010–2015)"
tipo: ejercicio
tema: "Tema 4 · Series numéricas"
orden: 4030
resumen: "Sumas de series geométricas y telescópicas y estudio del carácter con D'Alembert, Raabe, Leibniz y comparación."
keywords: [ejercicio, series, geométrica, telescópica, D'Alembert, Raabe, Leibniz, Julio 2013, Julio 2010, Junio 2010, Julio 2014, Julio 2015]
---

## Ejercicio 1: sumas geométricas

Calcula la suma de **a)** `$\displaystyle\sum_{n=3}^{\infty}\frac{2\cdot5^{n+2}}{7^{n+1}}$` (Julio 2013), **b)** `$\displaystyle\sum_{n=0}^{\infty}\Bigl(\frac7{6^n}-\frac6{7^n}\Bigr)$` (Julio 2010), **c)** `$\displaystyle\sum_{n=1}^{\infty}\frac{159}{10^{3n}}$` (Junio 2010).

<details>
<summary>Solución</summary>

**a)** `$\dfrac{2\cdot5^{n+2}}{7^{n+1}}=\dfrac{50}{7}\Bigl(\dfrac57\Bigr)^n$`, razón `$\frac57$`, primer término (`$n=3$`) `$\frac{50}{7}\cdot\frac{125}{343}$`:

<p class="eq" data-tex>S=\frac{\frac{50}{7}\cdot\frac{125}{343}}{1-\frac57}=\frac{50\cdot125\cdot7}{7\cdot343\cdot2}=\frac{3125}{343}=\frac{5^5}{7^3}</p>

**b)** Dos geométricas convergentes: `$\dfrac{7}{1-\frac16}-\dfrac{6}{1-\frac17}=\dfrac{42}{5}-7=\dfrac75$`.

**c)** `$\dfrac{159}{10^{3n}}=159\Bigl(\dfrac1{1000}\Bigr)^n$`, razón `$\frac1{1000}$`:

<p class="eq" data-tex>S=\frac{\frac{159}{1000}}{1-\frac1{1000}}=\frac{159}{999}=\frac{53}{333}</p>

</details>

## Ejercicio 2: carácter (Julio 2014 y Julio 2015)

Estudia la convergencia de **a)** `$\displaystyle\sum_{n=1}^{\infty}\frac{n+1}{n\,2^n}$`, **b)** `$\displaystyle\sum_{n=1}^{\infty}\frac{(-1)^n}{n^2+1}$`, **c)** `$\displaystyle\sum_{n=1}^{\infty}(-1)^n\frac{2n}{n^2+n+25}$`, **d)** `$\displaystyle\sum_{n=1}^{\infty}\Bigl(\frac{2n-7}{3n^3+2}+\frac{(-1)^n}{2^n+1}\Bigr)$`.

<details>
<summary>Solución</summary>

**a)** D'Alembert: `$\dfrac{a_{n+1}}{a_n}=\dfrac{(n+2)\,n}{(n+1)^2\cdot2}\to\dfrac12<1$` → **converge**.

**b)** Alternada. Leibniz: `$\frac1{n^2+1}\to0$` y `$\frac1{(n+1)^2+1}<\frac1{n^2+1}$` → **converge**.

**c)** Alternada. Leibniz: `$\frac{2n}{n^2+n+25}\to0$`. Decrece si `$2(n+1)(n^2+n+25)<2n(n^2+3n+27)$`, que se simplifica a `$25<n^2+n$`, cierto desde `$n=5$` → **converge**.

**d)** Se separa en dos series (si las dos convergen, converge la suma):

- `$\sum\dfrac{2n-7}{3n^3+2}$`: D'Alembert da 1. Raabe: `$n(1-a_{n+1}/a_n)\to2>1$` → converge. (También por comparación con `$\sum1/n^2$`.)
- `$\sum\dfrac{(-1)^n}{2^n+1}$`: alternada con `$\frac1{2^n+1}\to0$` decreciente → converge por Leibniz.

**La suma converge.**

</details>

## Ejercicio 3: suma telescópica

Calcula `$\displaystyle\sum_{n=1}^{\infty}\ln\!\Bigl(\frac{\cos\frac1{n+1}}{\cos\frac1n}\Bigr)$`.

<details>
<summary>Solución</summary>

Con `$x_n=\ln\cos\frac1n$` la serie es `$\sum(x_{n+1}-x_n)=\lim x_n-x_1=\ln\cos0-\ln\cos1=-\ln(\cos1)$`.

</details>
