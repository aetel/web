---
title: "Prepárate: reflexión y transmisión"
tipo: ejercicio
tema: "¡Prepárate!"
orden: 9140
resumen: "Ocho ejercicios completos, de varios apartados, con su resolución razonada."
keywords: [preparación, ejercicios completos, Snell, ángulo crítico, intromisión, onda estacionaria, reflexión, transmisión]
---

En cada uno: dibuja el plano de incidencia, escribe los tres vectores de onda y comprueba que la componente paralela a la frontera coincide.

## Practica con datos nuevos

<div data-widget="po-examen" data-tipo="frontera"></div>

## Ejercicios resueltos

## 1. Desde la incidente

Frontera `$y=0$`. `$p_i=30\cos(2500\pi t-2\sqrt3\pi x+2\pi y+\pi)$` Pa en el medio `$y\gt0$` (`$Z_1=1000$` rayl). El haz transmitido forma `$30^\circ$` con la normal y `$Z_2=3000\sqrt3$` rayl. **a)** Velocidades en los dos medios. **b)** `$p_r$` y `$p_t$`. **c)** `$R$` y `$T$`.

<details>
<summary>Resolución</summary>

**a)** `$k_1=4\pi$`, `$v_1=625$` m/s, `$\mathrm{sen}\,\theta_i=\sqrt3/2$`. Snell: `$v_2=v_1\,\mathrm{sen}30^\circ/\mathrm{sen}60^\circ=361$` m/s.

**b)** `$r=0{,}5$`, `$t=1{,}5$`, `$k_2=4\sqrt3\pi$`: `$p_r=15\cos(2500\pi t-2\sqrt3\pi x-2\pi y+\pi)$`, `$p_t=45\cos(2500\pi t-2\sqrt3\pi x+6\pi y+\pi)$`.

**c)** `$R=0{,}25$`, `$T=0{,}75$`.

</details>

## 2. Desde la reflejada

Frontera `$z=0$`. `$p_r=2\cos(1000\pi t-\sqrt3\pi x-\pi z+\pi)$` Pa, `$Z_1=600$` rayl, `$v_2=500/\sqrt3$` m/s, `$Z_2=200\sqrt3$` rayl. **a)** `$p_i$`. **b)** `$p_t$`. **c)** Intensidad incidente y fracciones reflejada y transmitida.

<details>
<summary>Resolución</summary>

**a)** `$k_1=2\pi$`, `$v_1=500$`, `$\theta_i=60^\circ$`, `$\theta_t=30^\circ$`, `$r=-0{,}5$`. El signo aporta `$\pi$`: `$p_i=4\cos(1000\pi t-\sqrt3\pi x+\pi z)$`.

**b)** `$t=0{,}5$`: `$p_t=2\cos(1000\pi t-\sqrt3\pi x+3\pi z)$`.

**c)** `$I_i=4^2/1200=13{,}3$` mW/m², `$R=0{,}25$`, `$T=0{,}75$`.

</details>

## 3. Ángulos

`$v_1=340$`, `$v_2=680$` m/s, `$Z_1=400$`, `$Z_2=1600$` rayl. **a)** Ángulo límite. **b)** `$R$` para `$\theta_i=20^\circ$` y desfase de la reflejada. **c)** ¿Hay algún ángulo sin reflexión? **d)** `$R$` en incidencia normal.

<details>
<summary>Resolución</summary>

**a)** `$\mathrm{sen}\,\theta_c=0{,}5$`: `$30^\circ$`.

**b)** `$\mathrm{sen}\,\theta_t=0{,}684$`, `$r=0{,}675$`, `$R=0{,}456$`, sin desfase.

**c)** `$4\cos\theta_i=\cos\theta_t$` lleva a `$\mathrm{sen}^2\theta_i=1{,}25$`: no.

**d)** `$r=1200/2000$`, `$R=0{,}36$`.

</details>

## 4. Ángulo de intromisión

`$v_1=500$`, `$v_2=250$` m/s, `$Z_1=400$`, `$Z_2=600$` rayl, `$p_{0i}=10$` Pa. **a)** Ángulo sin reflexión. **b)** ¿Hay ángulo límite? **c)** Desfase de la reflejada a `$60^\circ$`. **d)** En el ángulo de a), `$p_{0t}$` e intensidades.

<details>
<summary>Resolución</summary>

**a)** `$1{,}5\cos\theta_i=\cos\theta_t$` y `$\mathrm{sen}\,\theta_t=\tfrac12\mathrm{sen}\,\theta_i$` dan `$\mathrm{sen}^2\theta_i=0{,}625$`: `$52{,}2^\circ$`.

