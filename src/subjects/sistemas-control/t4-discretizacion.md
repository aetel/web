---
title: "Discretización del PID paso a paso: de F(s) a la ecuación en diferencias"
tipo: apunte
tema: "Tema 4 · Regulación PID"
orden: 4214
resumen: "Cómo se convierte un PID continuo en un programa: integral por trapecios (Tustin), derivada por diferencia hacia atrás y obtención de q0, q1, q2, con un ejemplo numérico."
keywords: [discretización, discretizar, Tustin, regla trapezoidal, diferencia hacia atrás, Euler, ZOH, PID discreto, ecuación en diferencias, q0, q1, q2, transformada Z]
---

El microcontrolador no ve señales continuas: cada `$T$` segundos lee el error, `$e[k]=e(kT)$`, y calcula una acción `$a[k]$`. Discretizar el PID es responder a una pregunta: **¿cómo se calculan una integral y una derivada si solo se tienen muestras?**

## 0. Planta y regulador no se discretizan igual

| Qué | Método | Por qué |
|---|---|---|
| **Planta** `$G(s)$` | ZOH: `$B_0G(z)$` ([equivalente discreto](/subjects/sistemas-control/t1-muestreados/)) | Es exacto en los instantes de muestreo: la acción de verdad se mantiene constante entre muestras. |
| **Regulador** `$F(s)$` | Tustin, diferencia hacia atrás… (esta página) | Es un programa: se aproximan la integral y la derivada. |

Para leer las fórmulas basta saber que `$z^{-1}$` significa «la muestra anterior»: `$z^{-1}E(z)$` corresponde a `$e[k-1]$`.

## 1. El punto de partida

<p class="eq" data-tex>a(t)=\underbrace{K_p\,e(t)}_{P}+\underbrace{\frac{K_p}{T_i}\int_0^t e\,dt}_{I}+\underbrace{K_pT_d\,\frac{de}{dt}}_{D}</p>

El micro no puede calcular esto tal cual, porque no ve la señal `$e(t)$` completa, solo las muestras `$e[0], e[1], e[2]\dots$` Vamos término a término.

La parte **P** solo depende del error actual, así que no hay nada que aproximar: `$P[k]=K_p\,e[k]$`.

## 2. La integral: sumar áreas (Tustin)

La integral es el área bajo la curva del error. Entre dos muestras no sabemos qué hace, así que suponemos que va en línea recta de una a otra. En cada periodo se añade al área acumulada `$S$` el trozo entre la muestra anterior y la actual, aproximado por un **trapecio**: base `$T$` y altura media de las dos muestras.

<p class="eq" data-tex>S[k]=S[k-1]+\frac{T}{2}\,\big(e[k]+e[k-1]\big)</p>

Pasando a `$z$`:

<p class="eq" data-tex>S(z)\,(1-z^{-1})=\frac{T}{2}\,(1+z^{-1})\,E(z)\;\Rightarrow\;\frac{1}{s}\;\to\;\frac{T}{2}\,\frac{1+z^{-1}}{1-z^{-1}}</p>

**Ejemplo.** Con `$T=0{,}1$` s y las muestras `$e=0,1,2,3$` (una rampa), los trapecios dan `$0{,}05+0{,}15+0{,}25=0{,}45$`, que es el área exacta. Con rectángulos de la muestra actual, `$S[k]=S[k-1]+T\,e[k]$`, saldría `$0{,}1+0{,}2+0{,}3=0{,}6$`.

Esos rectángulos (**integración hacia atrás**) también son válidos y se usan en [Lazo cerrado](/subjects/sistemas-control/t2-lazo-cerrado/): el PI queda `$K_p\dfrac{(1+T/T_i)z-1}{z-1}$`. Usa el método que pida el enunciado.

## 3. La derivada: pendiente entre dos muestras

La derivada es una pendiente: cuánto ha cambiado el error dividido entre el tiempo que ha pasado. Se aproxima con la muestra actual y la anterior (**diferencia hacia atrás**, porque la siguiente aún no se conoce):

<p class="eq" data-tex>\frac{de}{dt}\approx\frac{e[k]-e[k-1]}{T}\;\Rightarrow\; s\;\to\;\frac{1-z^{-1}}{T}</p>

## 4. Juntar las tres partes

La acción en la muestra `$k$` es:

<p class="eq" data-tex>a[k]=K_p\,e[k]+\frac{K_p}{T_i}\,S[k]+\frac{K_pT_d}{T}\,\big(e[k]-e[k-1]\big)</p>

Esto ya funciona, pero obliga a arrastrar la suma `$S$`. El truco es calcular cuánto **cambia** la acción de una muestra a la siguiente: al restar, la suma acumulada desaparece y solo queda el último trapecio. Se resta la acción anterior, `$a[k]-a[k-1]$`, término a término:

| Término | Lo que cambia de `$k-1$` a `$k$` |
|---|---|
| P | `$K_p\,(e[k]-e[k-1])$` |
| I | `$\dfrac{K_pT}{2T_i}\,(e[k]+e[k-1])$` |
| D | `$\dfrac{K_pT_d}{T}\,(e[k]-2e[k-1]+e[k-2])$` |

Agrupando lo que multiplica a `$e[k]$`, `$e[k-1]$` y `$e[k-2]$`:

Esto es lo que se programa: basta guardar la acción anterior y los dos últimos errores.

<p class="eq" data-tex>a[k]=a[k-1]+q_0\,e[k]+q_1\,e[k-1]+q_2\,e[k-2]</p>

<p class="eq" data-tex>q_0=K_p\left(1+\frac{T}{2T_i}+\frac{T_d}{T}\right)\qquad q_1=K_p\left(-1+\frac{T}{2T_i}-\frac{2T_d}{T}\right)\qquad q_2=K_p\,\frac{T_d}{T}</p>

Y como función de transferencia:

<p class="eq" data-tex>F(z)=\frac{A(z)}{E(z)}=\frac{q_0+q_1z^{-1}+q_2z^{-2}}{1-z^{-1}}</p>

## 5. Ejemplo y código

Con `$K_p=2$`, `$T_i=0{,}5$` s, `$T_d=0{,}1$` s y `$T=0{,}05$` s: `$q_0=6{,}1$`, `$q_1=-9{,}9$`, `$q_2=4$`.

```c
/* llamar cada T = 50 ms */
double pid(double r, double v) {
	static double a1 = 0, e1 = 0, e2 = 0;
	double e = r - v;
	double a = a1 + 6.1*e - 9.9*e1 + 4.0*e2;
	e2 = e1;
	e1 = e;
	a1 = a;
	return a;
}
```

Este código no limita la acción: en un actuador real mira [saturación y windup](/subjects/sistemas-control/t4-pid-practico/).

## Dónde se usa

- [Acciones P, I y D](/subjects/sistemas-control/t4-pid-acciones/): tabla de `$q_i$` para P, PI, PD y PID.
- [Sintonía con el LDR](/subjects/sistemas-control/t4-pid-sintonia/): el camino inverso, de `$(K,c)$` a `$K_p,T_i,T_d$`.
- [Ejercicios de PID](/subjects/sistemas-control/t4-pid-ejercicios/), [PI con LDR](/subjects/sistemas-control/pre-ev34-04-pi-ldr/) y [PID por cancelación](/subjects/sistemas-control/pre-ev34-05-pid-cancelacion/).
