---
title: "Práctica 4: guía de la prueba (conceptos, pistas y trampas)"
asignatura: sistemas-control
tipo: ejercicio
tema: "Laboratorio · Práctica 4"
orden: 55
resumen: "Los tipos de pregunta de la prueba de la práctica 4, explicados por lo que comprueban cada uno: método, pistas, trampas y simuladores. El test para practicar está en una página aparte."
keywords: [lugar de las raíces, ganancia significativa, polos de la planta, tabla discreta, cero, K_BG, dominancia en z, criterios de dominancia, polo doble, lazo cerrado, práctica 4, prueba, examen, tiempo de pico, polos reales, feedback, zpk, tf, planta inestable, rango de ganancias, polo dominante, simplificar orden, discreto, test dinámico]
---

Las secciones 1 a 6 recogen los tipos de pregunta de la primera convocatoria y las secciones 7 a 14 otros tipos y variantes que han aparecido después: cambian los números y las trampas, pero la idea es la misma. Cuando termines, practica en el [test de esta práctica](/subjects/sistemas-control/p4-prueba-tipo-test/). Todas se resuelven con la misma idea: **la respuesta al escalón la decide dónde están los polos de lazo cerrado**. Cada apartado explica qué concepto se evalúa, cómo se resuelve y en qué se suele fallar. Al final hay un test que repite estos tipos con números distintos. Los comandos de Matlab están en la sección 4 de [`SC_P4.m`](/assets/docs/subjects/sistemas-control/SC_P4.m).

## Antes de empezar: del polo al comportamiento

Método para cualquier pregunta: cerrar el lazo, escribir la ecuación característica `$1 + F\,G\,H = 0$`, calcular sus raíces y clasificarlas.

| Polos de lazo cerrado | Continuo (s) | Discreto (z) | Comportamiento |
|---|---|---|---|
| Reales y distintos | `$\operatorname{Re} \lt 0$` | `$\lvert p\rvert \lt 1$` | Sobreamortiguado: sin pico |
| Reales e iguales | `$\operatorname{Re} \lt 0$` | `$\lvert p\rvert \lt 1$` | Críticamente amortiguado: sin pico |
| Par complejo | `$\sigma \pm j\omega$`, `$\sigma \lt 0$` | `$r\,e^{\pm j\varphi}$`, `$r \lt 1$` | Subamortiguado: oscila y tiene pico |
| Par complejo en el límite | `$\sigma = 0$` | `$r = 1$` | Oscilación sostenida |
| Alguno fuera | `$\operatorname{Re} \gt 0$` | `$\lvert p\rvert \gt 1$` | Inestable |

Dos reglas que se usan en todo el documento:

- **Sin parte imaginaria no hay oscilación**, y sin oscilación no existe `$t_p$` ni `$M_p$`.
- **Primero la estabilidad, después el amortiguamiento.** La estabilidad depende de dónde están los polos (semiplano izquierdo o círculo unidad). El amortiguamiento depende de si son reales o complejos, pero en una tabla de examen **solo se rellena si el sistema es estable**: si no lo es, se escribe «No procede» (igual que tₛ, tₚ y Mₚ).
- **Amortiguamiento crítico ⇒ polo doble real:** los dos polos son iguales y su **parte imaginaria es 0**. En una tabla con huecos del tipo `0,83 + j[ ] ; [ ] − j[ ]`, los dos huecos imaginarios son 0 y el hueco de la parte real repite el mismo valor.

## 1. Tiempo de pico con dos polos reales

<div class="enun">

**Enunciado.** Planta con polos en `$s = -2$` y `$s = -20$`, ganancia significativa unitaria, `$H = 1$`, regulador `$F = 2$`. ¿Cuánto vale `$t_p$`?

</div>

**Concepto.** El tiempo de pico es el instante del primer máximo, y solo hay máximo si la respuesta oscila, es decir, si los polos de lazo cerrado son complejos. Antes de aplicar `$t_p = \pi/\omega$` hay que comprobar que existe `$\omega$`.

**Resolución.**

1. Ganancia significativa unitaria: `$G(0) = 1$`, luego `$G(s) = 40/((s+2)(s+20))$`.
2. Ecuación característica: `$1 + F\,G = 0$` ⇒ `$s^2 + 22s + 40 + 80 = s^2 + 22s + 120 = 0$`.
3. Discriminante: `$22^2 - 4\cdot 120 = 4 \gt 0$`. Polos reales: `$s = -10$` y `$s = -12$`.
4. **No existe tiempo de pico.** La respuesta: «No existe tiempo de pico para este sistema».

