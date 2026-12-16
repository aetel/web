---
title: "Qué es controlar: planta, lazo abierto y lazo cerrado"
tipo: apunte
tema: "Tema 1 · Fundamentos"
orden: 1010
resumen: "El problema de control, sus elementos (planta, entrada, salida, perturbación, referencia, regulador), los diagramas de bloques de lazo abierto y cerrado, la función de transferencia M = FG/(1+FGH), la ecuación característica y cómo afectan las perturbaciones a cada esquema."
keywords: [control, planta, perturbación, lazo abierto, lazo cerrado, diagrama de bloques, función de transferencia, ecuación característica, referencia, regulador, señales de prueba, escalón, rampa, impulso]
---

## 1. El problema de control

Una **planta** es el dispositivo o proceso que se quiere controlar: un motor, un horno, un invernadero, un depósito. Tiene cuatro tipos de variables:

| Variable | Qué es | Ejemplo (horno eléctrico) |
|---|---|---|
| **Salida** | La variable que se quiere controlar | Temperatura del horno |
| **Entrada** | La variable sobre la que se puede actuar | Potencia eléctrica de la resistencia |
| **Perturbación** | Una entrada sobre la que **no** se puede actuar | Abrir la puerta del horno |
| **Referencia** | El valor o la trayectoria que se desea para la salida | Temperatura objetivo |

**Controlar** es actuar sobre la entrada para que la salida se aproxime a la referencia **a pesar de las perturbaciones y de las incertidumbres del modelo**. Para ello se añade a la planta un sistema adicional, el **regulador** o controlador, que decide qué acción aplicar.

Que la salida esté *controlada* quiere decir que se acerca al comportamiento que marca la referencia y cumple unos objetivos de diseño, tanto en el **régimen transitorio** (cómo llega: rapidez, sobreimpulso) como en el **régimen permanente** (a dónde llega: error final). Una salida que oscila sin parar, se aleja o se queda lejos de la referencia **no** está controlada.

## 2. Lazo abierto y lazo cerrado

**Lazo abierto.** El regulador calcula la acción únicamente a partir de la referencia. La salida no se mide:

<p class="eq" data-tex>C(w)=F(w)\,G(w)\,R(w)</p>

- Ventajas: sencillo y siempre estable si la planta lo es.
- Inconvenientes: no hay corrección. Si la planta cambia o aparece una perturbación, la acción no se entera, y la salida se desvía.

**Lazo cerrado.** Se mide la salida con un sensor `$H(w)$` y se compara con la referencia. El **error** `$E=R-V$` alimenta al regulador, que corrige:

<p class="eq" data-tex>M(w)=\frac{C(w)}{R(w)}=\frac{F(w)\,G(w)}{1+F(w)\,G(w)\,H(w)}</p>

Se usa esta nomenclatura, la misma en continuo (`$w=s$`) y en discreto (`$w=z$`):

| Símbolo | Significado |
|---|---|
| `$R$` | Referencia o punto de consigna |
| `$C$` | Salida o variable controlada |
| `$V=H\,C$` | Realimentación (salida medida) |
| `$E=R-V$` | Error |
| `$A=F\,E$` | Acción de control |
| `$F$` | FdeT del regulador |
| `$G$` | FdeT de la planta |
| `$H$` | FdeT del sensor / realimentación |
| `$FG$` | **Cadena directa** |
| `$FGH$` | **Cadena abierta** `$CA$` |
| `$M$` | **Cadena cerrada** |

La obtención de `$M$` es de una línea: `$C=G\,A$`, `$A=F\,E$`, `$E=R-H\,C$`, luego `$C=GF\,(R-HC)$`, de donde sale `$C(1+FGH)=FG\,R$`.

El denominador, igualado a cero, es la **ecuación característica del lazo cerrado**:

<p class="eq" data-tex>p(w)=D_M(w)=1+CA(w)=1+F(w)\,G(w)\,H(w)=0</p>

