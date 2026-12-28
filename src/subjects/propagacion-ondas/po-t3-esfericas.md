---
title: "Ondas sonoras esféricas desde cero"
tipo: apunte
tema: "Tema 3 · Ondas acústicas esféricas"
orden: 3010
resumen: "Foco puntual: por qué la amplitud baja con la distancia, impedancia compleja, desfases, intensidad y potencia."
keywords: [onda esférica, foco puntual, potencia, impedancia compleja, desfase, intensidad, interferencia]
---

## 1. La idea

Una fuente muy pequeña (un **foco puntual**) emite por igual en todas direcciones. La onda forma esferas que crecen. `$r$` es la distancia al foco.

## 2. La presión

<p class="eq" data-tex>p(r,t)=\frac{a}{r}\cos(\omega t-kr+\varphi)</p>

`$a$` es una constante del foco. La amplitud en cada punto es `$p_0=a/r$`: al doble de distancia, la mitad.

<details>
<summary>Demostración: por qué baja como 1/r</summary>

Sin pérdidas, la potencia `$P$` que cruza cualquier esfera es la misma. El área es `$4\pi r^2$`, así que `$I=P/4\pi r^2$`. Como `$I$` es proporcional a `$p_0^2$`, resulta `$p_0\propto1/r$`.

</details>

## 3. Velocidad e impedancia

A diferencia de la onda plana, presión y velocidad **no van en fase**. La impedancia es un número complejo:

<p class="eq" data-tex>Z=Z_m\cos\theta\,e^{i\theta},\qquad \tan\theta=\frac1{kr},\qquad Z_m=\rho_0v_s</p>

- Módulo: `$|Z|=Z_m\cos\theta=p_0/v_0$`.
- La velocidad va **retrasada** `$\theta$` respecto a la presión.
- El desplazamiento es `$v_p/(i\omega)$`: amplitud `$v_0/\omega$` y retrasado otro `$\pi/2$`.

<p class="eq" data-tex>v_p=\frac{p_0}{|Z|}\cos(\omega t-kr+\varphi-\theta),\qquad \xi=\frac{p_0}{\omega|Z|}\cos\left(\omega t-kr+\varphi-\theta-\tfrac\pi2\right)</p>

Ambas apuntan según `$\vec u_r$` (hacia fuera).

<details>
<summary>Demostración: de dónde sale θ</summary>

Euler: `$-\rho_0\,\partial v_p/\partial t=\partial p/\partial r$`. Con `$p=\frac ar e^{i(\omega t-kr+\varphi)}$`, `$\partial p/\partial r=-p\left(ik+\frac1r\right)$`. Entonces

<p class="eq" data-tex>v_p=\frac{p}{\rho_0v_s}\left(1-\frac{i}{kr}\right)</p>

El número `$1-i/(kr)$` tiene fase `$-\theta$` con `$\tan\theta=1/(kr)$`.

</details>

**Lejos del foco** (`$kr\gg1$`), `$\theta\to0$`: se comporta como una onda plana. En `$kr=1$`, `$\theta=45^\circ$`.

## 4. Intensidad y potencia

<p class="eq" data-tex>I=\tfrac12p_0v_0\cos\theta=\frac{p_0^2}{2Z_m},\qquad P=4\pi r^2I=\frac{2\pi a^2}{Z_m}</p>

## 5. Dos focos a la vez

Las presiones **se suman**. Importa la diferencia de fase al llegar, `$\Delta=k(r_1-r_2)+\varphi_2-\varphi_1$`:

<p class="eq" data-tex>p_{tot}^2=p_1^2+p_2^2+2p_1p_2\cos\Delta</p>

Máximo si `$\Delta=2\pi n$`; mínimo si `$\Delta=(2n+1)\pi$` (aquí `$p_1,p_2$` son amplitudes).

## 6. ¿Plana o esférica?

Si la amplitud cambia con la distancia, o `$p_0/v_0$` no coincide con `$\rho_0v_s$`, es esférica.

## 7. Mueve el punto

<div data-widget="po-esferica"></div>
