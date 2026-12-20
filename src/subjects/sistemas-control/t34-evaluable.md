---
title: "Ejercicios evaluables de los temas 3 y 4: ejemplos resueltos"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7400
resumen: "Cuatro ejercicios con el formato de la prueba evaluable: un doble integrador con regulador P, D y PD usando el LDR y la ecuación característica, y dos diseños de Truxal con tiempo de pico, sobreimpulso y error nulo. Con la solución desarrollada y los errores que más se cometen."
keywords: [evaluable, temas 3 y 4, doble integrador, regulador proporcional, regulador derivativo, PD, ganancia crítica, Truxal, regulador polinomial y factorizada, causalidad, tiempo de pico]
---

El formato del evaluable es siempre el mismo: **un ejercicio de lugar de las raíces** (continuo, con un regulador sencillo y una planta de orden bajo) y **un diseño directo por Truxal** (discreto). Los ejercicios que siguen son del mismo estilo con otros datos. Hay también un [test con datos aleatorios](/subjects/sistemas-control/t34-evaluable-test/) para repetirlos.

Una nota práctica: el enunciado suele decir *«considere siempre aplicables las expresiones de los sistemas canónicos y use `$L(0{,}05)\approx-3$`»*. Quiere decir que `$t_s=3/\sigma$` (no `$\pi/\sigma$`), que se resuelve con la condición modular o con la ecuación característica y que no se espera ninguna aproximación más fina. **Debe utilizarse la que indique el enunciado.**

## Ejercicio 1: doble integrador con regulador P y D

Un sistema continuo con realimentación unitaria tiene una planta formada por un doble integrador con ganancia significativa 4, `$G(s)=\dfrac{4}{s^2}$`. Con un regulador proporcional `$K_p$`: (1) calcule la ganancia con la que el sistema oscila de forma permanente con una frecuencia de 3 rad/s; (2) obtenga los valores de ganancia positiva con los que el sistema es estable en términos absolutos. Con un regulador derivativo `$K_ds$`: (3) calcule `$K_d$` para un tiempo de establecimiento de 0,5 s.

<details>
<summary>Ver solución</summary>

**Regulador P.** `$CA(s)=\dfrac{4K_p}{s^2}$` y la ecuación característica es `$s^2+4K_p=0$`, con raíces `$s=\pm j\,2\sqrt{K_p}$`: **imaginarias puras para todo `$K_p$`**.

1. La parte imaginaria es la frecuencia de oscilación: `$2\sqrt{K_p}=3$`, luego `$K_p=\left(\dfrac{3}{2}\right)^2=2{,}25$`.
2. Las raíces siempre están en el eje imaginario, es decir, en el límite de estabilidad: **el sistema no es estable en términos absolutos para ningún `$K_p>0$`** (es marginalmente estable). En el LDR, las dos ramas salen del origen en dirección vertical y no se separan del eje.

**Regulador D.** `$F(s)=K_ds$`, así que `$CA(s)=\dfrac{4K_ds}{s^2}=\dfrac{4K_d}{s}$`: la derivada **cancela un integrador**. La ecuación característica es `$s+4K_d=0$`, con un único polo `$s=-4K_d$`.

3. `$t_s\approx3/\lvert\operatorname{Re}[p]\rvert=0{,}5$` ⇒ `$\operatorname{Re}[p]=-6$`. Con la condición modular, `$K_d=\dfrac{\lvert0-(-6)\rvert}{4}=1{,}5$`.

**Errores típicos:** olvidar la ganancia significativa de la planta (hace salir `$K_p=9$` y `$K_d=6$`); decir que el sistema es inestable para todo `$K_p$` cuando en realidad es marginal; pasar por alto que el regulador D deja el sistema en primer orden.

</details>

## Ejercicio 2: el mismo doble integrador con un regulador PD

Con la misma planta, se usa `$F(s)=K_p(1+T_ds)$`. Calcule `$K_p$` y `$T_d$` para que los polos de lazo cerrado queden en `$s=-3\pm3j$`.

<details>
<summary>Ver solución</summary>

`$CA(s)=\dfrac{4K_p(1+T_ds)}{s^2}$` y la ecuación característica es

<p class="eq" data-tex>s^2+4K_pT_d\,s+4K_p=0</p>

Los polos deseados corresponden al polinomio `$(s+3)^2+9=s^2+6s+18$`. Igualando coeficientes:

- `$4K_p=18$` ⇒ **`$K_p=4{,}5$`**.
- `$4K_pT_d=6$` ⇒ `$T_d=\dfrac{6}{18}=$` **0,333 s**.

Así `$\omega_n=\sqrt{18}=4{,}24$ rad/s` y `$\zeta=3/4{,}24=0{,}707$` (sobreimpulso del 4,3 %), con `$t_s\approx3/3=1$ s`. Por comparación directa se llega más rápido que con ángulos y módulos, pero se puede comprobar con la condición angular: en `$s_r=-3+3j$` el cero está en `$-1/T_d=-3$`, el doble polo del origen aporta `$2\cdot135^\circ=270^\circ$` y el cero `$90^\circ$`: `$90-270=-180^\circ$`, que verifica la condición angular.

</details>

