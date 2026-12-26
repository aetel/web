---
title: "Integrales: técnicas e impropias (exámenes 2010 y 2014)"
tipo: ejercicio
tema: "Tema 2 · Integrales"
orden: 2060
resumen: "Convergencia de integrales impropias de primera y segunda especie y un ejercicio que relaciona una integral impropia con ∫x·ln x."
keywords: [ejercicio, integrales impropias, convergencia, por partes, Julio 2010, Enero 2014]
---

## Ejercicio 1 (Julio 2010)

Estudia la convergencia de **a)** `$\displaystyle\int_2^{\infty}\frac{\ln x}{x}dx$` y **b)** `$\displaystyle\int_0^1x\ln x\,dx$`.

<details>
<summary>Solución</summary>

**a)** De 1.ª especie. `$\int\frac{\ln x}{x}dx=\frac{\ln^2x}{2}$`, y `$\lim_{M\to\infty}\Bigl(\frac{\ln^2M}{2}-\frac{\ln^22}{2}\Bigr)=\infty$`. **Diverge.**

**b)** De 2.ª especie (en `$x=0$`). Por partes con `$u=\ln x$`, `$dv=x\,dx$`:

<p class="eq" data-tex>\int_M^1x\ln x\,dx=-\frac{M^2}{2}\ln M-\frac14+\frac{M^2}{4}\xrightarrow[M\to0^+]{}-\frac14</p>

(`$M^2\ln M\to0$` por L'Hôpital sobre `$\frac{\ln M}{1/M^2}$`). **Converge a `$-\tfrac14$`.**

</details>

## Ejercicio 2 (Enero 2014)

Sean `$h(x)=\displaystyle\int_0^x2t\,dt$` y `$f(x)=\displaystyle\int_0^{e^x}t\,dt$`.

**a)** Demuestra que `$f'(x)=e^{h'(x)}$`. **b)** Calcula `$I=\displaystyle\int_1^{\infty}\frac{dx}{x\,h'(x)}$` y demuestra que `$I=-2\displaystyle\int_0^1x\ln x\,dx$`.

<details>
<summary>Solución</summary>

**a)** TFC: `$h'(x)=2x$` y `$f'(x)=e^x\cdot e^x=e^{2x}=e^{h'(x)}$`.

**b)** `$h'(x)=2x$`, luego `$I=\int_1^\infty\frac{dx}{2x^2}=\lim_{M\to\infty}\Bigl(-\frac1{2x}\Bigr)_1^M=\frac12$`.

Por otro lado, con el apartado b) del ejercicio anterior, `$\int_0^1x\ln x\,dx=-\frac14$`, y `$-2\cdot\bigl(-\frac14\bigr)=\frac12=I$`. ✓

</details>

## Ejercicio 3: repaso de técnicas

Calcula: **a)** `$\int x^3\ln x\,dx$`, **b)** `$\int e^t\cos t\,dt$`, **c)** `$\int\cos(5x-3)\operatorname{sen}(3x-1)\,dx$`, **d)** `$\int\dfrac{dx}{(x-1)^2(x^2+1)}$`.

<details>
<summary>Soluciones</summary>

- **a)** `$\dfrac{x^4}{4}\ln x-\dfrac{x^4}{16}+C$`
- **b)** `$\dfrac{e^t(\operatorname{sen}t+\cos t)}{2}+C$`
- **c)** `$-\dfrac{\cos(8x-4)}{16}+\dfrac{\cos(2-2x)}{4}+C$`
- **d)** `$-\dfrac12\ln\lvert x-1\rvert-\dfrac1{2(x-1)}+\dfrac14\ln(x^2+1)+C$`

(Los desarrollos están en las páginas de integración por partes y de integrales racionales y trigonométricas.)

</details>
