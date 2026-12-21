---
title: "Ortogonalidad y mínimos cuadrados"
tipo: apunte
tema: "Bloque 4"
orden: 40
resumen: "Proyectar, ortogonalizar y ajustar rectas."
keywords: [álgebra, ortogonalidad y mínimos cuadrados]
---

## Ortogonal y proyección

El producto escalar multiplica componente a componente y suma: `$(1,2)\cdot(3,4)=3+8=11$`. Si da 0, los vectores son **ortogonales** (forman 90°).

La **proyección** de `$v$` sobre `$u$` es la sombra de `$v$` en la dirección de `$u$`, con la luz cayendo en perpendicular:

`$$\text{proy}_u v=\frac{v\cdot u}{u\cdot u}u$$`

## Gram-Schmidt

Sirve para conseguir direcciones perpendiculares: a un vector le quitas su sombra sobre el otro y queda la parte perpendicular. Con `$u_1=(1,1,0)$` y `$v_2=(2,0,1)$`: `$u_2=v_2-\text{proy}_{u_1}v_2=(1,-1,1)$`.

## Mínimos cuadrados

Tienes datos que no caen exactamente en una recta y quieres la que menos se equivoca. Para cada punto, el error es el segmento vertical rojo. Se elige la recta con la menor suma de errores al cuadrado.

<div data-widget="alg-regresion"></div>

Buscamos `$y=\beta_0+\beta_1x$`. Cada punto da una ecuación, todas juntas son `$A\beta=b$`, y no tienen solución. Se resuelve `$A^TA\beta=A^Tb$` (`$A^T$` es `$A$` con filas y columnas intercambiadas).

Puntos (0,1), (1,2), (2,4): `$A$` tiene una columna de unos y otra con las x; `$b$` tiene las y.

`$$\begin{pmatrix}3&3\\3&5\end{pmatrix}\begin{pmatrix}\beta_0\\\beta_1\end{pmatrix}=\begin{pmatrix}7\\10\end{pmatrix}\Rightarrow y=\tfrac56+\tfrac32x$$`

## Longitudes y bases ortogonales

La longitud (norma) es `$\|u\|=\sqrt{u\cdot u}$` y la distancia entre dos puntos es `$\|u-v\|$`. Una base es **ortogonal** si sus vectores son perpendiculares entre sí, y **ortonormal** si además miden 1.

## Proyectar sobre un plano

Con una base **ortogonal** del plano, se suman las sombras sobre cada vector. Con `$u_1=(1,1,0)$`, `$u_2=(0,0,1)$` y `$b=(3,1,2)$` sale `$(2,2,2)$`. La distancia de `$b$` al plano es `$\|(1,-1,0)\|=\sqrt2$`.

La **matriz de proyección** hace esto de golpe: sus columnas son las proyecciones de `$(1,0,0)$`, `$(0,1,0)$` y `$(0,0,1)$`:

`$$\begin{pmatrix}0{,}5&0{,}5&0\\0{,}5&0{,}5&0\\0&0&1\end{pmatrix}$$`

## Ejercicios

Intenta cada uno en papel antes de abrir la solución.

**1.** ¿Son ortogonales `$(1,2,-1)$` y `$(3,0,3)$`?

<details>
<summary>Ver solución</summary>

Sí: `$3+0-3=0$`.

</details>

**2.** Proyecta `$(2,5)$` sobre `$(1,1)$`.

<details>
<summary>Ver solución</summary>

`$\frac{7}{2}(1,1)=(3{,}5;\ 3{,}5)$`.

</details>

**3.** Ajusta una recta a (0,0), (1,2), (2,2).

<details>
<summary>Ver solución</summary>

`$3\beta_0+3\beta_1=4$` y `$3\beta_0+5\beta_1=6$`. Recta: `$y=\tfrac13+x$`.

</details>
