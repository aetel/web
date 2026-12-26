---
title: "Ejercicio 4: PI discreto con tiempo de establecimiento y sobreimpulso"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7304
resumen: "Sintonía de un PI (Kp, Ti) para una planta discreta de primer orden con error nulo, tiempo de establecimiento de 6 s y sobreimpulso del 10 %, mediante las condiciones angular y modular y la aproximación de Tustin."
keywords: [PI, sintonía, lugar de las raíces, condición angular, Tustin, sobreimpulso, tiempo de establecimiento, discreto, ejercicio]
refs:
  - { doc: resumen-t34, pagina: 13, texto: "sintonía por ubicación de polos" }
  - { doc: resumen-t34, pagina: 14, texto: "ejemplo 4: PI discreto con condición angular y modular" }
  - { doc: resumen-t34, pagina: 15, texto: "tablas de parámetros de sintonía" }
---

**Enunciado.** El EQD de una planta continua para un periodo de muestreo de 100 ms es `$B_0G(z)=\dfrac{0{,}6173}{z-0{,}9753}$` (rpm/V). Se realimenta unitariamente con un regulador PI en la cadena directa. Calcule los parámetros de sintonía `$(K_p,\,T_i)$` que permitan conseguir, para entrada escalón unitario, **error nulo en régimen permanente, tiempo de establecimiento de 6 s y máximo sobreimpulso del 10 %**. Se considerarán siempre aplicables las expresiones de caracterización de la respuesta temporal de sistemas canónicos, aunque no lo sean; la integral se aproxima por la regla de Tustin y `$L(0{,}05)\approx-\pi$`.

**Conceptos que intervienen.**

- *Por qué un PI.* La planta es de tipo 0: ante un escalón, un regulador proporcional deja un error permanente distinto de cero. El integrador del PI lo anula. Además, el cero del PI es un parámetro libre que permite colocar los polos exactamente donde se quiere.
- *De las especificaciones al plano.* El tiempo de establecimiento fija el módulo del polo deseado (`$\lvert z_r\rvert=e^{-\pi/k_s}$`) y el sobreimpulso fija su fase. Se obtiene un punto concreto `$z_r$` del plano `$z$`.
- *Condición angular.* Un punto pertenece al LDR solo si los ángulos de los polos y ceros hasta él suman `$-180^\circ$`. Se impone para `$z_r$` y se despeja la posición del cero del PI: es el cero el que «dobla» la rama para que pase por `$z_r$`.
- *Condición modular.* Una vez que `$z_r$` está en el lugar, la ganancia `$K$` que sitúa allí el polo sale del cociente de distancias.
- *Tustin.* Pasa de `$(K,c)$` a `$(K_p,T_i)$`, que son los parámetros del PI que se programan.

*Dónde repasarlo:* [sintonía con el LDR](/subjects/sistemas-control/t4-pid-sintonia/), [acciones P, I y D](/subjects/sistemas-control/t4-pid-acciones/) y [interpretación del LDR](/subjects/sistemas-control/t3-ldr-interpretacion/).

**Compruebe sus resultados** antes de consultar la solución:

<div data-widget="ev34-comprobar" data-cfg='{"items":[{"etq":"Módulo del polo deseado |z_r|","valor":0.949,"tol":0.002},{"etq":"Fase del polo deseado φ","valor":0.0714,"tol":0.02,"unidad":"rad"},{"etq":"Posición del cero del regulador c","valor":0.9094,"tol":0.003},{"etq":"Ganancia K de F(z) = K(z−c)/(z−1)","valor":0.1331,"tol":0.02},{"etq":"Tᵢ","valor":1.054,"tol":0.02,"unidad":"s"},{"etq":"Kp","valor":0.1271,"tol":0.02}]}'></div>

**Exploración.** Con los deslizadores pueden modificarse `$K_p$` y `$T_i$` y observar a la vez la respuesta al escalón y la posición de los polos de lazo cerrado respecto del punto pedido `$z_r$` (aspas verdes). El botón de la solución sitúa los polos prácticamente en `$z_r$`; la simulación muestra después por qué el sobreimpulso real no coincide con el pedido.

