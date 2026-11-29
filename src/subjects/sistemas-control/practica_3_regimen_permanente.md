---
title: "Práctica 3: análisis de sistemas de control en régimen permanente"
asignatura: sistemas-control
tipo: ejercicio
tema: "Laboratorio · Práctica 3"
orden: 170
resumen: "Resolución completa: preliminar (valores teóricos de las tablas 1 a 4), desarrollo con Simulink (tablas 5 a 7 teórico frente a simulado), respuestas a las reflexiones y explicación de cada paso."
keywords: [práctica 3, régimen permanente, error en régimen permanente, tipo de un sistema, constante de error, Kp, Kv, escalón, rampa, perturbación, superposición, ganancia estática, regulador integral, Simulink, tablas]
---

Resolución de la práctica 3 (laboratorio de Sistemas de Control), con el **porqué** de cada número. Si quieres entender el método antes de ver las tablas, empieza por el [estudio asistido de la práctica 3](/subjects/sistemas-control/p3-estudio-asistido/); y para practicar para la prueba, la [guía](/subjects/sistemas-control/p3-prueba-tipo/) y su [test](/subjects/sistemas-control/p3-prueba-tipo-test/).

**La idea de la práctica en una frase:** el error de un sistema realimentado en régimen permanente (RP) depende del **tipo** del sistema (cuántos integradores hay en la cadena abierta) y de la **forma de la entrada** (escalón o rampa), y se calcula sin resolver ninguna ecuación diferencial.

## El sistema y las señales

Se estudia el control de velocidad de un motor de continua. La planta es `$G(s)=\dfrac{3}{0{,}5s+1}$` (ganancia estática 3, constante de tiempo 0,5 s), con realimentación unitaria y una **perturbación sustractiva** que entra en la salida de la planta (un freno que resta velocidad).

<div data-widget="figura" data-fig='{"tipo":"bloques","alto":280,"F":"K","G":"3\n0.5s + 1","H":"1","capF":"Controlador\nproporcional","capG":"Motor CC","capH":"Sensor","pert":"p(t)","senales":true,"displayError":true,"tituloEntrada":"Velocidad deseada\n[rad/s]","tituloSalida":"Velocidad real\n[rad/s]"}'></div>

Datos de entrada: escalón de amplitud `$R=4$` rad/s en `$t=0$`, perturbación escalón de amplitud `$P=1$` rad/s a partir de `$t=5$` s, y después, rampa de pendiente `$S_r=1$`. En el sumador se forma el error `$e=r-v$`, y con `$H=1$`, `$v=c$`.

## Preliminar (antes de la sesión)

### 2.1 Controlador proporcional, K = 1

**La cadena abierta.** `$CA(s)=F\,G\,H=K\cdot\dfrac{3}{0{,}5s+1}$`. Su **ganancia estática** es `$K_0[CA]=CA(0)=3K$`. Con `$K=1$`, `$K_0[CA]=3$`. Como `$CA(s)$` no tiene polos en `$s=0$` (no hay integradores), el sistema es de **tipo 0** y la constante de error de posición es `$K_p=K_0[CA]=3$`.

**Por qué se puede aplicar la teoría de RP en `$t\to5$` s.** El polo de lazo cerrado está en `$s=-(1+3K)/0{,}5=-8$`, con constante de tiempo `$\tau_{lc}=0{,}5/4=0{,}125$ s` y `$t_s\approx 0{,}39$ s`: mucho antes de 5 s. Cuando aparece la perturbación, el sistema ya está en RP.

**Escalón de referencia (perturbación nula):**

<p class="eq" data-tex>e_{rp,R}=\frac{R}{1+K_p}=\frac{4}{1+3}=1\ \text{rad/s},\qquad c_{rp}=r-e_{rp,R}=4-1=3\ \text{rad/s}</p>

**Perturbación (referencia nula), por superposición.** Al ser una perturbación escalón que entra en la salida, su error en RP tiene la misma forma:

<p class="eq" data-tex>e_{rp,P}=\frac{P}{1+K_p}=\frac{1}{1+3}=0{,}25\ \text{rad/s}</p>

**Superposición** (el sistema es lineal): se suman los errores de cada entrada: `$e_{rp}=1+0{,}25=1{,}25$` rad/s y `$c_{rp}=4-1{,}25=2{,}75$` rad/s. La perturbación **resta** a la salida y por eso **añade** error.

| Tabla 1 (K = 1), escalón | `$t\to5$` | `$t\to\infty$` | Unidades |
|---|---|---|---|
| Amplitud del error | 1 | 1,25 | rad/s |
| Amplitud de la salida | 3 | 2,75 | rad/s |

