---
title: "Subespacios, bases y cambio de base"
tipo: apunte
tema: "Bloque 1"
orden: 10
resumen: "Qué generan unos vectores y cómo cambiar de coordenadas."
keywords: [álgebra, subespacios, bases y cambio de base]
---

## Antes de empezar: qué es un vector

Un vector es una lista de números. `$(2,1)$` significa «2 pasos a la derecha y 1 hacia arriba». Con vectores puedes hacer dos cosas: **sumarlos** (un paseo y después otro) y **multiplicarlos por un número** (alargar o acortar el paseo).

## Subespacio

Es una zona de la que no puedes salir haciendo esas dos operaciones. Una recta que pasa por el origen lo es: sumando pasos sobre la recta sigues en ella. Una recta que no pasa por el origen no lo es, porque multiplicar por 0 te saca de ella.

## Base y dimensión

Una **base** es el mínimo juego de direcciones con el que llegas a cualquier punto de la zona. No sobra ninguna: ninguna se puede fabricar con las demás. La **dimensión** es cuántas direcciones son: recta 1, plano 2.

## Espacio columna y espacio nulo

Una matriz es una máquina: entra un vector y sale otro.

- **Col A**: todo lo que puede salir.
- **Nul A**: las entradas que la máquina convierte en cero.

`$$A=\begin{pmatrix}1&2&1\\2&4&3\end{pmatrix}\sim\begin{pmatrix}1&2&0\\0&0&1\end{pmatrix}$$`

El símbolo `$\sim$` indica que hemos simplificado las filas (restar a una fila un múltiplo de otra), lo que no cambia las soluciones.

- Un **pivote** es el primer 1 de cada fila. Están en las columnas 1 y 3, así que la base de Col A son las columnas 1 y 3 **de la matriz original**: `$(1,2)$` y `$(1,3)$`.
- Para Nul A igualamos a cero: `$x_1+2x_2=0$` y `$x_3=0$`. Si `$x_2=1$`, entonces `$x_1=-2$`. La base es `$(-2,1,0)$`.
- Comprobación: pivotes (2) + dimensión de Nul A (1) = columnas (3).

## Cambio de base

Es describir el mismo sitio con otras direcciones. Con `$B=\{(2,1),(1,1)\}$`, preguntar las coordenadas de `$(5,3)$` es preguntar cuántas veces usar cada dirección:

`$$a(2,1)+b(1,1)=(5,3)\Rightarrow 2a+b=5,\ a+b=3\Rightarrow a=2,\ b=1$$`

## Más tipos de «vectores»

Un polinomio `$a+bx+cx^2$` se puede tratar como `$(a,b,c)$`, y una matriz 2×2 como una lista de 4 números. Las bases **canónicas** son las más simples: en polinomios de grado 2 es `$\{1,x,x^2\}$` (dimensión 3); en matrices 2×2 son las cuatro matrices con un solo 1 (dimensión 4).

## ¿Forman base?

Pon los vectores en filas y simplifica. El **rango** es el número de filas que no quedan a cero. En dimensión `$n$`, `$n$` vectores forman base si el rango es `$n$`. Con `$(1,0,1),(0,1,1),(1,1,2)$` el rango es 2 (el tercero es la suma de los otros): no son base.

## Formas de dar un subespacio

Para demostrar que lo es, comprueba que sumar dos de sus vectores, o multiplicar uno por un número, no te saca de él.

- **Con generadores**: todas las combinaciones de unos vectores. La base son los que sobreviven al simplificar.
- **Con ecuaciones**: condiciones que deben cumplirse. Dimensión = dimensión total − ecuaciones independientes. En `$\mathbb{R}^4$`, con `$x+y+z=0$` y `$z-t=0$`, la dimensión es 2 y una base es `$(-1,1,0,0),(-1,0,1,1)$`.

El **espacio fila** (Fil A) son las combinaciones de las filas; su base son las filas no nulas de la matriz simplificada.

## Cambiar entre dos bases cualesquiera

Si `$P_1$` y `$P_2$` tienen en columnas los vectores de cada base, el mismo punto es `$P_1[x]_1=P_2[x]_2$`, así que `$[x]_2=P_2^{-1}P_1[x]_1$`.

## Ejercicios

Intenta cada uno en papel antes de abrir la solución.

**1.** ¿Es subespacio la recta `$y=2x$`? ¿Y la recta `$y=2x+1$`?

<details>
<summary>Ver solución</summary>

La primera sí. La segunda no, porque no contiene `$(0,0)$`.

</details>

**2.** Halla las coordenadas de `$(7,4)$` en la base `$\{(2,1),(1,1)\}$`.

<details>
<summary>Ver solución</summary>

`$2a+b=7$` y `$a+b=4$`. Restando, `$a=3$`, y entonces `$b=1$`.

</details>

**3.** Halla una base de Nul A para `$A=\begin{pmatrix}1&1&2\\2&2&4\end{pmatrix}$`.

<details>
<summary>Ver solución</summary>

La segunda fila es el doble de la primera, queda `$x+y+2z=0$`. Base: `$(-1,1,0)$` y `$(-2,0,1)$`.

</details>
