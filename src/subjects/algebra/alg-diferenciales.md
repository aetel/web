---
title: "Ecuaciones diferenciales de segundo orden"
tipo: apunte
tema: "Bloque 5"
orden: 50
resumen: "Solución homogénea, particular y un muelle."
keywords: [álgebra, ecuaciones diferenciales de segundo orden]
---

## Qué es

Una ecuación normal pregunta por un número. Una ecuación diferencial pregunta por una **función**. Te dice cómo se relaciona con su velocidad de cambio `$y'$` y su aceleración `$y''$`.

## Por qué aparece la exponencial

Probamos `$y=e^{\lambda x}$`, porque al derivarla solo sale multiplicada por `$\lambda$`. Entonces `$y''+ay'+by=0$` se convierte en `$(\lambda^2+a\lambda+b)e^{\lambda x}=0$`. La exponencial nunca es 0, así que basta resolver `$\lambda^2+a\lambda+b=0$`.

| Raíces | Solución (C₁ y C₂ son constantes) |
|---|---|
| Dos reales α, β | C₁e^(αx) + C₂e^(βx) |
| Una doble α | (C₁x + C₂)e^(αx) |
| α ± βj (j² = −1) | e^(αx)(C₁cos βx + C₂sen βx) |

## Si no es igual a 0

Solución = la de la ecuación igualada a 0 + **una** solución particular. En `$y''+5y'+4y=8$` probamos una constante: `$4y=8$`, luego `$y=2$`. Las raíces son −1 y −4:

`$$y=2+C_1e^{-x}+C_2e^{-4x}$$`

Las constantes salen de cómo empieza el movimiento. Con `$y(0)=0$` y `$y'(0)=0$`: `$C_1=-\tfrac83$` y `$C_2=\tfrac23$`.

## Un muelle

`$a$` es el freno y `$b$` la dureza del muelle. Con poco freno oscila, con mucho vuelve despacio.

<div data-widget="alg-muelle"></div>

## Cómo elegir la solución particular

Se prueba algo parecido al lado derecho. `$k$` es cuántas veces aparece como raíz el número indicado.

| Lado derecho | Se prueba | k cuenta la raíz |
|---|---|---|
| b·e^(ax) | m·x^k·e^(ax) | a |
| b·sen ax o b·cos ax | x^k (m·sen ax + n·cos ax) | aj |
| polinomio de grado n | x^k × polinomio completo de grado n | 0 |

- `$y''-y=4e^{x}$`: 1 es raíz una vez, se prueba `$mxe^x$` y sale `$2xe^x$`.
- `$y''+2y'+y=25\sin 2x$`: sale `$-3\sin 2x-4\cos 2x$`.
- `$y''+y'=2x+1$`: 0 es raíz, se prueba `$Ax^2+Bx$` y sale `$x^2-x$`.

## Ejercicios

Intenta cada uno en papel antes de abrir la solución.

**1.** Resuelve `$y''-3y'+2y=0$`.

<details>
<summary>Ver solución</summary>

Raíces 1 y 2: `$y=C_1e^{x}+C_2e^{2x}$`.

</details>

**2.** Resuelve `$y''+6y'+9y=0$`.

<details>
<summary>Ver solución</summary>

Raíz doble −3: `$y=(C_1x+C_2)e^{-3x}$`.

</details>

**3.** Resuelve `$y''+y=3$` con `$y(0)=0$`, `$y'(0)=0$`.

<details>
<summary>Ver solución</summary>

Particular 3, raíces `$\pm j$`: `$y=3+C_1\cos x+C_2\sin x$`. Sale `$C_1=-3$`, `$C_2=0$`: `$y=3-3\cos x$`.

</details>
