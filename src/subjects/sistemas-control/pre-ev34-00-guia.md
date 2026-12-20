---
title: "Evaluable de los temas 3 y 4: guía de los ejercicios en grupo"
tipo: apunte
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7300
resumen: "Cinco ejercicios del estilo de la prueba evaluable, resueltos paso a paso: un LDR discreto deducido de la figura, un LDR con planta inestable, Truxal con retardo, un PI por colocación de polos y el PID más sencillo que cancela la planta."
keywords: [evaluable, temas 3 y 4, ejercicios en grupo, lugar de las raíces, Truxal, PI, PID, preparación, discreto]
refs:
  - { doc: resumen-t34, pagina: 1, texto: "teoría del lugar de las raíces y reglas de construcción" }
  - { doc: resumen-t34, pagina: 7, texto: "método directo de Truxal" }
  - { doc: resumen-t34, pagina: 13, texto: "sintonía del PID por ubicación de polos" }
  - { doc: resumen-t34, pagina: 16, texto: "resumen final de fórmulas" }
---

Esta colección reproduce los cinco ejercicios en grupo de preparación de la prueba evaluable de los temas 3 y 4 (documento del Departamento de Ingeniería Telemática y Electrónica, 25 de noviembre de 2026). Cubren los dos tipos de problema que se plantean en la prueba: el **análisis con el lugar de las raíces** (uno leído de una figura y otro construido a mano) y el **diseño discreto de controladores** (Truxal, PI por colocación de polos y PID por cancelación).

El enunciado original puede descargarse en la sección de documentos de la [página de la asignatura](/subjects/sistemas-control/), junto con el resumen de teoría en PDF y sus fuentes TeX.

| # | Qué se pide | Herramientas | Resultado clave |
|---|---|---|---|
| [1](/subjects/sistemas-control/pre-ev34-01-ldr-figura/) | Deducir `$G(z)$` de un LDR, puntos de bifurcación y rango estable | Reglas del eje real, `$dK/dz=0$`, Jury | `$0<K<1$` |
| [2](/subjects/sistemas-control/pre-ev34-02-ldr-inestable/) | Trazar el LDR de una planta con polo inestable y hallar el rango sobreamortiguado | Eje real, ruptura, ángulo de llegada, Jury | estable si `$K>0{,}5$`; sobreamortiguado hasta `$0{,}618$` |
| [3](/subjects/sistemas-control/pre-ev34-03-truxal-retardo/) | Regulador por Truxal con un retardo en la planta | Causalidad, `$k_s'=k_s-r$` | `$F=0{,}491\,\dfrac{z(z-0{,}9048)}{(z-1)(z+0{,}0935)}$` |
| [4](/subjects/sistemas-control/pre-ev34-04-pi-ldr/) | `$K_p$` y `$T_i$` de un PI con `$t_s$` y `$M_p$` | Condición angular y modular, Tustin | `$K_p=0{,}127$`, `$T_i=1{,}05$` s |
| [5](/subjects/sistemas-control/pre-ev34-05-pid-cancelacion/) | El PID más sencillo con el mismo transitorio y error nulo | Cancelación, `$M(1)=1$` | PI: `$K_p=0{,}952$`, `$T_i=0{,}5$` s |

## Cómo está organizada cada página

Todas siguen la misma secuencia: enunciado, **comprobación numérica** de los resultados propios, elemento interactivo y solución desarrollada. Se recomienda resolver cada ejercicio por cuenta propia, contrastar los números con el comprobador y consultar la solución solo después.

Los elementos interactivos son los siguientes:

- **Lugar de las raíces con ganancia variable** (ejercicios 1 y 2): un deslizador mueve `$K$` y muestra la posición de los polos de lazo cerrado sobre el lugar, el tipo de respuesta y la respuesta al escalón.
- **Diseño de Truxal** (ejercicio 3): permite variar `$k_s$` y el convenio sobre el retardo añadido, y muestra el regulador resultante, su ecuación en diferencias y la simulación del lazo.
- **Lazo con PI** (ejercicios 4 y 5): deslizadores de `$K_p$` y `$T_i$`, con las especificaciones superpuestas, para comprobar el efecto de cada parámetro.

Para repasar la teoría de partida: [LDR (tema 3)](/subjects/sistemas-control/t3-ldr-concepto/), [Truxal](/subjects/sistemas-control/t4-truxal/) y [sintonía con el LDR](/subjects/sistemas-control/t4-pid-sintonia/). Para más práctica con otros datos: [ejemplos del evaluable](/subjects/sistemas-control/t34-evaluable/) y su [test](/subjects/sistemas-control/t34-evaluable-test/).
