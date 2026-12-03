---
title: "Práctica 5: lugar de las raíces (conceptos y guía de la prueba)"
asignatura: sistemas-control
tipo: ejercicio
tema: "Laboratorio · Práctica 5"
orden: 56
resumen: "Qué es el lugar de las raíces y cómo se usa en la práctica 5: reglas de construcción, tₛ y tₚ en s y en z, las cuatro plantas con sus ganancias, los tipos de pregunta de la prueba y simuladores interactivos."
keywords: [práctica 5, lugar de las raíces, LDR, rlocus, rlocfind, ganancia, tiempo de establecimiento, tiempo de pico, asíntotas, centroide, punto de ruptura, plano s, plano z, círculo unidad, discreto, ZOH, c2d, prueba, examen, Matlab]
---

La práctica 5 gira en torno a una sola herramienta, el **lugar directo de las raíces (LDR)**, y a una pregunta que se repite una y otra vez: *¿qué ganancia K hay que poner para que la respuesta del sistema cumpla una especificación?* Las reglas de construcción, las tablas del laboratorio y los ejercicios de la prueba son distintas maneras de contestarla, así que conviene entender bien la idea de fondo antes de memorizar procedimientos.

Los comandos de Matlab están en [`SC_P5.m`](/subjects/sistemas-control/docs/SC_P5.m), que recorre la práctica completa, y en [`SC_P5_prueba.m`](/subjects/sistemas-control/docs/SC_P5_prueba.m), que resuelve los ejercicios de la prueba. Cuando termines de leer, puedes practicar en el [test de la prueba](/subjects/sistemas-control/p5-prueba-tipo-test/), que repite los mismos tipos de pregunta con datos aleatorios.

## 1. La idea: el LDR es el recorrido de los polos

Con un regulador proporcional `$F = K$` y realimentación unitaria, el sistema en lazo cerrado tiene la ecuación característica

<p class="eq" data-tex>1 + K\,G(s) = 0 \iff D(s) + K\,N(s) = 0</p>

donde `$G = N/D$`. Cuando `$K = 0$`, las raíces de esa ecuación son exactamente los **polos de la planta**, que en los dibujos aparecen como cruces. A medida que aumentamos K, las raíces se desplazan por el plano, y cuando K tiende a infinito terminan en los ceros de la planta o se van al infinito siguiendo las asíntotas. El lugar de las raíces es simplemente el dibujo de todas esas posiciones.

Lo más importante es la interpretación: **cada punto del LDR es un polo de lazo cerrado para un valor concreto de K**. Es justo lo que muestra Matlab cuando pinchas sobre una rama (los campos `Gain` y `Pole`). De aquí salen dos ideas que se usan en casi todas las preguntas:

- El LDR no dibuja los polos de la planta, sino los del sistema de control completo. La planta solo aporta el punto de partida, que corresponde a K = 0.
- Para cada K hay tantos polos como el orden de la ecuación característica. Un par complejo conjugado aparece como dos puntos simétricos respecto al eje real, `$\sigma \pm j\omega$`.

## 2. De la especificación al plano: tₛ y tₚ

El criterio de la práctica es `$\lvert \ln 0{,}05\rvert \approx \pi$`. Gracias a él, cada especificación temporal se convierte en una **región del plano** en la que tiene que estar el polo dominante:

| Especificación | Plano s (continuo) | Plano z (discreto, periodo `$T$`) |
|---|---|---|
| `$t_s$` | `$\sigma = \pi/t_s$`: **recta vertical** `$\operatorname{Re} = -\sigma$` | `$k_s = \lceil t_s/T \rceil$` y `$\lvert p\rvert = e^{-\pi/k_s}$`: **circunferencia** centrada en el origen |
| `$t_p$` | `$\omega = \pi/t_p$`: **rectas horizontales** `$\operatorname{Im} = \pm\omega$` | `$k_p = t_p/T$` y ángulo `$\pi/k_p$`: **rayo** desde el origen |
| `$M_p$` | `$e^{-\pi\sigma/\omega}$` | `$e^{-\pi\,\lvert\ln r\rvert/\varphi}$` (aproximado) |

La regla general es que un tiempo mayor significa un polo más cercano al eje imaginario (en s) o al círculo unidad (en z). Dicho al revés: **cuanto menor es tₛ, más a la izquierda está el polo en el plano s, o más cerca del origen en el plano z**. Puedes comprobarlo moviendo los deslizadores del siguiente simulador:

