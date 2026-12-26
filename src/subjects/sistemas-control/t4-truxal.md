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

## 0. La idea en cuatro frases

1. La **planta** `$BG$` es lo que se quiere controlar (por ejemplo, un motor). Viene dada y no se puede cambiar.
2. El **modelo** `$M$` es el comportamiento que se quiere para el conjunto completo: entra la referencia `$r$` y sale `$c$`. Lo escribes tú a partir de lo que pide el enunciado.
3. El **regulador** `$F$` es el programa que hay que diseñar para que la planta se comporte como `$M$`.
4. Orden de trabajo: se piden unos objetivos, con ellos se escribe `$M$`, y con `$M$` y la planta se despeja `$F$`.

## 1. De dónde salen las fórmulas

Sigue la señal por el lazo, bloque a bloque. Un bloque multiplica lo que le entra.

| Paso | Qué ocurre | Ecuación |
|---|---|---|
| Restador | El error es lo que quiero menos lo que tengo | `$E=R-C$` |
| Regulador | A partir del error decide la acción | `$A=F\,E$` |
| Planta | Recibe la acción y produce la salida | `$C=BG\,A$` |

Se meten unas ecuaciones dentro de otras:

<p class="eq" data-tex>C=BG\cdot F\cdot(R-C)\;\Rightarrow\;C=F\,BG\,R-F\,BG\,C\;\Rightarrow\;C\,(1+F\,BG)=F\,BG\,R</p>

`$M$` se define como salida dividida entre referencia:

<p class="eq" data-tex>M=\frac{C}{R}=\frac{F\,BG}{1+F\,BG}</p>

Ahora `$M$` se conoce (la has elegido) y falta `$F$`. Se despeja:

<p class="eq" data-tex>M\,(1+F\,BG)=F\,BG\;\Rightarrow\;M=F\,BG-M\,F\,BG=F\,BG\,(1-M)\;\Rightarrow\;F=\frac{M}{BG\,(1-M)}</p>

Cada función es una fracción: `$M=N_M/D_M$` y `$BG=N_{BG}/D_{BG}$` (`$N$` es el numerador y `$D$` el denominador). Como `$1-M=(D_M-N_M)/D_M$`, los dos `$D_M$` se van al dividir `$M$` entre `$1-M$`:

<p class="eq" data-tex>F=\frac{N_M}{D_M-N_M}\cdot\frac{D_{BG}}{N_{BG}}</p>

Qué significa cada trozo:

- `$D_{BG}/N_{BG}$` es la planta **puesta del revés**. Al multiplicar `$F$` por la planta, ambas se anulan (se cancelan sus polos y ceros). Es como deshacer lo que hace la planta para poder imponer otro comportamiento.
- `$N_M/(D_M-N_M)$` es el comportamiento nuevo, el que has pedido.
- Si quieres que la salida termine valiendo lo mismo que la referencia, pides `$M(1)=1$`, es decir, `$N_M(1)=D_M(1)$`. Entonces `$D_M-N_M$` vale cero en `$z=1$`: `$F$` tiene un factor `$(z-1)$` abajo. Eso es un **integrador**, que sigue corrigiendo mientras quede error.

**Si hay un sensor de ganancia `$H$` en la realimentación**, el error es `$E=R-H\,C$`. Repitiendo los mismos pasos:

<p class="eq" data-tex>M=\frac{F\,BG}{1+F\,BG\,H}\;\Rightarrow\;F=\frac{M}{BG\,(1-H\,M)}=\frac{N_M\,D_{BG}}{N_{BG}\,(D_M-H\,N_M)}</p>

## 1b. Cómo pasar la planta a discreta

El computador solo actúa cada `$T$` segundos y mantiene la acción constante entre medias (retenedor de orden cero, ZOH). `$B_0G(z)$` describe la planta vista así.

<p class="eq" data-tex>B_0G(z)=(1-z^{-1})\;\mathcal{Z}\!\left[\frac{G(s)}{s}\right]</p>

Para una planta de primer orden `$G(s)=K/(\tau s+1)$` basta con dos cuentas:

1. `$a=e^{-T/\tau}$`. Es el polo discreto.
2. `$b=K\,(1-a)$`. Es el numerador.

El resultado es `$B_0G(z)=b/(z-a)$`. Con `$K=3$`, `$\tau=0{,}25$` s y `$T=0{,}05$` s: `$a=0{,}8187$`, `$b=0{,}5439$`.

