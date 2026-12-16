---
title: "Práctica 5: lugar de las raíces (conceptos y guía de la prueba)"
asignatura: sistemas-control
tipo: ejercicio
tema: "Laboratorio · Práctica 5"
orden: 6056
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

**Dos casos especiales que conviene tener presentes.** Un punto del eje real con el módulo pedido también cumple tₛ, pero un polo real no tiene tiempo de pico, así que no sirve para una especificación de tₚ. Y en discreto, un polo real **negativo** con el módulo pedido da el tₛ correcto, pero la respuesta alterna de signo en cada muestra (su ángulo es π, es decir, kₚ = 1).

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
| 2.3 Posición, continuo | todo `$K_F > 0$` | 1,103 | `---` | 4,030 (`$M_p = 3{,}9\,\%$`) | 11,22 (`$M_p = 22{,}3\,\%$`) |
| 2.4 Posición, discreto | `$K_F < 102{,}9$` | 1,089 | `---` | 3,872 (`$M_p \approx 4{,}4\,\%$`) | 10,84 (`$M_p \approx 26{,}5\,\%$`) |

A continuación se explica cómo sale cada fila.

**2.1 Velocidad, continuo.** El único polo de lazo cerrado es `$s = -(1 + 0{,}3K_F)/0{,}03$`, y como `$t_s = \pi/\sigma$`, la condición es `$1 + 0{,}3K_F = \pi\cdot 0{,}03/t_s$`. Para 600 ms saldría un `$K_F$` negativo: el sistema en lazo abierto ya tiene `$t_s = 94$` ms, y con K > 0 el polo solo puede ir más a la izquierda, es decir, hacia tiempos más cortos. Para 75 ms sí hay solución: `$K_F = (1{,}2566 - 1)/0{,}3 = 0{,}8555$`.

**2.2 Velocidad, discreto.** El equivalente es `$B_0G_v = b/(z-a)$`, con `$a = e^{-T/\tau} = 0{,}8465$` y `$b = 0{,}3(1-a) = 0{,}04606$`. El polo de lazo cerrado es `$z = a - K_F b$`, y sale del círculo unidad al llegar a `$z = -1$`, es decir, para `$K_F = (1+a)/b = 40{,}09$`. Para 600 ms se tiene `$k_s = 120$` y `$\lvert p\rvert = 0{,}9742$`, que es mayor que `$a$`; como el polo parte de `$a$` y solo se mueve hacia la izquierda, esa condición solo se alcanza con el polo en `$z = -0{,}9742$`, lo que da `$K_F = 39{,}53$`. Para 75 ms se tiene `$k_s = 15$` y `$\lvert p\rvert = 0{,}8111 < a$`, de modo que `$K_F = (a - 0{,}8111)/b = 0{,}7696$`.

**2.3 Posición, continuo.** La ecuación característica es `$s^2 + 33{,}3s + 133{,}3K_F = 0$`. El punto de ruptura está en `$-16{,}67$`, con `$K_F = 2{,}083$`. Para ganancias menores los polos son reales, y para mayores son complejos, `$-16{,}67 \pm j\omega$`, con `$\omega^2 = 133{,}3K_F - 277{,}8$`. Como el par complejo tiene un tₛ fijo de 188 ms, los 75 ms no se pueden alcanzar. En cambio, 600 ms sí, con el polo real lento en `$-5{,}24$` (`$K_F = 1{,}103$`). Los tiempos de pico se obtienen de `$K_F = (\omega^2 + \sigma^2)/133{,}3$`.

**2.4 Posición, discreto.** El equivalente tiene un cero y un polo en `$z = 1$`, así que el LDR parte de `$z = 1$` y de `$z = a$`. Para 600 ms hay dos soluciones: `$K_F = 1{,}089$`, con polos reales, y `$K_F = 68{,}7$`, con un par complejo de módulo 0,9742. En la práctica se toma la primera. Para 75 ms no hay solución, porque el par complejo no llega tan adentro del círculo unidad.

El siguiente simulador reúne los cuatro sistemas. Puedes pinchar sobre el LDR (coloca el polo de lazo cerrado más cercano al clic) o usar los botones de cada especificación, y ver el efecto sobre la respuesta al escalón:

<div data-widget="p5-ldr-practica"></div>

