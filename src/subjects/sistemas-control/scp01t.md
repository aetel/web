---
# source: simulacro original
title: "SCP01T: Houston, tenemos una antena"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Simulacros"
---

El radioclub quiere hablar con la Estación Espacial Internacional. Tenéis una antena Yagi con un motor, pero nadie sabe dónde quedó su hoja de características, y el pase es este viernes. Te ha tocado a ti conseguir que la antena apunte bien. El presidente solo te pide una cosa: «Hazlo o no lo hagas, pero que no se enreden los cables». Dispones de 2 horas. Usa `$\ln(0{,}05)\approx-3$`.

## Parte 1

Como primera prueba, conectas 6 V al motor con la antena libre y anotas a qué velocidad gira. La velocidad se estabiliza en 24 °/s, y a los 0,6 segundos ya había llegado a 22,8 °/s. Piensa en qué vas a necesitar controlar el viernes y obtén un modelo que te sirva para ello.

<div data-fig="v"></div>
<script>
(function(){
	var p = [];
	for (var i = 0; i <= 100; i++) {
		var t = i * 1.2 / 100;
		p.push((40 + 4.4 * i) + ',' + (220 - (24 * (1 - Math.exp(-t / 0.2))) * 200 / 30));
	}
	document.querySelector('[data-fig="v"]').innerHTML = '<svg viewBox="0 0 500 250" role="img" aria-label="Velocidad en grados por segundo ante 6 V" style="width:100%;max-width:500px" fill="none" stroke="currentColor"><path d="M40 10V220H490"/><polyline stroke-width="2" points="' + p.join(' ') + '"/><g fill="currentColor" stroke="none" font-size="12"><text x="5" y="24">30</text><text x="5" y="124">15.0</text><text x="250" y="240">t = 0.6 s</text><text x="460" y="240">1.2 s</text></g></svg>';
})();
</script>

<details>
<summary>Ver solución</summary>

El ensayo mide velocidad, con una ganancia de `$24/6=4$`. Como 22,8 es el 95 % del valor final, los 0,6 s equivalen a tres constantes de tiempo, así que `$\tau=0{,}2$` s. Lo que interesa el viernes es hacia dónde apunta la antena, y la posición es la integral de la velocidad. Por tanto, `$G(s)=\dfrac{20}{s(s+5)}$`, en grados por voltio.

</details>

## Parte 2

Un compañero monta un sensor que mide el ángulo con ganancia unitaria, y tú empiezas con lo más simple: una ganancia en el regulador. Cuando cambiéis de objetivo, la antena debe llegar lo antes posible, pero sin pasarse ni una sola vez. ¿Qué ganancia eliges y cuánto tardará?

<details>
<summary>Ver solución</summary>

La respuesta más rápida sin sobreimpulso es la crítica. La ecuación `$s^2+5s+20K=0$` tiene un polo doble en −2,5 cuando `$K=0{,}3125$`. Al ser un polo doble, el tiempo de establecimiento es `$1{,}6\cdot3/2{,}5=1{,}92$` s.

</details>

## Parte 3

Llega el viernes y la estación cruza el cielo a 1 °/s. Si la antena se queda más de medio grado por detrás, solo se oirá ruido. ¿Te sirve el ajuste anterior? Si no, proponed otro y explicad a qué habéis tenido que renunciar.

<details>
<summary>Ver solución</summary>

Seguir un objetivo que avanza a velocidad constante es responder a una rampa. El error vale `$1/(4K)$`, es decir, 0,8° con el ajuste anterior, así que no sirve. Hace falta `$K\ge0{,}5$`. Con ese valor los polos son `$-2{,}5\pm1{,}94j$`, y a cambio aparece un sobreimpulso del 1,7 %.

</details>

## Parte 4

Empieza a soplar viento, y su efecto sobre el motor equivale a restarle 1 V. Mientras la antena espera quieta al siguiente satélite, ¿seguirá apuntando donde debe? Justifícalo y, si hace falta, plantea un remedio estable.

<details>
<summary>Ver solución</summary>

No. El integrador de la planta está después del punto donde entra el viento, así que no lo compensa, y queda un error de `$1/K=2$`°. Se soluciona con acción integral en el regulador, `$K(s+z)/s$`. La ecuación característica `$s^3+5s^2+20Ks+20Kz=0$` es estable si `$0<z<5$`.

</details>

## Parte 5

El viento amaina, pero descubres que el microcontrolador del club solo puede actualizar su salida diez veces por segundo. El presidente quiere que la antena se asiente en 0,8 segundos sin oscilar, con el regulador más sencillo posible. Entrégale lo que tiene que programar.

<details>
<summary>Ver solución</summary>

Con `$T=0{,}1$` s, el equivalente discreto es `$\dfrac{0{,}0852(z+0{,}847)}{(z-1)(z-0{,}607)}$`. Basta un PD que cancele el polo en 0,607. Para asentarse en 8 muestras, el polo de lazo cerrado debe estar en 0,687, y de ahí sale `$K=1{,}645$`. La ecuación que hay que programar es `$a[k]=1{,}645e[k]-0{,}998e[k-1]$`.

</details>
