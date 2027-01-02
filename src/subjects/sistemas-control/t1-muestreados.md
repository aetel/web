---
title: "Sistemas de control muestreados y equivalente discreto"
tipo: apunte
tema: "Tema 1 · Fundamentos"
orden: 1012
resumen: "Cómo se cierra un lazo con un computador: muestreo y retención, FdeT del sistema híbrido, equivalente discreto de la planta con bloqueador de orden cero (ZOH), relación entre los planos s y z, simulación por ecuación en diferencias y qué cambia en un sistema real (ADC, DAC, cuantificación)."
keywords: [muestreo, retención, bloqueador de orden cero, ZOH, equivalente discreto, c2d, sistema híbrido, plano z, ecuación en diferencias, ADC, DAC, cuantificación, periodo de muestreo]
---

## 1. Un lazo con computador

En un sistema de control digital, el regulador es un programa que se ejecuta cada `$T$` segundos y la planta sigue siendo continua. Entre ambos hay dos operaciones:

- **Muestreo** (ADC): se mide la salida `$c(t)$` en los instantes `$kT$` y se obtiene la secuencia `$c[k]$`.
- **Retención o bloqueo** (DAC): la secuencia de acciones `$a[k]$` se convierte en una señal continua `$a(t)$` que se mantiene entre muestras. El bloqueador de **orden cero** (ZOH) mantiene el valor constante durante todo el periodo.

El **periodo de muestreo** debe ser el adecuado para cada señal: si `$T$` baja, la reconstrucción es más fiel, pero no se debe pedir más información de la necesaria.

## 2. Un solo dominio: todo en `$z$`

Para analizar o diseñar hay que expresar **todo el sistema en el mismo dominio**. Se elige `$z$` y se sustituye el conjunto *bloqueador + planta + muestreador* por una única FdeT discreta, el **equivalente discreto (EQD)** de la planta:

<p class="eq" data-tex>BG(z)=\frac{C(z)}{A(z)}\qquad\text{(válida para un }T\text{ y un bloqueador }B(s)\text{ dados)}</p>

Si la realimentación tiene un sensor `$H(s)$` continuo, se discretiza igual y se obtiene `$BGH(z)$`. Cuando `$H$` es una constante, `$BGH=K_H\cdot BG$`. El lazo cerrado es entonces como en continuo:

<p class="eq" data-tex>M(z)=\frac{C(z)}{R(z)}=\frac{F(z)\,BG(z)}{1+F(z)\,BGH(z)}</p>

## 3. Cálculo del equivalente discreto

El EQD queda definido de forma única por su **secuencia de ponderación**: la respuesta al impulso del conjunto bloqueador-planta, muestreada,

<p class="eq" data-tex>BG(z)=\mathcal{Z}\Bigl[\,\mathcal{L}^{-1}\bigl\{B(s)G(s)\bigr\}\Big|_{t=kT}\Bigr]</p>

y depende de `$T$` y del bloqueador. Con el **bloqueador de orden cero**, `$B_0(s)=\dfrac{1-e^{-sT}}{s}$`, la fórmula se reduce a

<p class="eq" data-tex>B_0G(z)=(1-z^{-1})\;\mathcal{Z}\!\left[\frac{G(s)}{s}\right]</p>

Es decir: se calcula la respuesta al escalón de `$G$`, se muestrea y se multiplica por `$(1-z^{-1})$` (que «deriva» el escalón y devuelve la respuesta al pulso de duración `$T$`). En Matlab:

```matlab
T = 0.1;
BoG = c2d(G, T, 'zoh');
```

### Ejemplo 1: primer orden

**Idea.** El equivalente discreto `$B_0G(z)$` debe dar, en cada instante `$kT$`, la misma salida que la planta real con su bloqueador. Se obtiene siempre igual:

1. Se aplica un escalón. El ZOH lo deja intacto, así que la planta continua recibe también un escalón.
2. Se calcula la salida continua `$c(t)$` y se toman sus muestras `$c[k]=c(kT)$`.
3. Se divide la transformada Z de la salida entre la de la entrada: `$B_0G(z)=C(z)/E(z)$`, con `$E(z)=\dfrac{z}{z-1}$`.

**Aplicación** a `$G(s)=\dfrac{K}{\tau s+1}$`, con `$K=3$`, `$\tau=0{,}25$` s y `$T=0{,}05$` s.

**De dónde sale `$K(1-e^{-t/\tau})$`.** La salida es `$C(s)=G(s)\cdot\frac1s$`. En fracciones simples, `$C(s)=K\left(\frac1s-\frac{1}{s+1/\tau}\right)$`, y su antitransformada es `$c(t)=K(1-e^{-t/\tau})$`: parte de 0 y tiende a `$K$`.

**Muestreo.** Con `$t=kT$` y llamando `$a=e^{-T/\tau}$`, queda `$c[k]=K(1-a^k)$`.

**Cociente.**

<p class="eq" data-tex>C(z)=K\left(\frac{z}{z-1}-\frac{z}{z-a}\right)\;\Rightarrow\; B_0G(z)=\frac{C(z)}{E(z)}=K\left(1-\frac{z-1}{z-a}\right)=\frac{K(1-a)}{z-a}</p>

Con los datos, `$a=e^{-0{,}2}=0{,}8187$` y `$B_0G(z)=\dfrac{0{,}5439}{z-0{,}8187}$`. Comprobación: `$B_0G(1)=3=K$`, se conserva la ganancia estática.

