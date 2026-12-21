---
title: "Ejercicio 2: LDR de una planta con polo inestable (discreto)"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7302
resumen: "Con la planta G(z) = (z²+1)/(z²−2z) y un regulador proporcional de ganancia variable: trazado del LDR con todas las reglas, rango de K estable y rango sobreamortiguado."
keywords: [lugar de las raíces, planta inestable, discreto, punto de ruptura, ángulo de llegada, Jury, sobreamortiguado, ejercicio]
refs:
  - { doc: resumen-t34, pagina: 2, texto: "reglas de construcción (eje real, ruptura, ángulos)" }
  - { doc: resumen-t34, pagina: 4, texto: "relación entre polos y tipo de respuesta" }
---

**Enunciado.** Un sistema de control discreto realimentado unitariamente dispone de un regulador proporcional implementado con un amplificador de ganancia 3. La FdeT discretizada de la planta es `$G(z)=\dfrac{z^2+1}{z^2-2z}$` y la del sistema de control, con ese regulador, es `$M(z)=\dfrac{3z^2+3}{4z^2-2z+3}=0{,}75\,\dfrac{z^2+1}{(z-0{,}25)^2+0{,}83^2}$`. Se pretende hacer variable la ganancia del regulador para intentar mejorar el comportamiento. **Trace** el LDR directo aplicando todas las reglas de construcción que procedan e **indique** el rango positivo de ganancias para el que el sistema es estable y, dentro de él, aquel para el que la respuesta es sobreamortiguada.

**Conceptos que intervienen.**

- *Planta inestable.* La planta tiene un polo en `$z=2$`, fuera del círculo unidad: sola, su salida crece sin límite. La realimentación con ganancia `$K$` desplaza ese polo, y la cuestión es a partir de qué `$K$` entra en el círculo unidad. Por eso el rango estable aquí tiene un **mínimo** (`$K>0{,}5$`) en lugar del máximo habitual.
- *Ceros sobre la circunferencia unidad.* Los ceros `$\pm j$` atraen las ramas cuando `$K$` crece, y las mantienen siempre dentro del círculo: no existe ganancia máxima.
- *Punto de ruptura.* Entre los polos `$0$` y `$2$` el eje real pertenece al lugar. Las dos ramas se acercan, se encuentran en la dispersión y pasan al plano complejo.
- *Qué es «sobreamortiguada».* Todas las raíces son reales, distintas y positivas: la salida se aproxima al valor final sin oscilar. Con raíces reales negativas habría alternancia de signo, y con complejas, oscilación.

*Dónde repasarlo:* [reglas de construcción](/subjects/sistemas-control/t3-ldr-construccion/) (eje real, ruptura y ángulos), [interpretación del LDR](/subjects/sistemas-control/t3-ldr-interpretacion/) y [polos discretos](/subjects/sistemas-control/t2-polos-discretos/).

**Compruebe sus resultados** antes de consultar la solución:

<div data-widget="ev34-comprobar" data-cfg='{"items":[{"etq":"Abscisa del punto de dispersión","valor":0.618},{"etq":"Ganancia mínima para estabilidad","valor":0.5},{"etq":"Ganancia máxima de la respuesta sobreamortiguada","valor":0.618},{"etq":"Ángulo de llegada al cero z = j","valor":-26.6,"unidad":"grados"}]}'></div>

**Exploración.** Al recorrer `$K$` pueden observarse tres regímenes: inestable por debajo de `$K=0{,}5$` (un polo por encima de 1), sobreamortiguado hasta `$K=0{,}618$` (raíz doble) y subamortiguado a partir de ahí, con los polos tendiendo a `$\pm j$` sin salir de la circunferencia unidad.

<div data-widget="ev34-ldr" data-cfg='{"num":[1,0,1],"den":[1,-2,0],"numM":[1,0,1],"Kmax":4,"K0":3,"R":2.2,"atajos":[["Límite de estabilidad (K = 0,5)",0.5],["Sobreamortiguada (K = 0,55)",0.55],["Dispersión (K = 0,618)",0.618],["Regulador original (K = 3)",3]]}'></div>

<details>
<summary>Ver solución</summary>

