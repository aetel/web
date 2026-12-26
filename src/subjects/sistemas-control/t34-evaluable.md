---
title: "Ejercicios evaluables de los temas 3 y 4: ejemplos resueltos"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7400
resumen: "Tres ejercicios con el formato de la prueba evaluable: un doble integrador con reguladores P, D y PD resuelto con el LDR y la ecuación característica, y dos diseños de Truxal (tiempo de pico y sobreimpulso; tiempo de establecimiento). Cada apartado se resuelve por separado, con los errores que más se cometen."
keywords: [evaluable, temas 3 y 4, doble integrador, regulador proporcional, regulador derivativo, PD, ganancia crítica, Truxal, regulador polinomial y factorizada, causalidad, tiempo de pico]
---

El formato del evaluable es siempre el mismo: **un ejercicio de lugar de las raíces** (continuo, con un regulador sencillo y una planta de orden bajo) y **un diseño directo por Truxal** (discreto). Los ejercicios que siguen son del mismo estilo con otros datos. Hay también un [test con datos aleatorios](/subjects/sistemas-control/t34-evaluable-test/) para repetirlos.

Una nota práctica: el enunciado suele decir *«considere siempre aplicables las expresiones de los sistemas canónicos y use `$L(0{,}05)\approx-3$`»*. Quiere decir que `$t_s=3/\sigma$` (no `$\pi/\sigma$`), que se resuelve con la condición modular o con la ecuación característica y que no se espera ninguna aproximación más fina. **Debe utilizarse la que indique el enunciado.**

## Dónde se explica cada concepto

| Concepto que aparece | Dónde repasarlo |
|---|---|
| Polos de lazo cerrado, ecuación característica y lugar de las raíces | [Lugar de las raíces: concepto y condiciones](/subjects/sistemas-control/t3-ldr-concepto/) |
| Reglas para dibujar el LDR (eje real, ramas, asíntotas) | [Construcción del lugar de las raíces](/subjects/sistemas-control/t3-ldr-construccion/) |
| Posición de los polos y respuesta temporal (tiempo de establecimiento, oscilación, sobreimpulso), estabilidad y ganancia crítica | [Interpretación del lugar de las raíces](/subjects/sistemas-control/t3-ldr-interpretacion/) y [Polos continuos y respuesta transitoria](/subjects/sistemas-control/t2-polos-continuos/) |
| Polos discretos: módulo, fase y su relación con la respuesta | [Polos discretos: módulo y fase](/subjects/sistemas-control/t2-polos-discretos/) |
| Acciones P, I, D y sus combinaciones | [Acciones de control P, I y D](/subjects/sistemas-control/t4-pid-acciones/) |
| Discretización del regulador (Tustin) | [Discretización del PID paso a paso](/subjects/sistemas-control/t4-discretizacion/) |
| Sintonía por colocación de polos | [Sintonía del PID con el lugar de las raíces](/subjects/sistemas-control/t4-pid-sintonia/) |
| Método de Truxal, modelo deseado y causalidad | [Método de Truxal](/subjects/sistemas-control/t4-truxal/) y [Ejercicios resueltos de Truxal](/subjects/sistemas-control/t4-truxal-ejercicios/) |
| Error en régimen permanente y tipo de sistema | [Error en régimen permanente y tipo de sistema](/subjects/sistemas-control/t2-error-regimen-permanente/) |
| Todas las fórmulas juntas | [Hoja de fórmulas del tema 4](/subjects/sistemas-control/t4-formulas/) |

## Ejercicio 1: doble integrador con reguladores P, D y PD

Un sistema continuo con realimentación unitaria tiene una planta formada por un doble integrador con ganancia significativa 4, `$G(s)=\dfrac{4}{s^2}$`. Se aproxima `$L(0{,}05)\approx-3$`. Se estudian tres reguladores sobre esta misma planta:

