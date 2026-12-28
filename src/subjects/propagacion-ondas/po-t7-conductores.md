---
title: "Ondas electromagnéticas en conductores"
tipo: apunte
tema: "Tema 7 · Ondas EM en conductores"
orden: 7010
resumen: "Por qué la onda se apaga al entrar en un metal: atenuación, penetración, impedancia compleja e intensidad."
keywords: [conductor, atenuación, profundidad de penetración, impedancia compleja, buen conductor, dieléctrico con pérdidas, decibelios]
---

## 1. La idea

En un conductor (`$\sigma\gt0$`) la onda mueve cargas, que calientan el material. La onda **pierde energía** y se apaga. La carga libre acumulada desaparece enseguida, `$\rho=\rho_0e^{-\sigma t/\varepsilon}$`, así que la onda sigue siendo transversal.

## 2. La onda amortiguada

<p class="eq" data-tex>E=E_0e^{-\beta z}\cos(\omega t-\alpha z+\varphi),\qquad k_c=\alpha-i\beta</p>

- `$\alpha$`: da la fase. `$v=\omega/\alpha$`, `$\lambda=2\pi/\alpha$`.
- `$\beta$`: da la atenuación. `$\delta=1/\beta$` es la **profundidad de penetración**: la amplitud cae a `$1/e$`.

<p class="eq" data-tex>\alpha^2-\beta^2=\omega^2\mu\varepsilon,\qquad2\alpha\beta=\omega\mu\sigma</p>

<details>
<summary>Demostración</summary>

La ecuación de onda con pérdidas es `$\nabla^2\vec E=\mu\varepsilon\,\partial_t^2\vec E+\mu\sigma\,\partial_t\vec E$`. Con dependencia `$e^{i(\omega t-k_cz)}$` queda `$k_c^2=\omega^2\mu\varepsilon-i\omega\mu\sigma$`. Iguala partes reales e imaginarias con `$(\alpha-i\beta)^2$`.

</details>

## 3. Impedancia

<p class="eq" data-tex>Z_c=\frac{\mu\omega}{\sqrt{\alpha^2+\beta^2}}\,e^{i\theta},\qquad\tan\theta=\frac\beta\alpha</p>

`$H_0=E_0/|Z_c|$` y `$\vec H$` va **retrasado** `$\theta$` respecto a `$\vec E$`.

## 4. ¿Buen o mal conductor?

Depende también de la frecuencia. Mira `$\sigma/\omega\varepsilon$`:

| Caso | Condición habitual | Resultado |
|---|---|---|
| Buen conductor | `$\sigma/\omega\varepsilon\ge50$` | `$\alpha=\beta=\sqrt{\omega\mu\sigma/2}$`, `$\theta=45^\circ$` |
| Dieléctrico con pérdidas | menor | `$\alpha\gt\beta$`, `$\theta\lt45^\circ$` |

## 5. Intensidad y decibelios

<p class="eq" data-tex>I(z)=\tfrac12E_0H_0\cos\theta\,e^{-2\beta z}</p>

La atenuación en intensidad tras una distancia `$d$` es `$10\log_{10}e^{2\beta d}=8{,}69\,\beta d$` dB. (Con polarización no lineal, suma las intensidades de las dos componentes.)
