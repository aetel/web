---
title: "Ondas sonoras planas desde cero"
tipo: apunte
tema: "Tema 2 · Ondas acústicas planas"
orden: 2010
resumen: "Qué es una onda, cómo se escribe, presión, velocidad y desplazamiento, impedancia, intensidad y decibelios."
keywords: [onda plana, sonido, número de onda, impedancia, intensidad, decibelios, notación compleja, Euler]
---

## 1. Qué es una onda de sonido

Un altavoz empuja el aire. Cada trozo de aire oscila en su sitio y empuja al siguiente. **Viaja la perturbación, no el aire.** Es **longitudinal**: el aire se mueve en la misma dirección en que avanza la onda. En una onda **plana** los puntos con igual estado forman planos.

El sonido necesita un **medio material** (gas, líquido o sólido): en el vacío no hay nada que comprimir. En el aire, las zonas donde las partículas se juntan se llaman **compresiones** (presión por encima de la normal) y las zonas donde se separan, **rarefacciones**.

<figure class="fig">
<svg viewBox="0 0 400 90" role="img" aria-label="Partículas de aire agrupadas y separadas alternativamente"><path class="f1" stroke-width="3" d="M20 20v40M27 20v40M34 20v40M48 20v40M70 20v40M100 20v40M130 20v40M152 20v40M166 20v40M173 20v40M180 20v40M187 20v40M194 20v40M208 20v40M230 20v40M260 20v40M290 20v40M312 20v40M326 20v40M333 20v40M340 20v40"/><path d="M27 72H187M27 66v12M187 66v12"/><text x="107" y="87" text-anchor="middle">λ</text><text x="27" y="14" text-anchor="middle">compresión</text><text x="100" y="14" text-anchor="middle">rarefacción</text></svg>
<figcaption>La longitud de onda λ es la distancia entre dos compresiones consecutivas.</figcaption>
</figure>

## 2. Cómo se escribe

<p class="eq" data-tex>p(x,t)=p_0\cos(\omega t-kx+\varphi)</p>

| Símbolo | Significado | Relación |
|---|---|---|
| `$p_0$` | amplitud: valor máximo (Pa) | |
| `$\omega$` | radianes por segundo | `$\omega=2\pi f$` |
| `$k$` | radianes por metro (número de onda) | `$k=2\pi/\lambda=\omega/v_s$` |
| `$\varphi$` | fase inicial: dónde empieza el ciclo | |

`$f$` son las oscilaciones por segundo (Hz), `$\lambda$` la distancia que se repite y `$v_s=\lambda f$` la velocidad del sonido.

Con signo `$-kx$` avanza hacia `$+x$`; con `$+kx$`, hacia `$-x$`. En otra dirección se usa `$\vec k\cdot\vec r=k_xx+k_yy+k_zz$`, donde `$\vec k$` apunta hacia donde va la onda y mide `$k$`.

### Periodo y longitud de onda

Si te quedas **quieto en un punto**, ves repetirse la señal cada `$T=1/f$` segundos (periodo). Si haces una **foto** en un instante, ves repetirse el dibujo cada `$\lambda$` metros. En un periodo la onda avanza justo una longitud de onda, por eso `$v_s=\lambda/T=\lambda f$`.

La velocidad la fija el **medio**, no la fuente: en el aire a 20 °C son unos 343 m/s, en el agua unos 1480 m/s y en el acero más de 5000 m/s. Al cambiar de medio se conserva `$f$` y cambia `$\lambda$`.

## 3. Las tres magnitudes

- **Presión acústica** `$p$`: cuánto se aparta la presión de la normal.
- **Velocidad de partícula** `$v_p$`: a qué velocidad oscila el aire. No es `$v_s$`.
- **Desplazamiento** `$\xi$`: cuánto se ha movido el aire de su sitio.

<p class="eq" data-tex>v_0=\frac{p_0}{\rho_0v_s},\qquad \xi_0=\frac{v_0}{\omega}</p>