- a) Con un regulador proporcional `$K_p$`: calcule la ganancia con la que el sistema oscila de forma permanente con una frecuencia de 3 rad/s.
- b) Con el mismo regulador proporcional: obtenga los valores de ganancia positiva con los que el sistema es estable en términos absolutos.
- c) Con un regulador derivativo `$F(s)=K_d\,s$`: calcule `$K_d$` para un tiempo de establecimiento de 0,5 s.
- d) Con un regulador PD `$F(s)=K_p(1+T_ds)$`: calcule `$K_p$` y `$T_d$` para que los polos de lazo cerrado queden en `$s=-3\pm3j$`.

<div data-widget="ev34-comprobar" data-cfg='{"items":[{"etq":"a) Kp para oscilar a 3 rad/s","valor":2.25},{"etq":"c) Kd","valor":1.5},{"etq":"d) Kp del PD","valor":4.5},{"etq":"d) Td del PD","valor":0.3333,"unidad":"s"}]}'></div>

**Planteamiento común.** Con realimentación unitaria, la ecuación característica es `$1+F(s)\,G(s)=0$`, es decir, `$s^2+4\,F(s)=0$` para esta planta.

**Para entender el ejercicio.**

*La planta.* Un doble integrador, `$G(s)=\dfrac{4}{s^2}$`, tiene sus dos polos en el origen. Es el comportamiento de una masa a la que se aplica una fuerza y cuya posición se mide: la fuerza produce aceleración, esta se integra en velocidad y la velocidad en posición. No tiene rozamiento: nada la frena por sí sola.

*Qué provoca la oscilación (apartados a y b).* Con un regulador proporcional, la fuerza aplicada es proporcional al error de posición. Cuando la masa llega a la referencia, el error se anula pero la masa conserva su velocidad, de modo que pasa de largo; entonces el error cambia de signo, la fuerza frena la masa y la devuelve, y el ciclo se repite. Como ni la planta ni el regulador disipan energía, la amplitud no disminuye: la oscilación es **permanente**. Se comporta como una masa unida a un muelle ideal de rigidez `$4K_p$`, y la ecuación característica `$s^2+4K_p=0$` es exactamente la de un oscilador armónico, con frecuencia `$\omega=2\sqrt{K_p}$`. Aumentar `$K_p$` endurece el muelle y acelera la oscilación, pero nunca la amortigua.

*Qué se busca.* En el plano `$s$`, una oscilación de amplitud constante corresponde a polos **sobre el eje imaginario**; la frecuencia es su parte imaginaria. Un sistema estable «en términos absolutos» exige polos con parte real **estrictamente negativa**: estar sobre el eje imaginario es ser solo marginalmente estable, y por eso una entrada acotada (como una sinusoide a la frecuencia propia) puede producir una salida que crece sin límite.

*Qué hace el regulador D (apartado c).* La acción derivativa es proporcional a la **velocidad del error**: se opone al movimiento, como lo haría un amortiguador. Aquí además cancela uno de los integradores y deja un sistema de primer orden con un único polo real `$s=-4K_d$`, que se acerca al origen o se aleja de él según `$K_d$`. Un polo real no oscila, y su parte real fija el tiempo de establecimiento: la respuesta se apaga como `$e^{-\sigma t}$` y se da por establecida cuando baja del 5 %, `$e^{-\sigma t_s}=0{,}05$`, es decir `$\sigma t_s=-\ln0{,}05\approx3$` y `$t_s\approx3/\sigma$` (con `$\sigma=\lvert\operatorname{Re}[p]\rvert$`). En la práctica no se usa la acción D sola, porque amplifica el ruido y no corrige errores constantes; en este ejercicio sirve para ver su efecto amortiguador.

*Qué hace el PD (apartado d).* Combina ambos efectos: la P aporta la «rigidez del muelle» y la D el «amortiguador». La ecuación `$s^2+4K_pT_d\,s+4K_p=0$` tiene la forma `$s^2+2\zeta\omega_n s+\omega_n^2=0$`, con `$\omega_n^2=4K_p$` y `$2\zeta\omega_n=4K_pT_d$`. Se dispone así de dos parámetros para colocar los dos polos donde se quiera. *Por qué un cero (y no solo ganancia).* Con `$K_p$` solo, los polos permanecen sobre el eje imaginario porque, en el LDR de `$1/s^2$`, la condición angular únicamente se cumple allí. La acción D añade un cero en `$s=-1/T_d$` que aporta un ángulo positivo, de modo que el lugar puede pasar por puntos a la izquierda del eje imaginario. El simulador siguiente lo muestra: con `$T_d=0$` el lugar es el propio eje imaginario; al aumentar `$T_d$`, el cero se acerca desde la izquierda y curva las ramas hacia la zona deseada (en verde).

