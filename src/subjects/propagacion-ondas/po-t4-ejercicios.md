---
title: "Ejercicios resueltos de reflexión y transmisión"
tipo: ejercicio
tema: "Tema 4 · Reflexión y refracción acústica"
orden: 4020
resumen: "Cuatro ejercicios: de la onda transmitida a la incidente, ángulo crítico, máximos y mínimos, y onda estacionaria."
keywords: [ejercicio, reflexión, transmisión, ángulo crítico, velocidad, intensidad, onda estacionaria, impedancia]
---

## Ejercicio 1. De la transmitida a la incidente

Frontera `$z=0$`. Medio 1 (`$z>0$`): `$v_1=400$` m/s, `$Z_1=400$` rayl. Medio 2: `$v_2=300$` m/s, `$Z_2=600$` rayl. `$p_t=36\cos(1200\pi t-2{,}4\pi x+3{,}2\pi z)$` Pa. Halla `$p_i$`, `$p_r$`, la velocidad incidente, `$R$` y `$T$`.

<details>
<summary>Solución</summary>

`$k_2=4\pi$`, `$\mathrm{sen}\,\theta_t=0{,}6$`, `$\cos\theta_t=0{,}8$`. Snell: `$\mathrm{sen}\,\theta_i=0{,}8$`, `$\cos\theta_i=0{,}6$`, `$k_1=3\pi$`.

`$p_{0r}/p_{0i}=(360-320)/680=1/17$` y `$p_{0t}/p_{0i}=18/17$`, así que `$p_{0i}=34$` y `$p_{0r}=2$` Pa.

- `$p_i=34\cos(1200\pi t-2{,}4\pi x+1{,}8\pi z)$` Pa
- `$p_r=2\cos(1200\pi t-2{,}4\pi x-1{,}8\pi z)$` Pa
- `$\vec v_i=0{,}085\cos(1200\pi t-2{,}4\pi x+1{,}8\pi z)\,(0{,}8\,\vec u_x-0{,}6\,\vec u_z)$` m/s
- `$R=1/289$`, `$T=288/289$`

</details>

## Ejercicio 2. Ángulo crítico

`$p_i=14\cos(1500\pi t-3\pi x+3\sqrt3\pi z)$` Pa en un medio con `$Z_1=500$` rayl. ¿Qué velocidad debe tener el segundo medio para que la incidencia sea justo la crítica? Halla la velocidad de partícula reflejada.

<details>
<summary>Solución</summary>

`$k_1=6\pi$`, `$v_1=250$` m/s y `$\mathrm{sen}\,\theta_i=3\pi/6\pi=0{,}5$`. Crítico: `$v_2=v_1/\mathrm{sen}\,\theta_i=500$` m/s.

`$\cos\theta_t=0$`, así que `$p_{0r}=p_{0i}$` y sin desfase:

<p class="eq" data-tex>\vec v_r=0{,}028\cos(1500\pi t-3\pi x-3\sqrt3\pi z)\left(\tfrac12\vec u_x+\tfrac{\sqrt3}{2}\vec u_z\right)\ \mathrm{m/s}</p>

</details>

## Ejercicio 3. Máximos y mínimos

Incidencia normal, 1700 Hz, `$v_1=340$` m/s, `$Z_1=400$`, `$Z_2=1200$` rayl, `$p_{0i}=10$` Pa. Halla la presión máxima y mínima en el medio 1, dónde está el primer mínimo, `$R$` y `$T$`.

<details>
<summary>Solución</summary>

`$p_{0r}/p_{0i}=(1200-400)/1600=0{,}5$`, sin desfase. Máximo 15 Pa (en la frontera), mínimo 5 Pa.

`$\lambda=0{,}2$` m: primer mínimo a `$\lambda/4=5$` cm. `$R=0{,}25$`, `$T=0{,}75$`.

</details>

## Ejercicio 4. Onda estacionaria

`$p=20\cos(5\pi x)\,e^{i1700\pi t}$` Pa, `$Z_1=400$` rayl, `$x$` = distancia a la pared. Halla `$v_x$` y la impedancia en el primer punto donde la amplitud es 10 Pa.

<details>
<summary>Solución</summary>

Euler: `$\partial p/\partial x=-\rho_0\,\partial v_x/\partial t$`, de donde

<p class="eq" data-tex>v_x=-0{,}05\,i\,\mathrm{sen}(5\pi x)\,e^{i1700\pi t}=0{,}05\,\mathrm{sen}(5\pi x)\cos\left(1700\pi t-\tfrac\pi2\right)\ \mathrm{m/s}</p>

`$\cos5\pi x=1/2\Rightarrow x=1/15$` m. `$Z=400i/\tan(\pi/3)=231\,i$` rayl.

</details>