<div class="trap">

**Error típico.** Elegir una opción numérica (0,41 s en la captura) por haber sustituido en `$\pi/\omega$` sin mirar el discriminante. Las opciones con segundos son el cebo: primero se mira el signo de `$D$`.

</div>

<details class="think">
<summary>Piensa antes de abrir: ¿a partir de qué F aparece el pico?</summary>

Cuando `$D = 22^2 - 4(40 + 40F) = 324 - 160F \lt 0$`, es decir, `$F \gt 2{,}025$`. Con `$F = 2$` se está justo en el borde: los polos (−10 y −12) están muy juntos pero siguen siendo reales.

</details>

## 2. Ganancias y comportamientos en discreto

<div class="enun">

**Enunciado.** Se ejecuta este código para tres ganancias y se obtienen los polos de lazo cerrado. Hay que decir qué ganancia da un sistema críticamente amortiguado, cuál subamortiguado y cuál inestable.

```matlab
for K=[0.001 10 40]
	M=feedback(K*bg,1);
	[NumM,DenM]=tfdata(M, 'v');
	raicesDenM=roots(DenM);
	x=x+1;
	polos(x,1:2)=raicesDenM';
end
polos
```

```text
polos =

   ±1

   0.6463 ± 0.6427i

   0.2488 ± 1.2008i
```

</div>

**Concepto.** En discreto la estabilidad es `$\lvert p\rvert \lt 1$` (dentro del círculo unidad). El módulo indica cuánto se apaga la respuesta y la parte imaginaria (el ángulo) cuánto oscila. Se lee cada fila así:

- Raíces reales e iguales: **crítico**. Raíces reales distintas: sobreamortiguado.
- Par complejo con `$\lvert p\rvert \lt 1$`: **subamortiguado**.
- Algún `$\lvert p\rvert \gt 1$`: **inestable**.

| K | Polos | `$\lvert p\rvert$` | Conclusión |
|---|---|---|---|
| 0,001 | dos raíces reales iguales (≈ 1) | ≈ 1 | **críticamente amortiguado** |
| 10 | `$0{,}6463 \pm 0{,}6427i$` | `$\sqrt{0{,}6463^2 + 0{,}6427^2} = 0{,}9115 \lt 1$` | **subamortiguado** |
| 40 | `$0{,}2488 \pm 1{,}2008i$` | `$\sqrt{0{,}2488^2 + 1{,}2008^2} = 1{,}2263 \gt 1$` | **inestable** |

**Comprobación.** Al subir `$K$`, los polos reales se acercan, se juntan (crítico), pasan a complejos (subamortiguado) y acaban cruzando el círculo unidad (inestable). Las ganancias salen siempre en el orden crítico < subamortiguado < inestable, que es una forma rápida de verificar la respuesta.

<div class="trap">

**Error típico (el de la captura).** Marcar `$10 \to$` crítico y `$0{,}001 \to$` subamortiguado. Un par complejo nunca es crítico: crítico exige raíces reales iguales.

</div>

## 3. Tabla de una planta inestable

<div class="enun">

**Enunciado.** Planta `$G(s) = K_G/((s-1)(s+9))$` con regulador proporcional `$K$` y realimentación unitaria. Hay que completar una tabla (estable, polos, `$t_s$`, `$t_p$`, `$M_p$`, amortiguamiento) para `$K = 1;\ 2{,}8;\ 4{,}6;\ 0{,}01$`.

</div>

**Paso 1: la ecuación característica.** La tabla da para `$K = 1$` los polos `$-8$` y `$0$`, y de ahí sale `$K_G = 9$`. El denominador de lazo cerrado es

<p class="eq" data-tex>(s-1)(s+9)+9K=s^2+8s+9(K-1)</p>

**Paso 2: qué se deduce de ella.**

- **Estabilidad.** En un sistema de orden 2 basta con que todos los coeficientes sean positivos: `$9(K-1) \gt 0$` ⇒ **`$K \gt 1$`**. La planta es inestable en lazo abierto (polo en `$+1$`) y la ganancia lo arrastra hacia la izquierda.
- **Parte real fija.** La suma de los polos es el coeficiente de `$s$` cambiado de signo, `$-8$`, y no depende de `$K$`. Con un par complejo, cada polo tiene parte real **`$-4$`**, así que `$\sigma = 4$` y `$t_s = \pi/4 = 785\,\text{ms}$`.
- **Tipo de polos.** `$s = -4 \pm \sqrt{16 - 9(K-1)}$`. Son reales si `$K \le 25/9$`, iguales en `$K = 25/9 \approx 2{,}8$` y complejos para `$K \gt 2{,}8$`.

