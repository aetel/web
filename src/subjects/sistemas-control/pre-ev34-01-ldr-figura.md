---
title: "Ejercicio 1: deducir la planta a partir del LDR (discreto)"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7301
resumen: "Un sistema discreto con sensor H(z) = 2 y regulador proporcional K. A partir del LDR dibujado (polos, cero y cruce con la circunferencia unidad) se obtienen G(z), los puntos de bifurcación con su ganancia y el intervalo de K estable."
keywords: [lugar de las raíces, discreto, bifurcación, punto de ruptura, Jury, circunferencia unidad, sensor, ganancia significativa, ejercicio]
refs:
  - { doc: resumen-t34, pagina: 2, texto: "reglas de construcción del LDR" }
  - { doc: resumen-t34, pagina: 7, texto: "ejemplo análogo con Jury y confluencia (ejercicio 9)" }
---

**Enunciado.** El lugar directo de las raíces (LDR) de la figura corresponde a un sistema de control discreto formado por una planta de **ganancia significativa unitaria**, realimentado mediante un sensor con `$H(z)=2$` y dotado de un regulador proporcional de ganancia `$K>0$` variable. En la figura se observan un **cero en `$z=-1$`**, polos en `$z=0$` y `$z=0{,}5$` y el punto `$z_1=0{,}5+0{,}865j$`, por el que las ramas cruzan la circunferencia unidad.

a) Calcule la FdeT `$G(z)$` de la planta.
b) Calcule, si ha lugar, todos los puntos de bifurcación del LDR y su ganancia asociada.
c) Obtenga el intervalo de valores positivos de `$K$` para el que el sistema es estable.

**Conceptos que intervienen.**

- *Qué se lee en un LDR.* Las ramas nacen en los polos de la cadena abierta y mueren en sus ceros, por lo que la figura permite deducir `$G(z)$`: cada aspa es un polo, cada círculo un cero, y el número de ramas que salen de un mismo punto indica su multiplicidad (aquí, dos ramas parten del origen: polo doble).
- *Sensor y ganancia significativa.* Con un sensor `$H(z)=2$`, la cadena abierta es `$K\,H\,G$`, no `$K\,G$`; por eso la constante del LDR es el doble que la de la planta. La «ganancia significativa» de la planta es su valor estático, `$G(1)$`, y permite fijar la constante `$k$` que el dibujo no da.
- *Qué es una bifurcación.* Es el punto donde dos raíces reales se encuentran y se hacen una sola (raíz doble, respuesta críticamente amortiguada); para una ganancia mayor pasan a ser complejas y la respuesta empieza a oscilar.
- *Qué marca el límite de estabilidad.* En discreto, un polo con `$\lvert z\rvert=1$` produce una oscilación de amplitud constante, con `$\varphi$` radianes por muestra. El punto donde el LDR corta la circunferencia unidad da la ganancia crítica: con ganancias mayores los polos quedan fuera y el sistema es inestable.

*Dónde repasarlo:* [concepto del LDR](/subjects/sistemas-control/t3-ldr-concepto/), [reglas de construcción](/subjects/sistemas-control/t3-ldr-construccion/), [interpretación del LDR](/subjects/sistemas-control/t3-ldr-interpretacion/) y [polos discretos](/subjects/sistemas-control/t2-polos-discretos/).

**Compruebe sus resultados** antes de consultar la solución:

<div data-widget="ev34-comprobar" data-cfg='{"items":[{"etq":"Constante k de G(z) = k(z+1)/(z²(z−0,5))","valor":0.25},{"etq":"Abscisa del punto de dispersión","valor":0.3187},{"etq":"Ganancia K en la dispersión","valor":0.0279},{"etq":"Ganancia máxima K para estabilidad","valor":1}]}'></div>

**Exploración.** El deslizador recorre el lugar de `$CA(z)=2K\,G(z)$`. Conviene situarlo en la bifurcación (`$K=0{,}028$`), donde los polos reales se funden, y en el límite de estabilidad (`$K=1$`), donde el par complejo coincide con `$z_1$`.

<div data-widget="ev34-ldr" data-cfg='{"num":[0.5,0.5],"den":[1,-0.5,0,0],"numM":[0.25,0.25],"Kmax":1.6,"K0":0.5,"R":1.4,"atajos":[["Bifurcación (K = 0,028)",0.0279],["Límite de estabilidad (K = 1)",1],["Inestable (K = 1,3)",1.3]]}'></div>

<details>
<summary>Ver solución</summary>

**(a) Lectura del LDR.** Las ramas parten de los polos y terminan en los ceros. La figura muestra un cero en `$-1$` y dos aspas, en `$0$` y en `$0{,}5$`, y el eje real pertenece al lugar entre `$-1$` y `$0{,}5$`.

