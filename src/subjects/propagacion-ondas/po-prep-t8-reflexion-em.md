---
title: "Prepárate: reflexión de ondas EM"
tipo: ejercicio
tema: "¡Prepárate!"
orden: 9180
resumen: "Ocho ejercicios completos, de varios apartados, con su resolución razonada."
keywords: [preparación, ejercicios completos, Fresnel, Brewster, reflexión total, conductor, transmitancia]
---

Dibuja siempre el plano de incidencia y separa `$\perp$` y `$\parallel$`. Recuerda que `$T$` lleva los cosenos.

## Practica con datos nuevos

<div data-widget="po-examen" data-tipo="fresnel"></div>

## Ejercicios resueltos

## 1. Incidencia normal

Del aire a `$n_2=1{,}5$`, `$\vec E_i=100\cos(\omega t-kz)\,\vec u_x$` V/m. **a)** `$\vec E_r$` y `$\vec E_t$` (amplitudes y fases). **b)** `$R$` y `$T$`. **c)** Intensidades.

<details>
<summary>Resolución</summary>

**a)** `$r=-0{,}2$`, `$t=0{,}8$`: 20 V/m en oposición y 80 V/m en fase, con `$k_t=1{,}5k$`.

**b)** `$R=0{,}04$`, `$T=0{,}96$`.

**c)** `$I_i=13{,}3$`, `$I_r=0{,}53$`, `$I_t=12{,}7$` W/m².

</details>

## 2. Luz no polarizada en Brewster

De `$n_1=\sqrt3$` a `$n_2=1$`, 100 W/m² sin polarizar en el ángulo de Brewster. **a)** `$\theta_B$` y `$\theta_t$`. **b)** Intensidad y polarización de la reflejada. **c)** Intensidad transmitida.

<details>
<summary>Resolución</summary>

**a)** `$30^\circ$` y `$60^\circ$` (menor que el crítico, `$35{,}3^\circ$`).

**b)** Solo se refleja `$\perp$`: `$r_\perp=0{,}5$`, `$I_r=50\cdot0{,}25=12{,}5$` W/m², lineal.

**c)** `$T=(1+0{,}75)/2=0{,}875$` y `$I_t=T I_i\cos30^\circ/\cos60^\circ=152$` W/m².

</details>

## 3. Reflexión total

De `$n_1=2$` a `$n_2=1{,}2$`. **a)** Ángulo crítico. **b)** Ángulo de Brewster. **c)** `$R$` para `$\theta_i=45^\circ$`. **d)** ¿Y en sentido contrario?

<details>
<summary>Resolución</summary>

**a)** `$\mathrm{sen}\,\theta_c=0{,}6$`: `$36{,}9^\circ$`.

**b)** `$\arctan0{,}6=31{,}0^\circ$`.

**c)** Supera el crítico: `$R=1$`.

**d)** No hay crítico; Brewster sería `$59{,}0^\circ$`.

</details>

## 4. Polarización a 45°

Del aire a `$n_2=1{,}5$` con `$\theta_i=45^\circ$`, onda lineal con `$E_\perp=E_\parallel$`. **a)** `$r_\perp$`, `$r_\parallel$`. **b)** Fracción total reflejada. **c)** Dirección de polarización de la reflejada.

<details>
<summary>Resolución</summary>

**a)** `$\theta_t=28{,}1^\circ$`, `$r_\perp=-0{,}303$`, `$r_\parallel=-0{,}092$`.

**b)** `$R=(0{,}092+0{,}0085)/2=0{,}050$`.

**c)** Sigue lineal, a `$\arctan(0{,}092/0{,}303)=16{,}9^\circ$` de la dirección perpendicular.

</details>

## 5. Vectores completos

Del vacío (`$z>0$`) a `$n_2=\sqrt3$`: `$\vec E_i=20\cos(6\pi\cdot10^8t-\pi y+\sqrt3\pi z)\,\vec u_x$`. **a)** `$\theta_i$`. **b)** `$\vec E_r$`, `$\vec E_t$`. **c)** `$\vec H_r$`.

<details>
<summary>Resolución</summary>

**a)** `$\tan\theta_i=1/\sqrt3$`: `$30^\circ$`. La onda es `$\perp$`.

**b)** `$r=-0{,}314$`, `$t=0{,}686$`, `$k_{tz}=\sqrt{12-1}\,\pi$`: `$\vec E_r=-6{,}28\cos(6\pi\cdot10^8t-\pi y-\sqrt3\pi z)\,\vec u_x$`, `$\vec E_t=13{,}72\cos(6\pi\cdot10^8t-\pi y+\sqrt{11}\pi z)\,\vec u_x$`.

**c)** `$\vec H_r=-0{,}0167\cos(6\pi\cdot10^8t-\pi y-\sqrt3\pi z)\left(\frac{\sqrt3}{2}\vec u_y-\frac12\vec u_z\right)$` A/m.

</details>

## 6. Onda circular

Del aire a `$n_2=\sqrt3$` en Brewster, onda circular con `$E_\perp=10\cos\phi$`, `$E_\parallel=10\,\mathrm{sen}\,\phi$`. **a)** Polarización de la reflejada y la transmitida. **b)** Las tres intensidades. **c)** Comprueba la energía.

<details>
<summary>Resolución</summary>

**a)** Reflejada: solo `$\perp$` (5 V/m), lineal. Transmitida: 5 y 5,77 V/m, elíptica.

**b)** `$I_i=265$`, `$I_r=33{,}2$`, `$I_t=134$` mW/m².

**c)** `$I_i\cos60^\circ=132{,}6=I_r\cos60^\circ+I_t\cos30^\circ$`.

</details>

## 7. Contra un conductor

Del aire, incidencia normal, 10 W/m² a 10 MHz sobre un conductor con `$\sigma=100$` S/m. **a)** `$n_{2c}$`. **b)** `$R$`. **c)** Intensidad que entra y profundidad de penetración.

<details>
<summary>Resolución</summary>

**a)** `$\alpha=\beta=62{,}8$` m⁻¹: `$n_{2c}=300(1-i)$`.

**b)** `$R=\dfrac{299^2+300^2}{301^2+300^2}=0{,}9934$`.

**c)** `$10(1-R)=0{,}066$` W/m²; `$\delta=1{,}59$` cm.

</details>

## 8. Averigua el medio

Desde el aire, con incidencia normal, se refleja el 25 % de la intensidad. **a)** `$n_2$`. **b)** Desfase de la reflejada. **c)** Brewster. **d)** Ángulo crítico al volver del medio al aire.

<details>
<summary>Resolución</summary>

**a)** `$|1-n_2|/(1+n_2)=0{,}5$` y `$n_2>1$`: `$n_2=3$`.

**b)** `$\pi$`.

**c)** `$\arctan3=71{,}6^\circ$`.

**d)** `$\arcsin(1/3)=19{,}5^\circ$`.

</details>