`$\rho_0$` es la densidad del medio. En una onda plana que avanza, `$v_p$` va **en fase** con `$p$` y `$\xi$` va **retrasado** `$\pi/2$`.

## 4. Impedancia

Cuánta presión hace falta para mover el medio a 1 m/s: `$Z=p/v_p$`. En una onda plana que avanza, `$Z=\rho_0v_s$` (unidad: rayl).

## 5. Las leyes del fluido

<p class="eq" data-tex>p=B\,s,\qquad \nabla\cdot\vec v_p=-\frac{\partial s}{\partial t},\qquad \nabla p=-\rho_0\frac{\partial\vec v_p}{\partial t}</p>

`$s$` es la variación relativa de densidad y `$B$` la rigidez del fluido. La tercera es la **ecuación de Euler**: una diferencia de presión acelera el fluido. Valen para sonidos débiles y sin pérdidas.

<details>
<summary>Demostración: de ahí sale la ecuación de onda</summary>

Toma la divergencia de Euler y sustituye la segunda ley:

<p class="eq" data-tex>\nabla^2p=-\rho_0\frac{\partial}{\partial t}(\nabla\cdot\vec v_p)=\rho_0\frac{\partial^2s}{\partial t^2}=\frac{\rho_0}{B}\frac{\partial^2p}{\partial t^2}</p>

Comparando con `$\nabla^2p=\frac1{v_s^2}\frac{\partial^2p}{\partial t^2}$` queda `$v_s=\sqrt{B/\rho_0}$`.

</details>

## 6. Atajo con números complejos

Se escribe `$p=p_0e^{i(\omega t-kx+\varphi)}$` y se entiende que vale la parte real. Derivar en el tiempo es multiplicar por `$i\omega$`; integrar, dividir. Dividir entre `$i$` resta `$\pi/2$` a la fase. Para multiplicar dos ondas (intensidad), vuelve primero a cosenos.

## 7. Intensidad y decibelios

La **intensidad** es la energía media por segundo y por metro cuadrado (W/m²). La instantánea es `$p\,v_p$`.

<p class="eq" data-tex>I=\tfrac12p_0v_0=\frac{p_0^2}{2Z}=\tfrac12Z\,\omega^2\xi_0^2</p>

<p class="eq" data-tex>S=10\log_{10}\frac{I}{I_0}\ \text{dB},\qquad I_0=10^{-12}\ \mathrm{W/m^2}\ \text{(aire)}</p>

<details>
<summary>Demostración: por qué aparece el 1/2</summary>

`$\cos^2\theta=\frac12+\frac12\cos2\theta$`. En un periodo completo `$\cos2\theta$` promedia cero, así que `$\langle\cos^2\theta\rangle=\frac12$`.

</details>

La escala es **logarítmica** porque el oído abarca muchísimos órdenes de magnitud. Multiplicar la intensidad por 10 suma 10 dB; duplicarla suma unos 3 dB; duplicar la amplitud de presión suma unos 6 dB.

<details class="calc">
<summary>Ejemplo completo: tono de 1 kHz a 94 dB en aire</summary>

Tomamos `$Z=415$` rayl y `$v_s=343$` m/s.

**Paso 1.** Intensidad: `$I=10^{-12}\cdot10^{9{,}4}=2{,}5\cdot10^{-3}$` W/m².

**Paso 2.** Presión: `$p_0=\sqrt{2ZI}=1{,}44$` Pa.

**Paso 3.** Velocidad de partícula: `$v_0=p_0/Z=3{,}5\cdot10^{-3}$` m/s.

**Paso 4.** Desplazamiento: `$\xi_0=v_0/(2\pi\cdot1000)=5{,}5\cdot10^{-7}$` m, menos de una milésima de milímetro.

**Paso 5.** Longitud de onda: `$\lambda=343/1000=34$` cm.

</details>

Cambia el nivel y la frecuencia y observa qué magnitudes dependen de `$f$`:

<div data-widget="po-decibelios"></div>

## 8. Míralo moverse

<div data-widget="po-onda"></div>
