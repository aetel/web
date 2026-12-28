---
title: "Ejercicios resueltos de ondas esféricas"
tipo: ejercicio
tema: "Tema 3 · Ondas acústicas esféricas"
orden: 3020
resumen: "Cuatro ejercicios: potencia y puntos con un desfase dado, dos puntos con distancias desconocidas, impedancia compleja y dos focos."
keywords: [ejercicio, foco puntual, potencia, desfase, impedancia, desplazamiento, interferencia, decibelios]
---

## Ejercicio 1. De la potencia a las funciones de onda

Foco de `$\pi/50$` W y 320 Hz, fase nula, `$v_s=320$` m/s, `$Z_m=400$` rayl. Halla `$p(r,t)$`. En los puntos donde presión y velocidad se desfasan `$\pi/4$`, halla `$v_p$`, `$\xi$` e `$I$`.

<details>
<summary>Solución</summary>

`$\omega=640\pi$`, `$k=2\pi$`. De `$P=2\pi a^2/Z_m$` sale `$a=2$`:

<p class="eq" data-tex>p=\frac2r\cos(640\pi t-2\pi r)\ \mathrm{Pa}</p>

`$\theta=\pi/4\Rightarrow kr=1\Rightarrow r=1/2\pi=0{,}159$` m. Allí `$p_0=4\pi$` Pa y `$|Z|=200\sqrt2$` rayl.

- `$\vec v_p=0{,}0444\cos(640\pi t-1-\pi/4)\,\vec u_r$` m/s
- `$\vec\xi=22{,}1\cos(640\pi t-1-3\pi/4)\,\vec u_r$` µm
- `$I=p_0^2/2Z_m=0{,}197$` W/m²

</details>

## Ejercicio 2. Dos puntos, distancias desconocidas

`$p_A=12\cos(1000\pi t-\pi/2)$` y `$p_B=4\cos(1000\pi t-3\pi/2)$` Pa, medidas a distancias desconocidas de un foco. `$v_s=300$` m/s y `$r_A<0{,}3$` m. Halla `$p(r,t)$`.

<details>
<summary>Solución</summary>

Las amplitudes cambian, así que es esférica y `$r_B=3r_A$`. `$k=\omega/v_s=10\pi/3$`.

El desfase es `$k(r_B-r_A)=2kr_A=\pi+2\pi n$`. Con `$r_A<0{,}3$` solo vale `$n=0$`: `$r_A=0{,}15$` m.

`$a=12\cdot0{,}15=1{,}8$`, y de `$\varphi-kr_A=-\pi/2$` sale `$\varphi=0$`.

<p class="eq" data-tex>p=\frac{1{,}8}{r}\cos\left(1000\pi t-\tfrac{10\pi}{3}r\right)\ \mathrm{Pa}</p>

</details>

## Ejercicio 3. Impedancia compleja

A 0,5 m de un foco `$Z=200(1+i)$` rayl y `$p_0=10$` Pa. `$v_s=320$` m/s. Halla `$k$`, la densidad y la potencia.

<details>
<summary>Solución</summary>

`$\theta=45^\circ$`, luego `$kr=1$` y `$k=2$` rad/m. `$|Z|=200\sqrt2=Z_m\cos45^\circ$`, así que `$Z_m=400$` rayl y `$\rho_0=1{,}25$` kg/m³.

`$I=10^2/800=0{,}125$` W/m² y `$P=4\pi(0{,}5)^2I=0{,}39$` W.

</details>

## Ejercicio 4. Dos focos

Dos focos iguales en fase (`$a=4$`, `$\lambda=2$` m, `$Z_m=400$` rayl). Un punto está a 1 m del primero y a 2 m del segundo. Halla la amplitud total, la intensidad y cuántos dB baja respecto a tener solo el primero.

<details>
<summary>Solución</summary>

`$p_1=4$` Pa, `$p_2=2$` Pa y `$\Delta=k(r_1-r_2)=-\pi$`: oposición. `$p_{tot}=2$` Pa.

`$I=2^2/800=5$` mW/m². Solo el primero daría 20 mW/m²: baja `$10\log4=6$` dB.

</details>
