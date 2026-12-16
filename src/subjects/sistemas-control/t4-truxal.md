---
title: "Método de Truxal: diseño directo en lazo cerrado discreto"
tipo: apunte
tema: "Tema 4 · Diseño de controladores"
orden: 4202
resumen: "Cómo se obtiene el regulador F(z) a partir de las especificaciones: modelo canónico de 1.er y 2.º orden, ganancia por la especificación estática, fórmula del regulador, causalidad (añadir retardos) y condiciones de aplicabilidad. Con dos ejemplos resueltos."
keywords: [Truxal, método directo, discreto, modelo canónico, regulador, causalidad, retardo, anticausal, sobreimpulso, kp, ks, error en régimen permanente, ecuación en diferencias, realimentación no unitaria]
---

El método de Truxal es el método directo aplicado a un **sistema realimentado discreto**. Es el que permite calcular a mano un regulador digital completo y programarlo como una ecuación en diferencias. El esquema es el habitual: el regulador `$F(z)$` se ejecuta en el computador, el convertidor con retenedor de orden cero y la planta forman el equivalente discreto `$B_0G(z)$`, y la salida se realimenta con `$H$`.

Antes de empezar conviene tener presentes las ventajas respecto a un regulador analógico: cambiar un parámetro es cambiar una línea de código (**flexibilidad**) y un `$F(z)$` complicado no es más difícil de implementar que uno sencillo (**programación**).

## 1. De M a F

Con realimentación unitaria, el lazo cerrado es

<p class="eq" data-tex>M=\frac{N_M}{D_M}=\frac{F\,B G}{1+F\,B G}\quad\Longrightarrow\quad F=\frac{M}{BG\,(1-M)}=\frac{N_M\,D_{BG}}{N_{BG}\,(D_M-N_M)}</p>

Aquí `$BG=N_{BG}/D_{BG}$` es el equivalente discreto de la planta. Observa tres cosas de esa fórmula, porque explican casi todos los detalles del método:

- En el numerador aparece `$D_{BG}$` y en el denominador `$N_{BG}$`: el regulador **cancela los polos y ceros de la planta**, igual que en lazo abierto. En el lazo cerrado resultante solo quedan los polos de `$M$`.
- El denominador contiene `$D_M-N_M$`. Si `$M(1)=1$` entonces `$D_M(1)-N_M(1)=0$` y `$F$` tiene **un polo en `$z=1$`: un integrador**. Es exactamente el integrador que garantiza el error nulo, y aparece solo.
- El regulador sale con una **estructura** que no se elige: es la que haga falta para que el lazo cumpla el modelo.

Si la realimentación **no** es unitaria, con `$H$` constante:

<p class="eq" data-tex>F=\frac{M}{BG-BGH\cdot M}=\frac{N_M\,D_{BG}}{N_{BG}\,(D_M-H\,N_M)}</p>

## 2. Cómo se fija el modelo M(z)

El modelo se construye en dos partes. Las **especificaciones dinámicas** fijan el denominador `$D_M$` (dónde están los polos). Las **estáticas** fijan el numerador `$N_M$` (la ganancia). Se usan dos modelos canónicos, que cubren casi todos los casos:

| Dinámica | Modelo | Polos |
|---|---|---|
| Sobreamortiguada (sin oscilar) | `$M(z)=\dfrac{K_M}{z-p}$` | `$p=e^{-\pi/k_s}$` (de `$k_s$` en muestras) |
| Subamortiguada | `$M(z)=\dfrac{K_M}{z^2-2\lvert p\rvert\cos\varphi\,z+\lvert p\rvert^2}$` | `$\varphi=\pi/k_p$`, `$\lvert p\rvert=M_p^{1/k_p}$` |

