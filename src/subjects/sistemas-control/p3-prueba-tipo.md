---
title: "Práctica 3: guía de la prueba (conceptos, pistas y trampas)"
asignatura: sistemas-control
tipo: ejercicio
tema: "Laboratorio · Práctica 3"
orden: 172
resumen: "Los tipos de pregunta de la prueba de la práctica 3 (régimen permanente) explicados por lo que comprueba cada uno: método, pistas, trampas, figuras generadas por código y simuladores. El test está en una página aparte."
keywords: [práctica 3, prueba, examen, régimen permanente, error, tipo de un sistema, constante de error, perturbación, rampa, escalón, ganancia estática, regulador integral, unidades]
---

Cada sección explica **qué se comprueba**, el método, las pistas del enunciado y las trampas. Los números de los ejemplos son solo ilustrativos: el [test de esta práctica](/subjects/sistemas-control/p3-prueba-tipo-test/) genera otros distintos cada vez. Si prefieres empezar por el método, mira primero el [estudio asistido de la práctica 3](/subjects/sistemas-control/p3-estudio-asistido/).

**La caja de herramientas** (todo lo de la prueba sale de aquí):

| Tipo (integradores de la cadena abierta) | Error ante escalón R | Error ante rampa S |
|---|---|---|
| 0 (`$K_p=CA(0)$`) | `$R/(1+K_p)$` | ∞ |
| 1 (`$K_v=\lim s\,CA(s)$`) | 0 | `$S/K_v$` |
| 2 | 0 | 0 |

Siempre: **error = r − v** (con `$H=1$`, `$c=r-e$`), y varias entradas se suman por **superposición**. Si la prueba puntúa negativo los fallos (por ejemplo −0,33), **NS/NC no resta**: contesta solo si estás razonablemente seguro.

## 1. Salida y error de un motor con perturbación (y unidades)

**Qué se comprueba.** Que sabes aplicar la teoría de errores a un sistema tipo 0 con escalón de referencia **y** de perturbación, con unidades.

<div data-widget="figura" data-fig='{"tipo":"bloques","alto":280,"F":"KF","G":"KG\n0.05s + 1","H":"KH","capF":"F(s)","capG":"Sistema motorizado\nG(s)","capH":"H(s)","pert":"p(t)","senales":true,"displayError":true,"tituloEntrada":"Velocidad angular\ndeseada (rpm)","tituloSalida":"Velocidad angular\ncontrolada (rpm)"}'></div>

**Método.**

1. Ganancia de la cadena abierta: `$K_0=K_F\cdot K_G\cdot K_H$`. Es **adimensional** si las unidades son coherentes.
2. Error por la referencia `$R/(1+K_0)$` y por la perturbación `$P/(1+K_0)$`. Se **suman**, porque la perturbación resta a la salida.
3. Salida: `$c=r-e$` (con `$H=1$`). En general, `$c=\dfrac{K_0\,R-P}{1+K_0}$`.

**Pistas y trampas.**

- **Unidades.** Si `$K_F$` está en mV/rpm y `$K_G$` en rpm/V, hay que pasar mV a V (`$\times10^{-3}$`) antes de multiplicar. Es la trampa preferida de este tipo de pregunta: da una `$K_0$` mil veces distinta.
- **Pregunta literal.** Lee si piden la **salida** o el **error**; son valores distintos que suman `$r$`.
- Piden las **unidades** en la respuesta: rpm, rad/s, rad…
- **Perturbación nula** (`$p=0$`): solo queda el error de la referencia.

## 2. Tipo del sistema con entrada rampa

**Qué se comprueba.** Que reconoces el **tipo** a partir de la función de transferencia y eliges la constante que toca.

<div data-widget="figura" data-fig='{"tipo":"bloques","alto":280,"F":"KF","G":"KG\n0.05s² + s","H":"KH","capF":"F(s)","capG":"G(s)","capH":"H(s)","tipoEntrada":"rampa","pert":"p(t)","senales":true,"tituloEntrada":"Posición angular\ndeseada (rad)","tituloSalida":"Posición angular\ncontrolada (rad)"}'></div>

