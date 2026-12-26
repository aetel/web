---
title: "Integrales racionales y trigonométricas"
tipo: apunte
tema: "Tema 2 · Integrales"
orden: 2020
resumen: "Método de fracciones simples paso a paso (división, factorización, descomposición, coeficientes) y fórmulas para productos y potencias de senos y cosenos."
keywords: [integrales racionales, fracciones simples, descomposición, integrales trigonométricas, producto de senos y cosenos, potencias]
---

## 1. Integrales racionales

<p class="eq" data-tex>\int\frac{P(x)}{Q(x)}\,dx\qquad\text{con }P,Q\text{ polinomios}</p>

1. **Si `$\operatorname{gr}P\ge\operatorname{gr}Q$`**, se divide: `$\dfrac{P}{Q}=C(x)+\dfrac{R(x)}{Q(x)}$` (dividendo = divisor·cociente + resto). El cociente se integra directamente.
2. **Se factoriza `$Q(x)$`**. Por ejemplo `$Q=(x-1)^2(x^2+1)$`: `$x=1$` es raíz doble y `$x^2+1$` no tiene raíces reales (irreducible).
3. **Se descompone en fracciones simples**:
   - raíz simple `$x=a$`: `$\dfrac{A}{x-a}$`
   - raíz múltiple `$x=b$` (`$n$` veces): `$\dfrac{B_1}{x-b}+\dfrac{B_2}{(x-b)^2}+\dots+\dfrac{B_n}{(x-b)^n}$`
   - factor irreducible `$c_1x^2+c_2x+c_3$`: `$\dfrac{Mx+N}{c_1x^2+c_2x+c_3}$`
4. **Se calculan las constantes**: se reduce a común denominador y se identifican coeficientes (o se sustituyen valores de `$x$`).
5. **Se integra** cada fracción: las de la forma `$\frac{A}{x-a}$` dan logaritmos, las de `$\frac{1}{(x-b)^k}$` dan potencias y `$\frac{Mx+N}{x^2+1}$` da logaritmo más arcotangente.

### Ejemplo

`$\displaystyle\int\frac{dx}{(x-1)^2(x^2+1)}$`. Se busca

<p class="eq" data-tex>\frac{1}{(x-1)^2(x^2+1)}=\frac{A}{x-1}+\frac{B}{(x-1)^2}+\frac{Mx+N}{x^2+1}</p>

Igualando numeradores se obtiene el sistema

<p class="eq" data-tex>\begin{cases}x^3:&A+M=0\\ x^2:&-A+B-2M+N=0\\ x:&A+M-2N=0\\ x^0:&-A+B+N=1\end{cases}\ \Rightarrow\ A=-\tfrac12,\ B=\tfrac12,\ M=\tfrac12,\ N=0</p>

Comprobación rápida en `$x=0$`: `$\;1=\tfrac12+\tfrac12+0$`. Integrando:

<p class="eq" data-tex>\int\frac{dx}{(x-1)^2(x^2+1)}=-\frac12\ln\lvert x-1\rvert-\frac{1}{2(x-1)}+\frac14\ln(x^2+1)+C</p>

## 2. Integrales trigonométricas

### 2.1 Productos de senos y cosenos

<p class="eq" data-tex>\operatorname{sen}A\cos B=\tfrac12\bigl[\operatorname{sen}(A+B)+\operatorname{sen}(A-B)\bigr]</p>
<p class="eq" data-tex>\cos A\cos B=\tfrac12\bigl[\cos(A+B)+\cos(A-B)\bigr]</p>
<p class="eq" data-tex>\operatorname{sen}A\operatorname{sen}B=\tfrac12\bigl[\cos(A-B)-\cos(A+B)\bigr]</p>

> Cuidado con el signo de la última: es `$\cos(A-B)$` **menos** `$\cos(A+B)$`.

Ejemplo: `$\cos(5x-3)\operatorname{sen}(3x-1)$` es un seno por coseno con `$A=3x-1$`, `$B=5x-3$`:

<p class="eq" data-tex>\int\cos(5x-3)\operatorname{sen}(3x-1)\,dx=\frac12\int\bigl[\operatorname{sen}(8x-4)+\operatorname{sen}(2-2x)\bigr]dx=-\frac{\cos(8x-4)}{16}+\frac{\cos(2-2x)}{4}+C</p>

### 2.2 Potencias de senos y cosenos

Con exponente par se bajan las potencias con

<p class="eq" data-tex>\cos^2x=\frac{1+\cos2x}{2},\qquad \operatorname{sen}^2x=\frac{1-\cos2x}{2}</p>

Con exponente impar se separa un factor y se usa `$\operatorname{sen}^2x+\cos^2x=1$`.

Ejemplo `$\displaystyle\int\operatorname{sen}^3x\,dx$`:

<p class="eq" data-tex>\int\operatorname{sen}x\,(1-\cos^2x)\,dx=-\cos x+\frac{\cos^3x}{3}+C</p>

(con `$u=\cos x$`). Si se baja la potencia con la fórmula del ángulo doble y se usa `$\operatorname{sen}x\cos2x=\tfrac12(\operatorname{sen}3x-\operatorname{sen}x)$` se llega a `$-\tfrac34\cos x+\tfrac1{12}\cos3x+C$`, que es la misma función porque `$\cos3x=4\cos^3x-3\cos x$`.
