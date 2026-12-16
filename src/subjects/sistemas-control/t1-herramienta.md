---
title: "Herramienta: equivalente discreto de una planta"
tipo: herramienta
tema: "Tema 1 · Fundamentos"
orden: 1015
resumen: "Elige una planta continua y un periodo de muestreo, y compara su respuesta al escalón con la de su equivalente discreto con bloqueador de orden cero; muestra B₀G(z) y el código que la simula."
keywords: [equivalente discreto, ZOH, periodo de muestreo, planta, c2d, simulación, ecuación en diferencias]
---

Para ver qué hace el bloqueador de orden cero, mueve el periodo de muestreo y observa cómo cambian el polo `$a=e^{-T/\tau}$`, la ganancia `$b=K(1-a)$` y la coincidencia con la curva continua. Está explicado en la página de [sistemas muestreados](/subjects/sistemas-control/t1-muestreados/).

<div data-widget="eqd-zoh"></div>

**Qué probar**

- Con la planta de primer orden, sube `$T$`: el polo `$a$` se acerca a 0 (la planta «se acelera» respecto al muestreo). Baja `$T$`: `$a\to1$`.
- Comprueba que la ganancia estática del EQD es siempre `$K$`.
- Con la planta con integrador, ve que el EQD tiene un polo exacto en `$z=1$` y un cero que depende de `$T$`.
- Pon `$T$` cercano a `$\tau$`: el aviso τ/T < 3 te indica que quedan muy pocas muestras del transitorio.
