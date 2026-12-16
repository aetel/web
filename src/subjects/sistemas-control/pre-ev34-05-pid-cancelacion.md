---
title: "Ejercicio 5: el PID más sencillo que mantiene el transitorio y anula el error"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7305
resumen: "Con la planta BG(z) = 0,0952/(z − 0,9048) y T = 50 ms, qué regulador PID (el más sencillo) deja el mismo régimen transitorio pero error nulo ante escalón: se cancela el polo de la planta con un PI y se obtienen Kp y Ti por Tustin."
keywords: [PID, PI, cancelación polo-cero, mismo transitorio, error nulo, Tustin, Truxal, discreto, ejercicio]
---

**Enunciado.** Una planta continua tiene el EQD `$BG(z)=\dfrac{0{,}0952}{z-0{,}9048}$` (m/s por V) con `$T=50$` ms. Se pretende diseñar el **PID más sencillo** que haga que el sistema realimentado unitariamente responda con **el mismo régimen transitorio que la planta** pero con **error nulo** ante escalón. (a) FdeT del regulador. (b) `$K_p$`, `$T_i$` y `$T_d$`. Integral por Tustin.

<details>
<summary>Ver solución</summary>

**Qué pide.** El régimen transitorio de la planta lo fija su polo `$p=0{,}9048=e^{-0{,}05/0{,}5}$` (una constante de tiempo de 0,5 s). «El mismo transitorio» ⇒ el modelo de lazo cerrado conserva ese polo. «Error nulo» ⇒ `$M(1)=1$`. Entonces

<p class="eq" data-tex>M(z)=\frac{K_M}{z-0{,}9048},\qquad K_M=1-0{,}9048=0{,}0952</p>

(que coincide con la ganancia de la planta: la planta ya tenía ganancia estática 1).

**(a) Truxal.** `$D_M-N_M=z-0{,}9048-0{,}0952=z-1$`:

<p class="eq" data-tex>F(z)=\frac{N_M\,D_{BG}}{N_{BG}\,(D_M-N_M)}=\frac{0{,}0952\,(z-0{,}9048)}{0{,}0952\,(z-1)}=\frac{z-0{,}9048}{z-1}</p>

Es un **PI**: un integrador (que da el error nulo) y un cero que cancela el polo de la planta. La acción derivativa no hace falta, y por eso es «el más sencillo». Con ese `$F$`, `$F\,BG=\dfrac{0{,}0952}{z-1}$` y `$M=\dfrac{0{,}0952}{z-0{,}9048}$`: justo el modelo pedido.

**(b) Parámetros.** `$F(z)=K\,\dfrac{z-c}{z-1}$` con `$K=1$` y `$c=0{,}9048$`. Con Tustin:

<p class="eq" data-tex>T_i=\frac{T(1+c)}{2(1-c)}=\frac{0{,}05\cdot1{,}9048}{2\cdot0{,}0952}=0{,}5002\text{ s}\qquad K_p=\frac{2T_i}{2T_i+T}\,K=\frac{1{,}0004}{1{,}0504}=0{,}9524\qquad T_d=0</p>

**`$K_p=0{,}952$`, `$T_i\approx0{,}5$` s, `$T_d=0$`.** Observa que `$T_i$` coincide con la constante de tiempo de la planta, `$\tau=0{,}5$` s: es la señal de que el cero cancela su polo.

**Ecuación en diferencias:** `$q_0=K_p(1+T/2T_i)=1$` y `$q_1=-K_p(1-T/2T_i)=-0{,}9048$`, luego `$a[k]=a[k-1]+e[k]-0{,}9048\,e[k-1]$`.

</details>