<div data-widget="p5-espec"></div>

El procedimiento para usar todo esto es siempre el mismo. Se dibuja el LDR, se dibuja la región correspondiente a la especificación, y **la ganancia buscada es la del punto donde ambos se cortan**. Si no se cortan, esa K no existe, y en las tablas de la práctica se escribe `---`.

<div class="trap">

**Dos trampas habituales.** La primera: un punto del eje real con el mismo módulo también cumple tₛ, pero un polo real no tiene tiempo de pico, así que si la pregunta es sobre tₚ ese punto no sirve. La segunda: en discreto, un polo real **negativo** con el módulo pedido da el tₛ correcto, pero la respuesta alterna de signo en cada muestra, lo que normalmente no es lo que se busca.

</div>

## 3. Reglas de construcción del LDR

Para una cadena abierta con `$n$` polos y `$m$` ceros (y K > 0), el LDR cumple las siguientes reglas:

1. **Número de ramas.** Hay `$n$` ramas, que parten de los polos y terminan en los `$m$` ceros o en el infinito.
2. **Eje real.** Un punto del eje real pertenece al LDR si a su derecha hay un número impar de polos y ceros reales.
3. **Asíntotas.** Las ramas que van al infinito son `$n - m$`, con ángulos `$(2q+1)\,180^\circ/(n-m)$`, y parten del centroide `$\sigma_a = (\sum p - \sum z)/(n-m)$`.
4. **Puntos de ruptura.** Se obtienen resolviendo `$dK/ds = 0$`, con `$K(s) = -D(s)/N(s)$`. Solo valen los que caen sobre el LDR, es decir, aquellos con K > 0.
5. **Cruce con el eje imaginario.** Marca la ganancia crítica a partir de la cual el sistema se vuelve inestable. Se calcula con el criterio de Routh o sustituyendo `$s = j\omega$`.

En el simulador puedes mover los polos y el cero y ver cómo cambia cada regla:

<div data-widget="p5-ldr-reglas"></div>

Hay dos casos que conviene reconocer a simple vista, porque aparecen constantemente:

- **Planta de primer orden**, `$G = K_G/(\tau s + 1)$`. Tiene un único polo, que se mueve por el eje real hacia la izquierda según `$s = -(1 + K_G K)/\tau$`. Por tanto no hay oscilación ni tiempo de pico, y tₛ solo puede disminuir al aumentar K.
- **Planta con un polo en el origen y otro en `$-a$`**, que es el motor visto en posición. Los dos polos salen por el eje real, se encuentran en `$-a/2$` (la ganancia crítica) y a partir de ahí se separan en vertical sobre la recta `$\operatorname{Re} = -a/2$`. En esa zona `$t_s = 2\pi/a$` es **constante**: solo cambian tₚ, que disminuye, y Mₚ, que aumenta.

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"s","alto":300,"titulo":"G(s)=1/(s(s+10)): se juntan en −5 (K=25) y suben en vertical","num":[1],"den":[1,10,0],"Kmax":120,"marcas":[{"K":16,"txt":"K=16 · −2","c":"#2e8b57"},{"K":25,"txt":"K=25 · −5","c":"#e67e22"},{"K":50,"txt":"K=50 · −5+5i","c":"#1c4fd9"}]}'></div>

## 4. Las cuatro plantas de la práctica

En todos los apartados se usa un regulador proporcional `$K_F$` con realimentación unitaria. La planta de velocidad es `$G_v = 0{,}3/(0{,}03s+1)$` y la de posición `$G_p = 4/(s(0{,}03s+1))$`. Los equivalentes discretos se obtienen con ZOH y `$T = 5$` ms, mediante `c2d(G,T,'zoh')`.

| Sistema | Rango de estabilidad | `$t_s = 600$` ms | `$t_s = 75$` ms | `$t_p = 195$` ms | `$t_p = 90$` ms |
|---|---|---|---|---|---|
| 2.1 Velocidad, continuo | todo `$K_F > 0$` | `---` | 0,8555 | no hay `$t_p$` | no hay `$t_p$` |
| 2.2 Velocidad, discreto | `$K_F < 40{,}09$` | 39,53 (polo negativo) | 0,7696 | no hay `$t_p$` | no hay `$t_p$` |
| 2.3 Posición, continuo | todo `$K_F > 0$` | 1,103 | `---` | 4,030 (`$M_p$ = 3,9 %`) | 11,22 (`$M_p$ = 22,3 %`) |
| 2.4 Posición, discreto | `$K_F < 102{,}9$` | 1,089 | `---` | 3,872 (`$M_p$ ≈ 4,4 %`) | 10,84 (`$M_p$ ≈ 26,5 %`) |

