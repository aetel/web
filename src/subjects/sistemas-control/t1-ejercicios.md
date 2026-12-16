---
title: "Ejercicios resueltos del tema 1: modelado, muestreo y lazo cerrado"
tipo: ejercicio
tema: "Tema 1 · Fundamentos"
orden: 1014
resumen: "Seis ejercicios: circuito con amplificador, motor de CC, identificación experimental y discretización, paso de ecuaciones en diferencias a FdeT, reconocimiento de equivalentes discretos y efecto de una perturbación en lazo abierto y cerrado."
keywords: [modelado, motor de corriente continua, identificación, constante de tiempo, equivalente discreto, ecuación en diferencias, perturbación, lazo cerrado, ejercicios, ZOH]
---

## Ejercicio 1: circuito con amplificador operacional

Un inversor tiene `$R_1=5$` k`$\Omega$` a la entrada y, en la realimentación, `$R_2=20$` k`$\Omega$` en paralelo con `$C_2=2{,}5\,\mu$`F. Obtén `$G(s)=V_o/V_i$`, su ganancia estática, su polo y su respuesta ante un escalón de 0,5 V.

<details>
<summary>Ver solución</summary>

`$G(s)=-\dfrac{R_2/R_1}{R_2C_2s+1}$`, con `$K=R_2/R_1=4$` y `$\tau=R_2C_2=20\cdot10^3\cdot2{,}5\cdot10^{-6}=0{,}05$` s:

<p class="eq" data-tex>G(s)=-\frac{4}{0{,}05\,s+1}</p>

- Ganancia estática: `$-4$` (el inversor cambia el signo). Polo: `$s=-1/\tau=-20$`.
- Ante `$0{,}5$` V: `$v_o(t)=-0{,}5\cdot4\,(1-e^{-t/0{,}05})=-2\,(1-e^{-20t})$` V. Tarda `$3\tau=0{,}15$` s en llegar al 95 % de `$-2$` V.

</details>

## Ejercicio 2: motor de corriente continua

Un motor de CC tiene `$R=1\,\Omega$`, `$K_1=K_2=0{,}2$` y `$J=0{,}002$` kg·m². Obtén `$G_v(s)=\Omega/V_i$` y `$G_p(s)=\Theta/V_i$`, y la velocidad final ante un escalón de 3 V.

<details>
<summary>Ver solución</summary>

- `$\tau_m=\dfrac{JR}{K_1K_2}=\dfrac{0{,}002\cdot1}{0{,}04}=0{,}05$` s, y `$K_m=1/K_2=5$` (rad/s)/V.
- `$G_v(s)=\dfrac{5}{0{,}05s+1}$` y `$G_p(s)=\dfrac{5}{s\,(0{,}05s+1)}$` (la posición añade un integrador).
- Con `$3$` V: `$\omega(\infty)=3\cdot5=15$` rad/s. A `$t=\tau_m=0{,}05$` s la velocidad es `$0{,}632\cdot15=9{,}5$` rad/s.

</details>

## Ejercicio 3: identificar y discretizar

Con un escalón de 1,5 V, la velocidad de un motor se estabiliza en 4,5 rad/s y alcanza 2,84 rad/s en 0,3 s. (a) Obtén `$G_v(s)$`. (b) Calcula su equivalente discreto para `$T=60$` ms.

<details>
<summary>Ver solución</summary>

**(a)** `$K_m=4{,}5/1{,}5=3$` (rad/s)/V. El 63,2 % de 4,5 es 2,84, de modo que `$\tau=0{,}3$` s y `$G_v(s)=\dfrac{3}{0{,}3s+1}$`.

**(b)** `$a=e^{-T/\tau}=e^{-0{,}2}=0{,}8187$` y `$b=K_m(1-a)=3\cdot0{,}1813=0{,}5439$`:

<p class="eq" data-tex>B_0G_v(z)=\frac{0{,}5439}{z-0{,}8187}\;\Rightarrow\;c[k]=0{,}8187\,c[k-1]+0{,}5439\,a[k-1]</p>

Comprobación: `$B_0G_v(1)=0{,}5439/0{,}1813=3=K_m$` ✓.