**b)** No, porque `$v_2\lt v_1$`.

**c)** `$Z_2\cos60^\circ=300\lt Z_1\cos\theta_t=361$`: `$r\lt0$`, desfase `$\pi$`.

**d)** `$p_{0t}=10$` Pa, `$I_i=125$` y `$I_t=83$` mW/m². No son iguales aunque `$T=1$`, porque cambia la sección del haz.

</details>

## 5. Incidencia crítica

`$p_i=12\cos(600\pi t-\sqrt2\pi x+\sqrt2\pi z)$` Pa, `$Z_1=450$` rayl, frontera `$z=0$`, incidencia en el ángulo límite. **a)** `$v_2$`. **b)** `$p_r$`. **c)** `$\vec v_r$`. **d)** Amplitud de presión en la frontera.

<details>
<summary>Resolución</summary>

**a)** `$k_1=2\pi$`, `$v_1=300$`, `$\theta_i=45^\circ$`: `$v_2=300\sqrt2=424$` m/s.

**b)** `$\cos\theta_t=0\Rightarrow r=1$`: `$p_r=12\cos(600\pi t-\sqrt2\pi x-\sqrt2\pi z)$`.

**c)** `$\vec v_r=0{,}0267\cos(600\pi t-\sqrt2\pi x-\sqrt2\pi z)\,\tfrac{\sqrt2}{2}(\vec u_x+\vec u_z)$` m/s.

**d)** `$12+12=24$` Pa.

</details>

## 6. Incidencia normal

`$p_i=8\cos(680\pi t-2\pi x)$` Pa llega a `$x=0$`. `$Z_1=400$`, `$Z_2=100$` rayl, `$v_2=1000$` m/s. **a)** `$p_r$` y `$p_t$`. **b)** Presión máxima y mínima en el medio 1 y posición del primer máximo. **c)** `$R$`, `$T$`.

<details>
<summary>Resolución</summary>

**a)** `$r=-0{,}6$`, `$t=0{,}4$`: `$p_r=4{,}8\cos(680\pi t+2\pi x+\pi)$`, `$p_t=3{,}2\cos(680\pi t-0{,}68\pi x)$`.

**b)** Máxima 12,8 Pa, mínima 3,2 Pa. En la frontera hay mínimo; el primer máximo está a `$\lambda/4=25$` cm.

**c)** `$R=0{,}36$`, `$T=0{,}64$`.

</details>

## 7. Estacionaria ante pared

Ante una pared rígida la amplitud máxima es 30 Pa y los nodos distan 25 cm. `$Z_1=400$` rayl, `$v_s=340$` m/s, `$x$` = distancia a la pared. **a)** `$p(x,t)$`. **b)** `$v_x$`. **c)** Impedancia a 10 cm. **d)** Intensidad instantánea y media allí.

<details>
<summary>Resolución</summary>

**a)** `$\lambda=0{,}5$` m, `$k=4\pi$`, `$\omega=1360\pi$`: `$p=30\cos4\pi x\cos1360\pi t$`.

**b)** Por Euler, `$v_x=0{,}075\,\mathrm{sen}\,4\pi x\,\mathrm{sen}\,1360\pi t$`.

**c)** `$Z=400i/\tan0{,}4\pi=130\,i$` rayl.

**d)** `$I_{inst}=0{,}33\,\mathrm{sen}(2720\pi t)$` W/m²; media 0.

</details>

## 8. Desde la velocidad transmitida

Frontera `$z=0$`. `$v_1=300$`, `$v_2=450$` m/s, `$Z_1=400$`, `$Z_2=600$` rayl. `$\vec v_t=0{,}01\cos(900\pi t-1{,}2\pi x+1{,}6\pi z)(0{,}6\,\vec u_x-0{,}8\,\vec u_z)$` m/s. **a)** `$p_t$`. **b)** `$p_i$`. **c)** `$p_r$`.

<details>
<summary>Resolución</summary>

**a)** `$p_{0t}=Z_2v_0=6$`: `$p_t=6\cos(900\pi t-1{,}2\pi x+1{,}6\pi z)$`.

**b)** `$\mathrm{sen}\,\theta_t=0{,}6$`, `$\mathrm{sen}\,\theta_i=0{,}4$`, `$\cos\theta_i=0{,}917$`, `$k_1=3\pi$`, `$t=1{,}264$`: `$p_i=4{,}75\cos(900\pi t-1{,}2\pi x+2{,}75\pi z)$`.

**c)** `$r=0{,}264$`: `$p_r=1{,}25\cos(900\pi t-1{,}2\pi x-2{,}75\pi z)$`.

</details>