### Ejemplo 2: integrador

Se siguen los mismos tres pasos; solo cambia la respuesta al escalón. Un integrador `$G(s)=\dfrac{K}{s}$` acumula la entrada, de modo que `$C(s)=K/s^2$` y `$c(t)=Kt$` (una rampa). Sus muestras son `$c[k]=KTk$`, con `$C(z)=\dfrac{KTz}{(z-1)^2}$`. Al dividir entre `$E(z)$`:

<p class="eq" data-tex>B_0G(z)=\frac{KT}{z-1}</p>

Es decir, en cada periodo la salida aumenta `$KT$` veces la entrada: `$c[k]=c[k-1]+KT\,a[k-1]$`.

## 4. Relación entre los planos s y z

Un polo continuo `$s=\sigma+j\omega$` pasa a `$z=e^{sT}=e^{\sigma T}\,e^{j\omega T}$`, es decir, con **módulo** `$e^{\sigma T}$` y **fase** `$\omega T$`.

| Plano `$s$` | Plano `$z$` |
|---|---|
| `$\operatorname{Re}[s]<0$` (estable) | `$\lvert z\rvert<1$`, dentro del círculo unidad |
| `$\operatorname{Re}[s]>0$` | `$\lvert z\rvert>1$` |
| `$s=0$` | `$z=1$` |
| Polo real negativo | polo real en `$(0,1)$` |
| Pares complejos | pares complejos |

Propiedades del EQD con ZOH:

- Conserva el **orden** y el orden de multiplicidad de los polos, y la **estabilidad**.
- **Nunca tiene polos reales negativos** (salvo error), y por eso un polo en `$z<0$` indica que el modelo no puede venir de un sistema continuo estable con ZOH.
- Es aplicable el **teorema del valor final**, y la ganancia estática se conserva.
- La correspondencia es exacta solo en los instantes de muestreo, y con `$T$` grande hay solapamiento: frecuencias `$\omega T=n\pi$` no se distinguen.

Un ejercicio de reconocimiento: `$G(s)=\dfrac{1}{(s+1)(s+2)}$` solo puede tener un EQD con dos polos reales en `$(0,1)$`. Un EQD con un polo en `$z=-0{,}5$` o con tres polos es incorrecto.

## 5. Simular una planta con una ecuación en diferencias

Una FdeT discreta es directamente un programa. `$B_0G(z)=\dfrac{b}{z-a}$` equivale a `$c[k]=a\,c[k-1]+b\,a[k-1]$`:

```c
/* Simulador de la planta; se ejecuta cada T */
void planta(void) {
	ak = adquiere_ak();
	ck = a*ck1 + b*ak1;
	entrega(ck);
	ak1 = ak;
	ck1 = ck;
}
```

El retardo de una muestra del segundo sumando es el retardo entrada-salida del sistema (`$n-m=1$`).

### Del programa a la FdeT

Un lazo se describe a veces con sus ecuaciones en diferencias. Por ejemplo, `$a[k]=a[k-1]+e[k]-0{,}8\,e[k-1]$` es el regulador `$F(z)=\dfrac{1-0{,}8z^{-1}}{1-z^{-1}}=\dfrac{z-0{,}8}{z-1}$`; `$c[k]=0{,}8\,c[k-1]+0{,}2\,a[k-1]$` es la planta `$BG(z)=\dfrac{0{,}2}{z-0{,}8}$`; y `$v[k]=3\,c[k]$` es un sensor `$H=3$`. La cadena abierta es `$F\,BG=\dfrac{0{,}2}{z-1}$` y

<p class="eq" data-tex>M(z)=\frac{F\,BG}{1+F\,BG\,H}=\frac{0{,}2/(z-1)}{1+0{,}6/(z-1)}=\frac{0{,}2}{z-0{,}4}</p>

## 6. El sistema real

En un montaje real intervienen dos convertidores:

- **ADC:** muestrea, cuantifica y codifica la salida a un número (un bus de bits).
- **DAC:** decodifica ese número y mantiene la tensión durante el periodo (bloqueo).

Esto introduce **cuantificación**: la resolución es de `$\text{rango}/2^{n}$` para `$n$` bits, y se ve como ruido de cuantificación. En el modelo se desprecia, pero en el laboratorio explica el aspecto «escalonado» de las señales.

## Herramienta

<div data-widget="eqd-zoh"></div>

Mueve `$T$` y compara la curva continua con las muestras del EQD: ambas coinciden en los instantes de muestreo. Fíjate en lo que ocurre cuando `$T$` se acerca a `$\tau$` (el cociente `$\tau/T$` baja de 3): quedan pocas muestras en el transitorio y se pierde información sobre la dinámica.

## Resumen

- Muestreo + retención + planta = EQD, `$BG(z)$`, para un `$T$` y un bloqueador dados.
- ZOH: `$B_0G(z)=(1-z^{-1})\,\mathcal Z[G(s)/s]$`; en Matlab, c2d(G, T, 'zoh').
- Primer orden: `$a=e^{-T/\tau}$` y `$b=K(1-a)$`; conserva la ganancia estática.
- `$z=e^{sT}$`; estable ⇔ dentro del círculo unidad; sin polos reales negativos.
- Una FdeT discreta es una ecuación en diferencias: se programa directamente.