**Paso 3: cuándo «procede» cada columna.**

| Columna | Procede si… |
|---|---|
| `$t_s$` | El sistema es estable |
| `$t_p$` y `$M_p$` | El sistema es estable **y** tiene polos complejos |
| Amortiguamiento | El sistema es estable (si no, «No procede»); entonces solo mira si los polos son reales distintos, iguales o complejos |

**Tabla resuelta.**

| K | Estable | Polos (de menor a mayor parte real) | `$t_s$` | `$t_p$` | `$M_p$` | Amortiguamiento |
|---|---|---|---|---|---|---|
| 1 | No (polo en 0) | `$-8 ;\ 0$` | No procede | No procede | No procede | No procede |
| 2,8 | Sí | `$-4+j0 ;\ -4-j0$` (doble) | ≈ 1,2 s (ver nota) | No procede | No procede | Crítico |
| 4,6 | Sí | `$-4+j4 ;\ -4-j4$` | 785 ms | 785 ms | `$e^{-\pi} = 4{,}32 \%$` | Subamortiguado |
| 0,01 | No (polo en +0,99) | `$-8{,}99+j0 ;\ 0{,}99-j0$` | No procede | No procede | No procede | No procede |

Fila de `$K = 4{,}6$`: `$\omega = \pi/t_p = 4$`, `$t_s = \pi/\sigma = 785\,\text{ms}$` y `$M_p = e^{-\pi\sigma/\omega} = e^{-\pi} = 4{,}32 \%$`. La fila de `$K = 0{,}01$` es **inestable**: sus polos son `$-8{,}991$` y `$+0{,}991$` (reales, pero uno positivo). Con un sistema inestable no se habla de `$t_s$` ni de amortiguamiento.

**Nota sobre `$t_s$` en la fila crítica.** Con polo doble la respuesta es `$1-(1+x)e^{-x}$`, con `$x=\sigma t$`, y `$\pi/\sigma$` (que sale de la envolvente de una oscilación) no se aplica. Entra en la banda del 5 % cuando `$x-\ln(1+x)=\pi$`, es decir `$x \approx 4{,}9$`: **unas 5 constantes de tiempo**, `$t_s \approx 5/\sigma = 1{,}25$ s` (con el 5 % exacto, `$x = 4{,}74$` y 1,19 s). Si el desplegable ofrece varios valores, elige el más cercano a 1,2 s, no 785 ms.

Mueve `$K$` y comprueba la tabla fila a fila:

<div data-widget="p4-tabla-inestable"></div>

## 4. Comando de Matlab del lazo cerrado

<div class="enun">

**Enunciado.** Planta `g`, realimentación `$H(s) = 3$`, regulador `$F(s) = 2$`. ¿Qué comando calcula `$M(s)$`?

</div>

**Concepto.** El lazo cerrado con realimentación negativa es

<p class="eq" data-tex>M=\frac{F\,G}{1+F\,G\,H}</p>

`feedback(sys1, sys2)` calcula `$\mathrm{sys}_1/(1+\mathrm{sys}_1\,\mathrm{sys}_2)$`. Por tanto, en el **primer argumento va la cadena directa** (regulador en serie con la planta, `2*g`) y en el **segundo la rama de retorno** (el sensor, `3`).

**Respuesta correcta:** `M=feedback(2*g,3)`.

Por qué fallan las otras opciones de la captura:

- `feedback(3*g,2)`: intercambia `$F$` y `$H$`.
- `feedback(3*g,3*g*2)`: mete la planta y ambas ganancias en la rama de retorno.
- `feedback(series(2,g,3))`: `series` combina dos sistemas, no sirve para multiplicar ganancias, y además `feedback` recibiría un solo argumento (realimentación unitaria, sin `$H$`).

## 5. ¿Es razonable simplificar un sistema de orden 2 con polos complejos conjugados?

<div class="tip">

**Respuesta modelo.** **No.** Se puede sustituir un sistema por otro de menor orden cuando hay un **polo dominante**: un polo mucho más lento que el resto, cuyo modo domina la respuesta porque los demás se extinguen enseguida. Los dos polos de un par conjugado `$\sigma \pm j\omega$` tienen **la misma parte real**, así que sus modos se apagan a la misma velocidad y ninguno domina. Además, quitar uno dejaría un polo complejo suelto, que no corresponde a ningún sistema real, y un sistema de orden 1 no puede oscilar, así que se perdería el sobreimpulso.

