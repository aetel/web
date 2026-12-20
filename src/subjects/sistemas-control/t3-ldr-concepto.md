---
title: "Lugar de las raíces: concepto y condiciones"
tipo: apunte
tema: "Tema 3 · Lugar de las raíces"
orden: 3190
resumen: "Por qué los polos de lazo cerrado dependen de la ganancia, qué es el lugar de las raíces, y las dos condiciones (angular y del módulo) que lo definen. Con un ejemplo discreto completo calculado a mano."
keywords: [lugar de las raíces, LDR, Evans, ganancia de lazo, ecuación característica, condición angular, condición modular, polos de lazo cerrado, cadena abierta]
---

## 1. La pregunta que responde el LDR

La respuesta temporal de un sistema de control queda determinada por la posición de sus **polos de lazo cerrado**, que son las raíces de la ecuación característica. En un lazo con un parámetro ajustable (casi siempre una ganancia proporcional `$K$`), esos polos **se mueven al cambiar `$K$`**. La pregunta es: ¿cómo?

Si la cadena abierta es `$CA(w)=K\,\dfrac{N(w)}{D(w)}$`, con `$w=s$` en continuo o `$w=z$` en discreto, donde `$D$` es un polinomio de grado `$n$` (`$n$` polos) y `$N$` un polinomio de grado `$m$` (`$m$` ceros finitos), el lazo cerrado y su ecuación característica son

<p class="eq" data-tex>M(w)=\frac{K\,G(w)}{1+CA(w)}\qquad\qquad D_M(w)=D(w)+K\,N(w)=0</p>

- Los polos de la **cadena abierta** (las raíces de `$D$`) **no** dependen de `$K$`.
- Los polos del **lazo cerrado** (las raíces de `$D+KN$`) **sí** dependen de `$K$`. Para `$K=0$` coinciden con los de la cadena abierta, y para `$K\to\infty$` se acercan a los ceros de `$N$` (o al infinito).

Como consecuencia, la estabilidad, la rapidez y el sobreimpulso cambian con `$K$`: un mismo sistema puede ser sobreamortiguado, subamortiguado o inestable según la ganancia.

## 2. Un ejemplo calculado a mano (discreto)

Cadena abierta `$CA(z)=\dfrac{K}{(z-1)(z-0{,}6)}$`. Su ecuación característica es

<p class="eq" data-tex>z^2-1{,}6\,z+0{,}6+K=0\;\Rightarrow\;z=0{,}8\pm\sqrt{0{,}04-K}</p>

Los polos de lazo cerrado dependen de `$K$` así:

| Ganancia | Polos | Respuesta |
|---|---|---|
| `$K=0$` | `$z=1$` y `$z=0{,}6$` | los de la cadena abierta |
| `$0<K<0{,}04$` | dos reales en `$0{,}8\pm\sqrt{0{,}04-K}$` | **sobreamortiguada** (se acercan entre sí) |
| `$K=0{,}04$` | doble en `$z=0{,}8$` | **críticamente amortiguada** |
| `$0{,}04<K<0{,}4$` | complejos conjugados con `$\lvert z\rvert^2=0{,}6+K$` | **subamortiguada** (el módulo crece con `$K$`) |
| `$K\ge0{,}4$` | `$\lvert z\rvert\ge1$` | **inestable** |

Fíjate en el último paso: con polos complejos, `$\lvert z\rvert^2=0{,}8^2+(K-0{,}04)=0{,}6+K$`, que alcanza 1 en `$K=0{,}4$`. El **lugar de las raíces** es el dibujo de todos esos puntos a la vez:

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":300,"titulo":"CA(z)=K/((z−1)(z−0,6)): se juntan en 0,8 (K=0,04) y salen de la circunferencia unidad en K=0,4","num":[1],"den":[1,-1.6,0.6],"Kmax":0.6,"marcas":[{"K":0.02,"txt":"K=0,02","c":"#2e8b57"},{"K":0.04,"txt":"K=0,04 · doble","c":"#e67e22"},{"K":0.4,"txt":"K=0,4 · límite","c":"#c0392b"}]}'></div>

Ejemplo continuo equivalente: `$CA(s)=\dfrac{K}{s(s+2)}$` da `$s^2+2s+K=0$`, `$s=-1\pm\sqrt{1-K}$`: reales para `$K<1$`, doble en `$-1$` para `$K=1$` y complejos con parte real **constante** `$-1$` para `$K>1$`, es decir, una recta vertical.