**Sus raíces son los polos del sistema** y determinan la estabilidad y la forma de la respuesta temporal. Es la ecuación a la que se vuelve una y otra vez a lo largo del curso, en especial en el [lugar de las raíces](/subjects/sistemas-control/t3-ldr-concepto/).

Un **servomecanismo** es un sistema de control con variables mecánicas. Se habla de **sistema de regulación** cuando la referencia es constante y de **sistema de seguimiento** cuando es una rampa.

## 3. Perturbaciones

Las perturbaciones pueden actuar **directamente** sobre la salida (suman o restan) o **indirectamente**, modificando parámetros de la planta. Las directas son más fáciles de analizar, y son las que se estudian.

- **Lazo abierto.** Con `$C=G\,F\,R+P$` la acción no depende de `$P$`: la perturbación llega completa a la salida.
- **Lazo cerrado.** Como el sistema es lineal, se aplica la **superposición**: `$C=M_r\,R+M_p\,P$`, con `$M_r=C/R\big|_{P=0}$` y `$M_p=C/P\big|_{R=0}$`. La acción de control **sí** responde a la perturbación (porque cambia la salida medida), y reduce su efecto.

Ejemplo: para una perturbación que entra por la salida (`$M_p=1/(1+FGH)$`), con `$F=K$`, `$G=1/(s+1)$` y `$H=1$`, el efecto estacionario de una perturbación constante `$P_0$` es `$P_0/(1+K)$`. Con `$K=9$`, solo el 10 % de la perturbación llega a la salida; en lazo abierto llega el 100 %. A cambio, el lazo cerrado puede volverse inestable si el regulador es demasiado agresivo, lo que se estudia en los temas siguientes.

## 4. Señales de prueba

Los sistemas se estudian con entradas «estándar» cuya transformada es sencilla. En general, la entrada tiene la forma `$R(w)=\dfrac{N_R(w)}{(w-\gamma)^{q}}$`, con `$\gamma=0$` en `$s$` y `$\gamma=1$` en `$z$`, y el valor de `$q$` es el orden de la entrada:

| Entrada | `$q$` | `$R(s)$` | `$R(z)$` |
|---|---|---|---|
| Impulso | 0 | `$R$` | `$R$` |
| Escalón | 1 | `$R/s$` | `$\dfrac{R\,z}{z-1}$` |
| Rampa | 2 | `$R/s^2$` | `$\dfrac{R\,T\,z}{(z-1)^2}$` |

## 5. Tipos de sistema de control según sus señales

Según cómo sean las señales y la planta, se distinguen tres casos:

- **Control continuo:** planta y regulador continuos (regulador analógico, `$F(s)$`).
- **Control discreto o digital:** regulador en un computador, con convertidores ADC/DAC entre medio, y una planta continua (**sistema híbrido**, tema 1.5).
- **Control de sistemas de eventos discretos:** fuera del alcance de esta asignatura.

En Matlab, la salida de un sistema `$M$` ante una entrada `$R$` se obtiene con la transformada inversa:

```matlab
s = sym('s');
M = 0.5/(s + 1);           % M(s)
R = 1/s;                   % escalón unitario
C = M*R;
c = ilaplace(C)            % c(t) = 0.5*(1 - exp(-t))

z = sym('z');
Md = 0.5/(z - 0.5);        % M(z)
Rd = z/(z - 1);
cd = iztrans(Md*Rd)        % c[k]
```

## Resumen

- Control = actuar sobre la entrada para que la salida siga la referencia pese a las perturbaciones.
- Lazo cerrado: `$M=\dfrac{FG}{1+FGH}$`; la ecuación característica `$1+FGH=0$` fija estabilidad y dinámica.
- El lazo cerrado atenúa las perturbaciones; el abierto, no.
- Señales de prueba: impulso, escalón, rampa, de orden `$q=0,1,2$`.
