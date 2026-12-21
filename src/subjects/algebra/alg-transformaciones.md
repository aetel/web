---
title: "Transformaciones lineales"
tipo: apunte
tema: "Bloque 2"
orden: 20
resumen: "Una matriz mueve el plano: míralo."
keywords: [álgebra, transformaciones lineales]
---

## Qué es

Una transformación lineal mueve todos los puntos del plano a la vez, con dos reglas: el origen no se mueve y las rectas siguen siendo rectas, con la cuadrícula igual de espaciada.

## El truco para construir la matriz

Solo necesitas saber adónde van `$(1,0)$` y `$(0,1)$`. Escribe el destino del primero como primera columna y el del segundo como segunda columna.

Ejemplo, girar 90° a la izquierda: `$(1,0)$` acaba en `$(0,1)$` y `$(0,1)$` acaba en `$(-1,0)$`.

`$$R=\begin{pmatrix}0&-1\\1&0\end{pmatrix},\quad R\begin{pmatrix}2\\1\end{pmatrix}=2\begin{pmatrix}0\\1\end{pmatrix}+1\begin{pmatrix}-1\\0\end{pmatrix}=\begin{pmatrix}-1\\2\end{pmatrix}$$`

## Pruébalo

Rojo es `$(1,0)$`, verde es `$(0,1)$` y azul es `$(2,1)$`.

<div data-widget="alg-transformacion"></div>

## Determinante

Dice cuánto se multiplican las áreas. 2: el doble. 0: todo queda aplastado en una recta o un punto y no se puede deshacer. Negativo: además se ve como en un espejo. En 2×2: `$ad-bc$`.

## Núcleo e imagen

El **núcleo** es lo que acaba en cero y la **imagen** es todo lo que puede salir. Se usan para girar personajes en un videojuego o mover el brazo de un robot.

## Matriz en otras bases

Transforma cada vector de la base de salida, escribe el resultado usando la base de llegada y ponlo como columna. En fórmula: `$M=B_2^{-1}AB_1$`, donde `$A$` es la matriz canónica.

Con `$T(x,y)=(y,x)$` y la base `$\{(1,1),(1,-1)\}$` en ambos lados: el primero no cambia y el segundo cambia de signo, así que `$M=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$`.

## Inyectiva, suprayectiva, biyectiva

**Inyectiva**: dos entradas distintas nunca dan la misma salida (núcleo solo el cero). **Suprayectiva**: se alcanza todo el espacio de llegada. **Biyectiva**: ambas. Siempre: dim núcleo + dim imagen = dim de salida.

## Con polinomios: derivar

`$T(p)=p'$` en grado 2 lleva `$1\to0$`, `$x\to1$`, `$x^2\to2x$`:

`$$\begin{pmatrix}0&1&0\\0&0&2\\0&0&0\end{pmatrix}$$`

El núcleo (las constantes) tiene dimensión 1 y la imagen 2: ni inyectiva ni suprayectiva.

## Ejercicios

Intenta cada uno en papel antes de abrir la solución.

**1.** Gira `$(3,1)$` 90° a la izquierda.

<details>
<summary>Ver solución</summary>

`$(-1,3)$`.

</details>

**2.** Escribe la matriz de `$T(x,y)=(2x,\ x+y)$` y calcula `$T(1,3)$`.

<details>
<summary>Ver solución</summary>

`$T(1,0)=(2,1)$` y `$T(0,1)=(0,1)$` son las columnas: `$\begin{pmatrix}2&0\\1&1\end{pmatrix}$`. `$T(1,3)=(2,4)$`.

</details>

**3.** Un cuadrado de área 1 se transforma con `$\begin{pmatrix}3&1\\2&4\end{pmatrix}$`. ¿Qué área queda?

<details>
<summary>Ver solución</summary>

`$3\cdot4-1\cdot2=10$`.

</details>
