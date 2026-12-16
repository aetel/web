---
title: "Ejercicios resueltos de Truxal"
tipo: ejercicio
tema: "Tema 4 · Diseño de controladores"
orden: 4204
resumen: "Cinco ejercicios de diseño directo discreto: segundo orden con error nulo, retardos y error del 10 %, realimentación H distinta de 1, plantas con polos inestables y análisis del modelo que produce un regulador dado."
keywords: [Truxal, ejercicios, regulador, causalidad, retardo, sobreimpulso, tiempo de pico, H, error nulo, integrador, polo inestable]
---

Antes de mirar la solución, intenta escribir las tres cosas que fijan el modelo: **el orden relativo de la planta** (cuántos retardos pide), **los polos** (de `$k_s$`, `$k_p$`, `$M_p$`) y **la ganancia** (de `$e_{rp}$` y `$H$`). Los valores se pueden comprobar en la [herramienta de Truxal](/subjects/sistemas-control/t4-truxal-herramienta/).

## Ejercicio 1: segundo orden y error nulo

Planta `$BG(z)=\dfrac{2}{z+0{,}3}$`, `$T=0{,}5$` s, realimentación unitaria. Calcula el regulador para que el error ante escalón sea nulo, el sobreimpulso sea del 15 % y el tiempo de pico valga 3 s.

<details>
<summary>Ver solución</summary>

- Grado relativo de la planta: 1; el modelo de 2.º orden tiene 2. **No hay que añadir retardos.**
- `$k_p=t_p/T=3/0{,}5=6$`, luego `$\varphi=\pi/6$` y `$\lvert p\rvert=0{,}15^{1/6}=0{,}7289$`.
- `$D_M=z^2-2\cdot0{,}7289\cos30^\circ z+0{,}7289^2=z^2-1{,}2625z+0{,}5313$`.
- Error nulo: `$K_M=D_M(1)=0{,}2688$`.
- `$D_M-N_M=z^2-1{,}2625z+0{,}2625=(z-1)(z-0{,}2625)$`: aparece el integrador.

<p class="eq" data-tex>F(z)=\frac{0{,}2688\,(z+0{,}3)}{2\,(z-1)(z-0{,}2625)}=0{,}1344\,\frac{z+0{,}3}{(z-1)(z-0{,}2625)}</p>

Al simular: `$c(\infty)=1$` y sobreimpulso del 15 % con pico en la muestra 6.

</details>

## Ejercicio 2: retardos y error del 10 %

Planta `$BG(z)=\dfrac{1{,}5}{z^2(z-0{,}8)}$`, realimentación unitaria. Se pide `$e_{rp}=10\,\%$`, sobreimpulso del 20 % y pico en la muestra 6.

<details>
<summary>Ver solución</summary>

- Grado relativo de la planta: 3. Con un modelo de 2.º orden hacen falta `$r=3-2=1$` retardo.
- `$k_p'=6-1=5$`, `$\varphi=36^\circ$`, `$\lvert p\rvert=0{,}2^{1/5}=0{,}7248$`.
- `$D_M=z\,(z^2-1{,}1727z+0{,}5253)$`; `$D_M(1)=0{,}3526$`.
- `$M(1)=0{,}9$`, luego `$K_M=0{,}9\cdot0{,}3526=0{,}3173$`.
- `$D_M-N_M=z^3-1{,}1727z^2+0{,}5253z-0{,}3173$`.

<p class="eq" data-tex>F(z)=\frac{0{,}3173\,z^2(z-0{,}8)}{1{,}5\,(z^3-1{,}1727z^2+0{,}5253z-0{,}3173)}=\frac{0{,}2116\,z^3-0{,}1692\,z^2}{z^3-1{,}1727z^2+0{,}5253z-0{,}3173}</p>

Comprobación: la salida final es 0,9; el máximo, 1,08 (un 20 % sobre 0,9), en la muestra 6.

</details>

## Ejercicio 3: realimentación H distinta de 1

Planta `$G(z)=\dfrac{2}{z(z-0{,}4)}$` con `$H=0{,}5$`. Calcula el regulador para que el error `$e=r-v$` sea nulo ante escalón y se establezca en 8 muestras sin oscilar.

<details>
<summary>Ver solución</summary>

- Grado relativo 2, modelo de 1.er orden con 1: `$r=1$` retardo. Se diseña con `$k_s'=8-1=7$`: `$p=e^{-\pi/7}=0{,}6384$` y `$D_M=z\,(z-0{,}6384)$`.
- Con `$e=r-v$` nulo, `$v(\infty)=r$`, así que `$H\,c(\infty)=1$` y `$M(1)=1/H=2$`. Entonces `$K_M=2\cdot D_M(1)=2\cdot0{,}3616=0{,}7232$`.
- `$F=\dfrac{N_MD_{G}}{N_G(D_M-H\,N_M)}$` con `$D_M-0{,}5\cdot0{,}7232=z^2-0{,}6384z-0{,}3616=(z-1)(z+0{,}3616)$`.

<p class="eq" data-tex>F(z)=\frac{0{,}7232\,z\,(z-0{,}4)}{2\,(z-1)(z+0{,}3616)}=0{,}3616\,\frac{z\,(z-0{,}4)}{(z-1)(z+0{,}3616)}</p>

El integrador vuelve a aparecer. Simulando, la salida final es 2 (= 1/H) y el tiempo de establecimiento medido es de 8 muestras.

</details>

## Ejercicio 4: ¿se puede aplicar Truxal?

Para cada planta decide si se puede aplicar con comodidad el método con modelos canónicos y por qué: (a) `$\dfrac{0{,}5}{(z-0{,}3)(z-1{,}2)}$`; (b) `$\dfrac{0{,}5\,(z-1{,}5)}{z(z-0{,}3)}$`; (c) `$\dfrac{0{,}5\,(z+0{,}4)}{z^2(z-0{,}7)}$`.

<details>
<summary>Ver solución</summary>

- **(a) No.** El polo en 1,2 está fuera del círculo unidad: no se puede cancelar de forma fiable, y la parte no cancelada deja un modo inestable.
- **(b) No con modelos canónicos.** El cero en 1,5 está fuera del círculo: no se puede cancelar con un polo del regulador y tendría que formar parte de `$N_M$`.
- **(c) Sí.** Polos en 0 (retardos) y 0,7, cero en −0,4: todos dentro del círculo unidad. El grado relativo es 2, luego un modelo de 2.º orden no necesita retardos.

</details>

## Ejercicio 5: del regulador al modelo

Un sistema con `$BG(z)=\dfrac{0{,}5}{z-0{,}5}$` y realimentación unitaria usa el regulador `$F(z)=0{,}8\,\dfrac{z-0{,}5}{z-1}$`. ¿Qué modelo `$M(z)$` resulta? ¿Qué error y qué `$k_s$` tiene?

<details>
<summary>Ver solución</summary>

El cero del regulador cancela el polo de la planta, y el lazo abierto es `$F\,BG=\dfrac{0{,}4}{z-1}$`. Entonces

<p class="eq" data-tex>M(z)=\frac{F\,BG}{1+F\,BG}=\frac{0{,}4}{z-1+0{,}4}=\frac{0{,}4}{z-0{,}6}</p>

- `$M(1)=0{,}4/0{,}4=1$`: error nulo (hay un integrador en el lazo abierto).
- `$k_s=\lceil-\pi/\ln0{,}6\rceil=\lceil6{,}15\rceil=7$` muestras.

Es el camino inverso al de Truxal: del regulador y la planta se llega al modelo, y de ahí a las especificaciones.

</details>
