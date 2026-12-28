---
title: "Ejercicios resueltos en dieléctricos"
tipo: ejercicio
tema: "Tema 6 · Ondas EM en dieléctricos"
orden: 6020
resumen: "De E a H, polarización circular y propagación en una dirección oblicua."
keywords: [ejercicio, campo magnético, intensidad, polarización, índice de refracción]
---

## Ejercicio 1. Del campo eléctrico a todo

`$\vec E=30\cos(3\pi\cdot10^8t-2\pi z)\,\vec u_x$` V/m. Halla `$n$`, `$\varepsilon_r$`, `$\vec H$` e `$I$`.

<details>
<summary>Solución</summary>

`$v=\omega/k=1{,}5\cdot10^8$` m/s, `$n=2$`, `$\varepsilon_r=4$`, `$Z=60\pi\ \Omega$`.

`$\vec H=\frac1{2\pi}\cos(3\pi\cdot10^8t-2\pi z)\,\vec u_y$` A/m, `$I=30^2/(2\cdot60\pi)=2{,}39$` W/m².

</details>

## Ejercicio 2. Polarización

En el vacío, `$\vec H=0{,}1\cos(\omega t-kx)\,\vec u_y+0{,}1\,\mathrm{sen}(\omega t-kx)\,\vec u_z$` A/m. Halla `$\vec E$`, la polarización e `$I$`.

<details>
<summary>Solución</summary>

`$\vec E=Z\,\vec H\times\vec u_x=12\pi\,[\mathrm{sen}(\omega t-kx)\,\vec u_y-\cos(\omega t-kx)\,\vec u_z]$` V/m.

Amplitudes iguales y desfase `$\pi/2$`: **circular**. Gira según la regla de la mano derecha respecto a `$+x$`.

`$I=\frac{2(12\pi)^2}{2\cdot120\pi}=1{,}2\pi=3{,}77$` W/m².

</details>

## Ejercicio 3. Dirección oblicua

Onda de 150 MHz en el vacío que avanza según `$\frac12\vec u_x+\frac{\sqrt3}{2}\vec u_y$`, con `$\vec E$` en `$z$`, amplitud 12 V/m y fase nula. Escribe `$\vec E$`, `$\vec H$` y la intensidad.

<details>
<summary>Solución</summary>

`$\omega=3\pi\cdot10^8$`, `$k=\pi$`, `$\phi=\omega t-\frac\pi2x-\frac{\sqrt3\pi}{2}y$`.

- `$\vec E=12\cos\phi\,\vec u_z$`
- `$\vec H=\frac1{10\pi}\cos\phi\left(\frac{\sqrt3}{2}\vec u_x-\frac12\vec u_y\right)$`
- `$I=12^2/240\pi=0{,}19$` W/m²

</details>
