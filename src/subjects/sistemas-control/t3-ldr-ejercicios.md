---
title: "Ejercicios resueltos del lugar de las raíces"
tipo: ejercicio
tema: "Tema 3 · Lugar de las raíces"
orden: 3193
resumen: "Estabilidad con y sin realimentación, lectura de un LDR (verdadero o falso), validez de trazados, rango de ganancias en discreto y construcción e interpretación completa de un sistema continuo y otro discreto."
keywords: [lugar de las raíces, estabilidad, ganancia crítica, Routh, asíntotas, punto de ruptura, verdadero o falso, discreto, intervalo de establecimiento, ejercicios]
---

Recuerda: los polos de la **cadena abierta** no dependen de `$K$`. Los del **lazo cerrado** sí, pero solo existen si hay realimentación.

## Ejercicio 1: ¿puede ser estable?

Decide justificadamente si estos sistemas pueden ser estables para algún `$K>0$`. En (a) y (c) no hay realimentación; en (b) y (d), sí.

(a) `$G(s)=\dfrac{K}{(s+1)(s+2)}$` · (b) lazo unitario con `$CA=\dfrac{K}{(s-2)(s+5)}$` · (c) `$G(s)=\dfrac{K}{s^2-2s+5}$` · (d) lazo con `$G=\dfrac{K}{s+8}$` y `$H=\dfrac{1}{s-1}$`.

<details>
<summary>Ver solución</summary>

- **(a) Estable siempre.** Sin realimentación los polos son los de `$G$` (`$-1$` y `$-2$`) y no dependen de `$K$`.
- **(b) Estable si `$K>10$`.** La ecuación característica es `$s^2+3s-10+K=0$`. Para que todos los coeficientes sean positivos hace falta `$K>10$`, y en segundo orden basta.
- **(c) Nunca estable.** Los polos son `$1\pm2j$`, con parte real positiva, y `$K$` solo multiplica la ganancia.
- **(d) Estable si `$K>8$`.** La cadena abierta es `$CA=\dfrac{K}{(s+8)(s-1)}$`, con ecuación característica `$s^2+7s-8+K=0$`: positiva para `$K>8$`.

</details>

## Ejercicio 2: verdadero o falso sobre un LDR

Para `$CA(s)=\dfrac{K}{s\,(s+4)(s+10)}$` con realimentación unitaria, responde V o F y justifica:

1. El sistema es de tipo 1.
2. Para ganancias algo mayores que la del punto de dispersión, la respuesta es subamortiguada dominante.
3. Para ganancias muy altas la respuesta es casi instantánea.
4. Con `$K=300$` el sistema oscila con un periodo menor, y tarda más en asentarse, que con `$K=100$`.

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"s","alto":300,"titulo":"CA(s)=K/(s(s+4)(s+10))","num":[1],"den":[1,14,40,0],"Kmax":700,"marcas":[{"K":32.5,"txt":"K=32,5 · dispersión","c":"#e67e22"},{"K":100,"txt":"K=100","c":"#2e8b57"},{"K":300,"txt":"K=300","c":"#1c4fd9"},{"K":560,"txt":"K=560 · límite","c":"#c0392b"}]}'></div>

<details>
<summary>Ver solución</summary>

Datos del LDR: `$n=3$`, `$m=0$`; asíntotas a `$\pm60^\circ$` y `$180^\circ$` con centroide `$-14/3=-4{,}67$`; en el eje real, `$[-4,0]$` y `$(-\infty,-10]$`. `$K(s)=-s(s+4)(s+10)$` tiene el extremo `$s=-1{,}76$` (con `$K=32{,}5$`): dispersión. La ecuación `$s^3+14s^2+40s+K=0$` da, con Routh, la ganancia crítica `$K=14\cdot40=560$` y `$\omega=\sqrt{40}=6{,}32$` rad/s.

