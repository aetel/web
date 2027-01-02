---
title: "Prepárate: ecuaciones de Maxwell"
tipo: ejercicio
tema: "¡Prepárate!"
orden: 9150
resumen: "6 ejercicios completos, de varios apartados, con su resolución razonada."
keywords: [preparación, ejercicios completos, Faraday, inducción, corriente de desplazamiento, Poynting, potencial vector]
---

Resuelve en papel antes de abrir la solución.

## Practica con datos nuevos

<div data-widget="po-examen" data-tipo="solenoide"></div>

## Ejercicios resueltos

## 1. Espira alrededor de un solenoide

Solenoide de radio 2 cm, 1000 espiras/m, `$I=3\,\mathrm{sen}\,100\pi t$` A. Lo rodea una espira coaxial de radio 5 cm y 2 Ω. **a)** Flujo. **b)** Corriente inducida. **c)** ¿Y si el radio de la espira es 10 cm?

<details>
<summary>Resolución</summary>

**a)** Solo hay campo dentro del solenoide: `$\Phi=\mu_0nI\pi a^2=4{,}74\,\mathrm{sen}\,100\pi t$` µWb.

**b)** `$i=-\dot\Phi/R=-0{,}744\cos100\pi t$` mA; el signo indica que se opone al cambio.

**c)** Lo mismo: el flujo no cambia.

</details>

## 2. Espira que gira

Cuadrado de 10 cm y 5 Ω girando a `$100\pi$` rad/s en `$B=0{,}5$` T. **a)** Fem. **b)** Corriente máxima. **c)** Potencia media.

<details>
<summary>Resolución</summary>

**a)** `$\Phi=BL^2\cos\omega t$`, `$\varepsilon=BL^2\omega\,\mathrm{sen}\,\omega t=1{,}57\,\mathrm{sen}\,\omega t$` V.

**b)** 0,314 A.

**c)** `$\varepsilon_0^2/2R=0{,}247$` W.

</details>

## 3. ¿Cumple Maxwell?

En el vacío `$\vec E=E_0\cos(\omega t-kz)\,\vec u_x$`. **a)** Comprueba Gauss. **b)** `$\vec H$`. **c)** Condición sobre `$k$`.

<details>
<summary>Resolución</summary>

**a)** `$\nabla\cdot\vec E=0$`.

**b)** Por Faraday, `$\vec H=\frac{kE_0}{\mu_0\omega}\cos(\omega t-kz)\,\vec u_y$`.

**c)** Ampère exige `$k^2=\omega^2\mu_0\varepsilon_0$`: `$k=\omega/c$`.

</details>

## 4. Conducción frente a desplazamiento

`$\sigma=0{,}01$` S/m, `$\varepsilon_r=10$`, `$E=10\cos(2\pi\cdot10^6t)$` V/m. **a)** Amplitudes de ambas corrientes. **b)** Desfase. **c)** Frecuencia a la que se igualan.

<details>
<summary>Resolución</summary>

**a)** `$J_c=\sigma E_0=0{,}1$` A/m²; `$J_d=\omega\varepsilon E_0=5{,}56$` mA/m².

**b)** La de desplazamiento va adelantada `$\pi/2$`.

**c)** `$f=\sigma/2\pi\varepsilon=18$` MHz.

</details>

## 5. Energía en un cable

Cable de radio `$a$` y longitud `$L$` con corriente continua `$I$` y tensión `$V$`. **a)** `$\vec E$`, `$\vec H$` en la superficie. **b)** `$\vec S$`. **c)** Potencia que entra.

<details>
<summary>Resolución</summary>

**a)** `$\vec E=\frac VL\vec u_z$`, `$\vec H=\frac{I}{2\pi a}\vec u_\varphi$`.

**b)** `$\vec S=-\frac{VI}{2\pi aL}\vec u_\rho$`, hacia dentro.

**c)** Por el área lateral `$2\pi aL$`: `$VI$`, lo que se disipa.

</details>

## 6. Desde los potenciales

`$V=0$`, `$\vec A=A_0\cos(\omega t-kz)\,\vec u_x$` en el vacío. **a)** `$\vec E$` y `$\vec B$`. **b)** `$\vec S$`. **c)** Intensidad.

<details>
<summary>Resolución</summary>

**a)** `$\vec E=A_0\omega\,\mathrm{sen}(\omega t-kz)\,\vec u_x$`, `$\vec B=A_0k\,\mathrm{sen}(\omega t-kz)\,\vec u_y$`.

**b)** `$\vec S=\frac{A_0^2\omega k}{\mu_0}\mathrm{sen}^2(\omega t-kz)\,\vec u_z$`.

**c)** `$I=A_0^2\omega k/2\mu_0$`.

</details>