<div data-widget="ev34-pi" data-cfg='{"num":[0.6173],"den":[1,-0.9753],"T":0.1,"accion":"PI","Kp0":0.127,"Ti0":1.05,"rangoKp":[0.02,1,0.001],"rangoTi":[0.1,6,0.01],"tend":16,"objetivo":{"ts":6,"Mp":0.1},"zr":[0.9466,0.0677],"vista":{"x":0.96,"y":0,"R":0.1},"atajos":[["Solución (Kp = 0,127; Tᵢ = 1,05 s)",{"Kp":0.127,"Ti":1.05}],["Integral débil (Tᵢ = 6 s)",{"Kp":0.127,"Ti":6}]]}'></div>

<details>
<summary>Ver solución</summary>

**1. Polo deseado `$z_r$`.** El tiempo de establecimiento en muestras es `$k_s=6/0{,}1=60$`, luego `$\lvert z_r\rvert=e^{-\pi/60}=0{,}9490$`. Del sobreimpulso, `$M_p=\lvert z_r\rvert^{\pi/\varphi}=0{,}1$`, se obtiene `$\dfrac{\pi}{\varphi}=\dfrac{\ln0{,}1}{\ln0{,}9490}=43{,}98$` y `$\varphi=0{,}0714$` rad `$(4{,}09^\circ)$`:

<p class="eq" data-tex>z_r=0{,}9490\,\angle\,4{,}09^\circ=0{,}9466+0{,}0677\,j</p>

**2. Estructura del regulador.** Error nulo con una planta de tipo 0 exige un integrador: se emplea un **PI**, `$F(z)=K\dfrac{z-c}{z-1}$`. La cadena abierta tiene polos en `$z=0{,}9753$` y `$z=1$` y un cero `$c$` por determinar. Con un solo cero libre y una sola ganancia es posible fijar exactamente el polo `$z_r$`.

**3. Condición angular.** Ángulos desde cada polo hasta `$z_r$`:

- Desde `$0{,}9753$`: `$\arctan\dfrac{0{,}0677}{0{,}9466-0{,}9753}=113{,}0^\circ$` (el denominador es negativo, de ahí un ángulo en el segundo cuadrante).
- Desde `$1$`: `$\arctan\dfrac{0{,}0677}{0{,}9466-1}=128{,}3^\circ$`.

La condición angular `$\Phi-\varphi_1-\varphi_2=-180^\circ$` exige que el cero aporte `$\Phi=113{,}0^\circ+128{,}3^\circ-180^\circ=61{,}3^\circ$`, de donde:

<p class="eq" data-tex>c=0{,}9466-\frac{0{,}0677}{\tan61{,}3^\circ}=0{,}9094</p>

**4. Condición modular.** Distancias de `$z_r$` a los polos `$0{,}9753$` y `$1$` y al cero `$c$`: `$0{,}0736$`, `$0{,}0863$` y `$0{,}0773$`. Como la planta incluye la constante `$0{,}6173$`, esta se divide al calcular `$K$`:

<p class="eq" data-tex>K=\frac{0{,}0736\cdot0{,}0863}{0{,}6173\cdot0{,}0773}=0{,}1331\qquad F(z)=0{,}1331\,\frac{z-0{,}9094}{z-1}</p>

**5. Parámetros del PI con [Tustin](/subjects/sistemas-control/t4-discretizacion/).** Para el PI discreto, `$c=\dfrac{2T_i-T}{2T_i+T}$` y `$K=K_p\left(1+\dfrac{T}{2T_i}\right)$`; despejando:

<p class="eq" data-tex>T_i=\frac{T\,(1+c)}{2\,(1-c)}=\frac{0{,}1\cdot1{,}9094}{2\cdot0{,}0906}=1{,}054\text{ s}\qquad K_p=\frac{2T_i}{2T_i+T}\,K=\frac{2{,}108}{2{,}208}\cdot0{,}1331=0{,}1271</p>

**Resultado: `$K_p=0{,}127$` y `$T_i=1{,}05$ s.**

**Comprobación.** Los polos de lazo cerrado resultan exactamente `$0{,}9466\pm0{,}0677j$` y el valor final es 1. Al simular, sin embargo, el sobreimpulso real es de aproximadamente el 19 % y `$t_s\approx5{,}1$` s: el cero del regulador (`$z=0{,}909$`), muy próximo a los polos, modifica la respuesta respecto de la de un sistema canónico sin ceros. Por eso el enunciado indica que se apliquen las expresiones canónicas «aunque no lo sean»: el diseño se realiza únicamente con el polo pedido.

</details>