- Entre `$0$` y `$0{,}5$` hay un polo a la derecha (número impar): pertenece al lugar, como se aprecia.
- **Entre `$-1$` y `$0$`** el lugar también ocupa el eje, de modo que a la derecha debe haber un número impar de singularidades. Solo está el polo `$0{,}5$` (una) más lo que haya en el origen: si el polo del origen fuera simple serían dos (par), luego **el polo del origen es doble**. La figura lo confirma: de él salen una rama hacia el cero `$-1$` y otra hacia la derecha.
- Resultan `$n=3$` polos y `$m=1$` cero, con `$n-m=2$` asíntotas verticales (`$\theta=\pm90^\circ$`) y centroide `$\sigma_c=\dfrac{0+0+0{,}5-(-1)}{2}=0{,}75$`, coherente con las ramas que ascienden por la derecha en la figura.

Por tanto, `$G(z)=\dfrac{k\,(z+1)}{z^2\,(z-0{,}5)}$`. La **ganancia significativa unitaria** exige `$G(1)=1$`:

<p class="eq" data-tex>k\cdot\frac{1+1}{1^2\,(1-0{,}5)}=4k=1\;\Rightarrow\;k=0{,}25</p>

<p class="eq" data-tex>G(z)=\frac{0{,}25\,(z+1)}{z^2\,(z-0{,}5)}=\frac{0{,}25\,z+0{,}25}{z^3-0{,}5\,z^2}</p>

**Comprobación con `$z_1$`.** La cadena abierta es `$CA=K\,H\,G=\dfrac{0{,}5K\,(z+1)}{z^2(z-0{,}5)}$`. En `$z_1=e^{j\pi/3}$`: `$\lvert z_1+1\rvert=1{,}732$`, `$\lvert z_1\rvert=1$` y `$\lvert z_1-0{,}5\rvert=0{,}866$`. La condición modular da `$0{,}5K\cdot\dfrac{1{,}732}{1\cdot0{,}866}=K=1$`: el cruce con la circunferencia unidad se produce en `$K=1$`, resultado que se confirma en el apartado (c).

**(b) Puntos de bifurcación.** Se despeja `$K$` de `$1+CA=0$`:

<p class="eq" data-tex>K(z)=-\frac{2\,z^2(z-0{,}5)}{z+1}=-\frac{2\,(z^3-0{,}5\,z^2)}{z+1}</p>

La condición `$\dfrac{dK}{dz}=0$` conduce a `$(3z^2-z)(z+1)-(z^3-0{,}5z^2)=2z^3+2{,}5z^2-z=z\,(2z^2+2{,}5z-1)=0$`, con tres soluciones:

- `$z=0$`: es el propio polo doble, con `$K=0$`. De él salen las dos ramas, una a cada lado. No constituye una bifurcación con `$K>0$`.
- `$z=\dfrac{-5+\sqrt{57}}{8}=0{,}3187$`: está en el tramo `$(0,\,0{,}5)$` del lugar y su ganancia es

<p class="eq" data-tex>K=-\frac{2\cdot0{,}3187^2\,(0{,}3187-0{,}5)}{1{,}3187}=0{,}0279</p>

  Es un **punto de dispersión**: las ramas que proceden de `$0$` y de `$0{,}5$` se unen en él y pasan al plano complejo.
- `$z=\dfrac{-5-\sqrt{57}}{8}=-1{,}569$`: no pertenece al lugar directo (a su derecha hay cuatro singularidades, número par) y daría `$K<0$`. Se descarta.

**(c) Estabilidad.** La ecuación característica es `$z^3-0{,}5z^2+0{,}5K\,z+0{,}5K=0$`. Con el criterio de Jury para `$P(z)=z^3+a_2z^2+a_1z+a_0$`:

- `$P(1)=1-0{,}5+K=0{,}5+K>0$`, que se cumple siempre, y `$-P(-1)=1{,}5>0$`.
- `$\lvert a_0\rvert<1$`: `$0{,}5K<1$`, es decir, `$K<2$`.
- `$\lvert a_0^2-1\rvert>\lvert a_0a_2-a_1\rvert$`: `$1-0{,}25K^2>0{,}75K$`, luego `$K^2+3K-4<0$`, o sea `$(K+4)(K-1)<0$` y `$K<1$`.

**El sistema es estable para `$0<K<1$`.** En `$K=1$` el polinomio factoriza como `$(z+0{,}5)(z^2-z+1)$`, con raíces `$-0{,}5$` y `$0{,}5\pm0{,}866j$` sobre la circunferencia unidad: exactamente el punto `$z_1$` de la figura.

</details>
