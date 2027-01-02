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

<figure class="fig">
<svg viewBox="0 0 400 145" role="img" aria-label="Plano de incidencia con las componentes paralela y perpendicular"><path d="M40 100H360"/><path stroke-dasharray="4 4" d="M200 15V135"/><path class="f1" d="M100 30L200 100L300 30"/><path class="f2" d="M140 58l22-31m-10 4l10-4l-1 11"/><circle class="f2" cx="140" cy="58" r="8"/><circle class="f2" cx="140" cy="58" r="1.5"/><text x="168" y="28">E ∥</text><text x="108" y="70">E ⊥</text><text x="44" y="93">n₁</text><text x="44" y="120">n₂</text></svg>
<figcaption>E⊥ sale del papel; E∥ está contenida en él.</figcaption>
</figure>

Se separa en dos porque cada componente cumple condiciones de frontera distintas y se refleja en distinta proporción. Por eso la luz reflejada en un charco o en un cristal sale parcialmente polarizada.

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

<details class="calc">
<summary>Ejemplo: aire y vidrio</summary>

Con `$n_1=1$` y `$n_2=1{,}5$`, en incidencia normal `$r=-0{,}2$` y `$R=4\,\%$`. El ángulo de Brewster es `$\arctan1{,}5=56{,}3^\circ$`. Del vidrio al aire, el ángulo crítico es `$\arcsin(1/1{,}5)=41{,}8^\circ$`.

</details>

La **reflexión total** es la base de la fibra óptica: la luz rebota en el interior del núcleo sin escapar. Al otro lado queda un campo evanescente que decae muy deprisa y no transporta potencia media a través de la frontera.

## 5. Contra un conductor (incidencia normal)

<p class="eq" data-tex>n_{2c}=\frac c\omega(\alpha-i\beta),\qquad R=\left|\frac{n_1-n_{2c}}{n_1+n_{2c}}\right|^2,\qquad T=1-R</p>

En un buen conductor `$|n_{2c}|$` es enorme: `$R\approx1$`. Por eso los metales brillan.

## 6. Curvas de reflexión

<div data-widget="po-fresnel"></div>