**Error en régimen permanente.** En velocidad la planta es de tipo 0 y el error ante escalón vale `$1/(1 + 0{,}3K_F)$`: un 79,6 % con K = 0,86 y un 7,8 % con K = 39,5. En posición la planta es de tipo 1 y el error ante escalón es 0. Es lo que se anota en la fila «Error en RP» de las tablas.

## 5. La prueba: tipos de pregunta

Los ejercicios de la prueba se repiten con distintos números, y casi todos caen en uno de seis tipos. Para cada uno se explica el método, el atajo que permite resolverlo con la menor cantidad de cuentas y se resuelven ejemplos reales. El archivo [`SC_P5_prueba.m`](/subjects/sistemas-control/docs/SC_P5_prueba.m) resuelve todos los ejemplos con Matlab.

La idea común a todos es la de la sección 2: **traducir la especificación (tₛ, tₚ) a una región del plano y buscar su corte con el LDR**. Cambia solo qué te dan y qué te piden.

### 5.1 Elegir la ganancia de una viñeta en un LDR marcado

Te dan un LDR con varias viñetas (ganancia y polo) y un tₛ o tₚ; hay que decir cuál es la ganancia, o que ninguna sirve.

**Método.** Convierte la especificación en el polo (σ = π/tₛ en continuo, módulo e^(−π/kₛ) en discreto, parte imaginaria π/tₚ para el pico) y **busca la viñeta cuyo polo coincide**. La ganancia es la que figura en esa viñeta. Si ninguna coincide, la respuesta es «no hay viñeta con la ganancia solicitada».

**Atajo.** No hace falta calcular K: basta calcular el polo pedido y compararlo con los polos escritos en las viñetas.

**Ejemplo A: tₛ ≈ 304 ms en un sistema de primer orden.**

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"s","alto":230,"titulo":"G(s)=500/(0.2s+1) con las viñetas del enunciado y la recta de tₛ = 304 ms","num":[2500],"den":[1,5],"Kmax":0.0045,"xmax":17,"ymax":1,"guias":[{"tipo":"v","x":-10.33,"txt":"σ = π/0,304 = 10,3"}],"marcas":[{"K":0.0004,"txt":"K=0,0004 · −6","c":"#7f8c8d"},{"K":0.00212,"txt":"K=0,00212 · −10,3","c":"#2e8b57"},{"K":0.00369,"txt":"K=0,00369 · −14,2","c":"#7f8c8d"}]}'></div>

`$G(s) = 500/(0{,}2s+1)$`, `$H = 1$`. Con `$t_s = \pi/\sigma$`: `$\sigma = \pi/0{,}304 = 10{,}3$`. La viñeta con polo −10,3 es la de ganancia 0,00212, luego la respuesta es **2,12 mV/rpm**. (Las otras viñetas, con polos −6 y −14,2, corresponden a otros tₛ; las unidades son V/rpm porque la planta es rpm/V.) Comprobación: `$K = (\sigma\tau - 1)/500 = (10{,}33\cdot 0{,}2 - 1)/500 = 2{,}13\cdot 10^{-3}$`.

**Ejemplo B: tₚ = 628 ms (continuo, polos en 0 y −10).** `$\omega = \pi/0{,}628 = 5$` rad/s: el punto con parte imaginaria 5 es `$-5 + 5i$`, con **K = 50** (en general `$K = \omega^2 + a^2/4 = 25 + 25$`). Los puntos del eje real (K = 16 y K = 24) no tienen parte imaginaria, y el punto de parte imaginaria 2 (K = 29) daría `$t_p = 1{,}57$` s.

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"s","alto":300,"titulo":"G(s)=1/(s(s+10)): se juntan en −5 (K=25) y suben en vertical","num":[1],"den":[1,10,0],"Kmax":120,"marcas":[{"K":16,"txt":"K=16 · −2","c":"#2e8b57"},{"K":25,"txt":"K=25 · −5","c":"#e67e22"},{"K":50,"txt":"K=50 · −5+5i","c":"#1c4fd9"}]}'></div>

**Ejemplo C: tₛ = 2,7 s (discreto).** `$B_0G_p(z) = 0{,}0266(z + 0{,}8467)/((z-1)(z-0{,}6065))$`, `$T = 0{,}1$` s.

