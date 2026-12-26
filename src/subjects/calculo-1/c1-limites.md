---
title: "Límites e indeterminaciones"
tipo: apunte
tema: "Tema 1 · Funciones de una variable"
orden: 1010
resumen: "Cálculo práctico de límites: operaciones con infinito, los siete tipos de indeterminación y cómo resolver cada uno (polinomios, L'Hôpital, conjugada, logaritmos)."
keywords: [límite, indeterminación, L'Hôpital, infinito, polinomios, conjugada, 1^∞, 0·∞, ∞−∞, 0/0, ∞/∞]
---

## 1. Operaciones con infinito que **no** son indeterminaciones

<p class="eq" data-tex>\frac{k}{\infty}=0,\qquad \frac{0}{\infty}=0,\qquad \frac{k}{0}=\infty\ (k\neq0),\qquad \frac{\infty}{0}=\infty</p>

En el último caso hay que mirar el **signo** con los límites laterales: `$\frac{2}{0^+}=+\infty$` y `$\frac{2}{0^-}=-\infty$`.

Las indeterminaciones son siete:

<p class="eq" data-tex>\frac{\infty}{\infty},\quad \frac{0}{0},\quad 0\cdot\infty,\quad \infty-\infty,\quad 1^{\infty},\quad 0^{0},\quad \infty^{0}</p>

## 2. Caso `$\infty/\infty$`

**Cociente de polinomios en `$x\to\infty$`.** Solo cuenta el grado. Con `$p$` de grado `$n$` y `$q$` de grado `$m$`:

<p class="eq" data-tex>\lim_{x\to\infty}\frac{a_nx^n+\dots+a_0}{b_mx^m+\dots+b_0}=\begin{cases}\infty & n>m\\[2pt] 0 & n\lt m\\[2pt] a_n/b_m & n=m\end{cases}</p>

(si `$n>m$` el signo del infinito es el de `$a_n/b_m$`).

**Funciones cualesquiera: L'Hôpital.** Si `$\lim f/g$` da `$0/0$` o `$\infty/\infty$` y existe `$\lim f'/g'$`, entonces

<p class="eq" data-tex>\lim_{x\to x_0}\frac{f(x)}{g(x)}=\lim_{x\to x_0}\frac{f'(x)}{g'(x)}</p>

Ejemplo: `$\displaystyle\lim_{x\to\infty}\frac{e^{x^2}}{2x+1}=\frac{\infty}{\infty}\overset{L'H}{=}\lim\frac{2x\,e^{x^2}}{2}=\infty$`.

## 3. Caso `$0/0$`

- **Polinomios con raíz común**: se factoriza, se simplifica y se evalúa. `$\displaystyle\lim_{x\to2}\frac{x^2-4x+4}{x^2-5x+6}=\lim\frac{(x-2)^2}{(x-3)(x-2)}=\lim\frac{x-2}{x-3}=0$`.
- **Funciones cualesquiera**: L'Hôpital. `$\displaystyle\lim_{x\to0}\frac{\operatorname{sen}x}{\ln(1-x)}\overset{L'H}{=}\lim\frac{\cos x}{-1/(1-x)}=-1$`.

## 4. Caso `$0\cdot\infty$`

Se convierte en `$0/0$` o `$\infty/\infty$` pasando un factor al denominador:

<p class="eq" data-tex>\lim f\cdot g=\lim\frac{f}{1/g}</p>

Ejemplo: `$\displaystyle\lim_{x\to0^+}x\ln x=\lim\frac{\ln x}{1/x}\overset{L'H}{=}\lim\frac{1/x}{-1/x^2}=\lim(-x)=0$`.

## 5. Caso `$\infty-\infty$`

Con raíces se multiplica y divide por la **expresión conjugada**:

<p class="eq" data-tex>\lim_{x\to\infty}\bigl(2x-\sqrt{x^2+6x}\bigr)=\lim\frac{4x^2-(x^2+6x)}{2x+\sqrt{x^2+6x}}=\lim\frac{3x^2-6x}{2x+\sqrt{x^2+6x}}=\infty</p>

(numerador de grado 2, denominador de grado 1: gana el numerador).

## 6. Casos `$1^\infty,\ 0^0,\ \infty^0$`

Se usa `$A=e^{\ln A}$`:

<p class="eq" data-tex>\lim f(x)^{g(x)}=e^{\,\lim g(x)\ln f(x)}</p>

El exponente queda como `$0\cdot\infty$` y se resuelve como en el apartado 4.

**Ejemplo A** (`$\infty^0$`): `$\displaystyle\lim_{x\to0^+}\Bigl(\frac1x\Bigr)^{\operatorname{sen}x}$`. El exponente es

<p class="eq" data-tex>\lim\operatorname{sen}x\cdot\ln\frac1x=\lim\frac{-\ln x}{1/\operatorname{sen}x}\overset{L'H}{=}\lim\frac{\operatorname{sen}^2x}{x\cos x}\overset{L'H}{=}\lim\frac{2\operatorname{sen}x\cos x}{\cos x-x\operatorname{sen}x}=0</p>

luego el límite vale `$e^0=1$`.

**Ejemplo B** (`$1^\infty$`): `$\displaystyle\lim_{x\to\pi/2}(\operatorname{sen}x)^{\operatorname{tg}^2x}$`. Exponente:

<p class="eq" data-tex>\lim\operatorname{tg}^2x\cdot\ln(\operatorname{sen}x)=\lim\frac{\operatorname{sen}^2x\,\ln(\operatorname{sen}x)}{\cos^2x}\overset{L'H}{=}\lim\frac{2\ln(\operatorname{sen}x)+1}{-2}=-\frac12</p>

y el límite es `$e^{-1/2}$`.

## 7. Cuándo **no** se puede usar L'Hôpital

L'Hôpital exige que **exista** `$\lim f'/g'$`. Si no existe, no dice nada sobre el límite original.

<p class="eq" data-tex>\lim_{x\to0}\frac{x^2\operatorname{sen}(1/x)}{\operatorname{sen}x}</p>

Al derivar aparece `$\cos(1/x)$`, que oscila sin límite, y L'Hôpital «falla». Pero el límite existe: se reescribe como

<p class="eq" data-tex>\lim\ \underbrace{x\operatorname{sen}\tfrac1x}_{\to0}\cdot\underbrace{\frac{x}{\operatorname{sen}x}}_{\to1}=0</p>

porque `$\operatorname{sen}(1/x)$` está acotado entre `$-1$` y `$1$` y `$x\to0$` (acotada × infinitésimo = 0).

**Resumen de estrategia**

1. Sustituye. Si no hay indeterminación, has terminado.
2. Polinomios: grado (en `$\infty$`) o factorización (en un punto).
3. Raíces: conjugada.
4. Potencias con exponente variable: logaritmo.
5. L'Hôpital como último recurso, comprobando que el límite de las derivadas existe.
