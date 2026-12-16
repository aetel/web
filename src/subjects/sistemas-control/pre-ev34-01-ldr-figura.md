---
title: "Ejercicio 1: deducir la planta a partir del LDR (discreto)"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7301
resumen: "Un sistema discreto con sensor H(z) = 2 y regulador proporcional K. Del LDR dibujado (polos, cero y cruce con la circunferencia unidad) se obtiene G(z), los puntos de bifurcación con su ganancia y el intervalo de K estable."
keywords: [lugar de las raíces, discreto, bifurcación, punto de ruptura, Jury, circunferencia unidad, sensor, ganancia significativa, ejercicio]
---

**Enunciado.** El lugar directo de las raíces (LDR) de la figura corresponde a un sistema discreto formado por una planta de **ganancia significativa unitaria**, realimentado con un sensor `$H(z)=2$` y con un regulador proporcional de ganancia `$K>0$` variable. En el LDR hay un **cero en `$z=-1$`**, polos en `$z=0$` y `$z=0{,}5$`, y se marca el punto `$z_1=0{,}5+0{,}865j$` por donde las ramas cruzan la circunferencia unidad. (a) Calcula `$G(z)$`. (b) Calcula los puntos de bifurcación y su ganancia. (c) Obtén el intervalo de `$K$` positivas con el que es estable.

<div data-widget="figura" data-fig='{"tipo":"lugar","dominio":"z","alto":320,"titulo":"Lugar de las raíces del sistema (CA = 2K·G(z))","num":[0.5,0.5],"den":[1,-0.5,0,0],"Kmax":1.6,"marcas":[{"K":0.0279,"txt":"K=0,028 · bifurcación","c":"#e67e22"},{"K":1,"txt":"K=1 · límite","c":"#c0392b"}]}'></div>

<details>
<summary>Ver solución</summary>

**(a) Leer el LDR.** Las ramas parten de los polos y terminan en los ceros; la figura muestra un cero en `$-1$` y polos en `$0$` y `$0{,}5$`, y el eje real está en el lugar entre `$-1$` y `$0{,}5$`.

- Entre `$0$` y `$0{,}5$` hay un polo a la derecha (impar): pertenece al lugar. ✓
- **Entre `$-1$` y `$0$`** el lugar también ocupa el eje, así que a la derecha tiene que haber un número impar de singularidades. Solo está el polo `$0{,}5$` (uno) más el polo del origen: si éste fuera simple serían dos (par), luego **el polo en el origen es doble**.
- Por tanto, `$n=3$` polos y `$m=1$` cero: `$G(z)=\dfrac{k\,(z+1)}{z^2\,(z-0{,}5)}$`, con una rama de `$0$` hacia el cero `$-1$`, y otra que sale hacia la derecha y se une con la de `$0{,}5$`.

**Ganancia significativa unitaria:** `$G(1)=1$` ⇒ `$k\cdot\dfrac{2}{1\cdot0{,}5}=1$` ⇒ `$k=0{,}25$`:

<p class="eq" data-tex>G(z)=\frac{0{,}25\,(z+1)}{z^2\,(z-0{,}5)}=\frac{0{,}25\,z+0{,}25}{z^3-0{,}5\,z^2}</p>

**Comprobación con `$z_1$`.** La cadena abierta es `$CA=K\,H\,G=\dfrac{0{,}5K\,(z+1)}{z^2(z-0{,}5)}$`. En `$z_1=e^{j\pi/3}=0{,}5+0{,}866j$`: `$\lvert z_1+1\rvert=1{,}732$`, `$\lvert z_1\rvert=1$` y `$\lvert z_1-0{,}5\rvert=0{,}866$`. La condición del módulo da `$0{,}5K\cdot\dfrac{1{,}732}{1\cdot0{,}866}=K=1$`: el cruce ocurre en `$K=1$`. Se confirma con el polinomio en el apartado (c).

**(b) Bifurcaciones.** Se despeja `$K$` de `$1+CA=0$`:

<p class="eq" data-tex>K(z)=-\frac{2\,z^2(z-0{,}5)}{z+1}=-\frac{2\,(z^3-0{,}5\,z^2)}{z+1}</p>

`$\dfrac{dK}{dz}=0\Rightarrow(3z^2-z)(z+1)-(z^3-0{,}5z^2)=2z^3+2{,}5z^2-z=z\,(2z^2+2{,}5z-1)=0$`.

- `$z=0$`: es el propio polo doble, con `$K=0$`. De ahí salen las dos ramas, una a la izquierda y otra a la derecha. No es una bifurcación con `$K>0$`.
- `$z=\dfrac{-5+\sqrt{57}}{8}=0{,}3187$`: está en el tramo `$(0,0{,}5)$` del lugar, y la ganancia es

<p class="eq" data-tex>K=-\frac{2\cdot0{,}3187^2\,(0{,}3187-0{,}5)}{1{,}3187}=0{,}0279</p>

  **Es el punto de dispersión**: las ramas que vienen de `$0$` y de `$0{,}5$` se juntan aquí y salen al plano complejo.
- `$z=\dfrac{-5-\sqrt{57}}{8}=-1{,}569$`: no pertenece al lugar directo (a su derecha hay cuatro singularidades) y daría `$K<0$`. Se descarta.

**(c) Estabilidad.** La ecuación característica es `$z^3-0{,}5z^2+0{,}5K\,z+0{,}5K=0$`. Con el criterio de Jury (para `$P(z)=z^3+a_2z^2+a_1z+a_0$`):

- `$P(1)=1-0{,}5+K=0{,}5+K>0$` ✓ y `$-P(-1)=1{,}5>0$` ✓.
- `$\lvert a_0\rvert<1$`: `$0{,}5K<1$`, es decir `$K<2$`.
- `$\lvert a_0^2-1\rvert>\lvert a_0a_2-a_1\rvert$`: `$1-0{,}25K^2>0{,}75K$` ⇒ `$K^2+3K-4<0$` ⇒ `$(K+4)(K-1)<0$` ⇒ `$K<1$`.

**Estable para `$0<K<1$`.** En `$K=1$` el polinomio es `$z^3-0{,}5z^2+0{,}5z+0{,}5=(z+0{,}5)(z^2-z+1)$`, con raíces `$-0{,}5$` y `$0{,}5\pm0{,}866j$` sobre la circunferencia unidad: exactamente el `$z_1$` de la figura. ✓

</details>