1. `$k_s = t_s/T = 27$`, luego `$\lvert p\rvert = e^{-\pi/27} = 0{,}890$`.
2. Entre las viñetas, `$0{,}696 + 0{,}55i$` tiene módulo 0,887 y K = 8,02 V/rad: es la respuesta. Las demás tienen otro módulo: 0,9 (K = 633 mV/rad, que corresponde a `$k_s = 30$`, es decir, 3 s), 0,791 (punto de ruptura, K = 884 mV/rad) y `$0{,}572 - 0{,}819i$` (módulo 0,999, casi en el límite de estabilidad).
3. Con la fórmula del módulo (el término independiente de la ecuación característica, `$\lvert p\rvert^2 = a + K n_1 c$`): `$K = (\lvert p\rvert^2 - a)/(n_1 c) = (0{,}7925 - 0{,}6065)/(0{,}0266\cdot 0{,}8467) = 8{,}2$` V/rad, coherente con el valor de la viñeta.

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":340,"vista":{"x":0.6,"y":0,"R":1.1},"titulo":"LDR de B₀Gp(z) con la circunferencia de tₛ = 2,7 s","num":[0.0266,0.02255],"den":[1,-1.6065,0.6065],"Kmax":20,"guias":[{"tipo":"c","r":0.8902,"txt":"|z| = 0.890 (tₛ = 2.7 s)"}],"marcas":[{"K":0.633,"txt":"K=0.633 · 0.9","c":"#7f8c8d"},{"K":0.884,"txt":"K=0.884 · 0.791","c":"#e67e22"},{"K":8.02,"txt":"K=8.02 · 0.696+0.55i","c":"#2e8b57"},{"K":17.4,"txt":"K=17.4","c":"#c0392b"}]}'></div>

### 5.2 Colocar etiquetas de tiempo en el LDR (arrastrar)

Te dan etiquetas (tiempos o tipos de amortiguamiento) y hay que arrastrarlas a la posición correcta del plano.

**En continuo** (`$G(s) = 500/(0{,}5s+1)$`, etiquetas 375, 500 y 750 ms, `$L(0{,}05) \approx -3$`): `$\sigma = 3/t_s$` da 8, 6 y 4, así que los polos están en `$s = -8$`, `$-6$` y `$-4$`. La regla es **a menor tiempo, más a la izquierda**. El polo de partida (K = 0) está en `$s = -2$`, con `$t_s = 1{,}5$` s.

**Practica el arrastre.** Coloca cada ficha en su sitio del LDR; el punto se ajusta a la curva y muestra su K, sus polos y su tₛ. Con «Comprobar» ves qué has acertado.

<div data-widget="p5-colocar"></div>

**En discreto, con zoom.**

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":380,"vista":{"x":0.95,"y":0,"R":0.4},"titulo":"B₀G(z) con zoom: crítico, sobreamortiguado y subamortiguado (mismo tₛ = 2,5 s) y oscilación permanente","num":[0.0012,0.0011802],"den":[1,-1.9512,0.9512],"Kmax":43.4,"marcas":[{"K":0.25325535951021827,"txt":"crítico","c":"#e67e22"},{"K":0.19171965361696675,"txt":"sobreamortiguado","c":"#2e8b57","dy":14},{"K":20.318977109339986,"txt":"subamortiguado","c":"#1c4fd9"},{"K":41.34892391120145,"txt":"oscilación permanente","c":"#c0392b"}]}'></div>

Planta `$B_0G(z) = 0{,}0012(z + 0{,}9835)/((z-1)(z-0{,}9512))$`, `$T = 10$` ms. Al subir K, los polos reales (z = 1 y z = 0,9512) se acercan, se juntan en el **punto de ruptura** y se separan en una **rama compleja** que sube hasta cortar el círculo unidad. Cada etiqueta tiene su sitio:

- **Amortiguamiento crítico:** el punto de ruptura, `$z = -c + \sqrt{(c+1)(c+a)} = 0{,}9754$`. Es el **tₛ mínimo** posible.
- **Sobreamortiguado:** polos reales, en el eje real a la **derecha** del punto de ruptura (entre 0,9754 y 1): el polo lento sale de z = 1.
- **Subamortiguado:** polos complejos, en la **rama compleja dentro del círculo unidad**. Su módulo crece desde el del punto de ruptura hasta 1.
- **Oscilación permanente:** `$\lvert p\rvert = 1$`, donde la rama compleja **corta el círculo unidad** (en este caso en `$0{,}951 \pm j0{,}31$`, con K = 41,3).