## Ejercicio 3: Truxal con tiempo de pico, sobreimpulso y error nulo

Un sistema realimentado unitariamente incluye un regulador `$F(z)$` y una planta con equivalente discreto `$B_0G(z)=\dfrac{0{,}4\,z}{z-0{,}6}$` para `$T=50$` ms. Calcule `$F(z)$`, en forma polinomial y factorizada, para: error nulo ante escalón, intervalo de pico de 240 ms y sobreimpulso máximo del 20 %.

<details>
<summary>Ver solución</summary>

**Aplicabilidad.** Entrada escalón y un equivalente con polos y ceros dentro del círculo unidad (`$0{,}6$` y `$0$`): se puede aplicar.

**Modelo y causalidad.** Se usa el canónico de 2.º orden, `$M(z)=\dfrac{K_M}{z^2-2\lvert p\rvert\cos\varphi\,z+\lvert p\rvert^2}$`. Causalidad: `$\deg D_M-\deg N_M=2\ge\deg D_{BG}-\deg N_{BG}=1-1=0$`. No hace falta ningún retardo.

**Dinámica.** `$k_p=\operatorname{round}(t_p/T)=\operatorname{round}(240/50)=5$` ⇒ `$\varphi=\pi/k_p=0{,}6283$ rad`. De `$M_p=\lvert p\rvert^{\pi/\varphi}=\lvert p\rvert^{k_p}$`:

<p class="eq" data-tex>\lvert p\rvert=M_p^{1/k_p}=0{,}2^{1/5}=0{,}7248\qquad D_M=z^2-2\cdot0{,}7248\cos(0{,}6283)\,z+0{,}7248^2=z^2-1{,}1727z+0{,}5253</p>

**Estática.** Error nulo ⇒ `$M(1)=1$` ⇒ `$K_M=D_M(1)=1-1{,}1727+0{,}5253=0{,}3526$`.

**Regulador.** `$N_M=0{,}3526$`, `$N_{BG}=0{,}4z$`, `$D_{BG}=z-0{,}6$`, `$D_M-N_M=z^2-1{,}1727z+0{,}1727=(z-1)(z-0{,}1727)$`:

<p class="eq" data-tex>F(z)=\frac{N_M\,D_{BG}}{N_{BG}\,(D_M-N_M)}=\frac{0{,}3526\,(z-0{,}6)}{0{,}4\,z\,(z^2-1{,}1727z+0{,}1727)}=\frac{0{,}8815\,z-0{,}5289}{z^3-1{,}1727\,z^2+0{,}1727\,z}</p>

<p class="eq" data-tex>F(z)=\frac{0{,}8815\,(z-0{,}6)}{z\,(z-1)\,(z-0{,}1727)}</p>

El integrador en `$z=1$` aparece solo, y el cero en `$0{,}6$` y el polo en `$0$` del regulador cancelan el polo y el cero de la planta.

**Comprobación.** Simulando, el valor final es 1, el sobreimpulso es del 20 % y el máximo se alcanza en la muestra 5 (la salida vale lo mismo en la 6: es el empate normal cuando `$k_p$` es entero).

**Errores típicos:** redondear `$k_p$` sin usar `round`; usar `$M(1)=1-e_{rp}$` con `$e_{rp}\ne0$`; dejar `$D_M-N_M$` sin factorizar y no ver el integrador; olvidar dividir por la ganancia de la planta (0,4); y confundir el factor `$z$` del numerador de la planta (un cero en el origen) con un retardo: en realidad aporta grado relativo 0.

</details>

## Ejercicio 4: Truxal de primer orden con tiempo de establecimiento

Con `$B_0G(z)=\dfrac{0{,}6\,z}{z-0{,}7}$` y `$T=0{,}1$ s`, diseñe `$F(z)$` para error nulo ante escalón y `$t_s=0{,}8$ s` sin oscilación. Escriba también la ecuación en diferencias.

<details>
<summary>Ver solución</summary>

- **Modelo.** `$M(z)=\dfrac{K_M}{z-p}$` (relativo 1, y la planta tiene 0: causal sin retardos).
- **Dinámica.** `$k_s=0{,}8/0{,}1=8$` ⇒ `$p=e^{-\pi/8}=0{,}6752$`.
- **Estática.** `$K_M=1-p=0{,}3248$` y `$D_M-N_M=z-1$`.

<p class="eq" data-tex>F(z)=\frac{K_M\,(z-0{,}7)}{0{,}6\,z\,(z-1)}=\frac{0{,}5413\,(z-0{,}7)}{z\,(z-1)}=\frac{0{,}5413\,z-0{,}3789}{z^2-z}</p>

Dividiendo por `$z^2$`: `$(1-z^{-1})A(z)=(0{,}5413z^{-1}-0{,}3789z^{-2})E(z)$`, luego

<p class="eq" data-tex>a[k]=a[k-1]+0{,}5413\,e[k-1]-0{,}3789\,e[k-2]</p>

Con la planta con grado relativo 0 el regulador tiene un retardo de entrada-salida de 1 muestra: la acción de este instante usa el error de la muestra anterior. Simulando, la salida alcanza el 95 % en la muestra 8 y termina en 1.

</details>
