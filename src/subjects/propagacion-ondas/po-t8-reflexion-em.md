---
title: "Reflexión y refracción de ondas electromagnéticas"
tipo: apunte
tema: "Tema 8 · Reflexión de ondas EM"
orden: 8010
resumen: "Snell, ecuaciones de Fresnel, ángulo de Brewster, reflexión total y choque contra un conductor."
keywords: [Snell, Fresnel, Brewster, ángulo crítico, reflectancia, transmitancia, conductor]
---

## 1. Direcciones

Igual que con el sonido: `$\theta_r=\theta_i$` y `$n_1\,\mathrm{sen}\,\theta_i=n_2\,\mathrm{sen}\,\theta_t$`.

## 2. Separa la onda en dos

El **plano de incidencia** contiene el rayo y la normal. Divide `$\vec E$` en:

- `$\perp$`: perpendicular a ese plano.
- `$\parallel$`: contenida en él.

## 3. Fresnel (materiales no magnéticos)

<p class="eq" data-tex>r_\perp=\frac{n_1\cos\theta_i-n_2\cos\theta_t}{n_1\cos\theta_i+n_2\cos\theta_t},\qquad t_\perp=\frac{2n_1\cos\theta_i}{n_1\cos\theta_i+n_2\cos\theta_t}</p>

<p class="eq" data-tex>r_\parallel=\frac{n_1\cos\theta_t-n_2\cos\theta_i}{n_1\cos\theta_t+n_2\cos\theta_i},\qquad t_\parallel=\frac{2n_1\cos\theta_i}{n_1\cos\theta_t+n_2\cos\theta_i}</p>

El signo de `$r_\parallel$` depende de cómo dibujes `$\vec E_r$`: acompaña siempre con un esquema.

<p class="eq" data-tex>R=r^2,\qquad T=\frac{n_2\cos\theta_t}{n_1\cos\theta_i}t^2,\qquad R+T=1</p>

## 4. Dos ángulos clave

- **Brewster**, `$\tan\theta_B=n_2/n_1$`: `$r_\parallel=0$`. La reflejada sale polarizada linealmente.
- **Crítico** (si `$n_1\gt n_2$`), `$\mathrm{sen}\,\theta_c=n_2/n_1$`: a partir de él, reflexión total.

<details>
<summary>Demostración de Brewster</summary>

`$r_\parallel=0$` exige `$n_1\cos\theta_t=n_2\cos\theta_i$`. Con Snell se llega a `$\mathrm{sen}\,2\theta_t=\mathrm{sen}\,2\theta_i$`. Como los ángulos son distintos, `$\theta_i+\theta_t=90^\circ$`, y entonces `$\tan\theta_i=n_2/n_1$`.

</details>

## 5. Contra un conductor (incidencia normal)

<p class="eq" data-tex>n_{2c}=\frac c\omega(\alpha-i\beta),\qquad R=\left|\frac{n_1-n_{2c}}{n_1+n_{2c}}\right|^2,\qquad T=1-R</p>

En un buen conductor `$|n_{2c}|$` es enorme: `$R\approx1$`. Por eso los metales brillan.

## 6. Curvas de reflexión

<div data-widget="po-fresnel"></div>
