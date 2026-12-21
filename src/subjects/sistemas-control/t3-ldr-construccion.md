---
title: "Construcción del lugar de las raíces: reglas y trazado"
tipo: apunte
tema: "Tema 3 · Lugar de las raíces"
orden: 3191
resumen: "Las ocho reglas para dibujar el LDR a mano (ramas, eje real, asíntotas, centroide, ruptura, ángulos de salida, cruce con el eje imaginario, regla de Grant) con dos ejemplos resueltos, un procedimiento de trazado y los comandos de Matlab."
keywords: [lugar de las raíces, reglas de construcción, asíntotas, centroide, punto de ruptura, ángulo de salida, Routh, regla de Grant, rlocus, rlocfind, trazado aproximado]
---

Dibujar el LDR consiste en aplicar un pequeño conjunto de reglas, en un orden fijo, hasta tener una forma aproximada. La entrada es siempre la **cadena abierta** escrita en forma factorizada,

<p class="eq" data-tex>CA(w)=K\,\frac{\prod_{j=1}^{m}(w-c_j)}{\prod_{i=1}^{n}(w-p_i)}\qquad (K>0\text{, LDR directo})</p>

donde

- `$n$` es el **número de polos** de la cadena abierta, es decir, el grado del denominador (las raíces `$p_i$`);
- `$m$` es el **número de ceros finitos**, es decir, el grado del numerador (las raíces `$c_j$`);
- `$n-m$` es el número de ceros que faltan para igualar a los polos, que se consideran situados en el infinito.

Por ejemplo, en `$CA(s)=\dfrac{K\,(s+3)}{s\,(s+1)\,(s+5)}$` hay `$n=3$` polos (`$0$`, `$-1$`, `$-5$`) y `$m=1$` cero (`$-3$`), luego `$n-m=2$`. Las reglas valen igual en `$s$` y en `$z$`; lo único que cambia es qué región del plano es la estable.

## Las reglas

**1. Puntos iniciales y finales.** Las ramas **parten de los polos** de la cadena abierta (`$K=0$`) y **terminan en los ceros** (`$K=\infty$`). Los ceros que faltan para completar están en el infinito.

**2. Número de ramas.** Hay `$n$` ramas: tantas como polos de la cadena abierta.

**3. Simetría.** El LDR es simétrico respecto al eje real (las raíces complejas aparecen en pares conjugados).

**4. Eje real.** Se elige un **punto de prueba** cualquiera del eje real y se cuentan los polos y ceros **reales** que quedan **a su derecha**, es decir, los de valor mayor que el del punto. «A su derecha» significa en el sentido positivo del eje real (hacia `$+\infty$`). Si el total es **impar**, el punto **pertenece al LDR directo** (el lugar de las raíces: la curva que recorren los polos de lazo cerrado cuando `$K$` crece de `$0$` a `$\infty$`); si es par, no pertenece, y ningún polo de lazo cerrado pasa por él para `$K>0$`. Los polos y ceros complejos no cuentan, y uno doble cuenta dos veces.

El resultado es el mismo para todos los puntos de un tramo comprendido entre dos singularidades consecutivas (polos o ceros reales), por lo que basta probar un punto por tramo. No se trata de buscar un polo «a la izquierda o a la derecha de otro polo»: los polos y ceros son los que **delimitan los tramos**, y el punto de prueba es un punto cualquiera dentro de cada uno. Los propios polos y ceros pertenecen al lugar (los polos son el inicio de las ramas y los ceros, su final).

**5. Asíntotas.** Si `$n>m$`, hay `$n-m$` ramas que van al infinito siguiendo rectas con ángulos y punto de corte con el eje real (centroide):

<p class="eq" data-tex>\theta_q=\frac{(2q+1)\,180^\circ}{n-m},\quad q=0,1,\dots,n-m-1\qquad\qquad \sigma_a=\frac{\sum p_i-\sum c_j}{n-m}</p>

**6. Puntos de ruptura.** Son los puntos del eje real donde dos ramas se juntan y salen del eje (**dispersión**) o donde llegan dos ramas desde el plano complejo (**confluencia**). Ocurren en tramos del eje real que están entre dos polos o entre dos ceros. Se obtienen del máximo o mínimo local de `$K(w)=-\dfrac{D(w)}{N(w)}$`:

<p class="eq" data-tex>\frac{dK}{dw}=0\;\Longleftrightarrow\;D'(w)\,N(w)-D(w)\,N'(w)=0</p>

De las soluciones, solo valen las que están en un tramo del lugar (regla 4) y dan `$K>0$`.

**7. Ángulos de salida (de un polo complejo) y de llegada (a un cero complejo).** Se aplica la condición angular a un punto a distancia infinitesimal del polo; el único ángulo desconocido es el del propio polo:

<p class="eq" data-tex>\theta_{salida}=(2q+1)\,180^\circ+\sum\angle(\text{ceros})-\sum\angle(\text{otros polos})</p>