**Rampa de pendiente 1.** Con `$K_v=\lim_{s\to0}s\,CA(s)=0$` (tipo 0), el error ante rampa es `$e_{rp}=S_r/K_v=\infty$`, y por tanto la salida también tiende a infinito. Lo que sí es finito es la **pendiente de la salida**:

<p class="eq" data-tex>S_c=K_0[M]\cdot S_r=\frac{K_0[CD]}{1+K_0[CA]}\,S_r=\frac{3}{1+3}\cdot 1=0{,}75\ \text{rad/s}^2</p>

| Tabla 2 (K = 1), rampa | `$t\to\infty$` | Unidades |
|---|---|---|
| Amplitud del error | ∞ | rad/s |
| Amplitud de la salida | ∞ | rad/s |
| Pendiente de la salida | 0,75 | rad/s² |

### 2.2 Controlador proporcional, K = 2,33

Misma plantilla con `$K_0[CA]=3\cdot2{,}33=6{,}99$`:

- Escalón, `$t\to5$`: `$e=4/7{,}99=0{,}5006\approx0{,}50$`, `$c=3{,}50$`.
- Escalón con perturbación, `$t\to\infty$`: `$e=0{,}5006+1/7{,}99=0{,}6258\approx0{,}625$`, `$c=4-0{,}6258=3{,}374$`.
- Rampa: error ∞, salida ∞, pendiente `$S_c=6{,}99/7{,}99=0{,}875$` rad/s².

| Tabla 3 (K = 2,33) | `$t\to5$` | `$t\to\infty$` | Unidades |
|---|---|---|---|
| Escalón: error | 0,50 | 0,625 | rad/s |
| Escalón: salida | 3,50 | 3,375 | rad/s |
| Rampa: error | — | ∞ | rad/s |
| Rampa: salida | — | ∞ | rad/s |
| Rampa: pendiente de la salida | — | 0,875 | rad/s² |

### 2.3 Sistema discreto con controlador integral

Ahora el sistema es el muestreado de la figura (ZOH entre el regulador y el motor, y muestreador en la realimentación), con `$T=50$` ms y un regulador **integral**:

<div data-widget="figura" data-fig='{"tipo":"bloques","alto":280,"discreto":true,"F":"0.03333/(z−1)","G":"3/(0.5s+1)","H":"1","capF":"Controlador\nintegral","capG":"Motor CC","capH":"Sensor","pert":"p(t)","senales":true,"tituloEntrada":"Velocidad deseada\n[rad/s]","tituloSalida":"Velocidad real\n[rad/s]"}'></div>

<p class="eq" data-tex>F(z)=\frac{0{,}03333}{z-1}</p>

**Qué cambia: el tipo.** `$F(z)$` tiene un polo en `$z=1$` (el equivalente discreto de `$s=0$`): hay un integrador en la cadena abierta, así que el sistema es de **tipo 1**. No hace falta resolver nada más para el escalón: con un integrador, `$e_{rp}=0$` ante escalón, **incluso con perturbación** (la perturbación entra después del integrador y su efecto se rechaza: `$P/(1+\infty)=0$`).

**Rampa.** La constante de velocidad es `$K_v=\lim_{z\to1}\dfrac{z-1}{T}\,CA(z)$`. El equivalente con ZOH de la planta es `$BG(z)=\dfrac{3(1-a)}{z-a}$` con `$a=e^{-T/0{,}5}=0{,}9048$`, y `$BG(1)=3$` (su ganancia estática). Entonces:

<p class="eq" data-tex>K_v=\frac{0{,}03333\cdot BG(1)}{T}=\frac{0{,}03333\cdot3}{0{,}05}=2\ \text{s}^{-1}\;\Rightarrow\; e_{rp}=\frac{S_r}{K_v}=\frac{1}{2}=0{,}5\ \text{rad/s}</p>

La salida sigue la rampa **con la misma pendiente** (`$S_c=1$`) y un desfase constante de 0,5: es infinita en valor, pero el error es finito.

| Tabla 4, F(z) integral | `$t\to10$` | `$t\to\infty$` | Unidades |
|---|---|---|---|
| Escalón: error | 0 | 0 | rad/s |
| Escalón: salida | 4 | 4 | rad/s |
| Rampa: error | — | 0,5 | rad/s |
| Rampa: salida | — | ∞ (rampa − 0,5) | rad/s |
| Rampa: pendiente de la salida | — | 1 | rad/s² |

## Desarrollo con Simulink (tablas 5, 6 y 7)

En el laboratorio se simulan los mismos casos y se comparan con la teoría. **Las tablas 5 a 7 son «teórico frente a simulado»**, y coinciden salvo por la precisión de lectura y dos matices:

- **Rampa y error «infinito».** En el sistema tipo 0 el error ante rampa crece sin límite, así que en la simulación solo se lee su valor **a `$t=10$` s** (2,84 rad/s con K = 1; 1,43 con K = 2,33). No es el valor en `$t\to\infty$`; la teoría dice ∞. Esa pendiente de crecimiento es `$S_r-S_c$` (0,25 y 0,125 rad/s²).
- **La pendiente sí se mide bien:** 0,75 y 0,875, igual que la teoría.
- **Discreto:** el transitorio es mucho más lento que en el caso continuo (ver más abajo), por eso hay que ampliar los tiempos de la simulación (perturbación en 10 s, fin en 20 s).

El simulador siguiente reproduce las tablas: cambia el sistema, la ganancia y las entradas y compara el valor **teórico** con el **simulado**. Con los botones obtienes exactamente los casos de la práctica.

<div data-widget="p3-rp-tablas"></div>

## Respuestas a las reflexiones

**Apartado 7: cambiar la amplitud del escalón con K = 1.** El error en RP es proporcional a la amplitud: `$e_{rp}=R/(1+K_p)$`. Con `$K_p=3$`, es siempre el 25 % de `$R$` (con `$R=4$`, 1; con `$R=8$`, 2). La constante de error de posición `$K_p$` mide *cuánto se reduce el error* respecto a lazo abierto, pero nunca lo anula.

**Apartado 11: cambiar la pendiente de la rampa con K = 1.** La pendiente de la salida es `$0{,}75\,S_r$`, siempre el 75 % de la de la entrada, y el error crece `$0{,}25\,S_r$` cada segundo. El error ante rampa es infinito para cualquier pendiente en un sistema tipo 0.

**Apartado 16: comparar las tablas 6 y 5.** Subir `$K$` de 1 a 2,33 reduce el error ante escalón (de 1 a 0,5 y de 1,25 a 0,625) y acerca la salida a la consigna (de 2,75 a 3,375), y acerca la pendiente de la salida a la de la entrada (0,75 → 0,875). El error ante rampa sigue siendo infinito.

**Apartado 17: otros valores de K ante escalón.** `$e_{rp}=R/(1+3K)$` baja como `$1/K$`: duplicar K no lo divide por dos, sino algo menos.

**Apartado 18: otros valores de K ante rampa.** La pendiente `$S_c=\dfrac{3K}{1+3K}S_r$` se acerca a `$S_r$` al subir K, pero el error sigue creciendo con el tiempo.

**Apartado 19: cómo afecta la ganancia y si hay un K que anule el error.** Subir `$K$` reduce el error **antes y después** de la perturbación (los dos términos se dividen por `$1+K_p$`). Pero **no existe ningún K finito que lo anule**: `$R/(1+3K)>0$` para todo K. Acercarse a cero exigiría K enorme, con problemas reales (saturación del actuador, ruido amplificado, y en una planta de orden mayor, inestabilidad). Para anularlo hay que cambiar el **tipo**: añadir un integrador.

**Apartado 27: comparar las tablas 7 y 6 (tipo 1 frente a tipo 0).** Con el integrador, el error ante escalón pasa de 0,625 a **0** (incluso con perturbación), y el error ante rampa pasa de ∞ a **0,5** (finito). La pendiente de la salida es la de la entrada (1).

**Apartado 28: variaciones en el régimen transitorio.** El integrador cambia la dinámica: los polos de lazo cerrado pasan a `$0{,}952\pm j0{,}085$` (módulo 0,956, muy cerca del círculo unidad). `$t_s\approx71\cdot0{,}05=3{,}6$ s` (frente a 0,39 s con K = 1) y aparece sobreimpulso (`$M_p\approx21$ %`, `$t_p\approx1{,}8$ s`). Se gana precisión en RP a cambio de rapidez y amortiguamiento.

**Apartado 29: promoción a tipo 1.** Un regulador integral anula el error ante escalón, también con perturbación, y convierte el error ante rampa de infinito en finito. A cambio, el transitorio es más lento y oscilatorio, y hay un límite de ganancia por encima del cual el lazo se vuelve inestable.

## Explicación de la resolución

1. **Se identifica el tipo** (integradores en la cadena abierta) y la ganancia de orden `$k$` que toca: `$K_p$` (tipo 0), `$K_v$` (tipo 1).
2. **Cada entrada se resuelve por separado** y se suman los errores (superposición).
3. **La salida sale del error** con `$c=r-e$` si `$H=1$`.
4. **«Infinito» se interpreta en la simulación** como un valor que crece con el tiempo, y lo finito es la pendiente.
5. **La teoría vale si el sistema ya está en RP:** hay que comprobar que `$t_s$` es menor que el instante en que cambia la entrada.
