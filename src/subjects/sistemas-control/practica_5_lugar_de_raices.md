---
title: "Práctica 5: lugar de las raíces (conceptos y guía de la prueba)"
asignatura: sistemas-control
tipo: ejercicio
tema: "Laboratorio · Práctica 5"
orden: 56
resumen: "Qué es el lugar de las raíces y cómo se usa en la práctica 5: reglas de construcción, tₛ y tₚ en s y en z, las cuatro plantas con sus ganancias, los tipos de pregunta de la prueba y simuladores interactivos."
keywords: [práctica 5, lugar de las raíces, LDR, rlocus, rlocfind, ganancia, tiempo de establecimiento, tiempo de pico, asíntotas, centroide, punto de ruptura, plano s, plano z, círculo unidad, discreto, ZOH, c2d, prueba, examen, Matlab]
---

La práctica 5 usa una sola herramienta, el **lugar directo de las raíces (LDR)**, para contestar a una pregunta: *¿qué ganancia K tengo que poner para que la respuesta cumpla una especificación?* Todo lo demás (reglas de construcción, tablas, prueba) es una forma de leerlo.

Los comandos de Matlab están en [`SC_P5.m`](/subjects/sistemas-control/docs/SC_P5.m) (la práctica) y [`SC_P5_prueba.m`](/subjects/sistemas-control/docs/SC_P5_prueba.m) (los ejercicios de la prueba). El [test de la prueba](/subjects/sistemas-control/p5-prueba-tipo-test/) repite los tipos de pregunta con datos aleatorios.

## 1. La idea: el LDR es el recorrido de los polos

Con regulador proporcional `$F = K$` y realimentación unitaria, el lazo cerrado tiene como ecuación característica

<p class="eq" data-tex>1 + K\,G(s) = 0 \iff D(s) + K\,N(s) = 0</p>

donde `$G = N/D$`. Para `$K = 0$` las raíces son los **polos de la planta** (las «×»); al subir `$K$` se mueven, y para `$K \to \infty$` acaban en los **ceros** o se van al infinito por las asíntotas. El LDR es el dibujo de todas esas posiciones. Cada punto del dibujo es *un polo de lazo cerrado para una K concreta*: es lo que Matlab muestra al pinchar (`Gain`, `Pole`).

Dos consecuencias que se usan en todas las preguntas:

- **El LDR no dibuja los polos de la planta, sino los del sistema de control.** La planta solo aporta el punto de partida (K = 0).
- **Para una misma K hay tantos polos como el orden de la ecuación característica** (un par complejo se ve como dos puntos simétricos, `$\sigma \pm j\omega$`).

## 2. De la especificación al plano: ts y tp

El criterio de la práctica es `$\lvert \ln 0{,}05\rvert \approx \pi$`. Con él, cada especificación pasa a ser una **región del plano** donde debe estar el polo dominante:

| Especificación | Plano s (continuo) | Plano z (discreto, periodo `$T$`) |
|---|---|---|
| `$t_s$` | `$\sigma = \pi/t_s$`: **recta vertical** `$\operatorname{Re} = -\sigma$` | `$k_s = \lceil t_s/T \rceil$`, `$\lvert p\rvert = e^{-\pi/k_s}$`: **circunferencia** centrada en 0 |
| `$t_p$` | `$\omega = \pi/t_p$`: **rectas horizontales** `$\operatorname{Im} = \pm\omega$` | `$k_p = t_p/T$`, ángulo `$\pi/k_p$`: **rayo** desde el origen |
| `$M_p$` | `$e^{-\pi\sigma/\omega}$` | `$e^{-\pi\,\lvert\ln r\rvert/\varphi}$` (aprox.) |

Más tiempo ⇒ polo más cerca del eje imaginario (s) o del círculo unidad (z). **A menor tₛ, el polo está más a la izquierda / más cerca del origen.** Prueba con el simulador:

<div data-widget="p5-espec"></div>

Y ahora, ¿cómo se lee? Se dibuja el LDR, se dibuja la región, y **K es la ganancia del punto donde se cortan**. Si no se cortan, no existe esa K (en la tabla se marca `---`).

<div class="trap">

**Dos trampas habituales.** (1) Un punto del eje real con el mismo `$\lvert p\rvert$` también cumple `$t_s$`, pero un polo real no tiene `$t_p$`. (2) En discreto, un polo real **negativo** con el módulo pedido da el `$t_s$` correcto, pero la respuesta alterna de signo en cada muestra.

</div>

## 3. Reglas de construcción del LDR

Para `$n$` polos y `$m$` ceros de la cadena abierta (K > 0):

1. **Ramas**: `$n$`, que salen de los polos y acaban en los `$m$` ceros o en el infinito.
2. **Eje real**: un punto pertenece al LDR si **a su derecha hay un número impar** de polos más ceros reales.
3. **Asíntotas**: `$n - m$` rectas con ángulos `$(2q+1)\,180^\circ/(n-m)$`, que parten del centroide `$\sigma_a = (\sum p - \sum z)/(n-m)$`.
4. **Puntos de ruptura**: raíces de `$dK/ds = 0$`, con `$K(s) = -D(s)/N(s)$`; solo valen los que están sobre el LDR (K > 0).
5. **Cruce con el eje imaginario**: la ganancia crítica a partir de la cual el sistema es inestable (criterio de Routh o sustituyendo `$s = j\omega$`).

Cambia polos y ceros y mira qué cambia en cada regla:

<div data-widget="p5-ldr-reglas"></div>

Dos casos que conviene reconocer a simple vista:

- **Planta de primer orden** `$G = K_G/(\tau s + 1)$`: un único polo, que se mueve por el eje real hacia la izquierda, `$s = -(1 + K_G K)/\tau$`. No hay oscilación ni `$t_p$`; `$t_s$` solo puede **disminuir** al subir K.
- **Planta con un polo en el origen y otro en `$-a$`** (el motor visto en posición): los polos salen por el eje real, se juntan en `$-a/2$` (ganancia crítica) y se separan en vertical sobre `$\operatorname{Re} = -a/2$`. Allí `$t_s = 2\pi/a$` es **constante**; solo cambian `$t_p$` (que disminuye) y `$M_p$` (que aumenta).

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"s","alto":300,"titulo":"G(s)=1/(s(s+10)): se juntan en −5 (K=25) y suben en vertical","num":[1],"den":[1,10,0],"Kmax":120,"marcas":[{"K":16,"txt":"K=16 · −2","c":"#2e8b57"},{"K":25,"txt":"K=25 · −5","c":"#e67e22"},{"K":50,"txt":"K=50 · −5+5i","c":"#1c4fd9"}]}'></div>

## 4. Las cuatro plantas de la práctica

Todas con regulador proporcional `$K_F$` y realimentación unitaria. Planta de velocidad `$G_v = 0{,}3/(0{,}03s+1)$`, planta de posición `$G_p = 4/(s(0{,}03s+1))$`, y sus equivalentes discretos con ZOH y `$T = 5$` ms (`c2d(G,T,'zoh')`).

| Sistema | Rango de estabilidad | `$t_s = 600$` ms | `$t_s = 75$` ms | `$t_p = 195$` ms | `$t_p = 90$` ms |
|---|---|---|---|---|---|
| 2.1 Velocidad, continuo | todo `$K_F > 0$` | `---` | 0,8555 | no hay `$t_p$` | no hay `$t_p$` |
| 2.2 Velocidad, discreto | `$K_F < 40{,}09$` | 39,53 (polo negativo) | 0,7696 | no hay `$t_p$` | no hay `$t_p$` |
| 2.3 Posición, continuo | todo `$K_F > 0$` | 1,103 | `---` | 4,030 (`$M_p$ = 3,9 %`) | 11,22 (`$M_p$ = 22,3 %`) |
| 2.4 Posición, discreto | `$K_F < 102{,}9$` | 1,089 | `---` | 3,872 (`$M_p$ ≈ 4,4 %`) | 10,84 (`$M_p$ ≈ 26,5 %`) |