En Matlab: `BG = c2d(G, T, 'zoh')`. La explicación completa está en [Equivalente discreto, apartado 3](/subjects/sistemas-control/t1-muestreados/) y se puede probar en la [herramienta](/subjects/sistemas-control/t1-herramienta/). Esto es para la planta; el regulador PID se discretiza [de otra forma](/subjects/sistemas-control/t4-discretizacion/).

## 2. Cómo se fija el modelo M(z)

Primero hay que conocer las palabras:

| Símbolo | Qué es |
|---|---|
| `$k$` | Número de muestra. La muestra `$k$` ocurre en el tiempo `$t=kT$` |
| `$k_s$` | Cuántas muestras tarda la salida en quedarse cerca (a un 5 %) del valor final. `$k_s=t_s/T$` |
| `$k_p$` | En qué muestra llega el pico más alto. `$k_p=t_p/T$` |
| `$M_p$` | Cuánto se pasa el pico respecto al valor final (0,25 es un 25 %) |
| `$p$` | Polo del modelo. Decide la rapidez y si hay oscilación |
| `$K_M$` | Numerador del modelo. Decide en qué valor termina la salida |

El modelo tiene dos partes. El **denominador** decide *cómo* llega la salida (rapidez y oscilación). El **numerador** `$K_M$` decide *adónde* llega.

| Qué se pide | Modelo | Cómo se calculan los polos |
|---|---|---|
| Sin oscilación | `$M(z)=\dfrac{K_M}{z-p}$` | `$p=e^{-\pi/k_s}$` |
| Con sobreimpulso y pico | `$M(z)=\dfrac{K_M}{z^2-2\lvert p\rvert\cos\varphi\,z+\lvert p\rvert^2}$` | `$\varphi=\pi/k_p$`, `$\lvert p\rvert=M_p^{1/k_p}$` |

**Por qué `$p=e^{-\pi/k_s}$`.** En el modelo sin oscilación, la distancia al valor final se multiplica por `$p$` en cada muestra. Tras `$k_s$` muestras queda `$p^{k_s}$`. Se quiere que quede un 5 % o menos. El curso usa `$p^{k_s}=e^{-\pi}=0{,}043$`. Despejando sale la fórmula. Si el enunciado manda usar `$L(0{,}05)\approx-3$`, se escribe 3 en lugar de `$\pi$`.

**Cuánto vale `$K_M$`.** Cuando todo se ha parado, la salida vale `$M(1)$` veces el escalón de entrada (poner `$z=1$` significa «esperar mucho»). Entonces:

- Sin error (`$H=1$`): `$M(1)=1$`, es decir, `$K_M=D_M(1)$`. En primer orden, `$K_M=1-p$`.
- Con error `$e_{rp}$` y sensor `$H$`: `$M(1)=(1-e_{rp})/H(1)$` y `$K_M=M(1)\cdot D_M(1)$`.
- Si el enunciado pide `$c(\infty)=r(\infty)$`, pide `$M(1)=1$` aunque `$H\neq1$`.

## 3. Causalidad: cuántos retardos hay que añadir

**Causal** significa que el regulador solo usa lo que ya ha pasado o está pasando. No puede adivinar el futuro. Un `$F(z)$` es causal si el grado de su denominador es igual o mayor que el del numerador.

El **grado relativo** es el grado de abajo menos el grado de arriba. Indica cuántas muestras tarda la salida en empezar a moverse. Ejemplos: `$0{,}4/(z-0{,}7)$` tiene `$1-0=1$`; `$0{,}4\,z/(z-0{,}6)$` tiene `$1-1=0$`.

La regla es:

> El modelo no puede reaccionar antes que la planta: grado relativo del modelo `$\ge$` grado relativo de la planta.

- Si se cumple, no se añade nada.
- Si no se cumple, se añaden al modelo los retardos que falten (factores `$z$` en el denominador).

Número de retardos: `$r=(\text{grado relativo de la planta})-n_0$`, con `$n_0=1$` (primer orden) o `$n_0=2$` (segundo orden). Si sale cero o negativo, `$r=0$`.

Cuando se añaden retardos:

- La salida empieza `$r$` muestras más tarde, así que se diseña con `$k_s'=k_s-r$` o `$k_p'=k_p-r$`.
- `$D_M(z)=z^r\,D_{M0}(z)$`, donde `$D_{M0}$` es el denominador sin retardos. `$K_M$` no cambia por el factor `$z^r$`, porque vale 1 en `$z=1$`.

## 4. Procedimiento completo