A continuación se explica cómo sale cada fila.

**2.1 Velocidad, continuo.** El único polo de lazo cerrado es `$s = -(1 + 0{,}3K_F)/0{,}03$`, y como `$t_s = \pi/\sigma$`, la condición es `$1 + 0{,}3K_F = \pi\cdot 0{,}03/t_s$`. Para 600 ms saldría un `$K_F$` negativo: el sistema en lazo abierto ya tiene `$t_s = 94$` ms, y con K > 0 el polo solo puede ir más a la izquierda, es decir, hacia tiempos más cortos. Para 75 ms sí hay solución: `$K_F = (1{,}2566 - 1)/0{,}3 = 0{,}8555$`.

**2.2 Velocidad, discreto.** El equivalente es `$B_0G_v = b/(z-a)$`, con `$a = e^{-T/\tau} = 0{,}8465$` y `$b = 0{,}3(1-a) = 0{,}04606$`. El polo de lazo cerrado es `$z = a - K_F b$`, y sale del círculo unidad al llegar a `$z = -1$`, es decir, para `$K_F = (1+a)/b = 40{,}09$`. Para 600 ms se tiene `$k_s = 120$` y `$\lvert p\rvert = 0{,}9742$`, que es mayor que `$a$`; como el polo parte de `$a$` y solo se mueve hacia la izquierda, esa condición solo se alcanza con el polo en `$z = -0{,}9742$`, lo que da `$K_F = 39{,}53$`. Para 75 ms se tiene `$k_s = 15$` y `$\lvert p\rvert = 0{,}8111 < a$`, de modo que `$K_F = (a - 0{,}8111)/b = 0{,}7696$`.

**2.3 Posición, continuo.** La ecuación característica es `$s^2 + 33{,}3s + 133{,}3K_F = 0$`. El punto de ruptura está en `$-16{,}67$`, con `$K_F = 2{,}083$`. Para ganancias menores los polos son reales, y para mayores son complejos, `$-16{,}67 \pm j\omega$`, con `$\omega^2 = 133{,}3K_F - 277{,}8$`. Como el par complejo tiene un tₛ fijo de 188 ms, los 75 ms no se pueden alcanzar. En cambio, 600 ms sí, con el polo real lento en `$-5{,}24$` (`$K_F = 1{,}103$`). Los tiempos de pico se obtienen de `$K_F = (\omega^2 + \sigma^2)/133{,}3$`.

**2.4 Posición, discreto.** El equivalente tiene un cero y un polo en `$z = 1$`, así que el LDR parte de `$z = 1$` y de `$z = a$`. Para 600 ms hay dos soluciones: `$K_F = 1{,}089$`, con polos reales, y `$K_F = 68{,}7$`, con un par complejo de módulo 0,9742. En la práctica se toma la primera. Para 75 ms no hay solución, porque el par complejo no llega tan adentro del círculo unidad.

El siguiente simulador reúne los cuatro sistemas. Puedes pinchar sobre el LDR (coloca el polo de lazo cerrado más cercano al clic) o usar los botones de cada especificación, y ver el efecto sobre la respuesta al escalón:

<div data-widget="p5-ldr-practica"></div>

<div class="trap">

**Error en régimen permanente.** En velocidad la planta es de tipo 0 y el error ante escalón vale `$1/(1 + 0{,}3K_F)$`: un 79,6 % con K = 0,86 y un 7,8 % con K = 39,5. En posición la planta es de tipo 1 y el error ante escalón es 0. Es lo que se anota en la fila «Error en RP» de las tablas.

</div>

## 5. La prueba: seis tipos de pregunta

Los ejercicios de la prueba son muy parecidos entre sí: cambian los números, pero la herramienta es siempre el LDR. El archivo [`SC_P5_prueba.m`](/subjects/sistemas-control/docs/SC_P5_prueba.m) resuelve los seis con Matlab.

### 5.1 Un primer orden: ¿qué tₛ se puede conseguir?

Se da `$G(s) = 500/(0{,}2s+1)$`, con `$F = K$`, `$H = 1$` y `$L(0{,}05) \approx -3$`, y se pregunta por `$t_s = 1$` s.