donde cada ángulo se mide desde ese cero u otro polo hasta el polo del que se sale.

**8. Cruce con el eje imaginario (o con la circunferencia unidad).** Marca el cambio de estabilidad. Se obtiene con el criterio de Routh (continuo) o sustituyendo `$s=j\omega$` en la ecuación característica; en discreto se impone `$\lvert z\rvert=1$`. Da la **ganancia crítica** y la frecuencia de oscilación.

**Regla de Grant.** Si `$n-m\ge2$`, la **suma de los polos de lazo cerrado es constante** e igual a la suma de los polos de la cadena abierta, para cualquier `$K$`. Es útil para encontrar el último polo cuando ya se conocen los demás.

## Ejemplo 1: ramas que se juntan y se van en vertical

`$CA(s)=\dfrac{K\,(s+3)}{s\,(s+1)\,(s+5)}$`, con `$n=3$` y `$m=1$`.

1. **Polos y ceros:** polos en `$0$`, `$-1$` y `$-5$`; un cero en `$-3$`.
2. **Eje real.** Las singularidades reales (`$0$`, `$-1$`, `$-3$`, `$-5$`) dividen el eje en cuatro tramos. En cada uno se toma un punto de prueba y se cuentan los polos y ceros que quedan a su derecha:
   - Tramo `$(-1,\,0)$`: se escoge un valor cualquiera entre `$-1$` y `$0$`, por ejemplo `$-0{,}75$`, y se mira qué hay a su derecha, es decir, en el sentido de los valores mayores (hacia `$0$` y más allá). Solo está el polo en `$0$`. Hay uno (impar): **este tramo pertenece al LDR**.
   - Tramo `$(-3,\,-1)$`, punto de prueba `$-2$`: a su derecha están los polos `$0$` y `$-1$`. Hay dos (par): no.
   - Tramo `$(-5,\,-3)$`, punto de prueba `$-4$`: a su derecha están los polos `$0$` y `$-1$` y el cero `$-3$`. Hay tres (impar): **pertenece al LDR**.
   - Tramo `$(-\infty,\,-5)$`, punto de prueba `$-6$`: a su derecha están las cuatro singularidades. Hay cuatro (par): no.

   «Pertenece al LDR» quiere decir que, al aumentar `$K$`, alguna raíz de la ecuación característica recorre ese tramo del eje real; «no pertenece» que ninguna lo hace. Así, el LDR sobre el eje real son los tramos `$[-1,\,0]$` y `$[-5,\,-3]$`. La rama que sale del polo en `$-5$` se mueve por el eje real hacia el cero en `$-3$`.
3. **Asíntotas.** `$n-m=2$`: ángulos `$\pm90^\circ$` y centroide `$\sigma_a=\dfrac{(0-1-5)-(-3)}{2}=-1{,}5$`.
4. **Ruptura.** Los polos de 0 y de `$-1$` se acercan por el eje real y se tienen que separar en algún punto. `$K(s)=-\dfrac{s(s+1)(s+5)}{s+3}$` tiene un extremo en `$s=-0{,}5225$` (`$K=0{,}451$`), dentro del tramo `$[-1,0]$`: es el punto de dispersión. Las otras soluciones de `$dK/ds=0$` son complejas y se descartan.
5. **Cruce con el eje imaginario.** La ecuación característica es `$s^3+6s^2+(5+K)s+3K=0$`. En la primera columna de Routh aparecen `$1$`, `$6$`, `$(30+3K)/6$` y `$3K$`, todas positivas para `$K>0$`: **el sistema es estable para toda ganancia** y el LDR no corta el eje imaginario.

Resultado: el polo de `$-5$` va hasta el cero en `$-3$`; los de `$0$` y `$-1$` se juntan en `$-0{,}52$`, salen en vertical y se acercan a la recta `$\operatorname{Re}[s]=-1{,}5$` sin cruzar nunca al semiplano derecho.

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"s","alto":300,"titulo":"CA(s)=K(s+3)/(s(s+1)(s+5)): ruptura en −0,52 y asíntotas verticales en −1,5","num":[1,3],"den":[1,6,5,0],"Kmax":60,"marcas":[{"K":0.451,"txt":"K=0,451 · ruptura","c":"#e67e22"},{"K":10,"txt":"K=10","c":"#1c4fd9"}]}'></div>

## Ejemplo 2: polos complejos, ángulo de salida y cruce con el eje imaginario

`$CA(s)=\dfrac{K}{(s+1)\,(s^2+2s+5)}$`: polos en `$-1$` y en `$-1\pm2j$`; no hay ceros (`$n=3$`, `$m=0$`).

