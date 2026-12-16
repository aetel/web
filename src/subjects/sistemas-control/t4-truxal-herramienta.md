---
title: "Herramienta: diseñar un regulador por Truxal"
tipo: herramienta
tema: "Tema 4 · Diseño de controladores"
orden: 4203
resumen: "Define la planta discreta, elige la dinámica y el error deseados y obtén el modelo, F(z), su ecuación en diferencias y la respuesta real del lazo cerrado."
keywords: [Truxal, herramienta, regulador, causalidad, retardos, modelo canónico, ecuación en diferencias, H, error en régimen permanente]
---

Esta herramienta hace el procedimiento de [Truxal](/subjects/sistemas-control/t4-truxal/) completo. Elige una planta `$BG(z)=b\,(z-c_0)/(z^d(z-a))$`, indica cómo quieres que responda y mira qué regulador sale. La respuesta de abajo es la del **lazo cerrado real** (regulador más planta), no la del modelo: si ambas coinciden, el diseño es correcto.

<div data-widget="truxal"></div>

**Qué probar**

- Pon `d = 2` y un modelo de 2.º orden: la herramienta añade un retardo. Desmarca *añadir retardos* y comprueba cómo `F(z)` pasa a ser **anticausal**.
- Con `Error en RP = 0 %` mira cómo aparece el integrador en `F` (el campo «Integrador en F» cambia a «sí»).
- Con error 0 %, sube `H` a 2: la ganancia del modelo pasa a ser `$M(1)=(1-e_{rp})/H=0{,}5$`, así que el valor final de `c` es 0,5, pero `e = r − v` sigue siendo nulo.
- Pide un sobreimpulso del 5 % con un `kₚ` muy pequeño: el modelo necesita `k′ₚ ≥ 2` y la herramienta avisa cuando la planta lo impide.
- Con `kₚ` entero la salida vale lo mismo en la muestra `kₚ` y en la siguiente (empate explicado en la página de teoría); la herramienta indica la primera.
