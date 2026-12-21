---
title: "Autovalores y diagonalización"
tipo: apunte
tema: "Bloque 3"
orden: 30
resumen: "Direcciones que la matriz solo estira."
keywords: [álgebra, autovalores y diagonalización]
---

## La idea

Casi todos los vectores cambian de dirección al multiplicarlos por una matriz. Unos pocos no: solo se estiran, se encogen o se dan la vuelta. Esos son los **autovectores**. El número por el que se estiran es el **autovalor** `$\lambda$`: `$Av=\lambda v$`.

En naranja puedes ver dos autovectores: se alargan sin girar (uno de ellos tiene `$\lambda=1$` y se queda igual).

<div data-widget="alg-transformacion" data-tipo="sim"></div>

## Cómo se calculan

1. De `$Av=\lambda v$` sale `$(A-\lambda I)v=0$`. `$I$` es la matriz identidad, la que no cambia nada.
2. Queremos `$v$` distinto de cero, así que la matriz `$A-\lambda I$` tiene que aplastar: `$\det(A-\lambda I)=0$`.
3. Con cada `$\lambda$`, resolvemos el sistema para hallar `$v$`.

Con `$A=\begin{pmatrix}4&1\\2&3\end{pmatrix}$`:

`$$(4-\lambda)(3-\lambda)-2=\lambda^2-7\lambda+10=0\Rightarrow\lambda=5,\ 2$$`

Para 5 queda `$-x+y=0$`, luego `$v=(1,1)$`. Para 2 queda `$2x+y=0$`, luego `$v=(1,-2)$`.

## Diagonalizar y para qué sirve

Si usas los autovectores como direcciones de referencia, la matriz solo estira: `$A=PDP^{-1}$`, con los autovectores en las columnas de `$P$` y los autovalores en la diagonal de `$D$`. Así, aplicar `$A$` cien veces es fácil: `$A^{100}=PD^{100}P^{-1}$`, y elevar `$D$` es elevar cada número. Los buscadores usan un autovector para ordenar páginas web.

Solo se puede si hay suficientes autovectores independientes (2 en una matriz 2×2).

## Un caso 3×3

Dos matrices son **semejantes** si `$A=PBP^{-1}$`: hacen lo mismo vistas en bases distintas.

Para `$A=\begin{pmatrix}2&1&1\\1&2&1\\1&1&2\end{pmatrix}$` el determinante da `$\lambda^3-6\lambda^2+9\lambda-4=0$`. Probamos `$\lambda=1$`, funciona, y dividimos (regla de Ruffini): queda `$\lambda^2-5\lambda+4=0$`. Autovalores: 1 (doble) y 4.

Para 1: `$(-1,1,0),(-1,0,1)$`. Para 4: `$(1,1,1)$`.

## Diagonalización ortogonal

Si `$A$` es simétrica, se pueden elegir autovectores perpendiculares y de longitud 1, y entonces `$A=PDP^T$` (no hace falta calcular la inversa). Los de autovalores distintos ya son perpendiculares. Los dos del autovalor 1 no: Gram-Schmidt los cambia por `$(-1,1,0)$` y `$(-1,-1,2)$`. Después se divide cada uno por su longitud: `$\sqrt2,\sqrt6$` y, para `$(1,1,1)$`, `$\sqrt3$`.

## Ejercicios

Intenta cada uno en papel antes de abrir la solución.

**1.** ¿Es `$(1,1)$` autovector de `$\begin{pmatrix}2&1\\1&2\end{pmatrix}$`?

<details>
<summary>Ver solución</summary>

Sí: sale `$(3,3)=3(1,1)$`, con `$\lambda=3$`.

</details>

**2.** Halla autovalores y autovectores de `$\begin{pmatrix}3&0\\1&2\end{pmatrix}$`.

<details>
<summary>Ver solución</summary>

`$\lambda=3$` con `$(1,1)$` y `$\lambda=2$` con `$(0,1)$`.

</details>

**3.** ¿Se puede diagonalizar `$\begin{pmatrix}1&1\\0&1\end{pmatrix}$`?

<details>
<summary>Ver solución</summary>

No. Solo tiene `$\lambda=1$` y sus autovectores están todos en la dirección `$(1,0)$`.

</details>