**Atajo.** El tₛ crece al alejarse del punto de ruptura, tanto por el eje real como por la rama compleja. Por eso la etiqueta de menor tiempo es siempre la de amortiguamiento crítico, y la palabra «sobre» o «sub» indica por qué camino ir. Si hace falta ubicar con precisión, el tiempo da el módulo `$e^{-\pi/k_s}$` y el radio de la circunferencia que corta la rama.

### 5.3 Contar cuántos valores de K cumplen una especificación

Te dan un LDR sencillo y preguntan cuántos valores de K>0 dan un tₛ o un tₚ concretos.

**Método.** Dibuja la región de la especificación (recta vertical, circunferencia, horizontal o rayo) y cuenta los cortes con el LDR (en el semiplano superior para los pares complejos; por simetría cuenta un valor de K por cada polo o par).

**Ejemplo: discreto con un polo en z = 0,95.**

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":270,"R":1.1,"titulo":"Polo en z = 0,95: las circunferencias de tₛ = 30 y tₛ = 10 cortan el eje real en ±r","num":[1],"den":[1,-0.95],"Kmax":2,"guias":[{"tipo":"c","r":0.9006,"txt":"kₛ=30","c":"#c0392b"},{"tipo":"c","r":0.7304,"txt":"kₛ=10","c":"#e67e22"}]}'></div>

El LDR es el eje real desde 0,95 hacia −1 (el polo es `$z = 0{,}95 - Kb$`). Una circunferencia de radio `$r = e^{-\pi/k_s}$` corta el eje real en `$+r$` y `$-r$`:

- **tₛ de 30:** `$r = e^{-\pi/30} = 0{,}901 < 0{,}95$`, caen los dos cortes: **2** valores.
- **tₛ de 10:** `$r = 0{,}730 < 0{,}95$`: también **2** valores.
- **tₚ de 30 y de 10:** un rayo con ángulo `$\pi/k_p$` no corta el eje real salvo en 0 y en π (que sería `$k_p = 1$`): **0** valores.

**Atajo.** Para tₛ, compara `$r$` con el polo de la cadena abierta: si `$r <$` polo, hay 2 valores (±r); si `$r >$` polo, solo vale `$-r$`: 1 valor. Y si el LDR no tiene parte imaginaria, **no hay tₚ**.

**Ejemplo: continuo con polos en 0 y −10.**

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"s","alto":320,"titulo":"Polos en 0 y −10: rectas de tₛ (verticales) y de tₚ (horizontales)","num":[1],"den":[1,10,0],"Kmax":140,"xmax":14,"ymax":12,"guias":[{"tipo":"v","x":-10.47,"txt":"tₛ = 300 ms","c":"#c0392b"},{"tipo":"v","x":-6.28,"txt":"tₛ = 500 ms","c":"#e67e22"},{"tipo":"h","y":10.47,"txt":"tₚ = 300 ms","c":"#1c4fd9"},{"tipo":"h","y":6.28,"txt":"tₚ = 500 ms","c":"#2e8b57"}]}'></div>

Los polos salen por el eje real, se juntan en −5 y suben por la recta vertical `$\operatorname{Re} = -5$`.

- **tₛ de 300 ms y de 500 ms:** `$\sigma = \pi/t_s = 10{,}5$` y `$6{,}3$`, ambos mayores que 5: la recta queda a la izquierda de la rama vertical y **no la corta**. El único tₛ posible de la rama vertical es `$\pi/5 = 628$` ms, fijo. **0** valores en ambos casos.
- **tₚ de 300 ms y de 500 ms:** `$\omega = 10{,}5$` y `$6{,}3$`. La rama vertical sube indefinidamente, así que cada recta horizontal la corta **una vez**: `$K = \omega^2 + 25 = 134{,}7$` y `$64{,}5$`. **1** valor en cada caso.

**Atajo.** En un LDR con rama vertical en `$-a/2$`, compara tₛ con `$2\pi/a$` (aquí 628 ms): por debajo no hay solución y por encima hay una (el polo lento). Para tₚ siempre hay una.

### 5.4 Justificar cómo cambia la respuesta al variar K

