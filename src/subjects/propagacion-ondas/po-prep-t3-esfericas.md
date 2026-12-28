---
title: "Prepárate: ondas esféricas"
tipo: ejercicio
tema: "¡Prepárate!"
orden: 9130
resumen: "Ocho ejercicios completos, de varios apartados, con su resolución razonada."
keywords: [preparación, ejercicios completos, foco puntual, onda esférica, potencia, impedancia, desplazamiento]
---

Hazlos en papel, justificando cada paso, antes de abrir la solución. Herramientas comunes: `$\tan\theta=1/kr$`, `$|Z|=Z_m\cos\theta=p_0/v_0$`, `$v_p$` retrasada `$\theta$`, `$\xi$` retrasado `$\pi/2$` más.

## Practica con datos nuevos

<div data-widget="po-examen" data-tipo="esferica"></div>

## Ejercicios resueltos

## 1. ¿Plana o esférica?

Un foco emite con `$\lambda=1$` m en un medio con `$v_s=1500$` m/s y `$Z_m=1{,}5\cdot10^6$` rayl. En un punto A a `$\sqrt3/2\pi$` m, las amplitudes de presión y desplazamiento son 150 Pa y 12,25 nm. **a)** ¿Ondas planas o esféricas? **b)** `$p(r,t)$` con fase nula en el foco. **c)** `$\vec v_p$` en A.

<details>
<summary>Resolución</summary>

**a)** `$\omega=2\pi v_s/\lambda=3000\pi$`. `$v_0=\omega\xi_0=1{,}155\cdot10^{-4}$` m/s y `$|Z|=p_0/v_0=1{,}30\cdot10^6\neq Z_m$`: **esféricas**. Además `$\cos\theta=0{,}866$`, `$\theta=\pi/6$`.

**b)** `$k=2\pi$`, `$a=p_0r_A=75\sqrt3/\pi$`: `$p=\dfrac{41{,}35}{r}\cos(3000\pi t-2\pi r)$` Pa.

**c)** En A `$kr=\sqrt3$`: `$\vec v_p=1{,}155\cdot10^{-4}\cos(3000\pi t-\sqrt3-\pi/6)\,\vec u_r$` m/s.

</details>

## 2. Los puntos más cercanos

Foco de `$\pi/50$` W, fase nula. Los puntos más cercanos con `$p=8\cos(800t-2)$` Pa están a 25 cm. **a)** `$p(r,t)$`. **b)** Impedancia y densidad del medio. **c)** `$\vec\xi$` donde `$|Z|=200\sqrt2$` rayl.

<details>
<summary>Resolución</summary>

**a)** "Más cercanos" implica que no se suma ningún `$2\pi n$`: `$kr=2$`, `$k=8$` rad/m. `$a=8\cdot0{,}25=2$`: `$p=\dfrac2r\cos(800t-8r)$`.

**b)** `$P=2\pi a^2/Z_m\Rightarrow Z_m=400$` rayl. `$v_s=\omega/k=100$` m/s, `$\rho_0=4$` kg/m³.

**c)** `$\cos\theta=\sqrt2/2$`, `$kr=1$`, `$r=12{,}5$` cm, `$p_0=16$` Pa, `$v_0=0{,}0566$` m/s: `$\vec\xi=70{,}7\cos(800t-1-3\pi/4)\,\vec u_r$` µm.

</details>

## 3. Datos en un punto

`$\lambda=2$` m, `$\rho_0=1{,}5$` kg/m³. A 3 m del foco `$p=6\cos(340\pi t+\pi/3)$` Pa. **a)** `$p(r,t)$` con fase inicial entre 0 y `$2\pi$`. **b)** Potencia. **c)** `$\vec\xi$` a `$\sqrt3/\pi$` m.

<details>
<summary>Resolución</summary>

**a)** `$k=\pi$`, `$v_s=340$`. `$\varphi-3\pi=\pi/3\Rightarrow\varphi=4\pi/3$`, `$a=18$`: `$p=\dfrac{18}{r}\cos(340\pi t-\pi r+4\pi/3)$`.

**b)** `$Z_m=510$`, `$P=2\pi\cdot18^2/510=3{,}99$` W.

**c)** `$kr=\sqrt3$`, `$\theta=\pi/6$`, `$p_0=32{,}65$`, `$v_0=0{,}0739$`, `$\xi_0=69{,}2$` µm. Fase `$4\pi/3-\sqrt3-\pi/6-\pi/2=2\pi/3-\sqrt3$`:

<p class="eq" data-tex>\vec\xi=69{,}2\cos(340\pi t+2\pi/3-\sqrt3)\,\vec u_r\ \mu\mathrm m</p>

</details>

## 4. Impedancia compleja y segundo foco

`$v_s=300$` m/s. En P, `$p=8\cos(600\pi t+\pi/4-\sqrt3)$` Pa y `$Z=100(3+\sqrt3\,i)$` rayl, con `$0\lt\varphi\lt\pi$`. **a)** `$v_p$` en P. **b)** Potencia. **c)** Se añade un foco igual en oposición de fase. ¿Separación mínima para tener un máximo a 3 m del primero, entre ambos?

<details>
<summary>Resolución</summary>