**Método.** `$G(s)=\dfrac{K_G}{s(0{,}05s+1)}$` tiene un factor `$s$` en el denominador: un **integrador**. La cadena abierta es de tipo 1, `$K_v=K_F K_G K_H$` y el error ante rampa es `$S/K_v$`.

**Pistas y trampas.**

- **Cuenta los factores `$s$`** del denominador de la cadena abierta (`$0{,}05s^2+s=s(0{,}05s+1)$` tiene uno).
- **La perturbación no suma.** Entra después del integrador; su error ante escalón es `$P/(1+\infty)=0$`. No la añadas.
- Piden el error con precisión (a la décima) y con unidades **sin tildes** si lo indican.
- **Dónde está el integrador importa.** Si el integrador está en la planta y la perturbación entra antes de él, el rechazo no es total; si entra en la salida (o está el integrador en el regulador, antes de la perturbación), sí lo es. En esta prueba la perturbación siempre entra en la salida de la planta.

## 3. ¿Qué constante de error toca?

**Qué se comprueba.** Elegir la fórmula adecuada a partir del **tipo** y la **entrada**, que a veces solo vienen en palabras: «ganancia estática» (tipo 0, `$K_p$`), «ganancia de orden 1» (tipo 1, `$K_v$`).

**Método.** Mira el tipo en el enunciado; con la tabla de arriba:

- Escalón y tipo 0: `$R/(1+K_p)$`. Escalón y tipo 1: 0.
- Rampa y tipo 0: **infinito** (aunque te den una `$K_p$`). Rampa y tipo 1: `$S/K_v$`.

**Trampas.** Aplicar `$S/(1+K)$` a la rampa (la fórmula es `$S/K_v$`), o contestar «0» cuando el sistema es de tipo 0. Si la ganancia es de orden 1 con rampa, el error **no depende** de `$1+K$`.

## 4. Leer curvas de e(t) y c(t)

**Qué se comprueba.** Relacionar el valor inicial y final de la salida y del error con la teoría.

<div data-widget="figura" data-fig='{"tipo":"curvasRP","alto":300,"K0":2,"tau":0.5,"R":1,"tmax":1.6,"curvas":[{"que":"c","nombre":"Curva A: sube desde 0"},{"que":"e","nombre":"Curva B: baja desde R"}]}'></div>

**Pistas.**

- La **salida** empieza en 0 (parte del reposo) y **sube**. El **error** empieza en `$R$` (porque `$c(0)=0$`, así que `$e=r-0$`) y **baja**.
- Con sensor unitario, `$c(t)+e(t)=R$` en todo instante.
- Valores finales: `$e_\infty=R/(1+K_0)$` y `$c_\infty=R\,K_0/(1+K_0)$`. El cociente `$c_\infty/e_\infty=K_0$`.
- El valor **inicial del error** da la **amplitud del escalón**.

## 5. Displays: valores finitos o infinitos

**Qué se comprueba.** Qué mide cada visor (error `$e$`, señal del regulador `$a$`, salida `$c$`) y cuándo son finitos.

**Método.**

- **Escalón en tipo 0:** `$e=\dfrac{R+P}{1+K_0}$`, `$a=K\,e$`, `$c=\dfrac{K_0 R-P}{1+K_0}$`.
- **Rampa en tipo 0:** el error es infinito. La señal `$a=K\,e$` también, y `$c$` crece sin límite (aunque con pendiente menor que la entrada). Los tres valores son «infinito».

**Trampas.** Olvidar la perturbación; pensar que `$a$` es nula; confundir `$a$` (salida del regulador) con `$c$`.

## 6. Realimentación no unitaria y el significado de «error»

**Qué se comprueba.** Cómo cambian el error y la salida cuando se modifica la ganancia del sensor, según el tipo.

- **Regulador integral (tipo 1):** el error ante escalón es 0 con **cualquier** `$H$` (mientras sea estable), porque el integrador sigue integrando hasta que `$e=r-v=0$`. Lo que cambia es la salida: `$c=r/H$`. **El error se mantiene invariante.**
- **Regulador proporcional (tipo 0):** `$e=R/(1+K\,G(0)\,H)$`. Si `$H$` crece, el error disminuye; si decrece, aumenta.

**Trampa.** Confundir el error `$e=r-v$` con la diferencia `$r-c$`: con `$H\neq1$` no coinciden.

