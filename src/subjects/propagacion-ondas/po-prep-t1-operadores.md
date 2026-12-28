---
title: "Prepárate: operadores vectoriales"
tipo: ejercicio
tema: "¡Prepárate!"
orden: 9110
resumen: "Diez ejercicios completos, de varios apartados, con su resolución razonada."
keywords: [preparación, ejercicios completos, conservativo, solenoidal, flujo, circulación, potencial vector]
---

Justifica cada paso antes de abrir la solución. Recuerda: conservativo es rotacional nulo; solenoidal es divergencia nula.

## Practica con datos nuevos

<div data-widget="po-examen" data-tipo="vectorial"></div>

## Ejercicios resueltos

## 1. Coordenadas mezcladas

`$\vec a=(x\cos\varphi-y\,\mathrm{sen}\,\varphi)\,\vec u_\rho-(x\,\mathrm{sen}\,\varphi+y\cos\varphi)\,\vec u_\varphi+2z\,\vec u_z$`. **a)** ¿Es `$\vec a=\nabla\Phi$`? Halla `$\Phi$`. **b)** ¿Es `$\vec a=\nabla\times\vec b$`? **c)** Flujo por una esfera de radio `$R$`. **d)** Circulación por una circunferencia de radio `$R$` en XY. Las dos centradas en el origen.

<details>
<summary>Resolución</summary>

Con `$x=\rho\cos\varphi$`, `$y=\rho\,\mathrm{sen}\,\varphi$`: `$\vec a=\rho\cos2\varphi\,\vec u_\rho-\rho\,\mathrm{sen}2\varphi\,\vec u_\varphi+2z\,\vec u_z=x\,\vec u_x-y\,\vec u_y+2z\,\vec u_z$`.

**a)** `$\nabla\times\vec a=0$`: sí, `$\Phi=(x^2-y^2)/2+z^2+C$`.

**b)** `$\nabla\cdot\vec a=1-1+2=2\neq0$`: no.

**c)** Gauss: `$2\cdot\frac43\pi R^3=\frac83\pi R^3$`.

**d)** Campo conservativo: circulación 0.

</details>

## 2. Todo en cilíndricas

`$\vec a=2\rho z\,\mathrm{sen}\,\varphi\,\vec u_\rho+\rho z\cos\varphi\,\vec u_\varphi+\rho^2\mathrm{sen}\,\varphi\,\vec u_z$`. **a)** ¿Conservativo? Potencial. **b)** ¿Solenoidal? ¿En qué puntos se anula la divergencia?

<details>
<summary>Resolución</summary>

**a)** Las tres componentes de `$\nabla\times\vec a$` se anulan. Integrando `$a_\rho$`: `$\Phi=\rho^2z\,\mathrm{sen}\,\varphi+g(\varphi,z)$`; con `$a_\varphi$` y `$a_z$`, `$g$` es constante.

**b)** `$\nabla\cdot\vec a=4z\,\mathrm{sen}\,\varphi-z\,\mathrm{sen}\,\varphi=3z\,\mathrm{sen}\,\varphi$`. No es solenoidal; solo se anula en los planos `$z=0$` y XZ.

</details>

## 3. Del potencial vector a la corriente

En el vacío `$\vec A=\rho^2\cos\varphi\,\vec u_z$` (SI). **a)** ¿Es `$\vec A$` solenoidal? **b)** `$\vec H$`. **c)** `$\vec J$` y si es estacionaria. **d)** Corriente por el semicírculo `$\rho\le R$`, `$|\varphi|\le\pi/2$`.

<details>
<summary>Resolución</summary>

**a)** `$A_z$` no depende de `$z$`: `$\nabla\cdot\vec A=0$`.

**b)** `$\vec H=\frac1{\mu_0}\nabla\times\vec A=-\frac{\rho}{\mu_0}(\mathrm{sen}\,\varphi\,\vec u_\rho+2\cos\varphi\,\vec u_\varphi)$`.

**c)** `$\vec J=\nabla\times\vec H=-\frac{3\cos\varphi}{\mu_0}\vec u_z$`. `$\nabla\cdot\vec J=0$`: estacionaria.

**d)** `$I=\int_{-\pi/2}^{\pi/2}\int_0^RJ_z\,\rho\,d\rho\,d\varphi=-3R^2/\mu_0$`.

</details>

## 4. A cartesianas

`$\vec a=\rho\,\mathrm{sen}\,\varphi\,\vec u_x+(\rho\cos\varphi-2z)\,\vec u_y-2\rho\,\mathrm{sen}\,\varphi\,\vec u_z$`. **a)** Exprésalo en cartesianas. **b)** ¿Conservativo? **c)** ¿Solenoidal? **d)** Flujo por cualquier superficie cerrada.

<details>
<summary>Resolución</summary>

**a)** `$\vec a=y\,\vec u_x+(x-2z)\,\vec u_y-2y\,\vec u_z$`.

**b)** `$\nabla\times\vec a=(-2+2)\vec u_x+0\,\vec u_y+(1-1)\vec u_z=0$`: sí, `$\Phi=xy-2yz+C$`.

**c)** Cada derivada de la divergencia es 0: sí.

**d)** Por Gauss, 0.

</details>

## 5. Corriente inducida en una espira