Cómo salen, sistema a sistema:

**2.1 Velocidad, continuo.** El polo es `$s = -(1 + 0{,}3K_F)/0{,}03$` y `$t_s = \pi/\sigma$`, luego `$1 + 0{,}3K_F = \pi\cdot 0{,}03/t_s$`. Para 600 ms da un `$K_F$` negativo: el sistema en lazo abierto ya tiene `$t_s = 94$` ms y **K > 0 solo lo acelera**. Para 75 ms: `$K_F = (1{,}2566 - 1)/0{,}3 = 0{,}8555$`.

**2.2 Velocidad, discreto.** `$B_0G_v = b/(z-a)$` con `$a = e^{-T/\tau} = 0{,}8465$` y `$b = 0{,}3(1-a) = 0{,}04606$`. El polo es `$z = a - K_F b$` y sale del círculo unidad en `$z = -1$`, es decir `$K_F = (1+a)/b = 40{,}09$`. Para 600 ms `$k_s = 120$` y `$\lvert p\rvert = 0{,}9742$`, que es mayor que `$a$`: solo se alcanza con el polo en `$z = -0{,}9742$` (K = 39,53). Para 75 ms, `$k_s = 15$`, `$\lvert p\rvert = 0{,}8111 < a$` y `$K_F = (a - 0{,}8111)/b = 0{,}7696$`.

**2.3 Posición, continuo.** La ecuación es `$s^2 + 33{,}3s + 133{,}3K_F = 0$`. Punto de ruptura en `$-16{,}67$` (K = 2,083). Para `$K_F$` menores, polos reales; para mayores, `$-16{,}67 \pm j\omega$` con `$\omega^2 = 133{,}3K_F - 277{,}8$`. Como `$t_s$` del par complejo es fijo (188 ms), 75 ms no es alcanzable; 600 ms se logra con el polo real lento `$-5{,}24$` (K = 1,103). Los tiempos de pico: `$K_F = (\omega^2 + \sigma^2)/133{,}3$`.

**2.4 Posición, discreto.** El equivalente tiene un cero y un polo en `$z=1$`; el LDR parte de `$z = 1$` y `$z = a$`. Para 600 ms hay dos soluciones (K = 1,089 con polos reales y K = 68,7 con un par complejo de módulo 0,9742); la que se toma en la práctica es la primera. Para 75 ms no hay (el par complejo no llega tan adentro del círculo).

Con el simulador, pincha sobre el LDR (pone el polo de lazo cerrado más cercano al clic) o usa los botones de cada especificación. Ve el efecto en la respuesta al escalón:

<div data-widget="p5-ldr-practica"></div>

<div class="trap">

**Error en régimen permanente.** En velocidad (planta de tipo 0) es `$1/(1 + 0{,}3K_F)$`: del 79,6 % con K = 0,86 y del 7,8 % con K = 39,5. En posición (tipo 1) es 0 ante escalón. Es lo que va en la fila «Error en RP» de las tablas.

</div>

## 5. La prueba: seis tipos de pregunta

Los ejercicios de la prueba de esta práctica se parecen entre sí: cambian los números, pero la herramienta es la misma. El archivo [`SC_P5_prueba.m`](/subjects/sistemas-control/docs/SC_P5_prueba.m) resuelve todos con Matlab.

### 5.1 Un primer orden: ¿qué tₛ se puede conseguir?

`$G(s) = 500/(0{,}2s+1)$`, `$F = K$`, `$H = 1$`, `$L(0{,}05) \approx -3$`. Se pregunta por `$t_s = 1$` s.

