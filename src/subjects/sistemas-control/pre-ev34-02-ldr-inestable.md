---
title: "Ejercicio 2: LDR de una planta con polo inestable (discreto)"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7302
resumen: "Con la planta G(z) = (z²+1)/(z²−2z) y un regulador proporcional de ganancia variable: trazado del LDR con todas las reglas, rango de K estable y rango sobreamortiguado."
keywords: [lugar de las raíces, planta inestable, discreto, punto de ruptura, ángulo de llegada, Jury, sobreamortiguado, ejercicio]
---

**Enunciado.** Un sistema discreto con realimentación unitaria tiene un regulador proporcional implementado con un amplificador de ganancia 3, una planta `$G(z)=\dfrac{z^2+1}{z^2-2z}$` y, con ese regulador, el lazo cerrado `$M(z)=\dfrac{3z^2+3}{4z^2-2z+3}=0{,}75\,\dfrac{z^2+1}{(z-0{,}25)^2+0{,}83^2}$`. Para mejorar el comportamiento se hace **variable** la ganancia. Traza el LDR directo con todas las reglas, indica el rango positivo de ganancias para el que el sistema es estable y, dentro de él, aquel en el que la respuesta es sobreamortiguada.

<details>
<summary>Ver solución</summary>

**Comprobación del dato.** Con `$F=3$`: `$1+3G=0$` da `$z^2-2z+3z^2+3=4z^2-2z+3$` ✓.

**Cadena abierta** con `$F=K$`: `$CA(z)=\dfrac{K\,(z^2+1)}{z\,(z-2)}$`. Polos: `$z=0$` y `$z=2$` (**la planta es inestable**: su polo está fuera del círculo unidad); ceros: `$z=\pm j$` (sobre el círculo unidad). `$n=m=2$`: no hay asíntotas, y las dos ramas terminan en los ceros.

**1. Eje real.** Entre `$0$` y `$2$` hay un polo a la derecha (impar): **pertenece**. A la izquierda de `$0$` hay dos (par) y a la derecha de `$2$` ninguna: no.

**2. Ruptura.** `$K(z)=-\dfrac{z^2-2z}{z^2+1}$`:

<p class="eq" data-tex>\frac{dK}{dz}=0\;\Rightarrow\;(2z-2)(z^2+1)-(z^2-2z)(2z)=2z^2+2z-2=0\;\Rightarrow\;z=\frac{-1\pm\sqrt5}{2}</p>

`$z=0{,}618$` está en el tramo `$(0,2)$`, con `$K=-\dfrac{0{,}618\cdot(0{,}618-2)}{0{,}618^2+1}=0{,}618$`: **dispersión**. `$z=-1{,}618$` no pertenece al lugar (daría `$K=-1{,}618<0$`) y se descarta.

**3. Ángulo de llegada al cero `$z=j$`.** Desde el otro cero (`$-j$`) llega un ángulo de `$90^\circ$`; desde los polos, `$90^\circ$` (de `$0$`) y `$153{,}4^\circ$` (de `$2$`):

<p class="eq" data-tex>\theta=180^\circ-90^\circ+(90^\circ+153{,}4^\circ)=333{,}4^\circ=-26{,}6^\circ</p>

Es la dirección en la que sale la rama visto desde el cero: llega a `$j$` desde la derecha y algo por debajo, y a `$-j$` de forma simétrica por arriba.

**4. Estabilidad.** La ecuación característica es `$(1+K)z^2-2z+K=0$`. Jury de segundo orden: `$\lvert K\rvert<1+K$` ✓ siempre; `$P(1)=2K-1>0\Rightarrow K>0{,}5$`; `$P(-1)=3+2K>0$` ✓. **Estable para `$K>0{,}5$`.** (Con `$K<0{,}5$` un polo está por encima de 1.) Para `$K\to\infty$` las raíces tienden a `$\pm j$` sin salir nunca del círculo, pues `$\lvert z\rvert^2=\dfrac{K}{1+K}<1$`.

**5. Tipo de respuesta.** Las raíces son `$z=\dfrac{1\pm\sqrt{1-K-K^2}}{1+K}$`:

- `$K=0{,}5$`: `$z=1$` y `$0{,}333$`: en el límite de estabilidad.
- `$0{,}5<K<0{,}618$`: **reales distintas** ⇒ **sobreamortiguada**.
- `$K=0{,}618$`: doble en `$z=0{,}618$` ⇒ críticamente amortiguada.
- `$K>0{,}618$`: complejas ⇒ subamortiguada, con `$\lvert z\rvert=\sqrt{K/(1+K)}$`. Con el regulador original `$K=3$`: `$0{,}25\pm0{,}83j$`, coherente con `$M(z)$`.

**Resultado:** estable para `$K>0{,}5$` y **sobreamortiguada para `$0{,}5<K<0{,}618$`** (crítica en `$0{,}618$`).

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":320,"titulo":"CA(z)=K(z²+1)/(z(z−2)): una rama por cada polo, ruptura en 0,618 y llegada a ±j","num":[1,0,1],"den":[1,-2,0],"Kmax":4,"marcas":[{"K":0.5,"txt":"K=0,5 · límite","c":"#c0392b"},{"K":0.618,"txt":"K=0,618","c":"#e67e22"},{"K":3,"txt":"K=3","c":"#1c4fd9"}]}'></div>

</details>