<div data-widget="ev34-ldr-cero" data-cfg='{"g":4,"den":[1,0,0],"sigma":3,"zeta":0.7071,"Kp0":2.25,"Td0":0,"Kpmax":15,"ext":{"x":14,"y":9},"tmax":5,"tsPedido":1,"atajos":[["Solo P (Td = 0)",{"Kp":2.25,"Td":0}],["PD del apartado d) (Kp = 4,5; Td = 1/3)",{"Kp":4.5,"Td":0.333}],["Poca derivada (Td = 0,1)",{"Kp":4.5,"Td":0.1}],["Mucha derivada (Td = 1)",{"Kp":4.5,"Td":1}]]}'></div>

*Qué se busca en el apartado d.* Los polos `$-3\pm3j$` se eligen por lo que implican en el tiempo: parte real `$-3$` (`$t_s\approx1$` s), parte imaginaria `$3$` (oscilación amortiguada de `$3$` rad/s) y ángulo de `$45^\circ$` respecto del eje real (`$\zeta=0{,}707$`, sobreimpulso del 4,3 %).

*Dónde repasarlo:* [Polos continuos y respuesta transitoria](/subjects/sistemas-control/t2-polos-continuos/), [Interpretación del LDR (estabilidad y oscilación)](/subjects/sistemas-control/t3-ldr-interpretacion/) y [Acciones P, I y D](/subjects/sistemas-control/t4-pid-acciones/).

**Simulación interactiva.** La planta `$4/s^2$` equivale a una masa `$m=\tfrac14$` sobre la que actúa la fuerza del regulador. Con el regulador P, el muelle tira de la masa hacia la posición de referencia (línea verde discontinua) con rigidez `$k=K_p$`; con la D se añade un amortiguador de coeficiente `$c=K_d$`; con el PD se tienen ambos, `$k=K_p$` y `$c=K_pT_d$`. Se recomienda probar lo siguiente:

1. Con el regulador **P** y `$K_p=2{,}25$`, la masa oscila sin parar con frecuencia `$\omega=3$` rad/s (periodo `$2\pi/3\approx2{,}1$` s): es el apartado a). Al subir `$K_p$` la oscilación se acelera, pero nunca se amortigua; los polos se desplazan por el eje imaginario.
2. Con el regulador **D**, la masa se frena pero no vuelve a la referencia, porque el regulador solo reacciona a la velocidad. Queda un polo en el origen, que la cancelación del apartado c) oculta: el polo `$-4K_d$` fija la rapidez del frenado.
3. Con el regulador **PD** y `$K_p=4{,}5$`, `$T_d=0{,}33$` s (apartado d), la masa llega a la referencia con un sobreimpulso pequeño y se asienta en aproximadamente 1 s. Pruebe a reducir `$T_d$` hasta 0 (reaparece la oscilación) y a aumentarlo mucho (la masa se vuelve lenta, sobreamortiguada).

<div data-widget="ev34-masa" data-cfg='{"modo0":"P","Kp0":2.25,"Td0":0.33,"Kd0":1.5}'></div>

**Variante 2: la suspensión de un coche.** La misma idea de muelle y amortiguador aparece en la rueda trasera de un coche: la masa es la parte de la carrocería que descansa sobre esa rueda (`$m=250$` kg), el muelle (`$k$`) hace de acción P y el amortiguador (`$c$`) de acción D. La rueda sigue una calzada con baches cada 5 m, de 4 cm de amplitud. Al circular con velocidad `$v$`, los baches empujan la rueda con frecuencia `$\omega=2\pi v/\lambda$`, y la carrocería responde según la relación `$r=\omega/\omega_n$` entre esa frecuencia y la propia de la suspensión, `$\omega_n=\sqrt{k/m}$`:

- **`$r\approx1$`: resonancia.** El bache empuja justo al ritmo al que la carrocería oscila por sí sola, y la amplitud se acumula. Es el equivalente del apartado a): oscilación que no se amortigua.
- **`$r>\sqrt2$`: aislamiento.** La suspensión es tan blanda respecto al bache que la carrocería casi no lo sigue. Cuanto mayor es `$r$`, menos se mueve el coche. Con un amortiguador muy duro se reduce el pico de resonancia, pero se transmite más movimiento fuera de ella.
- **Qué se elige.** Dados los baches (`$v$` y `$\lambda$` fijan `$\omega$`), se escoge `$k$` para que `$\omega_n$` quede por debajo de `$\omega$` (por ejemplo `$\omega_n=\omega/3$`) y `$c$` para un amortiguamiento moderado, `$\zeta=c/(2\sqrt{km})\approx0{,}4$`, que frena el rebote sin transmitir golpes. Es el mismo razonamiento del apartado d), con polos elegidos por `$\omega_n$` y `$\zeta$`.

Pruebe lo siguiente: pulse «Velocidad de resonancia» y observe cómo la parte trasera del coche rebota con mucha más amplitud que el bache; después pulse «Calcular suspensión para esta velocidad» y compruebe que, con los valores calculados, la carrocería queda prácticamente quieta mientras la rueda sigue subiendo y bajando. En la gráfica inferior, la curva `$T(v)$` marca las velocidades a las que la suspensión amplifica (pico) o aísla (por debajo de 1).

<div data-widget="ev34-coche" data-cfg='{"m":250,"lambda":5,"A":0.04,"v0":22,"k0":14,"c0":1100}'></div>

<details>
<summary>Solución del apartado a)</summary>

Con `$F=K_p$`, `$CA(s)=\dfrac{4K_p}{s^2}$` y la ecuación característica es `$s^2+4K_p=0$`, cuyas raíces son `$s=\pm j\,2\sqrt{K_p}$`: **imaginarias puras para cualquier `$K_p$`**.

La parte imaginaria de la raíz es la frecuencia de oscilación, luego `$2\sqrt{K_p}=3$` y

<p class="eq" data-tex>K_p=\left(\frac{3}{2}\right)^2=2{,}25</p>

**Error típico:** olvidar la ganancia significativa de la planta (4), lo que conduce a `$K_p=9$`.

</details>

<details>
<summary>Solución del apartado b)</summary>

Las raíces del apartado anterior, `$\pm j\,2\sqrt{K_p}$`, están siempre sobre el eje imaginario, es decir, en el límite de estabilidad. Por tanto, **no existe ningún `$K_p>0$` con el que el sistema sea estable en términos absolutos**: es marginalmente estable para todo `$K_p>0$`.

En el LDR, las dos ramas salen del origen en dirección vertical (ángulos de `$\pm90^\circ$`) y recorren el propio eje imaginario sin separarse de él.

**Error típico:** afirmar que el sistema es inestable para todo `$K_p$`. Es marginal: oscila sin crecer ni amortiguarse.

</details>

<details>
<summary>Solución del apartado c)</summary>

**Sistema resultante.** Con `$F=K_d\,s$`, `$CA(s)=\dfrac{4K_d\,s}{s^2}=\dfrac{4K_d}{s}$`: la derivada **cancela uno de los integradores**. La ecuación característica es `$s+4K_d=0$`, con un único polo real en `$s=-4K_d$`. Es un sistema de primer orden.

**Cómo se pasa del tiempo de establecimiento a la posición del polo.** Un polo real en `$s=-\sigma$` (`$\sigma>0$`) produce una respuesta que se acerca al valor final como `$1-e^{-\sigma t}$`. Se considera establecida cuando el término que queda, `$e^{-\sigma t}$`, baja del 5 %:

<p class="eq" data-tex>e^{-\sigma t_s}=0{,}05\;\Rightarrow\;\sigma\,t_s=-\ln0{,}05=2{,}996\approx3\;\Rightarrow\;t_s=\frac{3}{\sigma}</p>