El polo parte de `$-5$` (donde `$t_s$` ya vale `$3\cdot 0{,}2 = 0{,}6$` s) y **solo se mueve a la izquierda**. Pedir 1 s exige un polo en `$-3$`, a la *derecha* del de partida: no hay K > 0. Respuesta: **no hay ningún valor de K > 0 para el que `$t_s = 1$` s**. Y como el polo siempre es real, tampoco existe `$t_p$` (las otras opciones son falsas).

<div class="trap">

**Error típico.** Calcular `$K = (t_{s0}/t_s)/K_0$` olvidando el «−1» de `$1 + K_0K$`: sale un K pequeño que parece razonable y no cumple nada.

</div>

### 5.2 Leer el LDR y los comandos de Matlab (discreto)

`bg=tf([24.39],[1 -0.9512],0.01)` y `ca=series(bg,tf(1,[1 0],0.01))`, porque `$H(z) = z^{-1}$` añade un polo en 0. Al pinchar: `Gain: 0.0186`, `Pole: 0.476 + 0.476i`.

- El LDR dibuja los polos del **sistema de control**, no de la planta (que solo tiene uno: `$B_0G(z)$` es de primer orden).
- La ecuación característica `$z^2 - 0{,}9512z + 24{,}39K = 0$` tiene suma de polos 0,9512 (parte real 0,476) y producto `$24{,}39\cdot 0{,}0186 = 0{,}4537$`, así que la parte imaginaria es `$\sqrt{0{,}4537 - 0{,}476^2} = 0{,}477$`.
- Un par complejo siempre se da **con ±**.

Respuesta: *el sistema de control tiene un par de polos en `$z = 0{,}476 \pm j0{,}476$`, respectivamente, para K = 18,6·10⁻³.*

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":330,"R":1.15,"titulo":"Root Locus de ca(z) = 24.39/(z(z−0.9512))","num":[24.39],"den":[1,-0.9512,0],"Kmax":0.04,"marcas":[{"K":0.0186,"txt":"K = 0.0186 · 0.476±j0.477","c":"#1c4fd9"}]}'></div>

### 5.3 Justificar cómo cambia la respuesta al variar K

Lazo canónico de orden 2, planta con polos en 0 y en `$-a$`, `F = K`, `H = 1`. Respuesta modelo:

1. **K = 0.** Los polos son los de la planta; el del origen está en el límite de estabilidad (no «es inestable», es marginalmente estable). Para cualquier `$K > 0$` el sistema es estable.
2. **K pequeña.** Dos polos reales distintos; el más cercano al origen domina: sobreamortiguado, solo `$t_s$`.
3. **K crítica** (`$K = a^2/4$`): polo doble en `$-a/2$`, críticamente amortiguado, solo `$t_s$`.
4. **K mayor.** Par complejo `$-a/2 \pm j\omega$`: subamortiguado. La parte real es constante, luego **`$t_s$` no cambia**; `$\omega$` crece, luego **`$t_p = \pi/\omega$` disminuye**, el periodo de oscilación `$2\pi/\omega$` es **el doble de `$t_p$`** y el **sobreimpulso aumenta** (`$e^{-\pi\sigma/\omega}$`).

<div class="trap">

**Por qué se pierde nota.** Decir que con K = 0 el sistema «es inestable por el polo en el origen» (el polo está en el eje, no a la derecha). Es la frase de la respuesta de ejemplo que obtuvo 0,85 sobre 1.

</div>

### 5.4 Ganancia para un tiempo de pico (LDR continuo)

LDR de `$G = 1/(s(s+10))$` con puntos marcados; `$t_p = 628$` ms. `$\omega = \pi/0{,}628 = 5$` rad/s: hay que buscar el punto con parte imaginaria 5, que es `$-5 + 5i$`, con **K = 50** (`$K = \omega^2 + a^2/4 = 25 + 25$`). Los puntos del eje real (K = 16 o 24) no tienen parte imaginaria y no dan `$t_p$`; el punto de la parte imaginaria 2 (K = 29) da `$t_p = 1{,}57$` s.

