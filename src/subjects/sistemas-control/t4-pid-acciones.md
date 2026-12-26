---
title: "Acciones de control P, I y D: efecto, forma continua y discreta"
tipo: apunte
tema: "Tema 4 · Regulación PID"
orden: 4210
resumen: "Qué hace cada acción (proporcional, integral, derivativa) y cada combinación (PI, PD, PID) sobre la respuesta, qué polos y ceros añade al lazo, y cómo se discretiza el PID para obtener los coeficientes q0, q1, q2 de la ecuación en diferencias."
keywords: [PID, P, I, D, PI, PD, acción proporcional, acción integral, acción derivativa, Kp, Ti, Td, Tustin, ecuación en diferencias, q0, q1, q2, regulador discreto]
---

El regulador PID no se calcula entero, como en Truxal: se **elige su estructura** (qué acciones lleva) y solo se ajustan los pocos parámetros que quedan. Se usa en casi todo porque, con tres parámetros, consigue casi todo lo que normalmente se pide a un lazo de control.

## 1. Las tres acciones

La acción de control `$a(t)$` se construye a partir del error `$e=r-v$`:

<p class="eq" data-tex>a(t)=K_p\,e(t)+\frac{K_p}{T_i}\int e\,dt+K_pT_d\,\frac{de}{dt}\quad\Longleftrightarrow\quad F(s)=K_p\left(1+\frac{1}{T_is}+T_ds\right)</p>

| Acción | `$F(s)$` | Qué hace | Qué no consigue |
|---|---|---|---|
| **P** | `$K_p$` | Actúa en proporción al error *actual*. Al subir `$K_p$` el sistema es más rápido y el error en RP menor. | No anula el error ante escalón en una planta de tipo 0: `$e_{rp}=\frac{1}{1+K_0}$`. Una `$K_p$` alta oscila. |
| **I** | `$\dfrac{K_p}{T_is}$` | Acumula el error *pasado*. Mientras quede error, la acción sigue creciendo. **Sube el tipo del sistema en uno.** | Empeora la estabilidad: añade retardo de fase y puede hacer oscilar. |
| **D** | `$K_pT_ds$` | Reacciona a la *velocidad* del error. Anticipa y **amortigua**. | No hace nada si el error es constante. Amplifica el ruido de medida. |

El tiempo integral `$T_i$` es el tiempo que tarda la acción I en igualar a la P ante un error constante: **cuanto menor, más integral**. El tiempo derivativo `$T_d$` es el tiempo con el que el regulador «se adelanta»: **cuanto mayor, más derivada**.

## 2. Combinaciones y qué añaden al lazo abierto

Cada combinación se puede ver como un regulador con **polos y ceros**, que es lo que luego se aprovecha en el lugar de las raíces:

| Regulador | `$F(s)$` | Polo | Ceros |
|---|---|---|---|
| P | `$K_p$` | ninguno | ninguno |
| PI | `$K_p\dfrac{s+1/T_i}{s}$` | `$s=0$` | `$s=-1/T_i$` |
| PD | `$K_p\,(1+T_ds)=K_pT_d\,(s+1/T_d)$` | ninguno | `$s=-1/T_d$` |
| PID | `$K_p\dfrac{T_iT_ds^2+T_is+1}{T_is}$` | `$s=0$` | dos (reales o complejos) |

- El **PI** convierte una planta de tipo 0 en tipo 1 (el polo en el origen) con un cero que se puede colocar para compensar la pérdida de estabilidad.
- El **PD** añade un cero que «atrae» las ramas del LDR hacia la izquierda: más amortiguamiento y respuesta más rápida.
- El **PID** reúne ambas cosas y se usa cuando hacen falta error nulo y buena dinámica a la vez.

### Pruébalo

<div data-widget="pid-acciones"></div>

Con los botones prueba cada estructura sobre las plantas. Algunas cosas que merece la pena ver:

- **Planta de orden 1, solo P:** al subir `$K_p$` el error baja pero nunca llega a cero (compara con la fórmula `$1/(1+K_0)$`, con `$K_0=2K_p$`).
- **Solo P sobre la planta de orden 3:** al subir `$K_p$` aparecen oscilaciones y luego inestabilidad. Añade D y mira cómo se amortigua.
- **PI:** el error en RP desaparece. Baja `$T_i$` y observa cómo aumenta la oscilación.
- **Planta con integrador:** ya tiene tipo 1, así que **la P basta** para error nulo ante escalón. Marca la perturbación: con solo P el error ante una perturbación constante no se anula (`$e=d/K_p$`, con `$d$` la perturbación), y con I sí.
- En la gráfica inferior (acción de control) fíjate en el salto inicial que provoca la D: es lo que la hace sensible al ruido.

## 3. Discretización

Para programar el PID hay que pasar `$F(s)$` a `$F(z)$`, es decir, calcular la integral y la derivada a partir de muestras tomadas cada `$T$` segundos:

- **Integral por Tustin (trapecios):** `$\dfrac{1}{s}\to\dfrac{T}{2}\,\dfrac{1+z^{-1}}{1-z^{-1}}$`.
- **Derivada por diferencia hacia atrás:** `$s\to\dfrac{1-z^{-1}}{T}$`.

De dónde sale cada una y cómo se agrupan, en [Discretización del PID paso a paso](/subjects/sistemas-control/t4-discretizacion/). El resultado es:

<p class="eq" data-tex>F(z)=\frac{q_0+q_1z^{-1}+q_2z^{-2}}{1-z^{-1}}</p>

<p class="eq" data-tex>q_0=K_p\left(1+\frac{T}{2T_i}+\frac{T_d}{T}\right)\qquad q_1=K_p\left(-1+\frac{T}{2T_i}-\frac{2T_d}{T}\right)\qquad q_2=K_p\,\frac{T_d}{T}</p>

Esa misma expresión sirve para **todas** las combinaciones: basta anular la acción que no se usa (`$T_d=0$` para PI; `$T_i\to\infty$`, es decir, `$T/2T_i=0$`, para PD; ambas para P). Resulta la tabla:

| Regulador | `$q_0$` | `$q_1$` | `$q_2$` |
|---|---|---|---|
| P | `$K_p$` | `$-K_p$` | 0 |
| PI | `$K_p\left(1+\frac{T}{2T_i}\right)$` | `$-K_p\left(1-\frac{T}{2T_i}\right)$` | 0 |
| PD | `$K_p\left(1+\frac{T_d}{T}\right)$` | `$-K_p\left(1+\frac{2T_d}{T}\right)$` | `$K_p\frac{T_d}{T}$` |
| PID | `$K_p\left(1+\frac{T}{2T_i}+\frac{T_d}{T}\right)$` | `$K_p\left(-1+\frac{T}{2T_i}-\frac{2T_d}{T}\right)$` | `$K_p\frac{T_d}{T}$` |

En P y en PD el polo en `$z=1$` se **cancela** con un cero del numerador, y en PI y P el término `$q_2=0$` cancela también el polo de `$z=0$`. Lo que queda es la forma natural de cada regulador:

- **PI:** `$F(z)=K\dfrac{z-c}{z-1}$` con `$c=\dfrac{2T_i-T}{2T_i+T}$` y `$K=q_0$`.
- **PD:** `$F(z)=K\dfrac{z-c}{z}$` con `$c=\dfrac{T_d}{T+T_d}$` y `$K=q_0^{PD}=K_p\dfrac{T+T_d}{T}$`.

La **ecuación en diferencias** es directamente

<p class="eq" data-tex>a[k]=a[k-1]+q_0\,e[k]+q_1\,e[k-1]+q_2\,e[k-2]</p>

con `$e[k]=r[k]-v[k]$`. Es una forma **incremental**: cada muestra solo suma una corrección a la acción anterior, y por eso necesita guardar `$a[k-1]$`, `$e[k-1]$` y `$e[k-2]$`.

### Ejemplo numérico

PID con `$K_p=2$`, `$T_i=0{,}5$` s, `$T_d=0{,}1$` s y `$T=0{,}05$` s: `$T/2T_i=0{,}05$` y `$T_d/T=2$`.

<p class="eq" data-tex>q_0=2\,(1+0{,}05+2)=6{,}1\qquad q_1=2\,(-1+0{,}05-4)=-9{,}9\qquad q_2=2\cdot2=4</p>

Comprueba que `$q_0+q_1+q_2=0{,}2=K_pT/T_i$`: la suma de los coeficientes mide la acción integral, porque en régimen permanente solo ella actúa (con error constante `$e$`, la acción crece en `$(q_0+q_1+q_2)\,e$` por muestra).

### Herramienta

<div data-widget="pid-discreto"></div>

Cambia `$T$`, `$K_p$`, `$T_i$` y `$T_d$` y mira cómo cambian `$q_0,q_1,q_2$`, los ceros de `$F(z)$` y el código que habría que programar. Prueba a poner `T_d` con un `T` pequeño: `$q_0$` y `$q_2$` se disparan, que es otra forma de ver por qué la derivada es sensible al muestreo y al ruido.

## 4. En Matlab

```matlab
Kp = 2; Ti = 0.5; Td = 0.1; T = 0.05;
q0 = Kp*(1 + T/(2*Ti) + Td/T);
q1 = Kp*(-1 + T/(2*Ti) - 2*Td/T);
q2 = Kp*Td/T;
F = tf([q0 q1 q2], [1 -1 0], T);     % F(z) del PID discreto
% alternativa: discretizar el continuo con Tustin
Fs = tf(Kp*[Ti*Td Ti 1], [Ti 0]);    % PID continuo ideal
Fz = c2d(Fs, T, 'tustin');            % Tustin en todos los términos
```

La alternativa con `c2d(...,'tustin')` discretiza también la derivada con Tustin, así que los coeficientes salen algo distintos: en los ejercicios se usa la combinación de arriba (integral por Tustin, derivada hacia atrás) salvo que el enunciado diga otra cosa.

## Resumen

- P: rapidez; I: error nulo (sube el tipo); D: amortiguamiento.
- Menor `$T_i$`: más integral. Mayor `$T_d$`: más derivada.
- PI añade un polo en el origen y un cero; PD añade un cero; PID, ambas cosas.
- Discreto: `$F(z)=\dfrac{q_0+q_1z^{-1}+q_2z^{-2}}{1-z^{-1}}$` con las fórmulas de `$q_i$`; se programa `$a[k]=a[k-1]+q_0e[k]+q_1e[k-1]+q_2e[k-2]$`.