El `$3$` es, por tanto, `$-\ln0{,}05$` redondeado; es la aproximación `$L(0{,}05)\approx-3$` del enunciado. Se despeja la posición del polo:

<p class="eq" data-tex>\sigma=\frac{3}{t_s}=\frac{3}{0{,}5}=6\;\Rightarrow\;\text{el polo debe estar en }s=-6</p>

De ahí sale el `$-6$`: es `$\operatorname{Re}[p]=-\sigma$`, la posición del polo de lazo cerrado que da `$t_s=0{,}5$` s.

**Ganancia.** El polo del sistema es `$s=-4K_d$`, que debe valer `$-6$`:

<p class="eq" data-tex>4K_d=6\;\Rightarrow\;K_d=1{,}5</p>

(Por la condición modular, `$K_d=\dfrac{\lvert s_r\rvert}{4}$` en `$s_r=-6$`, que es lo mismo.)

**Error típico:** olvidar la ganancia de la planta, que da `$K_d=6$`. Si el enunciado indicara `$L(0{,}05)\approx-\pi$`, se usaría `$\sigma=\pi/0{,}5=6{,}28$` y `$K_d=1{,}57$`.

</details>

<details>
<summary>Solución del apartado d)</summary>

**Para pensar antes de calcular.**

1. *¿Qué son `$K_p$` y `$T_d$`?* `$K_p$` es la **rigidez del muelle**: la fuerza que se aplica por cada unidad de error de posición. `$T_d$` es un **tiempo de anticipación**: `$K_p(e+T_d\dot e)\approx K_p\,e(t+T_d)$`, el regulador actúa según el error que habrá dentro de `$T_d$` segundos. Físicamente equivale a un amortiguador de coeficiente `$c=K_pT_d$`: cuanto mayor es `$T_d$`, más frena la masa.
2. *¿Qué se pide realmente?* No se da `$t_s$` ni `$M_p$`, sino la posición de los polos, `$-3\pm3j$`. Pero la posición contiene esa información: la parte real `$-3$` dice a qué velocidad se apaga la respuesta, la imaginaria `$3$` con qué frecuencia oscila, y el ángulo respecto al eje real, cuánto sobrepasa.
3. *¿Cuántos parámetros hacen falta?* Con `$K_p$` solo (apartado a) los polos quedan sobre el eje imaginario. Con dos parámetros, `$K_p$` y `$T_d$`, se pueden colocar los dos polos donde se desee: dos incógnitas y dos condiciones.

**Cálculo.** La ecuación característica del lazo con PD es

<p class="eq" data-tex>s^2+4K_pT_d\,s+4K_p=0</p>

Los polos deseados `$-3\pm3j$` corresponden al polinomio `$(s+3)^2+3^2=s^2+6s+18$`. Dos polinomios mónicos son iguales si lo son sus coeficientes:

- Término independiente: `$4K_p=18$`, luego **`$K_p=4{,}5$`**.
- Término en `$s$`: `$4K_pT_d=6$`, luego `$T_d=\dfrac{6}{18}=0{,}333$` s.

**Qué resulta para las especificaciones.** Con los polos `$-3\pm3j$`:

- **`$t_s$`:** parte real `$-3$`, luego `$t_s=3/3=1$` s.
- **`$t_p$`:** parte imaginaria `$3$`, luego `$t_p=\pi/3=1{,}05$` s.
- **`$M_p$`:** `$e^{-\pi\sigma/\omega}=e^{-\pi}=4{,}3\,\%$`, con `$\zeta=\cos45^\circ=0{,}707$` (`$\omega_n=\sqrt{18}=4{,}24$` rad/s).

Se obtiene un sistema que se establece en 1 s con poca oscilación, algo que el regulador P no podía conseguir (oscilación permanente) ni el D solo (no llega a la referencia).