1. Calcular el equivalente discreto de la planta (ZOH), si no lo dan.
2. Elegir el modelo canónico según haya o no oscilación y comprobar la **causalidad**; añadir retardos si hace falta.
3. Deducir `$p$` (o `$\lvert p\rvert$` y `$\varphi$`) de las especificaciones dinámicas, descontando los retardos añadidos.
4. Deducir `$K_M$` de la especificación estática.
5. Calcular `$F=N_MD_{BG}/\bigl[N_{BG}(D_M-N_M)\bigr]$`, simplificar y comprobar el integrador cuando `$e_{rp}=0$`.
6. Escribir la **ecuación en diferencias** de `$F$` y verificar por simulación.

## Ejemplo A: primer orden con error nulo

**Datos.** Planta `$BG(z)=\dfrac{0{,}4}{z-0{,}7}$`, `$T=0{,}2$` s, `$H=1$`.

**Objetivos.** (1) Terminar sin error ante un escalón. (2) Estar estabilizado en `$t_s=1{,}6$` s. (3) No oscilar.

**Paso 1. Elegir el tipo de modelo.** No se quiere oscilación, luego primer orden: `$M(z)=K_M/(z-p)$`. Esto cumple el objetivo 3: un polo real entre 0 y 1 hace que la salida suba sin pasarse.

**Paso 2. ¿Hay que añadir retardos?** No.

- Planta: abajo grado 1, arriba grado 0. Grado relativo 1. La planta tarda una muestra en reaccionar.
- Modelo: abajo grado 1, arriba grado 0. Grado relativo 1. El modelo también tarda una muestra.

El modelo ya incluye ese retardo dentro de su propio `$z-p$`. `$r=1-1=0$`.

**Paso 3. Rapidez (objetivo 2).** `$k_s=t_s/T=1{,}6/0{,}2=8$` muestras. Por tanto `$p=e^{-\pi/8}=0{,}6752$`.

**Paso 4. Valor final (objetivo 1).** Se pide `$M(1)=K_M/(1-p)=1$`. Por tanto `$K_M=1-0{,}6752=0{,}3248$`.

<p class="eq" data-tex>M(z)=\frac{0{,}3248}{z-0{,}6752}</p>

**Paso 5. Comprobar que el modelo cumple.** Ante un escalón, `$c[k]=0{,}6752\,c[k-1]+0{,}3248$`:

| Muestra `$k$` | 0 | 1 | 2 | 4 | 8 |
|---|---|---|---|---|---|
| Salida | 0 | 0,32 | 0,54 | 0,79 | 0,96 |

La salida sube sin pasarse (objetivo 3), en la muestra 8 (1,6 s) está a menos del 5 % de 1 (objetivo 2) y termina en 1 (objetivo 1).

**Paso 6. Sacar el regulador.** Con el modelo y la planta se calcula `$F$` (la planta no se calcula: es un dato). `$D_M-N_M=(z-0{,}6752)-0{,}3248=z-1$`:

<p class="eq" data-tex>F(z)=\frac{N_M\,D_{BG}}{N_{BG}\,(D_M-N_M)}=\frac{0{,}3248\,(z-0{,}7)}{0{,}4\,(z-1)}=0{,}812\,\frac{z-0{,}7}{z-1}</p>

El `$z-1$` de abajo es el integrador. El `$z-0{,}7$` de arriba anula el polo de la planta.

**Paso 7. Programarlo.** `$a[k]=a[k-1]+0{,}812\,e[k]-0{,}5684\,e[k-1]$`.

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

**Aplicabilidad** responde a la pregunta «¿puedo usar este método con esta planta y este enunciado?». Se comprueban dos cosas:

1. **Los polos y ceros de la planta están dentro del círculo unidad** (su valor absoluto es menor que 1). El regulador los anula. La anulación nunca es exacta, porque la planta real no es idéntica a la fórmula. Dentro del círculo, el resto que queda se apaga solo. Fuera, crece sin parar. Un cero fuera del círculo no se anula: se copia en `$N_M$` y el modelo deja de ser el canónico.
2. **El error se especifica para una entrada escalón.** El modelo solo tiene un número libre en el numerador, `$K_M$`, y alcanza para ese caso.

## Errores típicos

- Olvidar restar `$N_M$` en el denominador: sin el integrador, el error ya no es nulo.
- Usar `$K_M=1-p$` también cuando `$e_{rp}\neq0$`, o la ganancia de la planta `$b$` en `$K_M$` en lugar de en `$F$`.
- No descontar los retardos añadidos de `$k_p$` o `$k_s$`.
- Dar por bueno `$F$` sin comprobar la causalidad ni el valor final por simulación.