1. **Verdadero.** Hay un polo en el origen en la cadena abierta, con realimentación unitaria: tipo 1.
2. **Verdadero.** Pasado el punto de dispersión, los polos dominantes son un par complejo cercano al origen y el tercer polo real está lejos (por Grant, en `$-14-2\cdot(-1{,}76)\approx-10{,}5$`), así que domina el par complejo.
3. **Falso.** Por encima de `$K=560$` el sistema es inestable. Las ramas se van hacia asíntotas que pasan al semiplano derecho.
4. **Verdadero.** Con `$K=100$` los polos son `$-1{,}38\pm2{,}64j$` y con `$K=300$` son `$-0{,}65\pm4{,}82j$`. La parte imaginaria es mayor (menor periodo), pero la parte real es más pequeña (más lento, `$t_s=\pi/\sigma$` pasa de 2,3 s a 4,9 s).

</details>

## Ejercicio 3: ¿qué trazado es válido?

Para `$CA(s)=K\dfrac{s+3}{s^2\,(s+8)}$` indica cómo es el LDR y razona qué rasgos tendría un dibujo válido.

<details>
<summary>Ver solución</summary>

- **Polos:** `$0$` doble y `$-8$`; **cero:** `$-3$`. `$n=3$` ramas, `$m=1$`, luego `$n-m=2$` asíntotas.
- **Eje real.** A la derecha de un punto entre `$-8$` y `$-3$` hay tres singularidades (cero y doble polo): impar, **sí**. Entre `$-3$` y `$0$` hay dos (el doble polo): par, **no**. A la izquierda de `$-8$` hay cuatro: no. Por tanto, el único tramo real del LDR es `$[-8,-3]$`.
- **Asíntotas.** `$\pm90^\circ$` con centroide `$\sigma_a=\dfrac{(0+0-8)-(-3)}{2}=-2{,}5$`.
- **Doble polo en el origen.** Las dos ramas salen del origen en dirección vertical (`$\pm90^\circ$`) y se curvan hacia la izquierda hasta aproximarse a la recta vertical `$\operatorname{Re}=-2{,}5$`.
- **Polo en `$-8$`.** Sale hacia la derecha por el eje real y termina en el cero de `$-3$`.

Es válido, pues, el dibujo en el que **dos ramas salen del origen y se abren hacia la izquierda hacia una asíntota vertical en `$-2{,}5$`**, y en el que el tramo de `$-8$` a `$-3$` está sobre el lugar. No son válidos los que tengan lugar entre `$-3$` y `$0$`, ni los que tengan el origen en una asíntota hacia la derecha.

</details>

## Ejercicio 4: discreto de primer orden

La cadena abierta de un sistema discreto con realimentación unitaria es `$CA(z)=\dfrac{K}{z+0{,}3}$`. (a) Dibuja el LDR e indica los valores positivos de `$K$` con los que es estable. (b) ¿Para qué valores de `$K$`, siendo estable, el intervalo de establecimiento es mayor o igual que 5 muestras?

<details>
<summary>Ver solución</summary>

- **(a)** Un único polo en `$z=-0{,}3$` y sin ceros: una rama que sale hacia la izquierda por el eje real, `$z=-0{,}3-K$`. Es estable mientras `$\lvert z\rvert<1$`: `$K<0{,}7$`. **Estable para `$0<K<0{,}7$`.**
- **(b)** `$k_s=-\pi/\ln\lvert z\rvert\ge5$` exige `$\lvert z\rvert\ge e^{-\pi/5}=0{,}5335$`, es decir, `$0{,}3+K\ge0{,}5335$`, `$K\ge0{,}2335$`. Combinado con la estabilidad: **`$0{,}2335\le K<0{,}7$`.**

Obsérvese que con un solo polo real y negativo la respuesta es oscilatoria de periodo 2 muestras (el polo está en el semieje negativo), aunque sea estable.

</details>

## Ejercicio 5: construir e interpretar

### 5.1 Continuo

