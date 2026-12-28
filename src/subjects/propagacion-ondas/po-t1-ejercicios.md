---
title: "Ejercicios resueltos de operadores vectoriales"
tipo: ejercicio
tema: "Tema 1 · Operadores vectoriales"
orden: 1020
resumen: "Cuatro ejercicios paso a paso: conservativo y solenoidal, cambio de coordenadas, flujo y circulación, y potencial vector."
keywords: [ejercicio, conservativo, solenoidal, función potencial, cilíndricas, flujo, circulación, potencial vector, corriente]
---

Intenta cada uno antes de abrir la solución.

## Ejercicio 1. ¿Conservativo? ¿Solenoidal?

`$\vec a=(2xy+z^2)\,\vec u_x+x^2\,\vec u_y+2xz\,\vec u_z$`. Si es conservativo, halla `$\Phi$`.

<details>
<summary>Solución</summary>

**Rotacional:** `$(0-0)\,\vec u_x+(2z-2z)\,\vec u_y+(2x-2x)\,\vec u_z=0$`. Es conservativo.

**Potencial:** integra `$a_x$` en `$x$`: `$\Phi=x^2y+xz^2+g(y,z)$`. Derivando en `$y$` debe salir `$x^2$`, así que `$g$` no depende de `$y$`. Derivando en `$z$` debe salir `$2xz$`, así que `$g$` es constante.

<p class="eq" data-tex>\Phi=x^2y+xz^2+C</p>

**Divergencia:** `$2y+0+2x\neq0$`. No es solenoidal.

</details>

## Ejercicio 2. Cambio de coordenadas

`$\vec a=\rho\,\mathrm{sen}\,2\varphi\,\vec u_\rho+\rho\cos2\varphi\,\vec u_\varphi$`. Pásalo a cartesianas y estúdialo.

<details>
<summary>Solución</summary>

`$a_x=\rho\,\mathrm{sen}2\varphi\cos\varphi-\rho\cos2\varphi\,\mathrm{sen}\varphi=\rho\,\mathrm{sen}(2\varphi-\varphi)=y$`

`$a_y=\rho\,\mathrm{sen}2\varphi\,\mathrm{sen}\varphi+\rho\cos2\varphi\cos\varphi=\rho\cos(2\varphi-\varphi)=x$`

Así, `$\vec a=y\,\vec u_x+x\,\vec u_y$`. Divergencia 0 y rotacional `$(1-1)\vec u_z=0$`: es **solenoidal y conservativo**, con `$\Phi=xy+C$`.

</details>

## Ejercicio 3. Flujo y circulación

`$\vec a=(x-y)\,\vec u_x+(x+y)\,\vec u_y+z\,\vec u_z$`. Calcula el flujo por una esfera de radio `$R$` y la circulación por una circunferencia de radio `$R$` en el plano XY, ambas centradas en el origen y con la circunferencia recorrida en sentido antihorario.

<details>
<summary>Solución</summary>

**Flujo (Gauss):** `$\nabla\cdot\vec a=3$`, constante. Basta multiplicar por el volumen: `$3\cdot\frac43\pi R^3=4\pi R^3$`.

**Circulación (Stokes):** `$\nabla\times\vec a=2\,\vec u_z$`. Multiplica por el área del círculo: `$2\pi R^2$`.

</details>

## Ejercicio 4. Potencial vector

`$\vec A=k\rho^2\,\vec u_z$`, con `$k$` constante, en el vacío. Halla `$\vec B$`, `$\vec H$`, `$\vec J$` y la corriente que cruza un círculo de radio `$R$` centrado en el eje.

<details>
<summary>Solución</summary>

Solo hay `$A_z$` y solo depende de `$\rho$`:

<p class="eq" data-tex>\vec B=-\frac{\partial A_z}{\partial\rho}\vec u_\varphi=-2k\rho\,\vec u_\varphi,\qquad \vec H=-\frac{2k\rho}{\mu_0}\vec u_\varphi</p>

<p class="eq" data-tex>\vec J=\frac1\rho\frac{\partial(\rho H_\varphi)}{\partial\rho}\vec u_z=-\frac{4k}{\mu_0}\vec u_z</p>

`$\vec J$` es constante, así que `$\nabla\cdot\vec J=0$`: estacionaria. La corriente es densidad por área: `$I=-4\pi kR^2/\mu_0$` (el signo menos indica que va hacia `$-z$`).

</details>
