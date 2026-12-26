---
title: "Ejercicios resueltos de sintonía y coeficientes del PID"
tipo: ejercicio
tema: "Tema 4 · Regulación PID"
orden: 4212
resumen: "Seis ejercicios: P que cumple y P que no cumple, PI continuo, PD con planta con integrador, y paso entre (Kp, Ti, Td) y (q0, q1, q2) en los dos sentidos."
keywords: [PID, sintonía, PI, PD, P, condición angular, condición del módulo, error en régimen permanente, q0, q1, q2, Tustin, ejercicios]
---

Todos usan `$L(0{,}05)\approx-\pi$`. Puedes comprobarlos en la [herramienta de sintonía](/subjects/sistemas-control/t4-pid-sintonia/).

## Ejercicio 1: ¿basta con un P? (continuo)

Planta `$G(s)=\dfrac{3}{0{,}4s+1}$`, realimentación unitaria. Se pide `$t_s=0{,}3$` s sin oscilación y error ante escalón menor del 25 %. ¿Sirve un regulador P?

<details>
<summary>Ver solución</summary>

- Polo pedido: `$s_r=-\pi/0{,}3=-10{,}47$`. El lazo abierto `$CA=K\dfrac{7{,}5}{s+2{,}5}$` tiene un único polo en `$-2{,}5$`, y el eje real a su izquierda es lugar de las raíces: **el punto está en el LDR**, un P basta para colocar el polo.
- Condición del módulo: `$K=\dfrac{\lvert s_r+2{,}5\rvert}{7{,}5}=\dfrac{7{,}97}{7{,}5}=1{,}063$`.
- Error: `$K_0=3K=3{,}19$`, `$e_{rp}=\dfrac{1}{1+K_0}=23{,}9\,\%<25\,\%$`. **Cumple.**

Si el enunciado pidiese error menor del 10 %, el P no valdría (la ganancia estática no puede cambiar sin mover el polo) y haría falta un PI: Ejercicio 3.

</details>

## Ejercicio 2: el P no cumple (discreto)

Planta `$G(s)=\dfrac{2}{0{,}3s+1}$`, `$T=60$` ms (`$BG(z)=\dfrac{0{,}3625}{z-0{,}8187}$`), realimentación unitaria. Se pide `$t_s=0{,}6$` s sin oscilación y error ante escalón menor del 20 %.

<details>
<summary>Ver solución</summary>

- `$k_s=0{,}6/0{,}06=10$` y `$z_r=e^{-\pi/10}=0{,}7304$`, un punto real a la izquierda del polo 0,8187, así que pertenece al LDR (tiene un polo, un número impar, a su derecha).
- Condición del módulo: `$K=\dfrac{\lvert0{,}7304-0{,}8187\rvert}{0{,}3625}=\dfrac{0{,}0883}{0{,}3625}=0{,}2436$`.
- Ganancia estática: `$K_0=K\,BG(1)=0{,}2436\cdot2=0{,}4873$` y `$e_{rp}=1/(1+K_0)=67\,\%$`. **No cumple.**

Con un P la dinámica y el error van ligados: hay que cambiar de estructura. Con PI el error es nulo. El ejemplo completo con PI (y con la oscilación que permite el cero) está en la [página de sintonía](/subjects/sistemas-control/t4-pid-sintonia/).

</details>

## Ejercicio 3: PI continuo

La misma planta del ejercicio 1, ahora con error nulo ante escalón, `$t_s=0{,}3$` s y periodo de oscilación de 0,5 s.

<details>
<summary>Ver solución</summary>

- Polo pedido: `$\sigma=\pi/0{,}3=10{,}47$` y `$\omega=2\pi/0{,}5=12{,}57$`, es decir `$s_r=-10{,}47+12{,}57\,j$`.
- Estructura: error nulo con tipo 0, luego **PI**: polos en `$-2{,}5$` (planta) y en `$0$` (regulador).
- Ángulos: `$\angle(s_r+2{,}5)=122{,}4^\circ$` y `$\angle(s_r)=129{,}8^\circ$`. El cero aporta `$\Phi=122{,}4+129{,}8-180=72{,}2^\circ$`.
- `$c=-10{,}47-\dfrac{12{,}57}{\tan72{,}2^\circ}=-14{,}51$`.
- Módulo: `$K=\dfrac{14{,}89\cdot16{,}36}{7{,}5\cdot13{,}20}=2{,}459$`. (Las distancias de `$s_r$` a `$-2{,}5$`, `$0$` y `$-14{,}51$`.)
- Parámetros: `$K_p=K=2{,}459$` y `$T_i=-1/c=0{,}0689$` s. El regulador es `$F(s)=2{,}459\,\dfrac{s+14{,}51}{s}$`.