De las especificaciones dinámicas del tema 2 se deduce todo lo que hace falta: `$k_p=\pi/\varphi$` (muestra del pico), `$M_p=\lvert p\rvert^{\pi/\varphi}=\lvert p\rvert^{k_p}$` (sobreimpulso relativo) y `$k_s=-\pi/\ln\lvert p\rvert$` (con `$L(0{,}05)\approx-\pi$`). Si el enunciado da tiempos en segundos, se pasan a muestras con `$k=t/T$`.

**La ganancia `$K_M$`** sale de la especificación estática. Para entrada escalón, el error en régimen permanente cumple `$e_{rp}=1-H(1)\,M(1)$` (con `$e=r-v$`), así que

<p class="eq" data-tex>M(1)=\frac{1-e_{rp}}{H(1)}\;\Rightarrow\;K_M=M(1)\cdot D_M(1)</p>

Con `$e_{rp}=0$` y `$H=1$`, `$M(1)=1$` y `$K_M=D_M(1)$`. Lee bien el enunciado: «`$c(\infty)=r(\infty)$`» pide `$M(1)=1$` aunque `$H\neq1$`, mientras que «error nulo» sobre `$e=r-v$` pide `$M(1)=1/H(1)$`.

## 3. Causalidad: cuántos retardos hay que añadir

Un regulador realizable (causal) no puede necesitar muestras futuras: el grado de su denominador debe ser **al menos** el de su numerador. Traducido al modelo:

> El retardo entrada-salida del modelo, `$\deg D_M-\deg N_M$`, no puede ser menor que el de la planta, `$\deg D_{BG}-\deg N_{BG}$`.

Si el modelo canónico no llega, `$F(z)$` sale **anticausal** y no se puede programar. La solución es **añadir polos en `$z=0$` al modelo**, es decir, retardos, que no modifican la forma de la respuesta, solo la desplazan. Hay que compensar ese desplazamiento al calcular los parámetros del modelo:

- Se añaden `$r=(\deg D_{BG}-\deg N_{BG})-n_0$` retardos, con `$n_0=1$` (modelo de 1.er orden) o `$n_0=2$` (de 2.º orden). Si sale negativo, no se añade ninguno.
- Los tiempos medidos de la especificación incluyen esos retardos, así que el modelo se diseña con `$k_s'=k_s-r$` o `$k_p'=k_p-r$`.
- El polinomio queda `$D_M(z)=z^r\,D_{M0}(z)$` y `$K_M$` se calcula con **este** `$D_M(1)$` (el factor `$z^r$` vale 1 en `$z=1$`).

## 4. Procedimiento completo

1. Calcular el equivalente discreto de la planta (ZOH), si no lo dan.
2. Elegir el modelo canónico según haya o no oscilación y comprobar la **causalidad**; añadir retardos si hace falta.
3. Deducir `$p$` (o `$\lvert p\rvert$` y `$\varphi$`) de las especificaciones dinámicas, descontando los retardos añadidos.
4. Deducir `$K_M$` de la especificación estática.
5. Calcular `$F=N_MD_{BG}/\bigl[N_{BG}(D_M-N_M)\bigr]$`, simplificar y comprobar el integrador cuando `$e_{rp}=0$`.
6. Escribir la **ecuación en diferencias** de `$F$` y verificar por simulación.

## Ejemplo A: primer orden con error nulo

Planta `$BG(z)=\dfrac{0{,}4}{z-0{,}7}$`, `$T=0{,}2$` s, realimentación unitaria. Se pide error nulo ante escalón y `$t_s=1{,}6$` s sin oscilación.

- Grado relativo de la planta: 1. Un modelo de primer orden también tiene 1: no hay que añadir retardos.
- `$k_s=t_s/T=8$`, luego `$p=e^{-\pi/8}=0{,}6752$`.
- Error nulo: `$M(1)=1$`, luego `$K_M=1-p=0{,}3248$` y `$M(z)=\dfrac{0{,}3248}{z-0{,}6752}$`.
- `$D_M-N_M=(z-0{,}6752)-0{,}3248=z-1$`.

<p class="eq" data-tex>F(z)=\frac{0{,}3248\,(z-0{,}7)}{0{,}4\,(z-1)}=0{,}812\,\frac{z-0{,}7}{z-1}</p>