</div>

**Cuándo sí es razonable** (con polos reales): si el polo rápido `$p_2$` cumple `$\lvert p_2\rvert \ge 5$` a `$10$` veces `$\lvert p_1\rvert$` en continuo (o está mucho más cerca del origen en `$z$`). Se elimina el rápido, se conserva el lento y se **reajusta la ganancia para no cambiar el valor final** `$M(0)$`. Ejemplo:

<p class="eq" data-tex>\frac{15}{(s+1)(s+15)}\approx\frac{1}{s+1}</p>

## 6. Emparejar funciones de transferencia y comandos

**Concepto.** Matlab define una FdeT de dos formas distintas:

- `zpk(ceros, polos, ganancia, T)` recibe **los polos tal cual**, con su signo: `(z - 0.2)` es el polo `0.2`, y `(z + 0.2)` es el polo `-0.2`. La ganancia multiplica la forma factorizada.
- `tf(num, den, T)` recibe los **coeficientes** de numerador y denominador en potencias decrecientes de `$z$`.

El cuarto argumento es el periodo de muestreo **en segundos** (`0.04` para 40 ms). Sin él, el sistema sería continuo.

Con `$T = 40\,\text{ms}$`:

| Función | Comando |
|---|---|
| `$X_1 = 3/((z - 0{,}2)(z - 0{,}6))$` | `zpk([],[0.2 0.6],3,0.04)` |
| `$X_2 = 3/((z + 0{,}2)(z + 0{,}6))$` | `tf(3,[1 0.8 0.12],0.04)` (o `zpk([],[-0.2 -0.6],3,0.04)`) |

Para `tf`, el denominador se desarrolla: `$(z + 0{,}2)(z + 0{,}6) = z^2 + 0{,}8z + 0{,}12$`, de ahí `[1 0.8 0.12]`.

<div class="trap">

**Errores típicos.** `tf([3],[0.2 0.6],0.04)` es `$3/(0{,}2z + 0{,}6)$`: un solo polo en `$z = -3$`, no dos polos. Y `zpk([],[0.2 0.6],3,0.04)` para `$X_2$` tiene los polos con el signo cambiado.

</div>

## Otros tipos de pregunta: qué comprueban y cómo resolverlos

Para cada tipo se indica **qué se está comprobando**, el método, las pistas del enunciado y las trampas. Los números de los ejemplos son solo ilustrativos: el test genera otros distintos cada vez.

## 7. Leer una tabla de polos de un barrido de K

**Qué se comprueba.** Un bucle `for K=[...]` cierra el lazo con cada ganancia y guarda las raíces del denominador, **una fila por K y en el orden del vector**. La pregunta pide asociar cada K con un comportamiento, o al revés: dado el comportamiento, completar los polos que faltan.

**La huella de cada comportamiento** (en un sistema continuo):

| Comportamiento | Polos dominantes |
|---|---|
| Sobreamortiguado | dos reales **distintos**, negativos |
| Críticamente amortiguado | un real **doble**: dos valores iguales, **parte imaginaria 0** |
| Subamortiguado | par complejo con parte real **negativa** |
| Oscilante con amplitud constante | par imaginario puro: parte real **0** |
| No acotado (inestable) | parte real **positiva** |

**Cómo clasificar una fila**, en este orden: (1) ¿alguna raíz con parte real positiva? Inestable, aunque las demás sean muy negativas. (2) ¿Hay un par complejo? Subamortiguado. (3) Todo real: ¿hay una raíz repetida? Crítico. (4) Todo real y distinto: sobreamortiguado.

**Pistas y trucos.**

- **Los polos dominantes son los más cercanos al eje imaginario.** Una raíz real mucho más a la izquierda (varias veces) se apaga enseguida y no decide el comportamiento: por eso la tercera raíz de cada fila no ayuda a clasificar.
- **El orden de los K sigue el recorrido de los polos** al subir la ganancia: reales → se juntan (crítico) → complejos → cruzan el eje imaginario → semiplano derecho. Si los K van en orden creciente, los comportamientos salen en ese orden.
- **El crítico es un único valor de K.** En un examen viene redondeado: dos raíces casi iguales y una tercera lejana indican la fila crítica.
- **Cómo deducir la planta de la tabla** (útil para comprobar): la suma de las raíces es constante e igual al coeficiente de `$s^2$` cambiado de signo; el producto cambia con K y da la ganancia de lazo.

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"s","alto":320,"titulo":"Ejemplo: g(s)=6/(s(s+4)(s+12)). Cada punto de color es un K distinto","num":[6],"den":[1,16,48,0],"Kmax":230,"marcas":[{"K":4,"txt":"K=4","c":"#1f4e9c"},{"K":6.732,"txt":"K=6,73","c":"#2e8b57"},{"K":29,"txt":"K=29","c":"#e67e22"},{"K":218,"txt":"K=218","c":"#c0392b"}]}'></div>

