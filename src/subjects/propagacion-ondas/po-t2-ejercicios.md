---
title: "Ejercicios resueltos de ondas planas"
tipo: ejercicio
tema: "Tema 2 · Ondas acústicas planas"
orden: 2020
resumen: "Cuatro ejercicios: funciones de onda, dirección oblicua, hallar la densidad a partir del desplazamiento y efecto de cambiar la frecuencia."
keywords: [ejercicio, onda plana, presión acústica, velocidad, desplazamiento, intensidad, decibelios]
---

## Ejercicio 1. Las tres funciones de onda

Onda plana hacia `$+x$`, `$f=640$` Hz, `$p_0=8$` Pa, fase inicial nula, `$\rho_0=1{,}25$` kg/m³, `$v_s=320$` m/s. Halla `$p$`, `$v_p$`, `$\xi$`, `$I$` y el nivel en dB.

<details>
<summary>Solución</summary>

`$\omega=1280\pi$` rad/s, `$k=\omega/v_s=4\pi$` rad/m, `$Z=\rho_0v_s=400$` rayl.

- `$p=8\cos(1280\pi t-4\pi x)$` Pa
- `$\vec v_p=0{,}02\cos(1280\pi t-4\pi x)\,\vec u_x$` m/s
- `$\vec\xi=4{,}97\cos(1280\pi t-4\pi x-\pi/2)\,\vec u_x$` µm
- `$I=8^2/(2\cdot400)=0{,}08$` W/m²
- `$S=10\log(0{,}08/10^{-12})=109$` dB

</details>

## Ejercicio 2. Dirección oblicua

En agua (`$\rho_0=1000$` kg/m³, `$v_s=1500$` m/s) una onda de 500 Hz avanza según `$\frac35\vec u_x+\frac45\vec u_y$` con amplitud de velocidad 2 mm/s y fase nula. Halla `$p$`, `$\xi_0$` e `$I$`.

<details>
<summary>Solución</summary>

`$\omega=1000\pi$`, `$k=2\pi/3$`, así que `$\vec k\cdot\vec r=\frac{2\pi}{5}x+\frac{8\pi}{15}y$`. `$Z=1{,}5\cdot10^6$` rayl y `$p_0=Zv_0=3000$` Pa.

<p class="eq" data-tex>p=3000\cos\left(1000\pi t-\tfrac{2\pi}{5}x-\tfrac{8\pi}{15}y\right)\ \mathrm{Pa}</p>

`$\xi_0=v_0/\omega=0{,}64$` µm, `$I=\frac12p_0v_0=3$` W/m².

</details>

## Ejercicio 3. Del desplazamiento a la densidad

`$\xi=5\cos(400\pi t-2\pi x)$` µm y la presión máxima es `$2\pi$` Pa. Halla `$\rho_0$`, `$v_p$`, `$p$` e `$I$` (SI).

<details>
<summary>Solución</summary>

`$v_s=\omega/k=200$` m/s y `$v_0=\omega\xi_0=2\pi\cdot10^{-3}$` m/s.

`$\rho_0=\dfrac{p_0}{v_sv_0}=5$` kg/m³.

`$v_p$` es la derivada de `$\xi$`, adelantada `$\pi/2$`, y `$p$` va en fase con ella:

- `$v_p=2\pi\cos(400\pi t-2\pi x+\pi/2)$` mm/s
- `$p=2\pi\cos(400\pi t-2\pi x+\pi/2)$` Pa
- `$I=\frac12p_0v_0=2\pi^2\cdot10^{-3}\approx0{,}020$` W/m²

</details>

## Ejercicio 4. Cambiar la frecuencia

Se mantiene la intensidad y la frecuencia baja a la mitad. ¿Qué pasa con `$p_0$`, `$v_0$` y `$\xi_0$`?

<details>
<summary>Solución</summary>

`$p_0=\sqrt{2ZI}$` y `$v_0=p_0/Z$` no dependen de `$f$`: no cambian. `$\xi_0=v_0/\omega$` **se duplica**.

</details>