**Comprobación con la condición angular.** En `$s_r=-3+3j$` el cero del regulador (`$-1/T_d=-3$`) aporta `$90^\circ$`, y los dos polos del origen aportan `$2\cdot135^\circ=270^\circ$`. Como `$90^\circ-270^\circ=-180^\circ$`, `$s_r$ pertenece al LDR, como debía ser.

</details>

## Ejercicio 2: Truxal con tiempo de pico, sobreimpulso y error nulo

Un sistema realimentado unitariamente incluye un regulador `$F(z)$` y una planta con equivalente discreto `$B_0G(z)=\dfrac{0{,}4\,z}{z-0{,}6}$` para `$T=50$` ms. Se pide diseñar `$F(z)$` por el método directo de Truxal para error nulo ante escalón, intervalo de pico de 240 ms y sobreimpulso máximo del 20 %:

- a) Compruebe la aplicabilidad del método y la causalidad del modelo.
- b) Obtenga el modelo deseado `$M(z)$`.
- c) Calcule `$F(z)$` en forma polinomial.
- d) Exprese `$F(z)$` en forma factorizada.

<div data-widget="ev34-comprobar" data-cfg='{"items":[{"etq":"b) Módulo del polo |p|","valor":0.7248,"tol":0.002},{"etq":"b) Constante K_M","valor":0.3526,"tol":0.01},{"etq":"c) Coeficiente de z en el numerador de F","valor":0.8815,"tol":0.01}]}'></div>

**Para entender el ejercicio.**

*Qué hace Truxal.* En el diseño por prueba y error se elige un regulador y se observa la respuesta. En Truxal se hace al revés: se **escribe la respuesta que se desea** como una función de transferencia de lazo cerrado `$M(z)$` (el modelo) y se despeja el regulador que la produce, `$F=\dfrac{M}{BG\,(1-M)}$`. Con esto el regulador cancela la dinámica de la planta (sus polos y ceros) y le impone la del modelo.

*Qué es `$k_p$`.* Es el **número de la muestra en la que la salida llega a su punto más alto**. El computador mide cada `$T=50$` ms y se pide que el pico llegue a los 240 ms: `$240/50=4{,}8$`. No existe la muestra 4,8, así que se redondea: `$k_p=5$`.

*Qué es `$\varphi$`.* El polo `$p$` es un número complejo. Se puede dibujar como una flecha desde el origen, con una longitud `$\lvert p\rvert$` y un ángulo `$\varphi$`. **El polo no se mueve.** Lo que gira es `$p^k$`, el polo multiplicado por sí mismo `$k$` veces, y la salida depende de `$p^k$`. Cada muestra se multiplica una vez más por `$p$`, así que la flecha gira `$\varphi$` y su longitud se multiplica por `$\lvert p\rvert$`:

| Muestra | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Ángulo de `$p^k$` | 0° | 36° | 72° | 108° | 144° | 180° |
| Longitud de `$p^k$` | 1 | 0,72 | 0,53 | 0,38 | 0,28 | 0,20 |

*Por qué el pico está en 180°.* La distancia entre la salida y su valor final oscila a un lado y a otro, como un columpio. Empieza por debajo. Cuando la flecha ha dado media vuelta (180°, o `$\pi$` radianes), la salida está en el extremo contrario: el pico. Si tiene que ocurrir en 5 muestras, cada una gira `$180^\circ/5=36^\circ$`, es decir, `$\varphi=\pi/5=0{,}6283$` rad.

*De dónde sale `$\lvert p\rvert$`.* En el pico, lo que la salida se pasa es la longitud de la flecha: `$\lvert p\rvert^5$`. Se pide que sea un 20 %, es decir 0,2. Por tanto `$\lvert p\rvert=0{,}2^{1/5}=0{,}7248$`.

*Error nulo.* Significa que el valor final de la salida iguala al escalón de entrada, es decir, `$M(1)=1$`, lo que determina la constante `$K_M$`. En el regulador aparece un integrador (`$z-1$` en el denominador) de forma automática, que es lo que anula el error.

*Aplicabilidad (¿se puede usar Truxal aquí?).* El regulador va a anular los polos y ceros de la planta. Eso solo es seguro si tienen valor absoluto menor que 1. Además, el error debe pedirse para una entrada escalón. Esta planta tiene un polo en `$0{,}6$` y un cero en `$0$`, y se pide error ante escalón: se puede usar.

*Causalidad (¿se puede programar el regulador?).* El regulador solo puede usar muestras presentes y pasadas. Para ello el modelo no puede reaccionar antes que la planta. Se cuenta el grado de abajo menos el de arriba: la planta tiene `$1-1=0$` y el modelo `$2-0=2$`. Como `$2\ge0$`, se puede programar sin añadir retardos.

*Dónde repasarlo:* [Método de Truxal](/subjects/sistemas-control/t4-truxal/) (secciones 1 a 4) y los [ejercicios resueltos de Truxal](/subjects/sistemas-control/t4-truxal-ejercicios/).

<details>
<summary>Solución del apartado a)</summary>

**Aplicabilidad.** La entrada es un escalón y el equivalente discreto tiene sus polos y ceros dentro del círculo unidad (polo en `$0{,}6$`, cero en `$0$`): el método es aplicable.

**Causalidad.** Con un modelo canónico de segundo orden sin ceros, `$\deg D_M-\deg N_M=2$`, y la planta tiene `$\deg D_{BG}-\deg N_{BG}=1-1=0$`. Como `$2\ge0$`, el regulador es causal y **no hace falta añadir ningún retardo**.

</details>

<details>
<summary>Solución del apartado b)</summary>

El modelo es `$M(z)=\dfrac{K_M}{z^2-2\lvert p\rvert\cos\varphi\,z+\lvert p\rvert^2}$`.

**Paso 1: en qué muestra está el pico.** `$k_p=t_p/T=240/50=4{,}8$`, se redondea a 5.

**Paso 2: ángulo del polo.** Media vuelta repartida en 5 muestras: `$\varphi=\pi/5=0{,}6283$` rad (36°).

**Paso 3: longitud del polo.** El sobreimpulso es `$M_p=\lvert p\rvert^{k_p}$`, luego:

<p class="eq" data-tex>\lvert p\rvert=M_p^{1/k_p}=0{,}2^{1/5}=0{,}7248</p>

**Paso 4: denominador.** Los dos polos son el mismo número con ángulo `$+\varphi$` y `$-\varphi$`. Al multiplicar `$(z-p)(z-\bar p)$` queda:

<p class="eq" data-tex>D_M=z^2-2\lvert p\rvert\cos\varphi\,z+\lvert p\rvert^2=z^2-1{,}1727\,z+0{,}5253</p>

**Estática.** Error nulo ante escalón implica `$M(1)=1$`, luego `$K_M=D_M(1)=1-1{,}1727+0{,}5253=0{,}3526$`:

<p class="eq" data-tex>M(z)=\frac{0{,}3526}{z^2-1{,}1727\,z+0{,}5253}</p>

**Error típico:** usar `$k_p=4{,}8$` sin redondear a la muestra más cercana (5).

</details>

<details>
<summary>Solución del apartado c)</summary>

Se calcula `$D_M-N_M=z^2-1{,}1727\,z+0{,}5253-0{,}3526=z^2-1{,}1727\,z+0{,}1727$`, y con `$N_{BG}=0{,}4\,z$` y `$D_{BG}=z-0{,}6$`:

<p class="eq" data-tex>F(z)=\frac{N_M\,D_{BG}}{N_{BG}\,(D_M-N_M)}=\frac{0{,}3526\,(z-0{,}6)}{0{,}4\,z\,(z^2-1{,}1727\,z+0{,}1727)}=\frac{0{,}8815\,z-0{,}5289}{z^3-1{,}1727\,z^2+0{,}1727\,z}</p>

**Errores típicos:** olvidar dividir por la ganancia de la planta (0,4), y confundir el factor `$z$` del numerador de la planta (un cero en el origen) con un retardo: en realidad aporta grado relativo 0.

</details>

<details>
<summary>Solución del apartado d)</summary>

El denominador `$D_M-N_M$` factoriza como `$(z-1)(z-0{,}1727)$`:

<p class="eq" data-tex>F(z)=\frac{0{,}8815\,(z-0{,}6)}{z\,(z-1)\,(z-0{,}1727)}</p>

El integrador en `$z=1$` aparece de forma espontánea, que es lo que garantiza el error nulo. El cero en `$0{,}6$` y el polo en `$0$` del regulador cancelan el polo y el cero de la planta.

**Comprobación.** Simulando el lazo, el valor final es 1, el sobreimpulso es del 20 % y el máximo se alcanza en la muestra 5 (la salida vale lo mismo en la 6: es el empate habitual cuando `$k_p$` es entero).

**Error típico:** dejar `$D_M-N_M$` sin factorizar y no ver el integrador.

</details>

## Ejercicio 3: Truxal de primer orden con tiempo de establecimiento

Con `$B_0G(z)=\dfrac{0{,}6\,z}{z-0{,}7}$` y `$T=0{,}1$` s, se pide diseñar `$F(z)$` para error nulo ante escalón y `$t_s=0{,}8$ s sin oscilación:

- a) Obtenga el modelo deseado `$M(z)$`.
- b) Calcule la FdeT del regulador `$F(z)$`.
- c) Escriba la ecuación en diferencias del regulador.

<div data-widget="ev34-comprobar" data-cfg='{"items":[{"etq":"a) Polo del modelo p","valor":0.6752,"tol":0.001},{"etq":"a) Constante K_M","valor":0.3248,"tol":0.01},{"etq":"b) Ganancia del regulador","valor":0.5413,"tol":0.01}]}'></div>

**Para entender el ejercicio.** «Sin oscilación» indica que el modelo debe tener un único polo real positivo: la salida se aproxima al valor final de forma monótona, sin sobrepasarlo. Ese polo `$p$` fija la rapidez: cada muestra el error se multiplica por `$p$`, y el tiempo de establecimiento (banda del 5 %, con `$L(0{,}05)\approx-\pi$`) cumple `$p^{k_s}=e^{-\pi}$`, es decir, `$p=e^{-\pi/k_s}$`. El error nulo se logra igual que en el ejercicio anterior (`$M(1)=1$` y un integrador en el regulador). Aquí la planta tiene un cero en el origen, que no se debe confundir con un retardo: no retrasa la respuesta. *Dónde repasarlo:* [Método de Truxal](/subjects/sistemas-control/t4-truxal/), ejemplo A (primer orden con error nulo).