**Por qué ocurre.** Para una planta `$g(s)=K_G/(s(s+a)(s+b))$` el denominador de lazo cerrado es `$s^3+(a+b)s^2+ab\,s+K_GK$`. Los polos en `$0$` y `$-a$` se acercan y chocan en el punto donde `$dK/ds=0$` (K crítico, `$s=\tfrac{-(a+b)+\sqrt{(a+b)^2-3ab}}{3}$`). Después se hacen complejos y cruzan el eje imaginario cuando se anula la primera columna de Routh: `$K_GK=(a+b)\,ab$`, con `$\omega=\sqrt{ab}$` (oscilación sostenida). Por encima, inestable.

Mueve K y comprueba cada régimen; los botones llevan a los cuatro casos:

<div data-widget="p4-lugar-raices"></div>

## 8. Sistema de orden 2 a partir de su función de transferencia

**Qué se comprueba.** Si el denominador es `$s^2+bs+c$`, decidir sin simular el tipo de respuesta, el tipo de polos y el máximo sobreimpulso.

**Método.**

1. Discriminante `$D=b^2-4c$`. `$D\lt 0$`: polos complejos, subamortiguado. `$D=0$`: polo real doble, crítico. `$D\gt 0$`: reales distintos, sobreamortiguado.
2. Con `$D\lt 0$`: `$\sigma=b/2$` y `$\omega=\sqrt{c-\sigma^2}$`. Los polos son `$-\sigma\pm j\omega$`.
3. `$M_p=e^{-\pi\sigma/\omega}$`, `$t_p=\pi/\omega$`, `$t_s=\pi/\sigma$` (con `$\lvert\ln 0{,}05\rvert\approx\pi$`). Sin parte imaginaria no hay oscilación: `$M_p=0$`.

**Trampas.** (a) El sobreimpulso solo depende del cociente `$\sigma/\omega$`; el numerador (`$K_M$`) solo escala el valor final y no lo cambia. (b) Hay que usar `$\omega=\sqrt{c-\sigma^2}$` y no `$\omega_n=\sqrt c$`: darían un sobreimpulso distinto. (c) Un sobreimpulso del 20 % o más pide `$\sigma/\omega$` pequeño; uno cercano a 0 pide `$\sigma/\omega$` grande.

<div data-widget="figura" data-fig='{"tipo":"polos_resp","alto":520,"xmin":-6,"ymax":5,"tmax":3,"sistemas":[{"nombre":"Subamortiguado: par complejo","sigma":2,"omega":3},{"nombre":"Crítico: polo doble real (parte imaginaria 0)","sigma":3,"omega":0}]}'></div>

## 9. Tiempo de pico con «ganancia significativa» distinta de 1

**Qué se comprueba.** Que sepas construir `$G(s)$` a partir de sus polos y de su ganancia estática, y decidir si hay pico mirando el signo de un discriminante, no la memoria de otro problema.

**Concepto.** «Ganancia significativa» es la ganancia estática, `$G(0)$`. Con dos polos reales `$-p_1$` y `$-p_2$`:

<p class="eq" data-tex>G(s)=\frac{g_0\,p_1p_2}{(s+p_1)(s+p_2)}</p>

El numerador compensa el valor del denominador en `$s=0$` para que `$G(0)=g_0$`. Con regulador `$F$` y `$H=1$`, la ecuación característica es `$s^2+(p_1+p_2)s+p_1p_2(1+g_0F)=0$`.

**Método.** Discriminante `$D=(p_1+p_2)^2-4p_1p_2(1+g_0F)$`. Si `$D\lt 0$`: `$\omega=\sqrt{\lvert D\rvert}/2$` y `$t_p=\pi/\omega$`. Si `$D\ge 0$`: no existe tiempo de pico.

**Atajo.** El pico existe si y solo si

<p class="eq" data-tex>g_0\,F\;\gt\;\frac{(p_1-p_2)^2}{4\,p_1\,p_2}</p>

Cuanto más separados están los polos, más ganancia de lazo hace falta para que se «junten» y se hagan complejos.