Simulando: error nulo, `$t_s=0{,}27$` s y sobreimpulso del 19 % (más alto de lo que sugiere el polo, por el cero en `$-14{,}5$`).

</details>

## Ejercicio 4: PD con planta con integrador

Planta `$G(s)=\dfrac{10}{s(s+2)}$` en lazo cerrado unitario. Calcula el PD que da `$t_s=1$` s y `$M_p=10\,\%$`.

<details>
<summary>Ver solución</summary>

- `$\sigma=\pi$` y `$\omega=\dfrac{\pi\sigma}{\ln(1/0{,}1)}=4{,}286$`: `$s_r=-3{,}142+4{,}286\,j$`.
- La planta ya es de tipo 1; solo hay que mejorar la dinámica: **PD** (un cero, sin polos nuevos).
- Ángulos: `$\angle(s_r)=126{,}2^\circ$` y `$\angle(s_r+2)=104{,}9^\circ$`. `$\Phi=126{,}2+104{,}9-180=51{,}1^\circ$`.
- `$c=-3{,}142-\dfrac{4{,}286}{\tan51{,}1^\circ}=-6{,}594$`.
- Módulo: `$K=\dfrac{\lvert s_r\rvert\,\lvert s_r+2\rvert}{10\,\lvert s_r-c\rvert}=0{,}4283$`.
- Parámetros: `$K_p=-Kc=2{,}824$` y `$T_d=-1/c=0{,}1517$` s.

Comprobación: los dos polos de lazo cerrado salen exactamente en `$s_r$`. Simulando, `$M_p=16\,\%$` y `$t_s=0{,}86$` s: más rápido de lo pedido y algo más de sobreimpulso por el cero.

</details>

## Ejercicio 5: de (Kp, Ti, Td) a (q₀, q₁, q₂)

Un PID discreto tiene `$K_p=1{,}5$`, `$T_i=0{,}3$` s, `$T_d=0{,}02$` s y `$T=0{,}01$` s. Calcula los coeficientes y escribe la ecuación en diferencias.

Repaso: [cómo se obtienen q₀, q₁ y q₂](/subjects/sistemas-control/t4-discretizacion/).

<details>
<summary>Ver solución</summary>

`$\dfrac{T}{2T_i}=0{,}01667$` y `$\dfrac{T_d}{T}=2$`.

- `$q_0=1{,}5\,(1+0{,}01667+2)=4{,}525$`
- `$q_1=1{,}5\,(-1+0{,}01667-4)=-7{,}475$`
- `$q_2=1{,}5\cdot2=3$`

`$a[k]=a[k-1]+4{,}525\,e[k]-7{,}475\,e[k-1]+3\,e[k-2]$`.

Comprobación: `$q_0+q_1+q_2=0{,}05=K_pT/T_i=1{,}5\cdot0{,}01/0{,}3$`. ✓

</details>

## Ejercicio 6: de (q₀, q₁) a Kp y Ti

Un PI discreto se programa como `$a[k]=a[k-1]+2{,}2\,e[k]-1{,}8\,e[k-1]$` con `$T=0{,}1$` s. Obtén `$K_p$`, `$T_i$` y la posición del cero.

<details>
<summary>Ver solución</summary>

Con `$q_0=K_p(1+\frac{T}{2T_i})$` y `$q_1=-K_p(1-\frac{T}{2T_i})$`:

- `$q_0-q_1=2K_p=4$`, luego `$K_p=2$`.
- `$q_0+q_1=K_p\dfrac{T}{T_i}=0{,}4$`, luego `$T_i=K_pT/0{,}4=0{,}5$` s.
- Cero: `$c=-q_1/q_0=0{,}818=\dfrac{2T_i-T}{2T_i+T}=\dfrac{0{,}9}{1{,}1}$`. ✓

</details>
