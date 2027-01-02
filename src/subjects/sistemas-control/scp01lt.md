---
# source: simulacro original
title: "SCP01LT: La herencia del antiguo becario"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Simulacros"
---

Heredas el robot que un antiguo becario dejó a medias. Solo hay una nota: «El motor es 6/(0,4s+1). Suerte». Tienes una hora, Matlab y Simulink. Usa `$\ln(0{,}05)\approx-3$`.

## Parte 1

Quieres ver cómo responde el motor a un escalón en Simulink, teniendo en cuenta que no se mueve con tensiones muy pequeñas. Describe el modelo que montarías: qué bloques usas, dónde los encuentras y cómo los configuras.

<details>
<summary>Ver solución</summary>

Un `Step` (Sources), un `Dead Zone` (Discontinuities), un `Transfer Fcn` (Continuous) con numerador `[6]` y denominador `[0.4 1]`, y un `Scope` (Sinks), conectados en ese orden.

</details>

## Parte 2

El tutor pregunta qué pasaría si se cerrase el lazo con una ganancia de 2. Antes de simular, anticípale dónde acabará la salida y cuánto tardará. Después, escribe cómo lo comprobarías.

<details>
<summary>Ver solución</summary>

El valor final será `$12/13=0{,}923$` y, con el polo en −32,5, tardará unos 92 ms. Se comprueba con `G=tf(6,[0.4 1]); M=feedback(2*G,1); step(M)`.

</details>

## Parte 3

El robot llevará un procesador que actúa cada 40 ms. Consigue el modelo de la planta tal como la verá ese procesador.

<details>
<summary>Ver solución</summary>

`Gd=c2d(G,0.04,'zoh')` devuelve `$\dfrac{0{,}571}{z-0{,}9048}$`.

</details>

## Parte 4

Encuentras un registro antiguo con los vectores `t`, `u` e `y`, que empieza mucho antes de que se conectase el motor. Recorta la parte útil y saca de ella la ganancia.

<details>
<summary>Ver solución</summary>

Se localiza el primer instante con entrada y se promedia el final de la salida: `i=find(u~=0,1); ti=t(i:end)-t(i); yi=y(i:end); K=mean(yi(end-50:end))/u(end)`

</details>

## Parte 5

En la última página del cuaderno aparece esta gráfica de otro lazo, con un máximo de 2,5 a los 1,5 s y un valor final de 2. Averigua dónde estaban sus polos y cuánto tardaba en asentarse.

<div data-fig="lt"></div>
<script>
(function(){
	var p = [];
	for (var i = 0; i <= 100; i++) {
		var t = i * 6 / 100;
		p.push((40 + 4.4 * i) + ',' + (220 - (2 * (1 - Math.exp(-0.924 * t) * (Math.cos(2.094 * t) + 0.441 * Math.sin(2.094 * t)))) * 200 / 3));
	}
	document.querySelector('[data-fig="lt"]').innerHTML = '<svg viewBox="0 0 500 250" role="img" aria-label="Respuesta subamortiguada" style="width:100%;max-width:500px" fill="none" stroke="currentColor"><path d="M40 10V220H490"/><polyline stroke-width="2" points="' + p.join(' ') + '"/><g fill="currentColor" stroke="none" font-size="12"><text x="5" y="24">3</text><text x="5" y="124">1.5</text><text x="250" y="240">t = 3.0 s</text><text x="460" y="240">6 s</text></g></svg>';
})();
</script>

<details>
<summary>Ver solución</summary>

El sobreimpulso es del 25 % y el tiempo de pico de 1,5 s. De ahí salen los polos `$-0{,}92\pm2{,}09j$` y un tiempo de establecimiento de unos 3,25 s.

</details>