**Trampas.** (a) Mismas palabras, distinto resultado: con otros valores de `$g_0$` y `$F$` la respuesta pasa de «no existe» a un valor concreto. Calcula siempre `$D$`. (b) Olvidar `$g_0$` (suponer `$G(0)=1$`) da un número parecido pero erróneo. (c) `$t_p=\pi/\omega_d$`, no `$\pi/\omega_n$`.

<div data-widget="p4-umbral-pico"></div>

## 10. Matlab: qué variable es cada sistema y qué hace `zpk`

**Qué se comprueba.** Saber leer un script con varios sistemas y conocer las dos formas de `zpk`. Las preguntas piden «los polos de la planta», «del equivalente discreto», «del lazo cerrado»…: hay que identificar la variable correcta.

<div data-widget="figura" data-fig='{"tipo":"script","alto":300,"resalta":"BG"}'></div>

**Quién es quién** (el diagrama resalta, como ejemplo, `BG`): `G` es la planta continua (sus polos están en `s`); `BG=c2d(G,T)` su equivalente discreto (polos en `z`); `F` el regulador; `CA=series(F,BG)` la cadena abierta, que es `F·BG`; `c=feedback(CA,1)` el lazo cerrado.

**Las dos formas de `zpk`.**

| Forma | Qué hace | Ejemplo |
|---|---|---|
| `zpk(ceros,polos,k[,T])` | **Construye** un modelo con datos que ya conoces | `zpk([],[-2 -6],3)` |
| `zpk(sistema)` | **Convierte** un modelo existente a forma factorizada, donde se leen ceros, polos y ganancia | `zpk(G)` |

**Pistas y trampas.**

- Como `G`, `BG`, `CA` o `c` ya son modelos, para ver sus polos se usa `zpk(variable)`. Para tenerlos como números: `pole(variable)` o `[z,p,k]=zpkdata(variable,'v')`.
- `zpk(NUMG,DENG)` mezcla el constructor con **coeficientes de polinomio**: no son ceros ni polos, y falta la ganancia. `zpk(NUMG)` o `zpk(DENG)` con un número o vector crean un modelo de ganancia estática: no tiene polos.
- Con el constructor, los polos son las raíces, con **el signo cambiado respecto al factor**: `$(s+2)(s+6)$` se escribe `[-2 -6]` y `$(s-2)(s-6)$` se escribe `[2 6]`. Es el error más típico al emparejar funciones de transferencia con comandos.
- En discreto añade `T` (en **segundos**) como último argumento; si lo omites, el modelo es continuo.

## 11. `zpk` con ganancia estática unitaria

**Qué se comprueba.** Que distingas la ganancia `k` de `zpk` de la ganancia estática del sistema.

**Concepto.** En `zpk(ceros,polos,k,T)`, `k` multiplica a la forma factorizada: `$G(z)=k\,\frac{z-z_0}{(z-p_1)(z-p_2)}$`. La ganancia estática es lo que vale `$G$` en `$z=1$` (equivale a `$s=0$`) y es el valor final de la respuesta al escalón:

<p class="eq" data-tex>G(1)=k\,\frac{1-z_0}{(1-p_1)(1-p_2)}=1\;\Rightarrow\;k=\frac{(1-p_1)(1-p_2)}{1-z_0}</p>

**Trampas.** (a) Poner `$k=(1-p_1)(1-p_2)$`: se olvida el factor del cero y la ganancia estática ya no es 1. (b) Dejar fuera la ganancia: Matlab toma el siguiente número como ganancia y el periodo se pierde (el modelo sale continuo). (c) Cambiar el signo del cero. (d) «Faltan datos»: casi nunca; la ganancia estática es justo el dato que permite calcular `k`. (e) El orden de los polos dentro de los corchetes no importa.

<div data-widget="p4-zpk-ganancia"></div>

## 12. Tabla discreta de una planta inestable con un cero

**Qué se comprueba.** Rellenar una tabla (estable, polos, `$t_s$`, `$t_p$`, `$M_p$`, amortiguamiento) para varios K de una planta discreta `$B_0G(z)=K_{BG}(z+c)/((z-p_1)(z-p_2))$` con un polo fuera del círculo unidad y un cero.

**Paso 1: la ecuación característica.** Con `$kk=K\,K_{BG}$`:

<p class="eq" data-tex>(z-p_1)(z-p_2)+kk\,(z+c)=z^2-(p_1+p_2-kk)\,z+(p_1p_2+c\cdot kk)=0</p>