1. **Eje real.** La única singularidad real es el polo en `$-1$`, que divide el eje en dos tramos. Para un punto de prueba a la izquierda de `$-1$` (por ejemplo `$-2$`), el único polo real situado a su derecha es el de `$-1$`: hay uno (impar), luego ese tramo **pertenece al LDR**. Para un punto a la derecha de `$-1$` (por ejemplo `$0$`), no queda ninguna singularidad real a su derecha: hay cero (par), luego no pertenece. El LDR ocupa `$(-\infty,-1]$`. Los polos complejos `$-1\pm2j$` no cuentan.
2. **Asíntotas.** `$n-m=3$`: ángulos `$60^\circ$`, `$180^\circ$` y `$300^\circ$`; centroide `$\sigma_a=\dfrac{-1-1-1}{3}=-1$`.
3. **Ruptura.** No hay: solo existe un polo en el eje real y ningún cero.
4. **Ángulo de salida del polo `$-1+2j$`.** Desde el polo en `$-1$` y desde el conjugado `$-1-2j$` llegan segmentos que forman `$90^\circ$` cada uno con ese polo: `$\theta=180^\circ-(90^\circ+90^\circ)=0^\circ$`. Las ramas complejas salen **horizontalmente hacia la derecha**.
5. **Cruce con el eje imaginario.** `$s^3+3s^2+7s+5+K=0$`. De Routh, la fila `$s^1$` es `$(21-5-K)/3$`: se anula en `$K=16$`. La ecuación auxiliar `$3s^2+5+K=3s^2+21=0$` da `$s=\pm j\sqrt7=\pm2{,}646j$`.

   El sistema es **estable para `$0<K<16$`** y oscila de forma permanente con `$\omega=2{,}646$` rad/s en `$K=16$`.
6. **Regla de Grant.** En `$K=16$` los polos son `$\pm2{,}646j$` y uno real `$r$`. La suma debe valer `$-1-1-1=-3$`, luego `$r=-3$`. Comprobación: `$s^3+3s^2+7s+21=(s+3)(s^2+7)$`. ✓

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"s","alto":300,"titulo":"CA(s)=K/((s+1)(s²+2s+5)): sale horizontal de −1±2j y cruza el eje en K=16","num":[1],"den":[1,3,7,5],"Kmax":30,"marcas":[{"K":16,"txt":"K=16 · ±2,65j","c":"#c0392b"}]}'></div>

## Ejemplo 3 (discreto): la circunferencia unidad hace de eje imaginario

`$CA(z)=\dfrac{K}{(z-1)(z-0{,}6)}$` (la del ejemplo de la página de concepto). Eje real: tramo `$[0{,}6,\,1]$` (un polo a la derecha). Ruptura en `$z=0{,}8$`, justo entre los polos, con `$K=0{,}04$`. Después las ramas salen por una circunferencia y cruzan `$\lvert z\rvert=1$` en `$z=0{,}8\pm0{,}6j$` para `$K=0{,}4$` (ahí `$\lvert z\rvert^2=0{,}6+K=1$`). **La ganancia crítica es `$K=0{,}4$`.**

## Procedimiento de trazado aproximado

1. Marcar en el plano los polos (`$\times$`) y los ceros finitos (`$\circ$`) de la cadena abierta. Los ceros del infinito se asocian a las asíntotas.
2. Dibujar el **eje real** (regla 4).
3. Calcular **asíntotas** y centroide (regla 5).
4. Buscar **puntos de ruptura** (regla 6) y, si hay polos o ceros complejos, los **ángulos** de salida o llegada (regla 7).
5. Calcular el **cruce de estabilidad** (regla 8) para tener la ganancia crítica.
6. Unir los puntos con curvas suaves, respetando simetría y que cada rama acabe donde debe (en un cero o en una asíntota).

Para practicar el efecto de cada regla puedes mover polos y ceros en el simulador:

<div data-widget="p5-ldr-reglas"></div>

## Matlab

```matlab
G = tf([1 3], [1 6 5 0]);      % planta (con H = 1)
rlocus(G)                      % dibuja el LDR directo
[K, polos] = rlocfind(G)       % elige un punto con el ratón: devuelve K
rlocus(G, 0:0.05:2)            % solo para estas ganancias
rlocus(-G)                     % LDR inverso (K < 0)
sgrid                          % rejilla de amortiguamiento y frecuencia (plano s)
zgrid                          % rejilla en el plano z (para sistemas discretos)
```

## Resumen

- Polos → ceros; `$n$` ramas; simetría; eje real con número impar a la derecha.
- Asíntotas: `$(2q+1)\,180^\circ/(n-m)$` y centroide `$(\sum p-\sum c)/(n-m)$`.
- Ruptura: `$dK/dw=0$`, solo en tramos del lugar y con `$K>0$`.
- Ángulo de salida: condición angular alrededor del polo.
- Cruce con el eje imaginario (o la circunferencia unidad): `$K$` crítica, con Routh.
- Grant: si `$n-m\ge2$`, la suma de polos de lazo cerrado es constante.