</details>

## Ejercicio 4: de las ecuaciones en diferencias a la FdeT

Un lazo está descrito por: `$a[k]=a[k-1]+e[k]-0{,}8\,e[k-1]$` (regulador), `$c[k]=0{,}8\,c[k-1]+0{,}2\,a[k-1]$` (planta) y `$v[k]=3\,c[k]$` (sensor). Obtén `$F$`, `$BG$`, `$H$` y `$M$`, e indica el valor final de `$c$` ante un escalón unitario.

<details>
<summary>Ver solución</summary>

- `$F(z)=\dfrac{1-0{,}8z^{-1}}{1-z^{-1}}=\dfrac{z-0{,}8}{z-1}$`; `$BG(z)=\dfrac{0{,}2}{z-0{,}8}$`; `$H=3$`; el error es `$e=r-v$`.
- `$F\,BG=\dfrac{0{,}2}{z-1}$` y `$M=\dfrac{F\,BG}{1+F\,BG\,H}=\dfrac{0{,}2}{z-1+0{,}6}=\dfrac{0{,}2}{z-0{,}4}$`.
- Valor final: `$M(1)=0{,}2/0{,}6=1/3$`. Es coherente: `$v(\infty)=3c(\infty)=1=r$`, el error es nulo gracias al integrador (`$z=1$`) del regulador.

</details>

## Ejercicio 5: reconocer equivalentes discretos

Sin calcular, razona cuáles de estos EQD (ZOH, `$T=0{,}1$` s) pueden ser correctos: (a) `$G=\dfrac{2}{s(s+3)}$` con `$BG=\dfrac{N}{(z-1)(z-0{,}74)}$`; (b) `$G=\dfrac{1}{(s+1)^2}$` con `$BG=\dfrac{N}{(z-0{,}90)^2}$`; (c) `$G=\dfrac{1}{s+4}$` con `$BG=\dfrac{N}{z+0{,}5}$`; (d) `$G=\dfrac{1}{s(s+1)(s+2)}$` con `$BG=\dfrac{N}{(z-1)(z-0{,}9)}$`.

<details>
<summary>Ver solución</summary>

El EQD con ZOH conserva el orden y la multiplicidad de los polos, y el polo `$s=p$` pasa a `$z=e^{pT}$`.

- **(a) Correcto.** Polos en `$s=0$` y `$-3$`: `$z=1$` y `$e^{-0{,}3}=0{,}74$`.
- **(b) Correcto.** Polo doble en `$s=-1$`: doble en `$z=e^{-0{,}1}=0{,}905$`.
- **(c) Erróneo.** El polo `$s=-4$` debe ir a `$z=e^{-0{,}4}=0{,}67$`: un EQD con ZOH **nunca** tiene polos reales negativos.
- **(d) Erróneo.** La planta es de orden 3 y el EQD de orden 2: falta un polo (en `$e^{-0{,}2}=0{,}82$`).

</details>

## Ejercicio 6: efecto de una perturbación

Una planta `$G(s)=\dfrac{2}{s+1}$` recibe una perturbación constante `$P_0=1$` sumada a la acción. Compara el efecto en régimen permanente sobre la salida (a) en lazo abierto y (b) en lazo cerrado con `$F=4$` y `$H=1$`.

<details>
<summary>Ver solución</summary>

- **(a) Lazo abierto.** `$C=G\,(A+P)$`: la perturbación pasa por la planta y a la salida llega `$G(0)\,P_0=2$`. La acción no se modifica.
- **(b) Lazo cerrado.** Con `$R=0$`, `$M_p=\dfrac{G}{1+FGH}=\dfrac{2/(s+1)}{1+8/(s+1)}=\dfrac{2}{s+9}$`, así que llega `$M_p(0)\,P_0=2/9=0{,}22$`.

El lazo cerrado reduce el efecto de la perturbación unas **9 veces**. Pero la referencia también se transmite con menor ganancia: `$M_r(0)=\dfrac{8}{9}=0{,}89$`; con un regulador solo proporcional el error estático no desaparece, y para anularlo se necesita integrador (tema 4).

</details>