**Paso 2: sacar `$K_{BG}$` de la tabla.** Si una fila tiene un polo en `$z=1$` (típicamente `K = 1`), la ecuación se anula en `$z=1$`: `$(1-p_1)(1-p_2)+K_{BG}(1+c)=0$`, de donde `$K_{BG}=\frac{(p_1-1)(1-p_2)}{1+c}$`. Es el mismo truco que en continuo (polo en `$s=0$`). Si no hay polo en 1, usa la **suma** de los polos de una fila (`$=p_1+p_2-kk$`) o su **producto** (`$=p_1p_2+c\cdot kk$`). Sirve también para comprobar con otra fila.

**Paso 3: estabilidad.** Para `$z^2+a_1z+a_0$` se piden tres condiciones (Jury): `$\lvert a_0\rvert\lt 1$` (módulo del par complejo), `$1+a_1+a_0\gt 0$` (no hay polo en `$z=1$`: da el límite inferior de K) y `$1-a_1+a_0\gt 0$` (no hay polo en `$z=-1$`). El límite superior de K sale de `$\lvert a_0\rvert=1$`: `$K_{max}=\frac{1-p_1p_2}{c\,K_{BG}}$`.

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":340,"titulo":"Ejemplo en el plano z: dentro del círculo unidad es estable","num":[0.03125,0.01875],"den":[1,-1.6,0.55],"Kmax":120,"marcas":[{"K":1,"txt":"K=1","c":"#1f4e9c"},{"K":2.083,"txt":"K=2,08","c":"#2e8b57"},{"K":6,"txt":"K=6","c":"#e67e22"},{"K":108,"txt":"K=108","c":"#c0392b"}]}'></div>

**Paso 4: cada fila.**

| Situación | Estable | Amortiguamiento | `$t_s$` | `$t_p$`, `$M_p$` |
|---|---|---|---|---|
| Polo en `$z=1$` (K en el límite inferior) | No | No procede | No procede | No procede |
| Polo doble real (D = 0) con `$\lvert p\rvert\lt 1$` | Sí | Crítico (parte imaginaria 0) | ≈ 5 constantes de tiempo | No procede |
| Par complejo con `$\lvert p\rvert\lt 1$` | Sí | Subamortiguado | `$\lceil-\pi/\ln\lvert p\rvert\rceil\,T$` | `$\frac{\pi}{\varphi}T$` y `$\lvert p\rvert^{\pi/\varphi}$` |
| Par complejo con `$\lvert p\rvert\gt 1$` | No | No procede | No procede | No procede |

**Pistas y trampas.**

- **Crítico no es inestable.** El polo doble está dentro del círculo: es estable. Y el amortiguamiento solo se rellena si el sistema es estable.
- **`$\varphi$` de la tabla.** Si te dan `$t_p$` (múltiplo de `$T$`): `$\varphi=\pi T/t_p$`. Si lo calculas con los polos exactos puede salir una centésima distinta: el pico real cae en una muestra entera y la tabla redondea. Elige el valor más cercano.
- **`$t_s$` con polo doble:** no es `$\pi/\lvert\ln p\rvert$` sino ≈ `$5/\lvert\ln p\rvert$` muestras (porque `$x-\ln(1+x)=\pi$` da `$x\approx 4{,}9$`).
- **Ordenar los polos de menor a mayor módulo.** El orden pedido importa en las casillas con desplegable.
- Ejemplo de orden de magnitud: con `$p_1=1{,}1$`, `$p_2=0{,}5$`, `$c=0{,}6$`, `$T=100$` ms sale `$K_{BG}=0{,}03125$`, `$K_c=2{,}08$`, estable para `$1\lt K\lt 24$`; con `$K=6$`: polos `$0{,}71\pm j0{,}40$` (`$\lvert p\rvert=0{,}81$`, `$\varphi=0{,}52$`), `$t_s=16\cdot100=1600$` ms, `$t_p\approx 600$` ms, `$M_p\approx 29\,\%$`.

<div data-widget="p4-tabla-disc"></div>

## 13. ¿Lazo abierto o lazo cerrado? Leer bien el enunciado

**Qué se comprueba.** Que no cierres el lazo dos veces. Hay enunciados que dan la planta `$B_0G(z)$` y piden los polos de lazo cerrado (hay que resolver `$1+K\,B_0G(z)=0$`), y otros que dicen que el sistema **ya realimentado** está *modelado* con una `$M(z)$`.

