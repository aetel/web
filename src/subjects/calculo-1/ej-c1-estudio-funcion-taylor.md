---
title: "Estudio de una función y Taylor (exámenes 2012 y 2014)"
tipo: ejercicio
tema: "Tema 1 · Funciones de una variable"
orden: 1060
resumen: "Dominio, teorema del valor medio, crecimiento, curvatura y aproximación con error de f(x)=∛((x²−4)²); y clasificación de x=0 según un parámetro con Taylor."
keywords: [ejercicio, Taylor, valor medio, crecimiento, curvatura, cota del error, extremos, inflexión, Enero 2012, Julio 2014]
---

## Ejercicio 1 (Enero 2012)

`$f(x)=\sqrt[3]{(x^2-4)^2}=(x^2-4)^{2/3}$`.

**a)** Dominio. **b)** ¿Se puede aplicar el teorema del valor medio en `$[0,3]$`? **c)** Crecimiento y curvatura. **d)** Aproxima `$f(0{,}2)$` con el polinomio de Taylor de orden 2 en `$x=0$` y acota el error.

<details>
<summary>a) y b)</summary>

**a)** La raíz cúbica existe para todo real: `$\operatorname{Dom}f=\mathbb R$`.

**b)** `$f$` es continua en `$[0,3]$`. Su derivada es

<p class="eq" data-tex>f'(x)=\frac23(x^2-4)^{-1/3}\cdot2x=\frac{4x}{3\sqrt[3]{x^2-4}}</p>

que no existe en `$x=\pm2$`; `$x=2\in(0,3)$`. En él, `$\dfrac{f(x)-f(2)}{x-2}=\dfrac{(x+2)^{2/3}(x-2)^{2/3}}{x-2}=\dfrac{(x+2)^{2/3}}{(x-2)^{1/3}}\to\pm\infty$` (según el lado). **No es derivable en `$(0,3)$`**, luego **no se puede aplicar** el teorema del valor medio en `$[0,3]$`.

</details>

<details>
<summary>c) Crecimiento y curvatura</summary>

`$f'(x)=\dfrac{4x}{3\sqrt[3]{x^2-4}}$`. El numerador cambia de signo en 0 y el denominador, en `$\pm2$`:

| Intervalo | `$4x$` | `$\sqrt[3]{x^2-4}$` | `$f'$` | `$f$` |
|---|---|---|---|---|
| `$(-\infty,-2)$` | `$-$` | `$+$` | `$-$` | decrece |
| `$(-2,0)$` | `$-$` | `$-$` | `$+$` | **crece** |
| `$(0,2)$` | `$+$` | `$-$` | `$-$` | decrece |
| `$(2,\infty)$` | `$+$` | `$+$` | `$+$` | **crece** |

Crece en `$(-2,0)\cup(2,\infty)$` y decrece en `$(-\infty,-2)\cup(0,2)$`. (Mínimos en `$\pm2$` con pico y máximo local en 0.)

Curvatura:

<p class="eq" data-tex>f''(x)=\frac{4x^2-48}{9\sqrt[3]{(x^2-4)^4}}</p>

El denominador es positivo, luego el signo es el de `$4x^2-48=4(x^2-12)$`. Con la convención de la academia:

- **cóncava** (`$f''>0$`): `$x<-2\sqrt3$` ó `$x>2\sqrt3$`.
- **convexa** (`$f''<0$`): `$-2\sqrt3<x<2\sqrt3$` (salvo `$x=\pm2$`).

</details>

<details>
<summary>d) Aproximación y error</summary>

`$f(0)=\sqrt[3]{16}=2\sqrt[3]2$`, `$f'(0)=0$`, `$f''(0)=\dfrac{-48}{9\sqrt[3]{256}}=-\dfrac{4}{3\sqrt[3]4}$`. Entonces

<p class="eq" data-tex>P_2(x)=2\sqrt[3]2-\frac{2}{3\sqrt[3]4}\,x^2\ \Rightarrow\ f(0{,}2)\approx P_2(0{,}2)\approx2{,}50304</p>

Error: `$\lvert R_2\rvert\le\dfrac{\lvert f'''(\xi)\rvert}{3!}(0{,}2)^3$` con `$\xi\in(0,0{,}2)$`. Derivando de nuevo:

<p class="eq" data-tex>f'''(x)=\frac{8x}{9}\Bigl(12-\frac{x^2}{3}\Bigr)(x^2-4)^{-7/3}</p>

En `$(0,0{,}2)$` el valor absoluto es creciente en `$x$` y está acotado por `$\lvert f'''\rvert\le0{,}086$`. Por tanto

<p class="eq" data-tex>\lvert R_2\rvert\le\frac{0{,}086}{6}\cdot0{,}008\approx1{,}2\cdot10^{-4}</p>

(El valor exacto es `$f(0{,}2)=2{,}50302$`, con error real `$\approx2{,}8\cdot10^{-5}$`, dentro de la cota.)

</details>

## Ejercicio 2 (Julio 2014)

Sea `$f(x)=x^4+bx^3+x-\operatorname{sen}x$`.

**a)** Polinomio de Taylor de orden 4 en `$x=0$`. **b)** Estudia, según `$b$`, qué tipo de punto es `$x=0$`.

<details>
<summary>Solución a)</summary>

Derivadas en `$x=0$`:

<p class="eq" data-tex>f(0)=0,\quad f'=4x^3+3bx^2+1-\cos x\Rightarrow0,\quad f''=12x^2+6bx+\operatorname{sen}x\Rightarrow0,\quad f'''=24x+6b+\cos x\Rightarrow6b+1,\quad f^{(4)}=24-\operatorname{sen}x\Rightarrow24</p>

<p class="eq" data-tex>P_4(x)=\frac{6b+1}{6}x^3+x^4=x^3\Bigl(\frac{6b+1}{6}+x\Bigr)</p>

</details>

<details>
<summary>Solución b)</summary>

`$x=0$` es punto crítico (`$f'(0)=0$`) y también `$f''(0)=0$`. Se mira la primera derivada no nula:

- **Si `$b\ne-\tfrac16$`**: `$f'''(0)=6b+1\ne0$`, orden **3 (impar)** → **punto de inflexión**. (A la derecha de 0, `$f''>0$` si `$6b+1>0$`, y a la izquierda `$<0$`: la curvatura cambia.)
- **Si `$b=-\tfrac16$`**: `$f'''(0)=0$` y `$f^{(4)}(0)=24>0$`, orden **4 (par)** y positivo → **mínimo local** (la función es «cóncava» en un entorno de 0).

</details>
