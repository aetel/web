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

<figure class="fig">
<svg viewBox="0 0 400 140" role="img" aria-label="Onda que se amortigua al entrar en un conductor"><path d="M60 10V130M60 70H390"/><path class="f1" d="M60 30Q80 30 95 70T135 95T180 70T225 57T270 70T315 76T370 70"/><path class="f2" stroke-dasharray="5 4" d="M60 30C110 55 190 68 370 70"/><text x="8" y="50">aire</text><text x="70" y="18">conductor</text><text x="150" y="40">envolvente</text><text x="378" y="88">z</text></svg>
<figcaption>La amplitud decae exponencialmente bajo la superficie.</figcaption>
</figure>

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

### Efecto pelicular

En un buen conductor `$\delta=\sqrt{2/(\omega\mu\sigma)}$`: al subir la frecuencia, la onda (y la corriente) se concentran en una capa cada vez más fina junto a la superficie. Por eso la resistencia de un cable crece con la frecuencia, y una lámina metálica delgada sirve de blindaje.

<details class="calc">
<summary>Ejemplo: cobre y agua de mar</summary>

En cobre (`$\sigma=5{,}8\cdot10^7$` S/m), `$\delta$` vale unos 9,3 mm a 50 Hz, 66 µm a 1 MHz y 2,1 µm a 1 GHz. En agua de mar (`$\sigma\approx4$` S/m) a 10 kHz vale unos 2,5 m: para comunicar con submarinos hay que usar frecuencias muy bajas.

</details>

<div data-widget="po-penetracion"></div>

## 5. Intensidad y decibelios

<p class="eq" data-tex>I(z)=\tfrac12E_0H_0\cos\theta\,e^{-2\beta z}</p>

La atenuación en intensidad tras una distancia `$d$` es `$10\log_{10}e^{2\beta d}=8{,}69\,\beta d$` dB. (Con polarización no lineal, suma las intensidades de las dos componentes.)