## 7. Sistema discreto con integrador, perturbación y rampa

**Qué se comprueba.** Aplicar la misma teoría a un sistema muestreado y entender que el integrador del regulador rechaza la perturbación.

<div data-widget="figura" data-fig='{"tipo":"bloques","alto":280,"discreto":true,"F":"Kᵢ/(z−1)","G":"g/(τs+1)","H":"1","capF":"Regulador","capG":"Planta","capH":"Sensor","tipoEntrada":"rampa","pert":"p(t)","senales":true}'></div>

**Método.**

1. El regulador `$K_i/(z-1)$` tiene un polo en `$z=1$`: **tipo 1**.
2. La perturbación entra después del integrador: su efecto en RP es **cero**.
3. Ante rampa de pendiente `$S$`: `$K_v=\dfrac{K_i\,g}{T}$` (con `$g$` la ganancia estática de la planta y `$T$` el periodo de muestreo) y `$e=S/K_v$`.
4. La salida es una rampa **de la misma pendiente** con un desfase constante `$e$`.

**Pistas y trampas.**

- **Léelas literalmente.** Una opción como «rampa menos un escalón de amplitud `$e$` a partir del instante `$t_p$`» parece buena pero es **falsa**: el desfase es el de régimen permanente, no aparece cuando entra la perturbación.
- Si la opción correcta no está, la respuesta es **«ninguna de las demás»**. Lo que no ocurre nunca es que la perturbación escalón deje un escalón en la salida.
- **`$T$` divide.** Con el mismo integrador, un periodo de muestreo menor da una `$K_v$` mayor.

## 8. Valores de las tablas de la práctica

**Qué se comprueba.** Que sabes reproducir las tablas de la práctica.

- **Escalón, tipo 0 con perturbación:** `$e_{t\to\infty}=\dfrac{R+P}{1+K_0}$`; antes de la perturbación solo `$\dfrac{R}{1+K_0}$` (si el sistema se asienta antes).
- **Rampa, tipo 0:** error ∞, **pendiente** de la salida `$\dfrac{K_0}{1+K_0}S$`.
- **Discreto integral:** `$K_v=\dfrac{K_i\,g}{T}$`, `$e=S/K_v$`, pendiente de la salida `$S$`.

Comprueba tus cálculos en el simulador, que muestra el valor teórico junto al simulado:

<div data-widget="p3-rp-tablas"></div>

## 9. Preguntas de exposición: modelo de respuesta

**Definición de ganancia estática de un sistema.**

<div class="tip">

**Respuesta modelo.** La ganancia estática de un sistema es el valor de su función de transferencia en `$s=0$` (en `$z=1$` si es discreto): `$G(0)$`. Representa la relación entre la salida y la entrada en régimen permanente ante una entrada constante (escalón), siempre que el sistema sea estable, por el teorema del valor final. Para un sistema de primer orden `$K/(\tau s+1)$` vale `$K$`. En un lazo, la ganancia estática de la cadena abierta, `$K_p=CA(0)$`, determina el error ante escalón `$R/(1+K_p)$`. **No** es «la ganancia por la que se multiplica el error» (eso es la ganancia del regulador, un factor de la cadena abierta).

</div>

**Efecto sobre el error de velocidad de promover un sistema a tipo 2 mediante un regulador integral.**

<div class="tip">

**Respuesta modelo.** Un regulador integral añade un polo en `$s=0$` (en `$z=1$`) a la cadena abierta y sube el tipo en uno. Si el sistema era de tipo 1, pasa a tipo 2: la constante de velocidad `$K_v=\lim_{s\to0}s\,CA(s)$` pasa a ser infinita y el error en régimen permanente ante rampa, `$S/K_v$`, pasa de un valor finito a **cero**. El error ante escalón sigue siendo nulo, y el error ante parábola pasa a ser finito. El precio es dinámico: el transitorio se hace más lento y oscilatorio y hay riesgo de inestabilidad si la ganancia es alta.

</div>

## A practicar

Pon a prueba la guía en el **[test de la práctica 3 (preguntas tipo)](/subjects/sistemas-control/p3-prueba-tipo-test/)**: 12 tipos de pregunta con datos aleatorios, figuras generadas por código y explicación calculada con tus mismos números.