**a)** `$\theta=\arctan(\sqrt3/3)=\pi/6$`, `$|Z|=346{,}4$`, `$v_p=0{,}0231\cos(600\pi t+\pi/12-\sqrt3)$` m/s.

**b)** `$k=2\pi$`, `$kr=\sqrt3$`, `$r=0{,}276$` m, `$\varphi=\pi/4$`. `$a=2{,}205$`, `$Z_m=|Z|/\cos\theta=400$`, `$P=2\pi a^2/Z_m=76{,}4$` mW.

**c)** `$\Delta=k(r_1-r_2)+\pi=2\pi n\Rightarrow3-r_2=n-\tfrac12$`. El menor `$r_2\gt0$` es 0,5 m: separación **3,5 m**.

</details>

## 5. Verifica y calcula

`$\rho_0=2$` kg/m³. A 25 cm: `$p=100\cos(1000t-1+\pi/4)$` Pa y `$v_p=\frac{\sqrt2}{5}\cos(1000t-1)$` m/s. **a)** Comprueba que son esféricas. **b)** `$\vec\xi$` a 75 cm.

<details>
<summary>Resolución</summary>

**a)** Hay desfase `$\theta=\pi/4$`, así que no es plana. `$kr=1$`, `$k=4$`, `$v_s=250$`, `$Z_m=500$`. Coherencia: `$p_0/v_0=353{,}6=Z_m\cos45^\circ$`.

**b)** `$\varphi=\pi/4$`, `$a=25$`. A 0,75 m: `$kr=3$`, `$\theta=0{,}322$`, `$p_0=33{,}3$`, `$|Z|=474$`, `$v_0=0{,}0703$`:

<p class="eq" data-tex>\vec\xi=70{,}3\cos(1000t-4{,}11)\,\vec u_r\ \mu\mathrm m</p>

</details>

## 6. Sin usar Euler

El desplazamiento a 3 m y 5 m es `$4\cos(800\pi t-\pi/3)$` y `$4\cos(800\pi t-\pi)$` µm, en dirección `$x$`. `$\rho_0=1{,}2$` kg/m³, `$500\lt v_s\lt1000$` m/s y `$0\le\varphi_\xi\lt2\pi$`. Halla la intensidad instantánea.

<details>
<summary>Resolución</summary>

La amplitud no cambia: **ondas planas**. `$2k=2\pi/3+2\pi n$`; la condición de velocidad da `$n=1$`: `$k=4\pi/3$`, `$v_s=600$`. `$\varphi_\xi-3k=-\pi/3\Rightarrow\varphi_\xi=5\pi/3$`.

`$v_0=\omega\xi_0=0{,}01005$` m/s, `$p_0=\rho_0v_sv_0=7{,}24$` Pa. Presión y velocidad llevan fase `$5\pi/3+\pi/2\equiv\pi/6$`:

<p class="eq" data-tex>I_{inst}=0{,}0728\cos^2\left(800\pi t-\tfrac{4\pi}{3}x+\tfrac\pi6\right)\ \mathrm{W/m^2}</p>

</details>

## 7. Presión en un punto, velocidad en otro

`$v_s=500$` m/s, `$Z_m=1000$` rayl, fase nula. A 60 cm la presión tiene amplitud 10 Pa; a 30 cm la velocidad, 23,09 mm/s. **a)** Vector de onda. **b)** `$\vec v_p(r,t)$`. **c)** `$\vec\xi$` a 30 cm.

<details>
<summary>Resolución</summary>

**a)** `$a=6$`; a 30 cm `$p_0=20$` Pa y `$|Z|=866$`. `$\cos\theta=0{,}866$`, `$kr=\sqrt3$`: `$\vec k=5{,}77\,\vec u_r$` rad/m, `$\omega=2887$` rad/s.

**b)** `$\vec v_p=\dfrac{6}{1000\,r\cos\theta}\cos(2887t-5{,}77r-\theta)\,\vec u_r$`, con `$\theta=\arctan\dfrac{1}{5{,}77r}$`.

**c)** `$\vec\xi=8{,}0\cos(2887t-\sqrt3-2\pi/3)\,\vec u_r$` µm.

</details>

## 8. Niveles entre dos zonas

Foco de 20 mW y 170 Hz, fase `$\pi/2$`, `$Z_m=400$` rayl, `$v_s=340$` m/s. **a)** `$p(r,t)$`. **b)** `$v_p$` donde `$|Z|=Z_m/2$`. **c)** Diferencia de nivel entre esos puntos y los de desfase `$\pi/4$`.

<details>
<summary>Resolución</summary>

**a)** `$k=\pi$`, `$a=\sqrt{Z_mP/2\pi}=1{,}128$`: `$p=\dfrac{1{,}128}{r}\cos(340\pi t-\pi r+\pi/2)$`.

**b)** `$\theta=\pi/3$`, `$kr=1/\sqrt3$`, `$r=0{,}184$` m, `$v_0=p_0/200=0{,}0307$`: `$v_p=0{,}0307\cos(340\pi t+\pi/6-0{,}577)$` m/s.

**c)** El desfase `$\pi/4$` está en `$r=1/\pi$`. `$\Delta S=20\log_{10}\dfrac{r_{\pi/4}}{r_{\pi/3}}=20\log_{10}\sqrt3=4{,}77$` dB.

</details>
