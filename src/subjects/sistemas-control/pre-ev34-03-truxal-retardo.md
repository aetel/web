---
title: "Ejercicio 3: Truxal con un retardo en la planta"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7303
resumen: "Regulador discreto por el método directo para una planta con un retardo, con error nulo y tiempo de establecimiento de 3,3 s: modelo con retardo añadido, FdeT del regulador y ecuación en diferencias."
keywords: [Truxal, retardo, causalidad, tiempo de establecimiento, error nulo, ecuación en diferencias, ejercicio]
---

**Enunciado.** El equivalente discreto de una planta continua es `$BG(z)=\dfrac{0{,}1904}{z\,(z-0{,}9048)}$` (rpm/V) con `$T=100$` ms. Diseña por Truxal un regulador discreto para que el sistema realimentado unitariamente responda con **error nulo ante escalón** y un **tiempo de establecimiento de 3,3 s**. (a) FdeT del regulador. (b) Ecuación en diferencias. Usa `$L(0{,}05)\approx-\pi$`.

<details>
<summary>Ver solución</summary>

**Causalidad.** El retardo entrada-salida de la planta es `$\deg D_{BG}-\deg N_{BG}=2-0=2$`. Un modelo de primer orden solo tiene 1, así que hay que **añadir un retardo** (un polo en `$z=0$`): `$D_M=z\,(z-p)$`.

**Dinámica.** `$k_s=\dfrac{3{,}3}{0{,}1}=33$` muestras. Se descuenta el retardo añadido: `$k_s'=33-1=32$` y

<p class="eq" data-tex>p=e^{-\pi/32}=0{,}9065</p>

**Estática.** Error nulo ⇒ `$M(1)=1$` ⇒ `$K_M=D_M(1)=1\cdot(1-0{,}9065)=0{,}0935$`:

<p class="eq" data-tex>M(z)=\frac{0{,}0935}{z\,(z-0{,}9065)}</p>

**Regulador.** `$D_M-N_M=z^2-0{,}9065z-0{,}0935=(z-1)(z+0{,}0935)$`: aparece el integrador. Con `$N_{BG}=0{,}1904$` y `$D_{BG}=z(z-0{,}9048)$`:

<p class="eq" data-tex>F(z)=\frac{N_M\,D_{BG}}{N_{BG}\,(D_M-N_M)}=\frac{0{,}0935\;z\,(z-0{,}9048)}{0{,}1904\,(z-1)(z+0{,}0935)}=0{,}4911\,\frac{z\,(z-0{,}9048)}{(z-1)(z+0{,}0935)}</p>

**(a)** `$F(z)=\dfrac{0{,}4911\,z^2-0{,}4444\,z}{z^2-0{,}9065\,z-0{,}0935}$`.

**(b)** Dividiendo por `$z^2$`:

<p class="eq" data-tex>a[k]=0{,}9065\,a[k-1]+0{,}0935\,a[k-2]+0{,}4911\,e[k]-0{,}4444\,e[k-1]</p>

**Comprobación.** El cero `$z=0$` del regulador cancela el retardo de la planta y el `$z-0{,}9048$` cancela su polo; en lazo cerrado queda solo `$M(z)$`. Simulando, la salida termina en 1 y el 95 % se alcanza en la muestra 32, es decir, en 3,2 s.

**Nota sobre el convenio.** Si el enunciado o el profesor no descuentan el retardo del tiempo pedido, se usa `$k_s=33$` y `$p=e^{-\pi/33}=0{,}9092$`; el resultado cambia en la tercera cifra y, simulando, el tiempo medido es 3,3 s. Indica en el examen qué convenio usas.

</details>
