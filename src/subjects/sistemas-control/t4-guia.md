---
title: "Tema 4: mapa del tema y cómo atacar un problema"
tipo: apunte
tema: "Tema 4 · Diseño de controladores"
orden: 4200
resumen: "Qué cambia al pasar de analizar a diseñar, cuáles son las dos familias de diseño del tema (método directo y PID) y un procedimiento para decidir qué hacer ante un enunciado."
keywords: [tema 4, diseño de controladores, método directo, Truxal, PID, sintonía, especificaciones, procedimiento, examen, proyecto]
---

Hasta ahora el recorrido era siempre el mismo: dado un sistema, calcular **cómo responde**. En el tema 4 se recorre en sentido contrario: dada la respuesta que **queremos**, calcular el **regulador** que la consigue. Las herramientas son las mismas (polos, ganancia estática, errores, lugar de las raíces), pero ahora son las incógnitas las que están en el regulador.

## 1. La idea común

Todo diseño de este tema sigue tres pasos:

1. **Traducir las especificaciones a polos y a ganancia.** La parte dinámica (`$t_s$`, `$t_p$`, `$M_p$`, periodo de oscilación) fija *dónde* deben estar los polos de lazo cerrado. La parte estática (error en régimen permanente, constantes de error) fija *la ganancia estática* y el *tipo* del sistema.
2. **Obtener el modelo de lazo cerrado necesario** `$M(w)$` (o, equivalentemente, la posición del polo dominante `$z_r$` o `$s_r$`).
3. **Calcular el regulador** `$F(w)$` que lleva el sistema a ese modelo y **verificar** el resultado simulando.

Lo que distingue a los dos métodos del tema es cómo se da el paso 3:

| | Método directo (Truxal) | Regulación PID |
|---|---|---|
| Idea | Se fija **todo** el modelo `$M$` y se despeja `$F$` | Se fija la **estructura** de `$F$` (P, I, D combinados) y se ajustan 1 a 3 parámetros |
| Resultado | Un `$F(z)$` con la forma que salga | Un `$F$` siempre reconocible con `$K_p$`, `$T_i$`, `$T_d$` |
| Herramienta | Álgebra de polinomios | Lugar de las raíces + condición angular y del módulo |
| Cuándo | Planta bien conocida, con polos y ceros estables, entrada escalón | Casi siempre: es el regulador "universal" |
| Coste | Regulador posiblemente complejo, pero fácil de programar | Regulador simple, pero con menos grados de libertad |

## 2. Qué leer según lo que te piden

| El enunciado dice… | Mira… |
|---|---|
| «Dibuja el lugar de las raíces / ¿para qué K es estable?» | [Concepto](/subjects/sistemas-control/t3-ldr-concepto/), [construcción](/subjects/sistemas-control/t3-ldr-construccion/), [interpretación](/subjects/sistemas-control/t3-ldr-interpretacion/) y [ejercicios del tema 3](/subjects/sistemas-control/t3-ldr-ejercicios/) |
| «Diseña por el método directo / Truxal el regulador que haga…» | [Método de Truxal](/subjects/sistemas-control/t4-truxal/) y sus [ejercicios](/subjects/sistemas-control/t4-truxal-ejercicios/) |
| «Anula (cancela) el polo de la planta para conseguir una constante de tiempo…» | [Diseño por cancelación](/subjects/sistemas-control/t4-metodo-directo/) |
| «Obtén los coeficientes del PID discreto / la ecuación en diferencias» | [Acciones P, I y D](/subjects/sistemas-control/t4-pid-acciones/) |
| «¿De dónde salen Tustin, q₀, q₁ y q₂?» | [Discretización del PID paso a paso](/subjects/sistemas-control/t4-discretizacion/) |
| «Sintoniza el PI / PD / PID para que tₛ = … y Mₚ = …» | [Sintonía con el LDR](/subjects/sistemas-control/t4-pid-sintonia/) y sus [ejercicios](/subjects/sistemas-control/t4-pid-ejercicios/) |
| «La salida del actuador se satura…» | [Aspectos prácticos: saturación y windup](/subjects/sistemas-control/t4-pid-practico/) |
| Una fórmula concreta | [Hoja de fórmulas](/subjects/sistemas-control/t4-formulas/) |

Cuando tengas el tema controlado, practica con el [test del tema 3](/subjects/sistemas-control/t3-test/), el [test del tema 4](/subjects/sistemas-control/t4-test/) y, para la prueba evaluable, con los [ejercicios evaluables resueltos](/subjects/sistemas-control/t34-evaluable/) y su [test](/subjects/sistemas-control/t34-evaluable-test/): cada intento genera datos distintos.

## 3. Un procedimiento que sirve para casi todo

**Antes de calcular nada**, escribe en una línea cada especificación y qué le exige al sistema:

- «Error nulo ante escalón» exige **al menos un integrador** en el lazo abierto (tipo ≥ 1). Si la planta no lo tiene, el regulador tiene que traerlo.
- «Error menor del X %» ante escalón con una planta de tipo 0 se traduce en `$K_0 = (1-e_{rp})/e_{rp}$` mínimo, donde `$K_0$` es la ganancia estática del lazo abierto.
- «Tiempo de establecimiento `$t_s$`» fija la **parte real** del polo (`$\sigma = \pi/t_s$` en `$s$`) o su **módulo** (`$|p| = e^{-\pi/k_s}$` en `$z$`).
- «Tiempo de pico / periodo / sobreimpulso» fija la **parte imaginaria** o la **fase** del polo.
- «Sin oscilación» exige polos reales.

Después elige el método según el caso, calcula, y **comprueba siempre** que el sistema sale estable y que se cumplen todas las especificaciones, simulando si puedes. Es muy frecuente que un diseño correcto sobre el papel falle en un detalle como un cero que cambia el sobreimpulso, y es lo que más se penaliza en un examen.

## 4. Relación con el proyecto final

El proyecto de la asignatura consiste en cerrar un lazo de control sobre una planta real, y todo lo que ves aquí se usa en él, normalmente en este orden: identificar la planta (temas 1 y 2), fijar especificaciones, **calcular el regulador** (este tema), verificar con el lugar de las raíces (tema 3) y, por último, **programar la ecuación en diferencias** en el microcontrolador. Los coeficientes `$q_0,q_1,q_2$` de la [página de acciones PID](/subjects/sistemas-control/t4-pid-acciones/) y el código de la [página de aspectos prácticos](/subjects/sistemas-control/t4-pid-practico/) son exactamente la parte que se programa. Los comandos de Matlab de apoyo están en [`SC_T4.m`](/subjects/sistemas-control/docs/SC_T4.m).