El polo de lazo cerrado parte de `$-5$`, donde tₛ ya vale `$3\cdot 0{,}2 = 0{,}6$` s, y al aumentar K solo se desplaza hacia la izquierda. Conseguir 1 s exigiría un polo en `$-3$`, que queda a la derecha del punto de partida, así que no existe ningún K > 0 que lo logre. La respuesta correcta es que **no hay ningún valor de K > 0 para el que `$t_s = 1$` s**. Además, como el polo siempre es real, tampoco existe tiempo de pico, lo que descarta las opciones sobre tₚ.

<div class="trap">

**Error típico.** Calcular `$K = (t_{s0}/t_s)/K_0$` olvidando el «−1» de la expresión `$1 + K_0K$`. Sale un K pequeño que parece razonable pero no cumple nada.

</div>

### 5.2 Leer el LDR y los comandos de Matlab (discreto)

Los comandos son `bg=tf([24.39],[1 -0.9512],0.01)` y `ca=series(bg,tf(1,[1 0],0.01))`. La segunda línea añade un polo en 0 porque la realimentación es `$H(z) = z^{-1}$`. Al pinchar sobre el LDR, Matlab indica `Gain: 0.0186` y `Pole: 0.476 + 0.476i`. Para interpretarlo hay que tener presente que:

- El LDR muestra los polos del **sistema de control**, no los de la planta. La planta `$B_0G(z)$` es de primer orden y solo tiene un polo.
- La ecuación característica es `$z^2 - 0{,}9512z + 24{,}39K = 0$`. La suma de sus raíces es 0,9512, lo que da una parte real de 0,476, y el producto es `$24{,}39\cdot 0{,}0186 = 0{,}4537$`, de donde la parte imaginaria es `$\sqrt{0{,}4537 - 0{,}476^2} = 0{,}477$`.
- Un par complejo siempre se expresa con ±.

Por tanto, la respuesta es: *el sistema de control tiene un par de polos en `$z = 0{,}476 \pm j0{,}476$`, respectivamente, para un valor de K = 18,6·10⁻³.*

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":330,"R":1.15,"titulo":"Root Locus de ca(z) = 24.39/(z(z−0.9512))","num":[24.39],"den":[1,-0.9512,0],"Kmax":0.04,"marcas":[{"K":0.0186,"txt":"K = 0.0186 · 0.476±j0.477","c":"#1c4fd9"}]}'></div>

### 5.3 Justificar cómo cambia la respuesta al variar K

El enunciado describe un lazo canónico de orden 2 con una planta de polos en 0 y en `$-a$`, `F = K` y `H = 1`. Una respuesta completa recorre los valores de K en orden:

1. **K = 0.** Los polos de lazo cerrado son los de la planta. El polo del origen está en el límite de estabilidad, así que el sistema es marginalmente estable, no inestable. Para cualquier `$K > 0$` el sistema es estable.
2. **K pequeña.** Hay dos polos reales distintos, y el más cercano al origen domina. La respuesta es sobreamortiguada y solo tiene tiempo de establecimiento.
3. **K crítica** (`$K = a^2/4$`). Los polos se juntan en `$-a/2$`: es el caso críticamente amortiguado, que también presenta solo tₛ.
4. **K mayor que la crítica.** Aparece un par complejo `$-a/2 \pm j\omega$` y la respuesta es subamortiguada. La parte real es constante, así que **tₛ no cambia**. En cambio `$\omega$` crece, de modo que **`$t_p = \pi/\omega$` disminuye**; el periodo de oscilación, `$2\pi/\omega$`, es **el doble de tₚ**; y el **sobreimpulso aumenta**, porque `$e^{-\pi\sigma/\omega}$` crece al hacerse menor el cociente `$\sigma/\omega$`.

<div class="trap">

**Por qué se pierde nota.** Afirmar que con K = 0 el sistema «es inestable porque un polo está en el origen». El polo está sobre el eje imaginario, no a su derecha, y por eso el sistema es solo marginalmente estable. Es el fallo de la respuesta de ejemplo que obtuvo 0,85 sobre 1.

</div>

### 5.4 Ganancia para un tiempo de pico (LDR continuo)