`$CA(s)=\dfrac{K\,(s-2)^2}{s\,(2s+1)}$`. Construye el LDR e interprétalo.

<details>
<summary>Ver solución</summary>

- **Polos:** `$0$` y `$-0{,}5$`; **ceros:** `$2$` doble. `$n=m=2$`, no hay asíntotas: las dos ramas terminan en el cero doble.
- **Eje real.** Entre `$-0{,}5$` y `$0$`: a la derecha hay el polo `$0$` y el cero doble (tres): sí. Entre `$0$` y `$2$`: el cero doble (dos): no. Mayor que `$2$`: ninguno. Menor que `$-0{,}5$`: cuatro: no. **El único tramo real es `$[-0{,}5,0]$`.**
- **Ruptura.** `$K(s)=-\dfrac{s(2s+1)}{(s-2)^2}$` tiene un extremo en `$s=-0{,}222$`, con `$K=0{,}025$`: dispersión. Las dos ramas salen al plano complejo, rodean y llegan al cero doble en `$s=2$` por el semiplano derecho.
- **Cruce del eje imaginario.** `$(2+K)s^2+(1-4K)s+4K=0$`. Con todos los coeficientes positivos: `$K<0{,}25$`. En `$K=0{,}25$` las raíces son `$\pm0{,}667j$`. Sistema **estable para `$0<K<0{,}25$`**.

**Interpretación:** sobreamortiguado para `$K<0{,}025$`; subamortiguado para `$0{,}025<K<0{,}25$` (a `$K=0{,}1$` los polos son `$-0{,}143\pm0{,}412j$`); inestable por encima de `$K=0{,}25$`. Como los ceros están en el semiplano derecho (fase no mínima), una ganancia alta **desestabiliza**: justo lo contrario de lo habitual.

</details>

### 5.2 Discreto

`$CA(z)=\dfrac{K\,z}{z^2-1{,}2z+0{,}45}$`. Construye el LDR e interprétalo.

<details>
<summary>Ver solución</summary>

- **Polos:** `$0{,}6\pm0{,}3j$` (`$\lvert z\rvert=0{,}671$`); **cero:** `$z=0$`. `$n=2$`, `$m=1$`: una asíntota a `$180^\circ$`.
- **Eje real.** Un cero a la derecha de cualquier punto a su izquierda: impar. El tramo `$(-\infty,0]$` está en el LDR.
- **Ángulo de salida** del polo `$0{,}6+0{,}3j$`: desde el cero `$\angle=26{,}6^\circ$` y desde el polo conjugado `$90^\circ$`: `$\theta=180+26{,}6-90=116{,}6^\circ$`. Sale hacia arriba y hacia la izquierda.
- **Ruptura.** `$K(z)=-\dfrac{z^2-1{,}2z+0{,}45}{z}$`: `$dK/dz=0$` da `$z^2=0{,}45$`; sirve `$z=-0{,}671$` (en el lugar), con `$K=2{,}54$`: confluencia. Las ramas complejas llegan a él, y una va al cero `$z=0$` y la otra a `$-\infty$`.
- **Estabilidad.** La ecuación `$z^2+(K-1{,}2)z+0{,}45=0$` cumple Jury si `$K<2{,}65$` (en `$K=2{,}65$` un polo cruza por `$z=-1$`). **Estable para `$0<K<2{,}65$`.**

**Interpretación:** mientras hay polos complejos, el producto de las raíces es 0,45 (independiente de `$K$`), así que `$\lvert z\rvert=0{,}671$` es **constante**: las ramas recorren una circunferencia, y `$k_s=-\pi/\ln0{,}671\approx7{,}9$` muestras no cambia con `$K$`. Solo varían la fase (más oscilación) y el sobreimpulso. A partir de `$K=2{,}54$` las raíces son reales y negativas (oscilación alternante); a partir de `$K=2{,}65$`, inestable.

</details>
