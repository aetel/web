---
title: "Operadores vectoriales desde cero"
tipo: apunte
tema: "Tema 1 · Operadores vectoriales"
orden: 1010
resumen: "Campos, coordenadas, gradiente, divergencia, rotacional, flujo y circulación, explicados sin dar nada por sabido."
keywords: [campo, gradiente, divergencia, rotacional, conservativo, solenoidal, flujo, circulación, cilíndricas, potencial vector]
---

## 1. Qué es un campo

- **Campo escalar**: un número en cada punto. Ejemplo: la temperatura de una habitación.
- **Campo vectorial**: una flecha (tamaño y dirección) en cada punto. Ejemplo: el viento.

Una flecha se escribe por partes: `$\vec a=a_x\vec u_x+a_y\vec u_y+a_z\vec u_z$`. Cada `$\vec u$` es una flecha de longitud 1 que señala un eje, y `$a_x$` dice cuánto avanza el campo en esa dirección.

**Derivada parcial** `$\partial f/\partial x$`: cuánto cambia `$f$` al moverte solo en `$x$`. Las demás letras se tratan como números fijos. Si `$f=x^2y$`, entonces `$\partial f/\partial x=2xy$` y `$\partial f/\partial y=x^2$`.

## 2. Coordenadas cilíndricas

Un punto se da con `$\rho$` (distancia al eje Z), `$\varphi$` (ángulo desde el eje X) y `$z$` (altura).

<p class="eq" data-tex>x=\rho\cos\varphi,\quad y=\rho\,\mathrm{sen}\,\varphi,\quad \rho=\sqrt{x^2+y^2}</p>

<p class="eq" data-tex>\vec u_\rho=\cos\varphi\,\vec u_x+\mathrm{sen}\,\varphi\,\vec u_y,\qquad \vec u_\varphi=-\mathrm{sen}\,\varphi\,\vec u_x+\cos\varphi\,\vec u_y</p>

**Para pasar un campo a cartesianas:** sustituye las dos flechas, agrupa `$\vec u_x$` y `$\vec u_y$`, y cambia `$\rho\cos\varphi$` por `$x$` y `$\rho\,\mathrm{sen}\,\varphi$` por `$y$`.

En **esféricas** `$r$` es la distancia al origen. Si el campo solo apunta hacia fuera y solo depende de `$r$`: `$\nabla\cdot\vec a=\frac1{r^2}\frac{d(r^2a_r)}{dr}$`.

## 3. Los tres operadores

El símbolo `$\nabla$` significa "derivar en el espacio".

**Gradiente** (de un número sale una flecha). Señala hacia donde `$f$` crece más deprisa.

<p class="eq" data-tex>\nabla f=\frac{\partial f}{\partial x}\vec u_x+\frac{\partial f}{\partial y}\vec u_y+\frac{\partial f}{\partial z}\vec u_z</p>

**Divergencia** (de una flecha sale un número). Mide si de un punto **sale** campo (positiva, un grifo) o **entra** (negativa, un desagüe).

<p class="eq" data-tex>\nabla\cdot\vec a=\frac{\partial a_x}{\partial x}+\frac{\partial a_y}{\partial y}+\frac{\partial a_z}{\partial z}</p>

**Rotacional** (de una flecha sale otra). Mide si el campo **hace girar** una hélice puesta en ese punto.

<p class="eq" data-tex>\nabla\times\vec a=\left(\frac{\partial a_z}{\partial y}-\frac{\partial a_y}{\partial z}\right)\vec u_x+\left(\frac{\partial a_x}{\partial z}-\frac{\partial a_z}{\partial x}\right)\vec u_y+\left(\frac{\partial a_y}{\partial x}-\frac{\partial a_x}{\partial y}\right)\vec u_z</p>

En cilíndricas:

<p class="eq" data-tex>\nabla\cdot\vec a=\frac1\rho\frac{\partial(\rho a_\rho)}{\partial\rho}+\frac1\rho\frac{\partial a_\varphi}{\partial\varphi}+\frac{\partial a_z}{\partial z}</p>

<p class="eq" data-tex>\nabla\times\vec a=\left(\frac1\rho\frac{\partial a_z}{\partial\varphi}-\frac{\partial a_\varphi}{\partial z}\right)\vec u_\rho+\left(\frac{\partial a_\rho}{\partial z}-\frac{\partial a_z}{\partial\rho}\right)\vec u_\varphi+\frac1\rho\left(\frac{\partial(\rho a_\varphi)}{\partial\rho}-\frac{\partial a_\rho}{\partial\varphi}\right)\vec u_z</p>

## 4. Dos preguntas sobre un campo

| Nombre | Condición | Qué permite escribir | Significado |
|---|---|---|---|
| Conservativo | rotacional = 0 | `$\vec a=\nabla\Phi$` | no hay remolinos |
| Solenoidal | divergencia = 0 | `$\vec a=\nabla\times\vec b$` | no hay grifos ni desagües |

`$\Phi$` se llama **función potencial**. Las condiciones deben cumplirse en todos los puntos (en una región sin agujeros).

## 5. Flujo y circulación

- **Flujo**: cuánto campo atraviesa una superficie. Si es cerrada: `$\oint\vec a\cdot d\vec S=\int_V\nabla\cdot\vec a\,dV$` (teorema de Gauss).
- **Circulación**: cuánto empuja el campo al recorrer un camino cerrado: `$\oint\vec a\cdot d\vec l=\int_S(\nabla\times\vec a)\cdot d\vec S$` (teorema de Stokes).

Atajos: un campo conservativo tiene circulación cero. Un campo solenoidal tiene flujo cero en superficies cerradas.

## 6. Potencial vector

En magnetismo, `$\vec B=\nabla\times\vec A$`. En el vacío `$\vec H=\vec B/\mu_0$`, y si nada cambia con el tiempo, la corriente por unidad de área es `$\vec J=\nabla\times\vec H$`. La corriente es **estacionaria** si `$\nabla\cdot\vec J=0$`.

## 7. Dos demostraciones

<details>
<summary>El rotacional de un gradiente es cero</summary>

La componente `$x$` de `$\nabla\times\nabla f$` es `$\frac{\partial^2 f}{\partial y\,\partial z}-\frac{\partial^2 f}{\partial z\,\partial y}$`. Si las derivadas segundas son continuas, el orden no importa y la resta es 0. Las otras dos componentes son iguales.

</details>

<details>
<summary>La divergencia de un rotacional es cero</summary>

<p class="eq" data-tex>\partial_x(\partial_y a_z-\partial_z a_y)+\partial_y(\partial_z a_x-\partial_x a_z)+\partial_z(\partial_x a_y-\partial_y a_x)=0</p>

Cada derivada segunda aparece dos veces, con signos opuestos.

</details>

## 8. Prueba a mover un campo

<div data-widget="po-campo"></div>