El integrador (`$z=1$`) ha aparecido solo y el cero en `$0{,}7$` cancela el polo de la planta. Como ecuación en diferencias: `$a[k]=a[k-1]+0{,}812\,e[k]-0{,}5684\,e[k-1]$`.

## Ejemplo B: segundo orden, retardos y error distinto de cero

Planta `$BG(z)=\dfrac{0{,}5}{z^2(z-0{,}6)}$`, realimentación unitaria. Se pide `$e_{rp}=20\,\%$`, sobreimpulso del 25 % y pico en la muestra 5.

1. **Causalidad.** Grado relativo de la planta: 3. El modelo de 2.º orden tiene 2, luego `$r=1$` retardo.
2. **Dinámica.** `$k_p'=5-1=4$`, `$\varphi=\pi/4$`, `$\lvert p\rvert=0{,}25^{1/4}=0{,}7071$`:

<p class="eq" data-tex>D_{M}(z)=z\,(z^2-2\cdot0{,}7071\cos\tfrac{\pi}{4}\,z+0{,}5)=z\,(z^2-z+0{,}5)</p>

3. **Estática.** `$M(1)=1-0{,}2=0{,}8$` y `$D_M(1)=0{,}5$`, luego `$K_M=0{,}4$`.
4. **Regulador.** `$D_M-N_M=z^3-z^2+0{,}5z-0{,}4$`:

<p class="eq" data-tex>F(z)=\frac{0{,}4\,z^2(z-0{,}6)}{0{,}5\,(z^3-z^2+0{,}5z-0{,}4)}=\frac{0{,}8\,z^3-0{,}48\,z^2}{z^3-z^2+0{,}5z-0{,}4}</p>

Grados iguales en numerador y denominador: causal. Su ecuación en diferencias es `$a[k]=a[k-1]-0{,}5a[k-2]+0{,}4a[k-3]+0{,}8e[k]-0{,}48e[k-1]$`. No hay integrador (en `$z=1$` el denominador vale 0,1 − 0,4 ≠ 0, porque se aceptó un error del 20 %).

Al simular se obtiene `$c(\infty)=0{,}8$`, un máximo de 1,0 (sobreimpulso del 25 % sobre 0,8), alcanzado en la muestra 5. En la muestra 6 la salida vale lo mismo: es lo que ocurre siempre que `$k_p$` es entero, y por convenio se toma la primera.

**¿Y si no se añade el retardo?** Con `$k_p'=5$` el modelo sale `$z^2-1{,}2263z+0{,}5744$` con `$K_M=0{,}2785$`, y `$F=0{,}557\,z^2(z-0{,}6)/(z^2-1{,}2263z+0{,}296)$` tiene un numerador de grado 3 y un denominador de grado 2: anticausal. Pruébalo en la [herramienta](/subjects/sistemas-control/t4-truxal-herramienta/) desmarcando «añadir retardos».

## Condiciones de aplicabilidad

El método con modelos canónicos se usa con comodidad cuando:

- **El equivalente de la planta no tiene polos ni ceros fuera del círculo unidad.** Se cancelan con el regulador, y una cancelación imperfecta fuera del círculo deja un modo inestable. Si la planta tiene un cero fuera, no se cancela: se debe incluir en `$N_M$`, y el modelo ya no es canónico.
- **La especificación estática es para entrada escalón.** Para otras entradas haría falta más de un parámetro en `$N_M$`.

## Errores típicos

- Olvidar restar `$N_M$` en el denominador: sin el integrador, el error ya no es nulo.
- Usar `$K_M=1-p$` también cuando `$e_{rp}\neq0$`, o la ganancia de la planta `$b$` en `$K_M$` en lugar de en `$F$`.
- No descontar los retardos añadidos de `$k_p$` o `$k_s$`.
- Dar por bueno `$F$` sin comprobar la causalidad ni el valor final por simulación.
