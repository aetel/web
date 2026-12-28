---
title: "Guías de onda desde cero"
tipo: apunte
tema: "Tema 9 · Ondas guiadas"
orden: 9010
resumen: "Cómo un tubo metálico conduce las ondas: modos TE y TM, frecuencia de corte, velocidades y energía."
keywords: [guía de onda, TE, TM, frecuencia de corte, modo, velocidad de fase, velocidad de la energía, guía rectangular]
---

## 1. La idea

Un metal ideal refleja toda la onda. Entre dos placas metálicas la onda avanza **rebotando**. La suma de lo que va y lo que rebota **avanza a lo largo de la guía** (eje `$x$`) y es **estacionaria de placa a placa** (eje `$z$`).

## 2. TE y TM

- **TE**: solo `$\vec E$` es perpendicular al avance (`$E_y,H_x,H_z$`).
- **TM**: solo `$\vec H$` es perpendicular al avance (`$H_y,E_x,E_z$`).

En la pared, el campo eléctrico paralelo a ella vale cero.

## 3. Placas separadas una distancia d

Solo caben un número entero de medias ondas: `$k_c=n\pi/d$`. Cada `$n$` es un **modo**.

<p class="eq" data-tex>k^2=k_g^2+k_c^2,\qquad\lambda_c=\frac{2d}{n},\qquad f_c=\frac{nv}{2d}</p>

`$k=\omega/v$` es el del medio sin paredes y `$k_g$` el de la guía, con `$\lambda_g=2\pi/k_g$`. **Solo se propaga si `$f\gt f_c$`** (equivale a `$\lambda\lt\lambda_c$`). Si no, se apaga como `$e^{-\beta x}$`, con `$\beta=\sqrt{k_c^2-k^2}$`.

<details>
<summary>Demostración del corte (modo TE)</summary>

`$E_y=A\,\mathrm{sen}(k_cz)\,e^{i(\omega t-k_gx)}$` ya se anula en `$z=0$`. Para anularse en `$z=d$` hace falta `$k_cd=n\pi$`. La ecuación de onda exige `$k_g^2+k_c^2=k^2$`, así que `$k_g$` solo es real si `$k\gt k_c$`.

</details>

## 4. Velocidades y energía

Con `$\mathrm{sen}\,\theta=k_g/k=\sqrt{1-(f_c/f)^2}$`:

<p class="eq" data-tex>v_{fase}=\frac{v}{\mathrm{sen}\,\theta},\qquad v_{energia}=v\,\mathrm{sen}\,\theta,\qquad v_{fase}\,v_{energia}=v^2</p>

La fase puede superar a la luz porque no transporta información. En media, la energía solo avanza en `$x$`: intensidad proporcional a `$\mathrm{sen}^2k_cz$` (TE) o `$\cos^2k_cz$` (TM).

## 5. Guía rectangular (lados a y b)

<p class="eq" data-tex>f_{nm}=\frac v2\sqrt{\left(\frac na\right)^2+\left(\frac mb\right)^2}</p>

En los modos TE, `$n$` y `$m$` no pueden ser cero a la vez. Si `$a\gt b$`, el modo **dominante** (el de corte más bajo) es el TE10.

## 6. Qué modos pasan

<div data-widget="po-guia"></div>