Se pide razonar cómo cambian tₚ (o el periodo de oscilación), el sobreimpulso y tₛ cuando K va de 0 a infinito. **Método:** seguir el LDR y describir cada tramo. Las respuestas modelo siguen un orden: K = 0, K pequeña, K crítica, K grande.

**Ejemplo: orden 2 continuo (planta con polos en 0 y −a).**

1. **K = 0.** Los polos son los de la planta; el del origen está en el límite de estabilidad (el sistema es marginalmente estable). Para cualquier `$K > 0$` es estable.
2. **K pequeña.** Dos polos reales distintos; el más cercano al origen domina. Sobreamortiguado: solo `$t_s$`.
3. **K crítica** (`$K = a^2/4$`). Polo doble en `$-a/2$`: críticamente amortiguado, solo `$t_s$`.
4. **K mayor.** Par complejo `$-a/2 \pm j\omega$`, subamortiguado. La parte real es constante: **`$t_s$` no cambia**. `$\omega$` crece, luego **`$t_p = \pi/\omega$` disminuye**; el periodo de oscilación `$2\pi/\omega$` es **el doble de `$t_p$`**; y el **sobreimpulso aumenta** (`$e^{-\pi\sigma/\omega}$`).

**Ejemplo: orden 1 discreto.**

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":230,"R":1.15,"titulo":"B₀G(z)=b/(z−a): el polo recorre el eje real desde a hasta −1","num":[0.3935],"den":[1,-0.6065],"Kmax":4.16,"marcas":[{"K":0.8,"txt":"K<a/b: real positivo","c":"#2e8b57"},{"K":1.541,"txt":"K=a/b: origen","c":"#e67e22"},{"K":3,"txt":"K>a/b: negativo","c":"#c0392b"}]}'></div>

La planta es `$B_0G(z) = b/(z-a)$` con `$0 < a < 1$` (estable). El único polo de lazo cerrado es `$z = a - Kb$` y solo se mueve **por el eje real hacia la izquierda**:

1. **`$0 < K < a/b$`.** Polo real positivo que se acerca al origen: `$t_s$` **disminuye**, sin oscilación, sin `$t_p$` ni sobreimpulso. En `$K = a/b$` el polo está en el origen: es la respuesta más rápida (un periodo de muestreo).
2. **`$a/b < K < (1+a)/b$`.** Polo real **negativo**: la respuesta alterna de signo (periodo de oscilación `$2T = 200$` ms con `$T = 100$` ms), con `$t_p = T$`. El sobreimpulso es `$\lvert p\rvert\cdot 100\,\%$`, así que **aumenta** con K; `$\lvert p\rvert$` crece, luego `$t_s$` **vuelve a aumentar**.
3. **`$K > (1+a)/b$`.** `$\lvert p\rvert > 1$`: inestable.

**Atajo.** Un sistema de orden 1 solo tiene un polo, y no puede haber par complejo. Las tres zonas son «real positivo», «real negativo» y «fuera del círculo unidad». Al contrario que en el orden 2 continuo, aquí `$t_s$` no es constante.

### 5.5 Calcular K sin LDR (primer orden y discreto sin oscilación)

**Primer orden continuo.** `$G(s) = 500/(0{,}2s+1)$`, `$F = K$`, `$H = 1$`, `$L(0{,}05) \approx -3$`, y se pregunta por `$t_s = 1$` s. El polo parte de `$-5$`, donde `$t_s$` ya vale `$3\cdot 0{,}2 = 0{,}6$` s, y solo se mueve a la izquierda. Pedir 1 s exige un polo en `$-3$`, a la *derecha* del de partida: **no hay ningún valor de K > 0** con `$t_s = 1$` s. Como el polo siempre es real, tampoco existe `$t_p$`. **Atajo:** compara el tₛ pedido con el de lazo abierto (`$3\tau$`): con K > 0 solo se puede acelerar.

**Discreto sin oscilación.**

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":330,"vista":{"x":0.97,"y":0,"R":0.05},"titulo":"B₀G(z) = 0,012(z+0,9835)/((z−1)(z−0,9512)): tₛ de 200 muestras sin oscilación","num":[0.012,0.011802],"den":[1,-1.9512,0.9512],"Kmax":0.076,"guias":[{"tipo":"c","r":0.98441,"txt":"|z| = 0,98441"}],"marcas":[{"K":0.021920832001704492,"txt":"K=0,0219","c":"#2e8b57"},{"K":0.025325535951021824,"txt":"ruptura","c":"#e67e22","dy":14}]}'></div>

