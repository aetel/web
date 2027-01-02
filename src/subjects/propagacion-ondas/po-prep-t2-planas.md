---
title: "Prepárate: ondas planas"
tipo: ejercicio
tema: "¡Prepárate!"
orden: 9120
resumen: "6 ejercicios completos, de varios apartados, con su resolución razonada."
keywords: [preparación, ejercicios completos, onda plana, interferencia, decibelios, desplazamiento]
---

Resuelve en papel antes de abrir la solución.

## Practica con datos nuevos

<div data-widget="po-examen" data-tipo="planas"></div>

## Ejercicios resueltos

## 1. Dos fuentes enfrentadas

Dos focos en `$x=0$` y `$x=10$` m emiten en fase ondas planas, uno hacia el otro, de 6 Pa y 320 Hz. `$v_s=320$` m/s, `$Z=400$` rayl. **a)** `$p_1$`, `$p_2$` y la suma. **b)** Máximos y mínimos. **c)** Intensidad neta.

<details>
<summary>Resolución</summary>

**a)** `$k=2\pi$`: `$p_1=6\cos(640\pi t-2\pi x)$`, `$p_2=6\cos(640\pi t+2\pi x-20\pi)$`, suma `$12\cos(2\pi x)\cos(640\pi t)$`.

**b)** Máximos en `$x=n/2$`, nulos en `$x=1/4+n/2$`.

**c)** Cero: cada onda lleva la misma intensidad en sentidos opuestos.

</details>

## 2. Dos micrófonos

`$p(0)=4\cos1000\pi t$` y `$p(0{,}1)=4\cos(1000\pi t-\pi/3)$` Pa, con `$200\lt v_s\lt400$` m/s y `$\rho_0=1{,}2$` kg/m³. **a)** `$v_s$`. **b)** `$v_0$`, `$\xi_0$`. **c)** `$I$` y nivel.

<details>
<summary>Resolución</summary>

**a)** Amplitud constante: plana. `$0{,}1k=\pi/3+2\pi n$`; solo `$n=0$` cumple: `$k=10\pi/3$`, `$v_s=300$`.

**b)** `$Z=360$`, `$v_0=11{,}1$` mm/s, `$\xi_0=3{,}54$` µm.

**c)** `$I=22{,}2$` mW/m², `$S=103{,}5$` dB.

</details>

## 3. Dirección en el espacio

1700 Hz, `$v_s=340$` m/s, `$Z=400$` rayl, `$p_0=20$` Pa, avanza según `$(1,2,2)$`, fase nula. **a)** `$\vec k$` y `$p$`. **b)** `$\vec v_p$`. **c)** `$\xi_0$`.

<details>
<summary>Resolución</summary>

**a)** `$k=10\pi$`, `$\vec k=\frac{10\pi}{3}(1,2,2)$`, `$p=20\cos(3400\pi t-\vec k\cdot\vec r)$`.

**b)** `$\vec v_p=0{,}05\cos(3400\pi t-\vec k\cdot\vec r)\,\frac{(1,2,2)}{3}$` m/s.

**c)** `$4{,}68$` µm.

</details>

## 4. De la velocidad a la presión

`$\vec v_p=0{,}02\cos(800\pi t+2\pi x)\,\vec u_x$` m/s, `$\rho_0=2$` kg/m³. **a)** Sentido y `$v_s$`. **b)** `$p$` usando Euler. **c)** `$I$`.

<details>
<summary>Resolución</summary>

**a)** Hacia `$-x$`, `$v_s=400$` m/s.

**b)** `$\partial_xp=-\rho_0\partial_tv_x$` da `$p=16\cos(800\pi t+2\pi x+\pi)$` Pa: con `$v_x$` en oposición porque avanza hacia `$-x$`.

**c)** `$I=\frac12(16)(0{,}02)=0{,}16$` W/m².

</details>

## 5. Niveles

**a)** Dos fuentes independientes dan 80 dB cada una. ¿Juntas? **b)** ¿Y 90 con 80 dB? **c)** Amplitud de presión de 94 dB con `$Z=400$`.

<details>
<summary>Resolución</summary>

**a)** Se suman intensidades: `$80+10\log2=83$` dB.

**b)** `$90+10\log1{,}1=90{,}4$` dB.

**c)** `$I=10^{-2{,}6}$` W/m², `$p_0=\sqrt{2ZI}=1{,}42$` Pa.

</details>

## 6. Propiedades del fluido

`$\rho_0=1000$` kg/m³, `$B=2{,}25\cdot10^9$` Pa. Onda de 1500 Pa y 1 kHz. **a)** `$v_s$`, `$\lambda$`. **b)** Condensación máxima. **c)** ¿Vale la acústica lineal?

<details>
<summary>Resolución</summary>

**a)** `$v_s=\sqrt{B/\rho_0}=1500$` m/s, `$\lambda=1{,}5$` m.

**b)** `$s_0=p_0/B=6{,}7\cdot10^{-7}$`.

**c)** Sí, `$s_0\ll1$`.

</details>