<details>
<summary>Solución del apartado a)</summary>

Sin oscilación basta un modelo de primer orden, `$M(z)=\dfrac{K_M}{z-p}$`. Es causal sin retardos, porque su grado relativo (1) supera al de la planta (0).

- **Dinámica.** `$k_s=0{,}8/0{,}1=8$` muestras, luego `$p=e^{-\pi/8}=0{,}6752$`.
- **Estática.** Error nulo implica `$M(1)=1$`, luego `$K_M=1-p=0{,}3248$`.

<p class="eq" data-tex>M(z)=\frac{0{,}3248}{z-0{,}6752}</p>

</details>

<details>
<summary>Solución del apartado b)</summary>

Se tiene `$D_M-N_M=z-0{,}6752-0{,}3248=z-1$`, donde aparece el integrador. Con `$N_{BG}=0{,}6\,z$` y `$D_{BG}=z-0{,}7$`:

<p class="eq" data-tex>F(z)=\frac{K_M\,(z-0{,}7)}{0{,}6\,z\,(z-1)}=\frac{0{,}5413\,(z-0{,}7)}{z\,(z-1)}=\frac{0{,}5413\,z-0{,}3789}{z^2-z}</p>

</details>

<details>
<summary>Solución del apartado c)</summary>

Dividiendo numerador y denominador por `$z^2$`: `$(1-z^{-1})A(z)=(0{,}5413\,z^{-1}-0{,}3789\,z^{-2})E(z)$`, luego

<p class="eq" data-tex>a[k]=a[k-1]+0{,}5413\,e[k-1]-0{,}3789\,e[k-2]</p>

Como el regulador tiene un retardo de entrada-salida de una muestra, la acción de este instante usa el error de la muestra anterior. Simulando, la salida alcanza el 95 % en la muestra 8 y termina en 1.

</details>
