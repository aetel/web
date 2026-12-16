---
title: "Análisis y diseño de un sistema de control: visión de conjunto"
tipo: apunte
tema: "Tema 1 · Fundamentos"
orden: 1013
resumen: "Qué es analizar y qué es diseñar, cómo se descompone la respuesta en transitoria y permanente, qué dice cada polo de la función de transferencia sobre estabilidad y rapidez, y los cuatro pasos de un proyecto de control."
keywords: [análisis, diseño, estabilidad, régimen transitorio, régimen permanente, polos, proyecto de control, especificaciones, modelo, controlador]
---

## 1. Dos sentidos del mismo problema

Dos operaciones se repiten a lo largo de la asignatura, una inversa de la otra:

- **Análisis:** dado un sistema (planta y regulador), calcular cómo responde. `$M_1$` es el modelo del sistema y su respuesta `$c_1$` se obtiene con las técnicas de análisis y simulación.
- **Diseño:** dado el comportamiento deseado `$c_2$`, hallar el modelo de lazo cerrado `$M_2$` que lo produce y, de él, el controlador `$F$`. Las técnicas de análisis se aplican «a la inversa».

El controlador se implementa, por último, con electrónica (analógica) o con un programa (digital), `$a=f(e)$`.

## 2. Qué dice la FdeT de la respuesta

Si `$M(w)=\sum_i\dfrac{\alpha_i}{w-p_i}$`, la respuesta es una suma de **exponenciales** `$e^{p_it}$` (en continuo) o de potencias `$p_i^k$` (en discreto): **los polos de la FdeT son decisivos**. Sus coeficientes `$\alpha_i$` son los residuos. El análisis temporal se organiza en tres aspectos:

1. **Estabilidad.**
2. **Régimen transitorio** (cómo llega).
3. **Régimen permanente** (a dónde llega).

### Estabilidad

- **Absoluta:** el sistema es estable si su salida está acotada y no oscila con amplitud constante ante entradas acotadas. Condición en la FdeT: `$\operatorname{Re}[p_s]<0$` para todos los polos en `$s$`, y `$\lvert p_z\rvert<1$` en `$z$`.
- **Relativa:** compara el grado de estabilidad entre dos sistemas estables, o de un mismo sistema con distintos controladores. Está más cerca de la inestabilidad el que tiene un polo más próximo al eje imaginario (o al círculo unidad).

Los polos son las raíces de `$p(w)=D_M(w)=0$`. Los sistemas realimentados son más propensos a la inestabilidad que los no realimentados, y es el tema del lugar de las raíces.

Ejemplo de lectura en `$s$`: un polo real positivo implica inestable (exponencial creciente); un par en el eje imaginario implica oscilación permanente (no estable en sentido absoluto); polos en el semiplano izquierdo implican estable, tanto más rápido cuanto más a la izquierda.

### Transitorio y permanente

La salida se descompone en `$c(t)=c_{rt}(t)+c_{rp}(t)$`: `$c_{rp}$` es lo que queda cuando el transitorio se ha extinguido (`$t\ge t_s$`) y se calcula con el teorema del valor final, y `$c_{rt}=c-c_{rp}$` es el transitorio.

| | Continuo | Discreto |
|---|---|---|
| Valor final | `$\lim_{s\to0}sC(s)$` | `$\lim_{z\to1}(z-1)C(z)$` |

En el transitorio, la respuesta es una superposición de una parte que depende de la **entrada** (`$C_R$`, su naturaleza) y otra del **sistema** (`$C_M$`, sus polos): exponenciales crecientes o decrecientes u oscilaciones senoidales con envolvente exponencial. El transitorio no depende cualitativamente de `$R$`: la constante de tiempo y la frecuencia de oscilación solo dependen de `$M(w)$`.

## 3. Un proyecto de control

Diseñar un sistema de control exige:

1. **Identificar y modelar la planta** (temas 1 y 2 y laboratorio).
2. **Diseñar el regulador:** elegir una estrategia en lazo cerrado con un regulador lineal invariante y fijar las **especificaciones**, dinámicas (régimen transitorio) y estáticas (régimen permanente).
3. **Analizar el lazo cerrado:** comprobar que se cumplen las especificaciones (temas 2 y 3).
4. **Construir** los circuitos o **escribir los programas** (tema 4).

Una buena práctica es recorrerlo siempre en este orden, y volver atrás cuando la verificación falle: normalmente el modelo de la planta es el primer sospechoso.
