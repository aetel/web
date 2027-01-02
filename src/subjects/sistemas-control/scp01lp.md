---
# source: simulacro original
title: "SCP01LP: Equipaje perdido en la terminal 4"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Simulacros"
---

La cinta de equipajes de la terminal lanza maletas como si fueran catapultas de asedio. Te contratan para domarla antes del puente. La cinta recibe una tensión en voltios y avanza a una velocidad en metros por segundo. Dispones de una hora. Usa `$\ln(0{,}05)\approx-3$`.

## Parte 1

El técnico anterior dejó estos ensayos. Obtén un modelo en el que confíes y explica qué has hecho con los datos.

| Entrada (V) | 0,4 | 2 | −5 | 8 | 12 |
|---|---|---|---|---|---|
| Velocidad final (m/s) | 0,05 | 0,40 | −1,01 | 1,59 | 2,10 |
| Constante de tiempo (ms) | 190 | 152 | 149 | 148 | 151 |

<details>
<summary>Ver solución</summary>

Las ganancias de los ensayos extremos (0,125 y 0,175) se apartan de las demás por la zona muerta y la saturación, así que se descartan. Queda un primer orden con ganancia 0,2 y `$\tau=150$` ms.

</details>

## Parte 2

El jefe de mantenimiento quiere saber a partir de qué tensión empieza a moverse la cinta. Explica cómo lo medirías para no engañarte.

<details>
<summary>Ver solución</summary>

Hay que partir del reposo y subir la tensión poco a poco, en los dos sentidos. Si se hace al revés, la inercia mantiene la cinta en marcha y falsea la medida.

</details>

## Parte 3

El autómata que instalaréis actúa cada 30 ms. Obtén la planta desde su punto de vista. Como referencia, esta es la respuesta de la cinta ante 5 V.

<div data-fig="lp"></div>
<script>
(function(){
	var p = [];
	for (var i = 0; i <= 100; i++) {
		var t = i * 0.9 / 100;
		p.push((40 + 4.4 * i) + ',' + (220 - (1 - Math.exp(-t / 0.15)) * 200 / 1.2));
	}
	document.querySelector('[data-fig="lp"]').innerHTML = '<svg viewBox="0 0 500 250" role="img" aria-label="Respuesta de la cinta a 5 V" style="width:100%;max-width:500px" fill="none" stroke="currentColor"><path d="M40 10V220H490"/><polyline stroke-width="2" points="' + p.join(' ') + '"/><g fill="currentColor" stroke="none" font-size="12"><text x="5" y="24">1.2</text><text x="5" y="124">0.6</text><text x="250" y="240">t = 0.45 s</text><text x="460" y="240">0.9 s</text></g></svg>';
})();
</script>

<details>
<summary>Ver solución</summary>

El equivalente discreto es `$\dfrac{0{,}03625}{z-0{,}8187}$`.

</details>

## Parte 4

La aerolínea exige que la cinta alcance su velocidad en 0,6 segundos. Acepta que se quede hasta un 2 % por debajo, pero no más. Diseña el regulador.

<details>
<summary>Ver solución</summary>

Son 20 muestras, luego el polo es 0,8607. Con un 2 % de error, el modelo es `$\dfrac{0{,}1365}{z-0{,}8607}$`, y Truxal da `$\dfrac{3{,}766(z-0{,}8187)}{z-0{,}9972}$`.

</details>

## Parte 5

Queda cargarlo en el autómata. Escribe el código del bucle y explica qué tipo de variables usas.

<details>
<summary>Ver solución</summary>

Se usan variables `float`, porque con enteros se perderían los decimales.

```c
x0 = e;
y0 = 0.9972*y1 + 3.766*x0 - 3.083*x1;
y1 = y0;
x1 = x0;
```

</details>
