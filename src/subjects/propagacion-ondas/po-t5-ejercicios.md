---
title: "Ejercicios resueltos de Maxwell"
tipo: ejercicio
tema: "Tema 5 · Ecuaciones de Maxwell"
orden: 5020
resumen: "Solenoide con corriente variable y condensador con corriente de desplazamiento."
keywords: [ejercicio, solenoide, inducción, Poynting, condensador, corriente de desplazamiento]
---

## Ejercicio 1. Solenoide

Radio `$a$`, `$n$` espiras por metro, corriente `$I_0\cos\omega t$`, muy largo. Halla `$\vec E$` dentro y fuera, y `$\vec S$` en `$\rho=a$`.

<details>
<summary>Solución</summary>

Dentro `$\vec H=nI_0\cos\omega t\,\vec u_z$`; fuera es cero. Faraday en un círculo de radio `$\rho$`: `$2\pi\rho E_\varphi=-d\Phi_B/dt$`.

- Dentro: `$\vec E=\frac{\mu_0nI_0\omega\rho}{2}\,\mathrm{sen}\,\omega t\,\vec u_\varphi$`
- Fuera: `$\vec E=\frac{\mu_0nI_0\omega a^2}{2\rho}\,\mathrm{sen}\,\omega t\,\vec u_\varphi$`

En `$\rho=a$`, por dentro: `$\vec S=\frac{\mu_0n^2I_0^2\omega a}{2}\,\mathrm{sen}\,\omega t\cos\omega t\,\vec u_\rho$`. Su media es cero: la energía entra y sale.

</details>

## Ejercicio 2. Condensador

Placas circulares de radio `$R$` separadas `$d$` en el vacío, tensión `$V_0\,\mathrm{sen}\,\omega t$`. Halla la corriente de desplazamiento y `$\vec H$` entre las placas.

<details>
<summary>Solución</summary>

`$E=V_0\,\mathrm{sen}\,\omega t/d$`, luego `$J_d=\frac{\varepsilon_0\omega V_0}{d}\cos\omega t$` y `$I_d=J_d\,\pi R^2$`.

Ampère en un círculo de radio `$\rho\lt R$`: `$2\pi\rho H=J_d\pi\rho^2$`, así que `$\vec H=\frac{\varepsilon_0\omega V_0\rho}{2d}\cos\omega t\,\vec u_\varphi$` (con `$\vec E$` según `$+\vec u_z$`).

</details>
