---
title: "Evaluable de los temas 3 y 4: guía de los ejercicios en grupo"
tipo: apunte
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7300
resumen: "Cinco ejercicios del estilo de la prueba evaluable, resueltos paso a paso: un LDR discreto deducido de la figura, un LDR con planta inestable, Truxal con retardo, un PI por colocación de polos y el PID más sencillo que cancela la planta."
keywords: [evaluable, temas 3 y 4, ejercicios en grupo, lugar de las raíces, Truxal, PI, PID, preparación, discreto]
---

Estos cinco ejercicios cubren lo que suele caer en la prueba: **un par de lugares de las raíces** (uno leído de una figura y otro construido a mano) y **tres diseños discretos** (Truxal, PI por LDR y PID por cancelación). Intenta cada uno sin mirar y compara.

| # | Qué se pide | Herramientas | Resultado clave |
|---|---|---|---|
| [1](/subjects/sistemas-control/pre-ev34-01-ldr-figura/) | Deducir `$G(z)$` de un LDR, puntos de bifurcación y rango estable | Reglas del eje real, `$dK/dz=0$`, Jury | `$0<K<1$` |
| [2](/subjects/sistemas-control/pre-ev34-02-ldr-inestable/) | Trazar el LDR de una planta con polo inestable y hallar el rango sobreamortiguado | Eje real, ruptura, ángulo de llegada, Jury | estable si `$K>0{,}5$`; sobreamortiguado hasta `$0{,}618$` |
| [3](/subjects/sistemas-control/pre-ev34-03-truxal-retardo/) | Regulador por Truxal con un retardo en la planta | Causalidad, `$k_s'=k_s-r$` | `$F=0{,}491\,\dfrac{z(z-0{,}9048)}{(z-1)(z+0{,}0935)}$` |
| [4](/subjects/sistemas-control/pre-ev34-04-pi-ldr/) | Kp y Ti de un PI con `$t_s$` y `$M_p$` | Condición angular y modular, Tustin | `$K_p=0{,}127$`, `$T_i=1{,}05$` s |
| [5](/subjects/sistemas-control/pre-ev34-05-pid-cancelacion/) | El PID más sencillo con el mismo transitorio y error nulo | Cancelación, `$M(1)=1$` | PI: `$K_p=0{,}952$`, `$T_i=0{,}5$` s |

Para repasar la teoría de partida: [LDR (tema 3)](/subjects/sistemas-control/t3-ldr-concepto/), [Truxal](/subjects/sistemas-control/t4-truxal/) y [sintonía con el LDR](/subjects/sistemas-control/t4-pid-sintonia/). Para más práctica con otros números: [ejemplos del evaluable](/subjects/sistemas-control/t34-evaluable/) y su [test](/subjects/sistemas-control/t34-evaluable-test/).

**Consejos para la prueba**

- Escribe los datos importantes del enunciado en una línea antes de calcular: `$T$`, `$H$`, aproximación de `$L(0{,}05)$`, definición del error (`$e=r-v$`).
- **Comprueba siempre el resultado:** un polo que cruza el círculo unidad, un integrador que aparece solo, el valor final de `$M(1)$`.
- Si el enunciado dice «aplicables las expresiones canónicas aunque no lo sean», no te preocupes por el efecto de ceros adicionales: el diseño se hace con los polos pedidos.
