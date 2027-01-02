---
# source: simulacro original
title: "SCP02T: El servidor está en llamas (casi)"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Simulacros"
---

Es agosto y el servidor de Minecraft de la asociación está a punto de fundirse, con las construcciones de todo un curso dentro. Con el ventilador parado, el procesador se queda en 80 °C. Ayer lo alimentaste con 6 V y la temperatura bajó hasta los 50 °C; a los 40 segundos marcaba 61 °C. El ventilador admite entre 0 y 12 V. Dispones de 2 horas. Usa `$\ln(0{,}05)\approx-3$`.

## Parte 1

El administrador quiere saber qué temperatura habrá con cualquier tensión, y cuánto tardará en alcanzarse. Prepárale un modelo.

<details>
<summary>Ver solución</summary>

La temperatura cambia −30 °C con 6 V, así que la ganancia es de −5 °C/V respecto a los 80 °C. A los 61 °C se ha recorrido el 63,2 % del camino, luego la constante de tiempo es de 40 s. El modelo es `$G(s)=\dfrac{-5}{40s+1}$`.

</details>

## Parte 2

Él propone no comprar sensores: «Ponemos una tensión fija para estar a 60 °C y listo». Calcula esa tensión y explícale qué pasará cuando una ola de calor suba todo 8 °C.

<details>
<summary>Ver solución</summary>

Hacen falta 4 V. Con la ola de calor el procesador se irá a 68 °C, porque sin realimentación nadie se entera de que la temperatura ha cambiado.

</details>

## Parte 3

Le has convencido para comprar un sensor. Quiere un regulador proporcional con el que una ola de calor no se note en más de 1 °C. Propónselo, dile a qué temperatura estará de verdad el servidor si pide 60 °C y avísale de cualquier problema que veas.

<details>
<summary>Ver solución</summary>

Como más tensión significa menos temperatura, la ganancia del regulador debe ser negativa, `$F=-K$`. Para limitar el efecto del calor se necesita `$K\ge1{,}4$`. Aun así queda error: con 1,4 el servidor estará a 62,5 °C, o a 63,5 °C con ola de calor. Además, al arrancar desde 80 °C el regulador pediría 28 V y el ventilador se quedará en 12 V.

</details>

## Parte 4

El administrador no está contento. Ahora exige 60 °C exactos todo el año, sin vaivenes y tres veces más rápido que con el ventilador a tensión fija. Diséñalo y comprueba que tu ventilador puede con ello.

<details>
<summary>Ver solución</summary>

Para eliminar el error se necesita un PI. El objetivo es pasar de 120 s a 40 s. Cancelando el polo de la planta queda `$F=-K\dfrac{s+0{,}025}{s}$`, con un polo de lazo cerrado en `$-K/8$`. Para situarlo en −0,075 hace falta `$K=0{,}6$`. La tensión inicial es de 12 V, justo el máximo del ventilador.

</details>

## Parte 5

Para terminar, el regulador se ejecutará en una Raspberry Pi que lee el sensor cada 5 segundos. Mantén las mismas exigencias y escribe el algoritmo.

<details>
<summary>Ver solución</summary>

El equivalente discreto es `$\dfrac{-0{,}5875}{z-0{,}8825}$`. Los 40 s son 8 muestras, lo que lleva al modelo `$\dfrac{0{,}3127}{z-0{,}6873}$`. El regulador de Truxal resulta `$\dfrac{-0{,}532(z-0{,}8825)}{z-1}$`, y se programa como `$a[k]=a[k-1]-0{,}532e[k]+0{,}470e[k-1]$`.

</details>
