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

## 2. Constantes

Para materiales no magnéticos (`$\mu=\mu_0$`):

<p class="eq" data-tex>n=\sqrt{\varepsilon_r},\quad v=\frac cn=\frac\omega k,\quad Z=\frac{120\pi}{n}\ \Omega,\quad\lambda=\frac{2\pi}{k}</p>

## 3. Intensidad

<p class="eq" data-tex>I=\frac{E_{0x}^2+E_{0y}^2}{2Z}</p>

Las dos componentes suman sus intensidades por separado (aquí la onda avanza en `$z$`).

## 4. Polarización

Es el dibujo que hace la punta de `$\vec E$` en un punto fijo. Escribe las dos componentes como cosenos, con amplitudes positivas, y mira la diferencia de fase `$\delta$`:

| Condición | Polarización |
|---|---|
| `$\delta=0$` o `$\pi$` (o solo hay una componente) | lineal |
| `$\delta=\pm\pi/2$` y amplitudes iguales | circular |
| cualquier otro caso | elíptica |

Trucos: `$\mathrm{sen}\,\alpha=\cos(\alpha-\pi/2)$` y `$-\cos\alpha=\cos(\alpha+\pi)$`. El nombre "a derechas" o "a izquierdas" depende del convenio: usa el de tu curso.

## 5. Míralo

<div data-widget="po-polarizacion"></div>