## 3. Definición

> El **lugar de las raíces** (LDR, método de Evans) es la representación, en el plano `$w$`, de las posiciones de los polos de lazo cerrado cuando la ganancia `$K$` recorre un intervalo, a partir de los polos y ceros de la cadena abierta.

- Cada polo describe una curva, llamada **rama**, que va de `$K=0$` a `$K=\infty$`.
- El **LDR directo** corresponde a `$K>0$` y el **LDR inverso** a `$K<0$`.
- Según por dónde pasen las ramas se deduce qué tipo de respuesta se obtiene para cada `$K$`: eso es la **interpretación**, que se ve en [otra página](/subjects/sistemas-control/t3-ldr-interpretacion/).
- Calcular las raíces para cada `$K$` es costoso en cuanto el orden sube de 2. Por eso se aprenden unas **reglas de construcción** que permiten dibujar el lugar de forma aproximada sin resolver ninguna ecuación, que se verán en la [siguiente página](/subjects/sistemas-control/t3-ldr-construccion/).

## 4. Las dos condiciones

Un punto `$w_r$` es raíz de la ecuación característica para algún `$K$` si `$1+CA(w_r)=0$`, es decir, si `$K\,\dfrac{\prod(w_r-c_j)}{\prod(w_r-p_i)}=-1$`. Como es una igualdad entre números complejos, se separa en dos condiciones, una para el **módulo** y otra para la **fase**:

<p class="eq" data-tex>K\,\frac{\prod_{j=1}^{m}\lvert w_r-c_j\rvert}{\prod_{i=1}^{n}\lvert w_r-p_i\rvert}=1\qquad\text{(condición modular)}</p>

<p class="eq" data-tex>\sum_{j=1}^{m}\angle(w_r-c_j)-\sum_{i=1}^{n}\angle(w_r-p_i)=(2q+1)\pi\quad\text{si }K>0\qquad\text{(condición angular)}</p>

Para `$K<0$` (LDR inverso) la fase debe ser `$2q\pi$`, es decir, un múltiplo par de `$\pi$`.

**Cómo se usan:**

- La **condición angular** no contiene `$K$`: decide **si un punto pertenece al lugar**. Se mide con un transportador: se unen cada polo y cada cero con el punto, y se suman y restan los ángulos de esos segmentos.
- La **condición modular** da la **ganancia** que coloca un polo en un punto que ya sabemos que está en el lugar:

<p class="eq" data-tex>K=\frac{\prod_i\lvert w_r-p_i\rvert}{\prod_j\lvert w_r-c_j\rvert}=\frac{\text{producto de distancias a los polos}}{\text{producto de distancias a los ceros}}</p>

### Ejemplo de aplicación

`$CA(s)=\dfrac{K}{(s+1)(s+3)}$` y el punto `$s_r=-2+3j$`.

- Ángulos: `$\angle(s_r+1)=\arctan\dfrac{3}{-1}=108{,}4^\circ$` y `$\angle(s_r+3)=\arctan\dfrac{3}{1}=71{,}6^\circ$`.
- Condición angular: `$0-(108{,}4+71{,}6)=-180^\circ$`, múltiplo impar de `$\pi$`: **el punto pertenece al LDR**.
- Distancias: `$\lvert s_r+1\rvert=\lvert s_r+3\rvert=\sqrt{10}$`, luego `$K=\sqrt{10}\cdot\sqrt{10}=10$`.

Comprobación: con `$K=10$` el polinomio es `$s^2+4s+13$`, cuyas raíces son `$-2\pm3j$`. ✓

## 5. Cómo se relaciona con la ecuación característica

Ambos métodos dan la misma información: resolver `$D(w)+K\,N(w)=0$` para cada `$K$` es exacto pero costoso; el LDR da la forma general del movimiento sin resolver nada, y permite despejar `$K$` con solo medir distancias cuando se conoce el punto. Por eso se usa para **diseñar** (elegir `$K$`) y para **analizar** (¿para qué `$K$` es estable?, ¿cómo cambia la respuesta?).

## Resumen

- Los polos de lazo cerrado dependen de `$K$`; los de la cadena abierta, no.
- LDR: trayectoria de los polos de lazo cerrado al variar `$K$`; `$n$` ramas, de los polos a los ceros.
- Condición angular: ¿pertenece el punto al lugar? Condición modular: ¿qué `$K$` lo coloca ahí?
