---
title: "PID en la práctica: programarlo, saturación y windup"
tipo: apunte
tema: "Tema 4 · Regulación PID"
orden: 4213
resumen: "Cómo se programa el regulador discreto en el microcontrolador, qué pasa cuando el actuador se satura (windup) y tres formas de evitarlo, con una herramienta que compara las estrategias."
keywords: [PID, implementación, microcontrolador, ecuación en diferencias, saturación, windup, antiwindup, integración condicional, DAC, periodo de muestreo]
---

Calcular `$K_p$`, `$T_i$` y `$T_d$` es la mitad del trabajo. La otra mitad es que funcione en un sistema real, donde el actuador tiene límites, el muestreo no es instantáneo y hay ruido. Esta página recoge lo imprescindible para el proyecto.

## 1. El bucle de control

El regulador se ejecuta en cada periodo `$T$` con un orden fijo: **leer, calcular, escribir, actualizar memoria**.

```c
/* Variables globales: memoria del regulador */
double ak1 = 0, ek1 = 0, ek2 = 0;
const double q0 = 0.7095, q1 = -0.2437, q2 = 0.0;

/* Se ejecuta cada T (interrupción de temporizador o bucle con retardo) */
void controlador(void) {
	double rk = consigna();
	double vk = leer_ADC();
	double ek = rk - vk;
	double ak = ak1 + q0*ek + q1*ek1 + q2*ek2;

	escribir_DAC(ak);

	ek2 = ek1;
	ek1 = ek;
	ak1 = ak;
}
```

Detalles que conviene cuidar:

- **Periodo fijo.** Los coeficientes se han calculado para un `$T$` concreto. Si el bucle se ejecuta con un periodo variable, el regulador no es el que diseñaste. Lo ideal es una interrupción de temporizador y no un `delay` dentro del bucle.
- **Orden de actualización.** La memoria (`ek2`, `ek1`, `ak1`) se actualiza **al final**, y en ese orden: si se hace antes, se pierden valores.
- **Retardo de cálculo.** Lee y escribe lo más cerca posible de los límites del periodo, para que el retardo entre medida y acción sea pequeño y constante. Si es apreciable, incorpóralo al modelo de la planta (es un retardo más).
- **Unidades.** `ak` se escribe en el DAC o en el modulador PWM: comprueba la escala (por ejemplo, voltios o cuentas).
- **Condiciones iniciales.** Arrancar con `ak1 = 0` solo es correcto si la acción inicial deseada es cero; si no, hay que inicializar con el valor de equilibrio.

## 2. El problema: la saturación

Todo actuador tiene un límite: un DAC de ±5 V, un PWM entre 0 y 100 %, un motor con tensión máxima. Si el regulador pide más, el actuador **satura** y la acción que llega a la planta ya no es la que calculó el regulador. Mientras el regulador es lineal (P o PD) no pasa nada grave: la acción se recorta y listo. El problema aparece con la **acción integral**.

Con el actuador saturado, el error no se anula (la planta no llega a la consigna), la integral sigue acumulando error y el término integral **crece mucho más allá** de lo que el actuador podría aplicar. Cuando por fin cambia la consigna (o el error cambia de signo), esa acumulación se tiene que **descargar** antes de que la acción salga de la saturación. Mientras tanto, la planta sigue empujada al límite aunque el error ya sea inverso: la respuesta tiene mucho sobreimpulso y tarda en asentarse. Este efecto se llama **windup** («carga» de la integral).

## 3. Tres estrategias

| Estrategia | Qué hace | Ventajas / inconvenientes |
|---|---|---|
| **Sin antiwindup** | La integral acumula siempre | Simple, pero con saturaciones largas el comportamiento es muy malo |
| **Limitar el término integral** | Se satura también la integral al mismo rango que el actuador | Muy simple (una línea). La integral no puede ir mucho más lejos de lo que el actuador puede dar |
| **Integración condicional** | No se integra mientras el actuador está saturado y el error empuja hacia el límite | Evita el windup casi por completo; algo más de código |

Un ejemplo de código del primer y del último, con la integral separada de P y D:

El término `dI` es la [integral por Tustin](/subjects/sistemas-control/t4-discretizacion/).

```c
double P = Kp*ek;
double D = Kp*(Td/T)*(ek - ek1);
double dI = Kp*T/(2*Ti)*(ek + ek1);   /* Tustin */
double ak = P + I + dI + D;
double as = saturar(ak, -UMAX, UMAX);

/* Integración condicional: se actualiza I solo si no hay saturación que
   empuje en la dirección del error */
if (ak == as || ek*ak < 0) {
	I += dI;
}
/* alternativa: limitar el término integral */
/* I = saturar(I + dI, -UMAX, UMAX); */

escribir_DAC(as);
ek1 = ek;
```

Fíjate en que aquí el regulador se escribe como suma de **tres términos** (forma posicional), no como `a[k] = a[k-1] + ...`. La forma incremental de la sección 1 es equivalente cuando no hay saturación, pero no permite separar la integral para limitarla. Para el proyecto, si el actuador se puede saturar, conviene la forma con tres términos.

## 4. Pruébalo

<div data-widget="pid-windup"></div>

La planta es de primer orden con ganancia estática 1 y el actuador está limitado a ±U. La consigna empieza en `r₁` (mayor que U, inalcanzable) y baja a `r₂` a mitad del experimento. Observa:

- **Sin antiwindup**, el término integral (rojo) crece mucho mientras el actuador está saturado. Al bajar la consigna, la acción sigue saturada durante varios segundos: el regulador «descarga» la integral antes de reaccionar.
- Con **limitar la integral**, la integral no pasa del límite del actuador y la recuperación es mucho más rápida.
- Con **integración condicional**, la integral casi no crece durante la saturación y la salida baja de forma limpia.
- Si pones `r₁ < U`, el actuador no satura y las tres estrategias son idénticas: el antiwindup no cambia el funcionamiento normal.

## 5. Otras limitaciones prácticas

- **El ruido y la derivada.** Con `$T_d/T$` grande, un pequeño ruido en la medida se multiplica y la acción de control tiembla. En un montaje real se filtra la medida o se usa un `$T_d$` pequeño, o se deriva solo la salida, no el error (así la consigna no provoca saltos en la derivada).
- **El periodo de muestreo.** `$T$` demasiado grande empeora la estabilidad (el equivalente discreto añade retardo); demasiado pequeño hace los coeficientes muy sensibles. Una regla útil es muestrear entre 5 y 20 veces dentro del tiempo de establecimiento del lazo cerrado deseado... y en cualquier caso `$T$` bastante menor que la constante de tiempo de la planta.
- **Validar siempre.** Haz la simulación con la planta modelada y, después, el ensayo real: compara tiempo de establecimiento, sobreimpulso y error con lo pedido. Si no coinciden, el modelo de la planta es el principal sospechoso.