### 5.5 Ganancia para un tiempo de establecimiento (LDR discreto)

`$B_0G_p(z) = 0{,}0266(z + 0{,}8467)/((z-1)(z-0{,}6065))$`, `$T = 0{,}1$` s, `$t_s = 2{,}7$` s.

1. `$k_s = t_s/T = 27$`.
2. `$\lvert p\rvert = e^{-\pi/27} = 0{,}890$`: hay que buscar en el LDR **un polo de módulo 0,89**.
3. Entre las opciones marcadas: `$0{,}696 + 0{,}55i$` → `$\lvert p\rvert = 0{,}887$` ✓ (K = 8,02 V/rad). El polo real `$0{,}9$` (K = 633 mV/rad) tiene módulo 0,9 (otro `$t_s$`); `$0{,}791$` es el punto de ruptura (K = 884 mV/rad), y `$0{,}572 - 0{,}819i$` tiene módulo 0,999 (casi inestable).
   (Existe también un polo real de módulo 0,89, con K ≈ 0,67 V/rad, pero no está entre las opciones.)
4. Con la fórmula del módulo (el término independiente de la característica): `$K = (\lvert p\rvert^2 - a)/(n_1 c)$` = `$(0{,}7925 - 0{,}6065)/(0{,}0266\cdot 0{,}8467) = 8{,}2$` V/rad.

<div class="trap">

**El fallo de la captura.** Elegir 633 mV/rad: es el único punto sobre el eje real y *parece* un polo dominante tranquilo, pero su módulo es 0,9, no 0,89 calculado con el valor correcto de `$k_s$`. Además, mira las **unidades**: V/rad frente a mV/rad.

</div>

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":340,"vista":{"x":0.6,"y":0,"R":1.1},"titulo":"LDR de B₀Gp(z) con la circunferencia de tₛ = 2,7 s","num":[0.0266,0.02255],"den":[1,-1.6065,0.6065],"Kmax":20,"guias":[{"tipo":"c","r":0.8902,"txt":"|z| = 0.890 (tₛ = 2.7 s)"}],"marcas":[{"K":0.633,"txt":"K=0.633 · 0.9","c":"#7f8c8d"},{"K":0.884,"txt":"K=0.884 · 0.791","c":"#e67e22"},{"K":8.02,"txt":"K=8.02 · 0.696+0.55i","c":"#2e8b57"},{"K":17.4,"txt":"K=17.4","c":"#c0392b"}]}'></div>

### 5.6 De tₛ al polo (arrastrar etiquetas)

`$G(s) = 500/(0{,}5s+1)$` con etiquetas 375, 500 y 750 ms, y `$L(0{,}05) \approx -3$`. `$\sigma = 3/t_s$`: 8, 6 y 4. Hay que arrastrar cada círculo diana a `$s = -8$`, `$-6$` y `$-4$` respectivamente. **Menos tiempo ⇒ más a la izquierda.** El polo de partida (K = 0) está en `$s = -2$`, con `$t_s = 1{,}5$` s.

## 6. Resumen para repasar antes de la prueba

- Pinchar en el LDR ⇒ **polo de lazo cerrado** (no de la planta) para esa K.
- `$t_s$`: recta vertical en s, circunferencia en z. `$t_p$`: parte imaginaria `$\pi/t_p$` en s, ángulo `$\pi/k_p$` en z.
- Polo real ⇒ no hay `$t_p$` ni `$M_p$`.
- Primer orden continuo: solo hacia la izquierda; no puede ralentizarse con K > 0.
- Discreto: la ganancia está acotada; un polo real negativo da respuesta alternante.
- Orden 2 con polo en 0: `$t_s$` constante en la zona oscilante.
- Mira siempre las unidades y el signo de los polos.