Se muestra el LDR de `$G = 1/(s(s+10))$` con varios puntos marcados, y se pide la ganancia para `$t_p = 628$` ms. De `$\omega = \pi/0{,}628 = 5$` rad/s se deduce que hay que localizar el punto con parte imaginaria 5, que es `$-5 + 5i$`, y que corresponde a **K = 50** (en general `$K = \omega^2 + a^2/4 = 25 + 25$`). Los puntos del eje real (K = 16 y K = 24) no tienen parte imaginaria y por tanto no dan tiempo de pico. El punto de parte imaginaria 2 (K = 29) daría `$t_p = 1{,}57$` s.

### 5.5 Ganancia para un tiempo de establecimiento (LDR discreto)

La planta es `$B_0G_p(z) = 0{,}0266(z + 0{,}8467)/((z-1)(z-0{,}6065))$`, con `$T = 0{,}1$` s, y se pide el valor de K para `$t_s = 2{,}7$` s. Los pasos son:

1. Se calcula `$k_s = t_s/T = 27$`.
2. El polo dominante debe tener módulo `$\lvert p\rvert = e^{-\pi/27} = 0{,}890$`, de modo que hay que buscar en el LDR un polo con ese módulo.
3. Entre las opciones marcadas, `$0{,}696 + 0{,}55i$` tiene módulo 0,887 y corresponde a K = 8,02 V/rad, así que es la correcta. El polo real 0,9 (K = 633 mV/rad) tiene módulo 0,9, al que le corresponde `$k_s = 30$`, es decir, `$t_s = 3$` s. El punto 0,791 es el punto de ruptura (K = 884 mV/rad). Y `$0{,}572 - 0{,}819i$` tiene módulo 0,999, casi en el límite de estabilidad. (Existe además un polo real de módulo 0,89, con K ≈ 0,67 V/rad, pero no figura entre las opciones.)
4. Con la fórmula del módulo, que usa el término independiente de la ecuación característica, se obtiene `$K = (\lvert p\rvert^2 - a)/(n_1 c) = (0{,}7925 - 0{,}6065)/(0{,}0266\cdot 0{,}8467) = 8{,}2$` V/rad, coherente con el valor leído en el LDR.

<div class="trap">

**El fallo de la captura.** Se eligió 633 mV/rad porque es el único punto sobre el eje real y parece un polo dominante «tranquilo», pero su módulo es 0,9 y no 0,89. Además, conviene vigilar las **unidades**: V/rad frente a mV/rad.

</div>

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":340,"vista":{"x":0.6,"y":0,"R":1.1},"titulo":"LDR de B₀Gp(z) con la circunferencia de tₛ = 2,7 s","num":[0.0266,0.02255],"den":[1,-1.6065,0.6065],"Kmax":20,"guias":[{"tipo":"c","r":0.8902,"txt":"|z| = 0.890 (tₛ = 2.7 s)"}],"marcas":[{"K":0.633,"txt":"K=0.633 · 0.9","c":"#7f8c8d"},{"K":0.884,"txt":"K=0.884 · 0.791","c":"#e67e22"},{"K":8.02,"txt":"K=8.02 · 0.696+0.55i","c":"#2e8b57"},{"K":17.4,"txt":"K=17.4","c":"#c0392b"}]}'></div>

### 5.6 De tₛ al polo (arrastrar etiquetas)

Se da `$G(s) = 500/(0{,}5s+1)$`, con etiquetas de 375, 500 y 750 ms, y `$L(0{,}05) \approx -3$`. Como `$\sigma = 3/t_s$`, los polos deben estar en `$s = -8$`, `$s = -6$` y `$s = -4$`, respectivamente: hay que arrastrar cada círculo diana a su posición. La regla que lo resume es que **a menor tiempo, más a la izquierda**. Recuerda que el polo de partida (K = 0) está en `$s = -2$`, con `$t_s = 1{,}5$` s.

## 6. Resumen para repasar antes de la prueba

- Pinchar en el LDR da un **polo de lazo cerrado** (no de la planta) para esa K.
- tₛ equivale a una recta vertical en s y a una circunferencia en z. tₚ equivale a una parte imaginaria `$\pi/t_p$` en s y a un ángulo `$\pi/k_p$` en z.
- Un polo real implica que no hay tₚ ni Mₚ.
- En un primer orden continuo el polo solo se mueve hacia la izquierda, así que con K > 0 no se puede ralentizar el sistema.
- En discreto la ganancia está acotada, y un polo real negativo da una respuesta que alterna de signo.
- En un orden 2 con un polo en el origen, tₛ es constante en la zona oscilante.
- Revisa siempre las unidades y el signo de los polos.
