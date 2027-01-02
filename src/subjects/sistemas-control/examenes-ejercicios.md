---
title: "Ejercicios de exámenes resueltos"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Exámenes"
resumen: "Ejercicios basados en exámenes de 2021 a 2025, con solución desplegable."
---

Intenta cada ejercicio antes de abrir la solución. Se usa `$\ln(0{,}05)\approx-3$`.

Lo más repetido en los exámenes revisados: modelado a partir de una respuesta, error en régimen permanente y perturbaciones, lugar de las raíces, equivalente discreto, Truxal, PI/PID y ecuación en diferencias.

## 1. Modelado (enero 2021)

Un escalón de 2 V produce una salida final de 3 m y alcanza el 63,2 % en 0,5 s, sin sobreimpulso. Obtén `$G(s)$`.

<details>
<summary>Ver solución</summary>

Sin sobreimpulso se modela como primer orden. `$K=3/2=1{,}5$` m/V y `$\tau=0{,}5$` s, luego `$G(s)=\dfrac{1{,}5}{0{,}5s+1}=\dfrac{3}{s+2}$`.

</details>

## 2. Lazo cerrado y perturbación (enero 2021)

Con `$CA(s)=\dfrac{2K}{(s+1)(s+4)}$` y realimentación unitaria, halla `$K$` para una ganancia estática de 0,5. ¿Qué parte de una perturbación a la salida permanece?

<details>
<summary>Ver solución</summary>

`$CA(0)=K/2$` y `$M(0)=\dfrac{K/2}{1+K/2}=0{,}5$`, así que `$K=2$`. Permanece `$1/(1+CA(0))=50\,\%$`.

</details>

## 3. Régimen permanente y saturación (julio 2025)

Planta con ganancia estática 5, `$F=K_F=3$`, `$H=K_H=0{,}2$`, escalón de 4,5 V y salidas limitadas a ±15 V. Calcula error, acción y salida.

<details>
<summary>Ver solución</summary>

En lineal, `$K_{pos}=3$`, `$e=4{,}5/4=1{,}125$` V y la salida sería 16,9 V. Es imposible: satura en `$v_c=15$` V. Entonces `$e=4{,}5-0{,}2\cdot15=1{,}5$` V y `$v_a=3e=4{,}5$` V.

</details>

## 4. PI continuo (enero 2021)

Para `$G(s)=\dfrac{2}{s+6}$`, diseña `$F(s)=K\dfrac{s-c}{s}$` con `$t_s=0{,}5$` s y `$t_p=1{,}047$` s.

<details>
<summary>Ver solución</summary>

Polos deseados: `$-3/t_s\pm j\pi/t_p=-6\pm3j$`, es decir, `$s^2+12s+45$`. La ecuación característica es `$s^2+(6+2K)s-2Kc$`. Igualando: `$K=3$`, `$c=-7{,}5$`.

</details>

## 5. Truxal (enero 2023)

Con `$B_0G(z)=\dfrac{0{,}003(z+0{,}7602)}{(z-0{,}4724)(z-0{,}9277)}$` y `$T=15$` ms, logra `$t_s=600$` ms y error nulo ante escalón.

<details>
<summary>Ver solución</summary>

`$k_s=600/15=40$`, `$p=e^{-3/40}=0{,}9277$`. Para `$M(1)=1$`: `$M(z)=\dfrac{0{,}0723}{z-0{,}9277}$`. El cero y los polos de la planta son estables y se pueden cancelar:

<p class="eq" data-tex>F(z)=\frac{M}{B_0G(1-M)}=\frac{24{,}1(z-0{,}4724)(z-0{,}9277)}{(z+0{,}7602)(z-1)}</p>

`$a[k]=0{,}2398a[k-1]+0{,}7602a[k-2]+24{,}1e[k]-33{,}74e[k-1]+10{,}56e[k-2]$`

</details>

## 6. PI por cancelación (enero 2023)

Con la misma planta, diseña un PI con `$t_s=1$` s sin rebasamiento.

<details>
<summary>Ver solución</summary>

El cero del PI cancela el polo dominante: `$c=0{,}9277$`. `$k_s=1000/15\approx67$`, `$p=e^{-3/67}=0{,}9562$`. Por la condición de módulo, `$K=\dfrac{|p-0{,}4724|\,|p-1|}{0{,}003\,|p+0{,}7602|}\approx4{,}12$`.

</details>