**Comprobación del dato.** Con `$F=3$`: `$1+3G=0$` da `$z^2-2z+3z^2+3=4z^2-2z+3$`, que coincide con el denominador de `$M(z)$`. Sus polos, `$0{,}25\pm0{,}83j$`, confirman que el modelo es correcto.

**Cadena abierta** con `$F=K$`: `$CA(z)=\dfrac{K\,(z^2+1)}{z\,(z-2)}$`. Polos: `$z=0$` y `$z=2$` (**la planta es inestable**: su polo está fuera del círculo unidad). Ceros: `$z=\pm j$`, sobre la circunferencia unidad. Como `$n=m=2$`, no hay asíntotas y las dos ramas terminan en los ceros. El lugar es simétrico respecto al eje real.

**1. Eje real.** Entre `$0$` y `$2$` hay un polo a la derecha (impar): **pertenece al lugar**. A la izquierda de `$0$` hay dos polos (par) y a la derecha de `$2$` ninguna singularidad: no pertenecen.

**2. Puntos de ruptura.** Se despeja `$K(z)=-\dfrac{z^2-2z}{z^2+1}$` y se anula su derivada:

<p class="eq" data-tex>\frac{dK}{dz}=0\;\Rightarrow\;(2z-2)(z^2+1)-(z^2-2z)(2z)=2z^2+2z-2=0\;\Rightarrow\;z=\frac{-1\pm\sqrt5}{2}</p>

`$z=0{,}618$` está en el tramo `$(0,2)$`, con `$K=-\dfrac{0{,}618\,(0{,}618-2)}{0{,}618^2+1}=0{,}618$`: es un **punto de dispersión**, donde las ramas que salen de `$0$` y de `$2$` se unen y pasan al plano complejo. `$z=-1{,}618$` no pertenece al lugar (daría `$K=-1{,}618<0$`) y se descarta.

**3. Ángulo de llegada al cero `$z=j$`.** Se aplica la expresión de la regla 7: el otro cero (`$-j$`) aporta `$90^\circ$` y los polos `$90^\circ$` (el del origen) y `$153{,}4^\circ$` (el de `$z=2$`):

<p class="eq" data-tex>\theta=180^\circ-90^\circ+(90^\circ+153{,}4^\circ)=333{,}4^\circ=-26{,}6^\circ</p>

Es la dirección con la que la rama llega a `$j$` (desde la derecha y ligeramente por debajo); por simetría, llega a `$-j$` desde la derecha y ligeramente por encima.

**4. Estabilidad.** La ecuación característica es `$(1+K)z^2-2z+K=0$`. Con Jury de segundo orden:

- `$\lvert a_0\rvert<a_2$`: `$K<1+K$`, que se cumple siempre.
- `$P(1)=2K-1>0$`, luego `$K>0{,}5$`.
- `$P(-1)=3+2K>0$`, que se cumple siempre.

**Estable para `$K>0{,}5$`**; con `$K<0{,}5$` un polo queda por encima de 1. Para `$K\to\infty$` las raíces tienden a `$\pm j$` sin salir nunca del círculo unidad, pues, siendo complejas, `$\lvert z\rvert^2=\dfrac{K}{1+K}<1$`.

**5. Tipo de respuesta.** Las raíces son `$z=\dfrac{1\pm\sqrt{1-K-K^2}}{1+K}$`:

- `$K=0{,}5$`: `$z=1$` y `$0{,}333$`, en el límite de estabilidad.
- `$0{,}5<K<0{,}618$`: reales, distintas y positivas ⇒ **sobreamortiguada**.
- `$K=0{,}618$`: raíz doble en `$z=0{,}618$` ⇒ críticamente amortiguada.
- `$K>0{,}618$`: complejas conjugadas ⇒ subamortiguada, con `$\lvert z\rvert=\sqrt{K/(1+K)}$`. Con el regulador original, `$K=3$`, resulta `$0{,}25\pm0{,}83j$`, de acuerdo con `$M(z)$`.

**Resultado:** el sistema es estable para `$K>0{,}5$` y su respuesta es **sobreamortiguada para `$0{,}5<K<0{,}618$`** (crítica en `$K=0{,}618$`).

</details>
