---
title: "Demo: Tetris 3D con álgebra"
tipo: apunte
tema: "Demo"
orden: 55
resumen: "De una lista de vértices a una pieza girando en una pantalla vectorial."
keywords: [álgebra, tetris, 3D, rotación, proyección, matrices]
---

<div data-widget="alg-tetris3d"></div>

El programa solo parte de los **vértices**. Todo lo demás se calcula.

## 1. Unir los vértices

Los cubos miden 1 de lado, así que dos vértices se unen si están a distancia 1: `$\|A-B\|=1$`. Los puntos del segmento entre ellos son:

`$$P(t)=A+t\,(B-A),\quad 0\le t\le1$$`

Con `$t=0$` estás en `$A$` y con `$t=1$` en `$B$`. No hace falta cambiar de base ni cortar dos planos (cortar dos planos también da una recta, pero es más trabajo). Pulsa «Trazar de nuevo» para ver crecer `$t$`.

## 2. Girar

Cada vértice se multiplica por una matriz: `$v'=Rv$`, con `$R=R_zR_yR_x$`. Cada una gira alrededor de un eje. Cómo se construyen esas matrices es cosa tuya: lo descubrirás en el laboratorio. El orden importa: girar primero en X y luego en Z no da lo mismo que al revés.

## 3. Aplastar a 2D

La pantalla es plana. La proyección **ortográfica** se queda con x e y y olvida z. La **perspectiva** multiplica antes por `$\frac{d}{d-z}$` (aquí `$d=8$`), y así lo cercano se ve más grande.

Basta proyectar los dos extremos: la línea entre ellos sigue siendo una recta.

## Ejercicios

**1.** Gira `$(1,0,0)$` 90° alrededor de Z.

<details>
<summary>Ver solución</summary>

`$(0,1,0)$`.

</details>

**2.** ¿Cuál es el punto medio entre `$A=(0,0,0)$` y `$B=(1,0,0)$`?

<details>
<summary>Ver solución</summary>

`$t=0{,}5$`: `$(0{,}5;\ 0;\ 0)$`.

</details>

**3.** Proyecta en perspectiva el punto `$(1,1,4)$` con `$d=8$`.

<details>
<summary>Ver solución</summary>

Factor `$8/4=2$`: `$(2,2)$`.

</details>