<div data-widget="figura" data-fig='{"tipo":"bloques","alto":260,"F":"F(s) = K","G":"G(s)","H":"H(s)","entrada":"r(t)","salida":"c(t)"}'></div>

**Regla.** Si la función de transferencia dada es el sistema realimentado (`$M$`, «modelado con…»), sus polos son directamente las raíces de su denominador: no hay que conocer `$K$` ni volver a realimentar. Si es la planta (`$G$` o `$B_0G$`) con un regulador `$F=K$`, los polos de lazo cerrado salen de `$1+K\,G=0$` y dependen de `$K$`.

**Trampas.** Volver a realimentar una `$M$` que ya es lazo cerrado da otros polos (`$1+M=0$`), que suelen aparecer como opciones numéricas. «Faltan datos» solo es correcta si la función dada es de lazo abierto y no se conoce `$K$`. En el enunciado fíjate en el verbo: «controlada por…» (lazo abierto + regulador) frente a «modelado con…» (ya es el sistema).

## 14. Dominancia de polos en el dominio Z

**Qué se comprueba.** Una pregunta abierta: exponer de forma corta y concisa los criterios de dominancia en Z, o razonar si se puede aproximar un sistema por otro de menor orden.

<div class="tip">

**Respuesta modelo.** Un polo es **dominante** si su modo domina la respuesta transitoria: los demás se extinguen antes y pueden despreciarse. En Z cada polo `$p$` aporta un modo `$p^k$` que decae como `$\lvert p\rvert^k$`, así que el dominante es el de **mayor módulo**, el más cercano al círculo unidad (el signo es irrelevante: solo hace alternar el modo). Es razonable sustituir el sistema por uno de orden menor cuando el resto de polos son varias veces más rápidos, medido en muestras hasta el 5 % (`$k=-\pi/\ln\lvert p\rvert$`): una relación de 5 a 10 veces o más, equivalente a `$\ln\lvert p_2\rvert/\ln\lvert p_1\rvert\ge 5$`. Un par complejo conjugado, o un polo real doble, nunca permite reducir, porque ambos polos tienen el mismo módulo. Tras eliminar los rápidos se reajusta la ganancia para conservar el valor final `$M(1)$`.

</div>

**De s a z, sin magia.** Un polo continuo `$s=\sigma+j\omega$` pasa a `$z=e^{sT}$`, de módulo `$e^{\sigma T}$`. Por eso en s se compara `$\lvert\sigma\rvert$` y en z se compara `$\ln\lvert p\rvert=\sigma T$`: es el mismo criterio con otra regla. Muestras hasta entrar en la banda del 5 %:

| Módulo `$\lvert p\rvert$` | 0,1 | 0,3 | 0,5 | 0,7 | 0,9 | 0,95 |
|---|---|---|---|---|---|---|
| Muestras (`$-\pi/\ln\lvert p\rvert$`) | 1,4 | 2,6 | 4,5 | 8,8 | 29,8 | 61,2 |

Dos polos 0,9 y 0,3: `$29{,}8/2{,}6=11{,}4$`, se puede reducir. Dos polos 0,9 y 0,7: `$29{,}8/8{,}8=3{,}4$`, no.

**Criterios, de más a menos importantes.**

1. **Manda el módulo, no el valor.** Con −0,95 y 0,9 domina −0,95.
2. **Separación suficiente:** cociente ≥ 5 (aceptable entre 5 y 10, seguro por encima de 10).
3. **Par complejo o polo doble:** ambos polos tienen el mismo módulo; no hay dominancia entre ellos. Un polo real doble da respuesta críticamente amortiguada y **no** se puede aproximar a orden 1.
4. **Polos cerca de `$z=0$`** se apagan en una o dos muestras y se pueden despreciar.
5. **Un cero cercano a un polo** cancela casi su aporte aunque sea lento: no basta mirar los polos.
6. **Siempre sobre el sistema de lazo cerrado,** y manteniendo `$M(1)$` al simplificar.
7. **Un polo real negativo** no tiene equivalente real en s (`$e^{sT}$` es positivo si s es real): viene de una oscilación a la frecuencia de Nyquist y alterna de signo en cada muestra.

Compara el sistema completo con su versión de orden 1, y comprueba los casos de polo doble y de par complejo:

<div data-widget="p4-dominancia-z"></div>

## A practicar

Cuando hayas leído esta guía, pon a prueba lo aprendido en el **[test de la práctica 4 (preguntas tipo)](/subjects/sistemas-control/p4-prueba-tipo-test/)**: 28 preguntas con datos aleatorios y explicación calculada con tus mismos números.