`$\vec A=A_0(x^2+y^2)\cos\omega t\,(-y\,\vec u_x+x\,\vec u_y)$`. **a)** Corriente en una espira de radio `$a$` y resistencia `$R$` en XY, centrada en el origen. **b)** Sentido entre 0 y `$2\pi/\omega$`. **c)** ¿Es compatible con `$\vec J=0$` en el vacío?

<details>
<summary>Resolución</summary>

En cilíndricas `$\vec A=A_0\rho^3\cos\omega t\,\vec u_\varphi$`.

**a)** `$\Phi_B=\oint\vec A\cdot d\vec l=2\pi A_0a^4\cos\omega t$`, así que `$i=-\frac1R\frac{d\Phi_B}{dt}=\frac{2\pi A_0a^4\omega}{R}\mathrm{sen}\,\omega t$`.

**b)** Con `$A_0\gt0$`: antihorario (visto desde `$+z$`) en el primer semiperiodo, horario en el segundo.

**c)** `$\vec J=\nabla\times\vec H-\varepsilon_0\partial_t\vec E$`, con `$\vec E=-\partial_t\vec A$`. Resulta `$\vec J=-A_0\cos\omega t\left(\frac{8\rho}{\mu_0}+\varepsilon_0\omega^2\rho^3\right)\vec u_\varphi\neq0$`: no.

</details>

## 6. De cartesianas a cilíndricas

`$\vec b=-2xz\,\vec u_x+z^2\,\vec u_z$`. **a)** ¿Solenoidal? **b)** ¿Conservativo? **c)** Exprésalo en cilíndricas.

<details>
<summary>Resolución</summary>

**a)** `$-2z+2z=0$`: sí.

**b)** `$\nabla\times\vec b=-2x\,\vec u_y\neq0$`: no.

**c)** `$\vec b=-2\rho z\cos^2\varphi\,\vec u_\rho+2\rho z\,\mathrm{sen}\,\varphi\cos\varphi\,\vec u_\varphi+z^2\vec u_z$`.

</details>

## 7. Partiendo de esféricas

`$\vec a=2zr\,\vec u_r+\rho r\,\vec u_\theta$`. **a)** En cartesianas. **b)** Divergencia y rotacional. **c)** Flujo por la superficie cerrada de la semiesfera superior de radio `$R$` (con su base).

<details>
<summary>Resolución</summary>

**a)** `$r\vec u_r=\rho\vec u_\rho+z\vec u_z$` y `$r\vec u_\theta=z\vec u_\rho-\rho\vec u_z$`. Queda `$\vec a=3xz\,\vec u_x+3yz\,\vec u_y+(2z^2-x^2-y^2)\,\vec u_z$`.

**b)** `$\nabla\cdot\vec a=10z$`, `$\nabla\times\vec a=5(-y\,\vec u_x+x\,\vec u_y)$`. Ni solenoidal ni conservativo.

**c)** `$\int_V10z\,dV=10\cdot\frac{\pi R^4}{4}=\frac52\pi R^4$`.

</details>

## 8. Constantes desconocidas

`$\vec a=(\alpha xy+z^3)\,\vec u_x+(3x^2-z)\,\vec u_y+(\beta xz^2-y)\,\vec u_z$`. **a)** `$\alpha$` y `$\beta$` para que sea conservativo. **b)** Potencial. **c)** ¿Es además solenoidal? **d)** Trabajo de `$(0,0,0)$` a `$(1,1,1)$`.

<details>
<summary>Resolución</summary>

**a)** Anulando el rotacional: `$\alpha=6$`, `$\beta=3$`.

**b)** `$\Phi=3x^2y+xz^3-yz+C$`.

**c)** `$\nabla\cdot\vec a=6y+6xz\neq0$`: no.

**d)** `$\Phi(1,1,1)-\Phi(0,0,0)=3$`.

</details>

## 9. Comprueba Stokes

`$\vec a=y\,\vec u_x+z\,\vec u_y+x\,\vec u_z$`. **a)** ¿Solenoidal? ¿Conservativo? **b)** Circulación por el cuadrado de lado `$L$` en XY, de vértices `$(0,0)$`, `$(L,0)$`, `$(L,L)$`, `$(0,L)$`, en ese orden. **c)** Compruébalo con Stokes.

<details>
<summary>Resolución</summary>

**a)** Divergencia 0: solenoidal. `$\nabla\times\vec a=-(\vec u_x+\vec u_y+\vec u_z)$`: no conservativo.

**b)** Con `$z=0$` solo cuenta `$y\,dx$`. El lado `$y=0$` da 0 y el lado `$y=L$`, recorrido hacia atrás, da `$-L^2$`.

**c)** `$(\nabla\times\vec a)\cdot\vec u_z=-1$`, por el área `$L^2$`: `$-L^2$`.

</details>

## 10. Dónde se anulan

`$\vec a=\rho^2\mathrm{sen}\,\varphi\,\vec u_\varphi$`. **a)** Puntos donde es irrotacional. **b)** Puntos donde la divergencia es nula. **c)** Circulación por la semicircunferencia `$\rho=R$`, de `$\varphi=0$` a `$\pi$`.

<details>
<summary>Resolución</summary>

**a)** `$\nabla\times\vec a=3\rho\,\mathrm{sen}\,\varphi\,\vec u_z$`: se anula en el plano XZ.

**b)** `$\nabla\cdot\vec a=\rho\cos\varphi$`: se anula en el plano YZ.

**c)** `$\int_0^\pi R^2\mathrm{sen}\,\varphi\,R\,d\varphi=2R^3$`.

</details>
