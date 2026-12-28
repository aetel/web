---
title: "Ejercicios resueltos en conductores"
tipo: ejercicio
tema: "Tema 7 · Ondas EM en conductores"
orden: 7020
resumen: "Un buen conductor y un dieléctrico con pérdidas, paso a paso."
keywords: [ejercicio, conductividad, atenuación, impedancia, campo magnético, intensidad]
---

## Ejercicio 1. Buen conductor

`$\vec E=10e^{-20\pi z}\cos(2\pi\cdot10^8t-20\pi z)\,\vec u_x$` V/m, `$\mu=\mu_0$`, `$\varepsilon=\varepsilon_0$`. Halla `$\sigma$`, `$\delta$`, `$\vec H$`, `$I(z)$` y la distancia a la que la intensidad baja 40 dB.

<details>
<summary>Solución</summary>

`$\alpha=\beta=20\pi$`, así que `$\sigma=2\beta^2/\omega\mu=10$` S/m. Como `$\sigma/\omega\varepsilon\approx1800$`, es buen conductor. `$\delta=1{,}59$` cm.

`$|Z_c|=2\sqrt2\pi=8{,}89\ \Omega$`, `$\theta=\pi/4$`:

- `$\vec H=1{,}13\,e^{-20\pi z}\cos(2\pi\cdot10^8t-20\pi z-\pi/4)\,\vec u_y$` A/m
- `$I=3{,}98\,e^{-40\pi z}$` W/m²
- `$10\log_{10}e^{40\pi d}=40\Rightarrow d=7{,}33$` cm

</details>

## Ejercicio 2. Dieléctrico con pérdidas

`$\omega=3\cdot10^8$` rad/s, `$\alpha=4$`, `$\beta=3$` m⁻¹, `$\mu=\mu_0$`. `$\vec E$` va en `$y$`, amplitud 100 V/m, avanza hacia `$+x$`, fase nula. Halla `$\varepsilon_r$`, `$\sigma$`, `$\vec H$` e `$I$`.

<details>
<summary>Solución</summary>

`$\omega^2\mu\varepsilon=4^2-3^2=7\Rightarrow\varepsilon_r=7$`. `$\sigma=2\alpha\beta/\omega\mu=0{,}064$` S/m.

`$|Z_c|=\omega\mu/5=75{,}4\ \Omega$` y `$\theta=\arctan(3/4)=0{,}644$` rad.

`$\vec H=1{,}33\,e^{-3x}\cos(3\cdot10^8t-4x-0{,}644)\,\vec u_z$` A/m y `$I=53{,}1\,e^{-6x}$` W/m².

</details>
