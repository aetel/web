---
title: "Ondas electromagnéticas en dieléctricos"
tipo: apunte
tema: "Tema 6 · Ondas EM en dieléctricos"
orden: 6010
resumen: "Onda plana en un aislante: relación entre campos, impedancia, índice de refracción, intensidad y polarización."
keywords: [onda plana, dieléctrico, impedancia, índice de refracción, Poynting, polarización lineal, circular, elíptica]
---

## 1. La onda

Un **dieléctrico** es un aislante (`$\sigma=0$`). En una onda plana, `$\vec E$`, `$\vec H$` y la dirección de avance `$\vec u_k$` son **perpendiculares entre sí**, y `$\vec E$` y `$\vec H$` van en fase.

<p class="eq" data-tex>\vec H=\frac{\vec u_k\times\vec E}{Z},\qquad\vec E=Z\,\vec H\times\vec u_k</p>

<figure class="fig">
<svg viewBox="0 0 400 145" role="img" aria-label="Campos E y H perpendiculares a la dirección de avance"><path d="M100 95H330m-9-5l9 5l-9 5"/><path class="f1" d="M100 95V20m-5 9l5-9l5 9"/><path class="f2" d="M100 95L50 135m3-10l-3 10l11-1"/><text x="337" y="99">k (avance)</text><text x="110" y="30">E</text><text x="35" y="130">H</text></svg>
<figcaption>Terna a derechas: E × H apunta hacia donde va la onda.</figcaption>
</figure>

La onda es **transversal**: los campos oscilan de lado respecto a la dirección en la que viajan, al contrario que el sonido en el aire. El dieléctrico la frena porque sus moléculas se polarizan; `$n$` indica cuántas veces más lenta va que en el vacío.

## 2. Constantes

Para materiales no magnéticos (`$\mu=\mu_0$`):

<p class="eq" data-tex>n=\sqrt{\varepsilon_r},\quad v=\frac cn=\frac\omega k,\quad Z=\frac{120\pi}{n}\ \Omega,\quad\lambda=\frac{2\pi}{k}</p>

## 3. Intensidad

<p class="eq" data-tex>I=\frac{E_{0x}^2+E_{0y}^2}{2Z}</p>

Las dos componentes suman sus intensidades por separado (aquí la onda avanza en `$z$`).

<details class="calc">
<summary>Ejemplo: 1 GHz en un material con permitividad relativa 4</summary>

**Paso 1.** `$n=2$`, `$v=1{,}5\cdot10^8$` m/s, `$Z=60\pi=188{,}5\ \Omega$`.

**Paso 2.** `$\lambda=v/f=15$` cm y `$k=2\pi/\lambda=41{,}9$` rad/m.

**Paso 3.** Con `$E_0=10$` V/m: `$H_0=53$` mA/m e `$I=100/(2\cdot188{,}5)=0{,}27$` W/m².

</details>

## 4. Polarización

Es el dibujo que hace la punta de `$\vec E$` en un punto fijo. Escribe las dos componentes como cosenos, con amplitudes positivas, y mira la diferencia de fase `$\delta$`:

| Condición | Polarización |
|---|---|
| `$\delta=0$` o `$\pi$` (o solo hay una componente) | lineal |
| `$\delta=\pm\pi/2$` y amplitudes iguales | circular |
| cualquier otro caso | elíptica |

Trucos: `$\mathrm{sen}\,\alpha=\cos(\alpha-\pi/2)$` y `$-\cos\alpha=\cos(\alpha+\pi)$`. El nombre "a derechas" o "a izquierdas" depende del convenio: usa el de tu curso.

<details class="calc">
<summary>Ejemplo: identificar una polarización</summary>

`$\vec E=3\cos(\omega t-kz)\,\vec u_x+3\,\mathrm{sen}(\omega t-kz)\,\vec u_y$`. Reescribimos el seno como `$\cos(\omega t-kz-\pi/2)$`. Las amplitudes son iguales y `$\delta=-\pi/2$`: es **circular**. En `$z=0$` el campo apunta a `$+x$` en `$t=0$` y a `$+y$` un cuarto de periodo después, así que gira de X hacia Y.

</details>

La polarización importa en la práctica: una antena lineal perpendicular al campo que llega no recibe señal. Las gafas de sol polarizadas y las pantallas LCD se basan en filtrar una dirección de `$\vec E$`.

## 5. Míralo

<div data-widget="po-polarizacion"></div>
