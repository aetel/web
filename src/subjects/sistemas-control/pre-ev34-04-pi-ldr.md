---
title: "Ejercicio 4: PI discreto con tiempo de establecimiento y sobreimpulso"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7304
resumen: "Sintonía de un PI (Kp, Ti) para una planta discreta de primer orden con error nulo, tiempo de establecimiento de 6 s y sobreimpulso del 10 %, usando la condición angular, la del módulo y Tustin."
keywords: [PI, sintonía, lugar de las raíces, condición angular, Tustin, sobreimpulso, tiempo de establecimiento, discreto, ejercicio]
---

**Enunciado.** El EQD de una planta, con `$T=100$` ms, es `$B_0G(z)=\dfrac{0{,}6173}{z-0{,}9753}$` (rpm/V) y se realimenta unitariamente con un PI. Calcula `$K_p$` y `$T_i$` para error nulo, `$t_s=6$` s y `$M_p=10\,\%$` ante escalón unitario. Usa las expresiones canónicas aunque no lo sean, la integral por Tustin y `$L(0{,}05)\approx-\pi$`.

<details>
<summary>Ver solución</summary>

**1. Polo pedido `$z_r$`.** `$k_s=6/0{,}1=60$` ⇒ `$\lvert z_r\rvert=e^{-\pi/60}=0{,}9490$`. Del sobreimpulso: `$M_p=\lvert z_r\rvert^{\pi/\varphi}=0{,}1$` ⇒ `$\dfrac{\pi}{\varphi}=\dfrac{\ln0{,}1}{\ln0{,}9490}=43{,}98$` ⇒ `$\varphi=0{,}0714$` rad `$(4{,}09^\circ)$`:

<p class="eq" data-tex>z_r=0{,}9490\,\angle\,4{,}09^\circ=0{,}9466+0{,}0677\,j</p>

**2. Estructura.** Error nulo con una planta de tipo 0 ⇒ **PI**: `$F(z)=K\dfrac{z-c}{z-1}$`. La cadena abierta tiene polos en `$z=0{,}9753$` y `$z=1$` y un cero `$c$` por determinar.

**3. Condición angular.** Ángulos desde cada polo hasta `$z_r$`:

- Desde `$0{,}9753$`: `$\arctan\dfrac{0{,}0677}{0{,}9466-0{,}9753}=113{,}0^\circ$`.
- Desde `$1$`: `$\arctan\dfrac{0{,}0677}{0{,}9466-1}=128{,}3^\circ$`.

El cero debe aportar `$\Phi=113{,}0^\circ+128{,}3^\circ-180^\circ=61{,}3^\circ$`:

<p class="eq" data-tex>c=0{,}9466-\frac{0{,}0677}{\tan61{,}3^\circ}=0{,}9094</p>

**4. Condición del módulo.** Distancias de `$z_r$` a los polos `$0{,}9753$` y `$1$` y al cero `$c$`: `$0{,}0736$`, `$0{,}0863$` y `$0{,}0773$`.

<p class="eq" data-tex>K=\frac{0{,}0736\cdot0{,}0863}{0{,}6173\cdot0{,}0773}=0{,}1331\qquad F(z)=0{,}1331\,\frac{z-0{,}9094}{z-1}</p>

**5. Parámetros del PI con Tustin** (`$c=\dfrac{2T_i-T}{2T_i+T}$`, `$K=K_p\left(1+\dfrac{T}{2T_i}\right)$`):

<p class="eq" data-tex>T_i=\frac{T\,(1+c)}{2\,(1-c)}=\frac{0{,}1\cdot1{,}9094}{2\cdot0{,}0906}=1{,}054\text{ s}\qquad K_p=\frac{2T_i}{2T_i+T}\,K=\frac{2{,}108}{2{,}208}\cdot0{,}1331=0{,}1271</p>

**Resultado: `$K_p=0{,}127$` y `$T_i=1{,}05$` s.**

**Comprobación.** Los polos de lazo cerrado salen exactamente en `$0{,}9466\pm0{,}0677j$` y el valor final es 1. Al simular, el sobreimpulso real es de ≈19 % y `$t_s\approx5{,}1$` s: el cero del regulador (`$z=0{,}909$`), próximo a los polos, empuja la respuesta. Por eso el enunciado pide aplicar las expresiones canónicas «aunque no lo sean»: el diseño se hace solo con el polo pedido.

</details>
