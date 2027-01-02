---
title: "Ecuaciones de Maxwell desde cero"
tipo: apunte
tema: "Tema 5 · Ecuaciones de Maxwell"
orden: 5010
resumen: "Las cuatro leyes del electromagnetismo, potenciales, ecuación de onda, energía y radiación."
keywords: [Maxwell, Faraday, Ampère, corriente de desplazamiento, potencial vector, Poynting, ecuación de onda, antena]
---

## 1. Los protagonistas

`$\vec E$` es el campo eléctrico (empuja cargas) y `$\vec H$` el magnético. `$\vec D=\varepsilon\vec E$`, `$\vec B=\mu\vec H$`, donde `$\varepsilon$` y `$\mu$` describen el material. `$\rho$` es la carga por volumen y `$\vec J=\sigma\vec E$` la corriente por área.

## 2. Las cuatro leyes

| Ley | Forma | En palabras |
|---|---|---|
| Gauss eléctrica | `$\nabla\cdot\vec D=\rho$` | las cargas crean campo eléctrico |
| Gauss magnética | `$\nabla\cdot\vec B=0$` | no hay cargas magnéticas |
| Faraday | `$\nabla\times\vec E=-\partial\vec B/\partial t$` | un campo magnético que cambia crea campo eléctrico |
| Ampère-Maxwell | `$\nabla\times\vec H=\vec J+\partial\vec D/\partial t$` | corrientes y campos eléctricos que cambian crean campo magnético |

`$\partial\vec D/\partial t$` es la **corriente de desplazamiento**.

En forma integral: `$\oint\vec E\cdot d\vec l=-\frac{d}{dt}\int\vec B\cdot d\vec S$` y `$\oint\vec H\cdot d\vec l=I+\frac{d}{dt}\int\vec D\cdot d\vec S$`.

<details>
<summary>Demostración: la carga se conserva</summary>

La divergencia de un rotacional es cero. Aplicada a Ampère-Maxwell: `$0=\nabla\cdot\vec J+\partial(\nabla\cdot\vec D)/\partial t$`, es decir, `$\nabla\cdot\vec J=-\partial\rho/\partial t$`.

</details>

### Cómo leer cada ley

Las dos leyes con **divergencia** hablan de fuentes: las líneas de `$\vec D$` nacen en cargas positivas y mueren en negativas, mientras que las de `$\vec B$` se cierran sobre sí mismas. Las dos leyes con **rotacional** hablan de giro y acoplan los campos: cada uno, al variar, rodea de campo al otro. Ese relevo es lo que permite a la onda viajar sin medio material.

<figure class="fig">
<svg viewBox="0 0 400 140" role="img" aria-label="Condensador en un circuito: corriente de conducción en los cables y de desplazamiento entre placas"><path d="M20 70H170M230 70H380"/><path stroke-width="4" d="M170 25V115M230 25V115"/><path class="f2" stroke-dasharray="6 5" d="M175 50H225M175 70H225M175 90H225"/><text x="60" y="60">I (conducción)</text><text x="172" y="134">∂D/∂t</text></svg>
<figcaption>Entre las placas no pasan cargas, pero el campo eléctrico cambia y crea campo magnético igual que una corriente.</figcaption>
</figure>

**Por qué hizo falta el término de Maxwell:** mientras un condensador se carga, hay corriente en los cables pero no entre las placas. Sin `$\partial\vec D/\partial t$`, la ley de Ampère daría resultados distintos según la superficie elegida.

### Condiciones en una frontera

Al cambiar de material, las componentes **tangenciales** de `$\vec E$` son continuas, y las de `$\vec H$` también si no hay corriente superficial. La componente **normal** de `$\vec B$` es continua, y la de `$\vec D$` salta si hay carga superficial. De aquí salen las fórmulas de reflexión del tema 8.

## 3. Potenciales

Como `$\nabla\cdot\vec B=0$`, se puede escribir `$\vec B=\nabla\times\vec A$`. Y entonces `$\vec E=-\nabla V-\partial\vec A/\partial t$`.

## 4. Ecuación de onda

<details>
<summary>Demostración (sin cargas ni corrientes)</summary>

Aplica el rotacional a Faraday y usa `$\nabla\times\nabla\times\vec E=\nabla(\nabla\cdot\vec E)-\nabla^2\vec E$`, con `$\nabla\cdot\vec E=0$`:

<p class="eq" data-tex>\nabla^2\vec E=\mu\varepsilon\frac{\partial^2\vec E}{\partial t^2}</p>

</details>

Es una onda con velocidad `$v=1/\sqrt{\mu\varepsilon}$`. En el vacío, `$c=3\cdot10^8$` m/s.

## 5. Energía

El **vector de Poynting** `$\vec S=\vec E\times\vec H$` (W/m²) dice hacia dónde va la energía y cuánta. La intensidad es la media de su módulo. Las densidades de energía son `$\frac12\varepsilon E^2$` y `$\frac12\mu H^2$`.

<details class="calc">
<summary>Ejemplo: onda plana en el vacío</summary>

Sea `$\vec E=377\cos(\omega t-kz)\,\vec u_x$` V/m.

**Paso 1.** La impedancia del vacío es `$120\pi\approx377\ \Omega$`, así que `$H_0=1$` A/m.

**Paso 2.** La dirección cumple `$\vec u_E\times\vec u_H=\vec u_z$`, luego `$\vec H$` apunta según `$\vec u_y$`.

**Paso 3.** `$I=\tfrac12E_0H_0=188{,}5$` W/m².

</details>

## 6. Radiación

Las cargas y corrientes que **cambian con el tiempo** generan ondas. Una antena es una estructura diseñada para hacerlo bien; el modelo más simple es un dipolo oscilante.