`$B_0G(z) = 0{,}012(z + 0{,}9835)/((z-1)(z-0{,}9512))$`, intervalo de establecimiento de 200 (periodos de muestreo), sin oscilación.

1. **El módulo del polo.** `$k_s = 200$`, luego `$\lvert p\rvert = e^{-\pi/200} = 0{,}98441$`. Sin oscilación ⇒ polos reales ⇒ el polo dominante es real y vale `$z = 0{,}98441$`.
2. **Comprobar que existe.** El tₛ mínimo (amortiguamiento crítico) corresponde a `$k_s = 127$` (punto de ruptura `$z = 0{,}9754$`). Como 200 es mayor, estamos en el tramo real, a la derecha del punto de ruptura.
3. **La ganancia.** Se impone que `$z = 0{,}98441$` sea raíz de `$(z-1)(z-0{,}9512) + K\cdot 0{,}012(z + 0{,}9835) = 0$`:

<p class="eq" data-tex>K = -\frac{(z-1)(z-0{,}9512)}{0{,}012\,(z+0{,}9835)} = -\frac{(-0{,}01559)(0{,}03321)}{0{,}012\cdot 1{,}96791} = 0{,}02192</p>

En milis, **21,92·10³** (es decir, 21,92 mV/º). La planta está en º/V y `$H = 1$` (º/º), así que las unidades de K son **V/º**.

**Atajo.** No hay que resolver la ecuación de segundo grado: como se conoce una raíz, basta sustituirla en la ecuación característica y despejar K. Con la planta de la práctica (primer orden, `$z = a - Kb$`) es aún más corto: `$K = (a - r)/b$`.

### 5.6 Leer el LDR y los comandos de Matlab (discreto)

Los comandos son `bg=tf([24.39],[1 -0.9512],0.01)` y `ca=series(bg,tf(1,[1 0],0.01))`. La segunda línea añade un polo en 0 porque la realimentación es `$H(z) = z^{-1}$`. Al pinchar sobre el LDR, Matlab indica `Gain: 0.0186` y `Pole: 0.476 + 0.476i`.

- El LDR muestra los polos del **sistema de control**, no los de la planta. La planta `$B_0G(z)$` es de primer orden y solo tiene un polo.
- La ecuación característica es `$z^2 - 0{,}9512z + 24{,}39K = 0$`. La suma de sus raíces es 0,9512, lo que da una parte real de 0,476, y el producto es `$24{,}39\cdot 0{,}0186 = 0{,}4537$`, de donde la parte imaginaria es `$\sqrt{0{,}4537 - 0{,}476^2} = 0{,}477$`.
- Un par complejo siempre se expresa con ±.

Respuesta: *el sistema de control tiene un par de polos en `$z = 0{,}476 \pm j0{,}476$`, respectivamente, para un valor de K = 18,6·10⁻³.*

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":330,"R":1.15,"titulo":"Root Locus de ca(z) = 24.39/(z(z−0.9512))","num":[24.39],"den":[1,-0.9512,0],"Kmax":0.04,"marcas":[{"K":0.0186,"txt":"K = 0.0186 · 0.476±j0.477","c":"#1c4fd9"}]}'></div>

## 6. Resumen para repasar antes de la prueba

- Pinchar en el LDR da un **polo de lazo cerrado** (no de la planta) para esa K.
- tₛ equivale a una recta vertical en s y a una circunferencia en z. tₚ equivale a una parte imaginaria `$\pi/t_p$` en s y a un ángulo `$\pi/k_p$` en z.
- Un polo real implica que no hay tₚ ni Mₚ.
- En un primer orden continuo el polo solo se mueve hacia la izquierda, así que con K > 0 no se puede ralentizar el sistema.
- En discreto la ganancia está acotada, y un polo real negativo da una respuesta que alterna de signo.
- En un orden 2 con un polo en el origen, tₛ es constante en la zona oscilante.
- Para elegir una viñeta, convierte la especificación en el polo y compáralo con las viñetas; no hace falta calcular K.
- Para contar valores de K, cuenta los cortes de la recta, circunferencia, horizontal o rayo con el LDR.
- Las unidades de K son las inversas de las de la planta (por ejemplo, planta en º/V ⇒ K en V/º).
