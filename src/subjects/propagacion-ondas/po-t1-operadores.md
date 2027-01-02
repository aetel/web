---
title: "Operadores vectoriales desde cero"
tipo: apunte
tema: "Tema 1 · Operadores vectoriales"
orden: 1010
resumen: "Qué son los campos, cómo cambiar de coordenadas y qué significan el gradiente, la divergencia y el rotacional, con figuras y exploradores interactivos."
keywords: [campo, escalar, vectorial, cartesianas, cilíndricas, esféricas, nabla, gradiente, divergencia, rotacional, conservativo, solenoidal, flujo, circulación, potencial vector]
---

## 1. Qué es un campo

Un **campo** es una magnitud física que tiene un valor en cada punto de una región del espacio. En lugar de preguntar «¿cuánto vale la temperatura?», preguntamos «¿cuánto vale la temperatura **en este punto**?». Matemáticamente es una función de la posición, `$f(x,y,z)$`, y puede depender además del tiempo.

Hay dos clases principales, según lo que se necesita para describir el valor en un punto:

- Un **campo escalar** asigna a cada punto un número (con sus unidades). Ejemplos: la temperatura en una habitación, la presión del aire, la altitud de un terreno o el potencial eléctrico `$V$`.
- Un **campo vectorial** asigna a cada punto un vector, es decir, un tamaño (módulo) y una dirección con sentido. Ejemplos: la velocidad del viento, la gravedad, el campo eléctrico `$\vec E$` o el campo magnético `$\vec B$`.

<figure class="fig">
<svg viewBox="0 0 600 200" role="img" aria-label="A la izquierda, una rejilla de temperaturas; a la derecha, una rejilla de flechas"><text x="150" y="18" text-anchor="middle">Campo escalar: temperatura (°C)</text><text x="450" y="18" text-anchor="middle">Campo vectorial: viento</text><text x="75" y="55" text-anchor="middle">18</text><text x="125" y="55" text-anchor="middle">19</text><text x="175" y="55" text-anchor="middle">21</text><text x="225" y="55" text-anchor="middle">22</text><text x="75" y="95" text-anchor="middle">19</text><text x="125" y="95" text-anchor="middle">21</text><text x="175" y="95" text-anchor="middle">24</text><text x="225" y="95" text-anchor="middle">23</text><text x="75" y="135" text-anchor="middle">20</text><text x="125" y="135" text-anchor="middle">23</text><text x="175" y="135" text-anchor="middle">27</text><text x="225" y="135" text-anchor="middle">24</text><text x="75" y="175" text-anchor="middle">19</text><text x="125" y="175" text-anchor="middle">21</text><text x="175" y="175" text-anchor="middle">23</text><text x="225" y="175" text-anchor="middle">22</text><path class="f1" d="M370 52L390 49M384.1 47.0L390 49L385.0 52.6"/><path class="f1" d="M420 52L444 51M438.6 48.6L444 51L438.8 54.3"/><path class="f1" d="M470 52L498 55M492.9 51.2L498 55L492.4 56.9"/><path class="f1" d="M520 52L551 59M546.7 54.8L551 59L545.5 60.4"/><path class="f1" d="M370 92L389 86M383.0 84.5L389 86L384.9 89.9"/><path class="f1" d="M420 92L443 87M437.7 85.3L443 87L438.9 90.9"/><path class="f1" d="M470 92L498 89M492.4 87.1L498 89L492.9 92.8"/><path class="f1" d="M520 92L552 93M546.8 89.9L552 93L546.6 95.7"/><path class="f1" d="M370 132L387 122M381.5 122.3L387 122L384.3 127.3"/><path class="f1" d="M420 132L442 123M436.2 122.2L442 123L438.4 127.5"/><path class="f1" d="M470 132L497 125M491.1 123.2L497 125L492.7 128.7"/><path class="f1" d="M520 132L552 127M546.0 125.2L552 127L546.9 130.8"/><path class="f1" d="M370 172L385 159M379.5 160.4L385 159L383.2 164.8"/><path class="f1" d="M420 172L440 159M434.2 159.5L440 159L437.3 164.3"/><path class="f1" d="M470 172L495 160M489.2 159.5L495 160L491.7 164.7"/><path class="f1" d="M520 172L550 162M544.4 160.6L550 162L546.2 166.1"/></svg>
<figcaption>En cada punto, un campo escalar guarda un número y un campo vectorial guarda una flecha.</figcaption>
</figure>

### Para qué sirven

Los campos permiten describir cómo actúa algo **a distancia y punto a punto**. Una carga eléctrica crea a su alrededor un campo `$\vec E$`; si colocas otra carga `$q$` en cualquier punto, la fuerza que sufre es `$\vec F=q\vec E$` evaluado en ese punto. No hace falta volver a calcular nada sobre la carga que creó el campo. Además, una onda electromagnética, como la señal de una antena wifi, consiste precisamente en campos `$\vec E$` y `$\vec B$` que oscilan y se propagan. Por eso esta asignatura empieza aquí.

## 2. Vectores y derivadas parciales

Un vector en el espacio se descompone en tres partes:

<p class="eq" data-tex>\vec a=a_x\,\vec u_x+a_y\,\vec u_y+a_z\,\vec u_z</p>

Cada `$\vec u$` es un **vector unitario** (de longitud 1) que señala la dirección de un eje, y `$a_x$`, `$a_y$`, `$a_z$` son las **componentes**: cuánto tiene el vector en cada dirección. En un campo vectorial, cada componente es a su vez una función de la posición.

Como un campo depende de varias variables, para estudiar cómo cambia se usa la **derivada parcial**. La expresión `$\partial f/\partial x$` indica cuánto cambia `$f$` cuando te desplazas solo en la dirección `$x$`, manteniendo fijas las demás variables. Por ejemplo, si `$f=x^2y$`, entonces `$\partial f/\partial x=2xy$` y `$\partial f/\partial y=x^2$`.

## 3. Sistemas de coordenadas

Un mismo punto se puede describir de varias formas. Conviene elegir la que respete la simetría del problema, porque las cuentas se simplifican mucho.

| Sistema | Coordenadas | Cuándo conviene |
|---|---|---|
| Cartesianas | `$x, y, z$` | Planos y cajas. |
| Cilíndricas | `$\rho, \varphi, z$` | Cables, tubos, cable coaxial. |
| Esféricas | `$r, \theta, \varphi$` | Cargas puntuales, antenas, ondas esféricas. |

- `$\rho\ge0$`: distancia al **eje Z**.
- `$r\ge0$`: distancia al **origen**.
- `$\varphi$` (de 0 a 360°): ángulo medido en el plano XY desde el eje X.
- `$\theta$` (de 0 a 180°): ángulo medido desde el eje Z.

<figure class="fig">
<svg viewBox="0 0 600 220" role="img" aria-label="Coordenadas cilíndricas y esféricas de un punto P"><text x="150" y="18" text-anchor="middle">Cilíndricas (ρ, φ, z)</text><text x="450" y="18" text-anchor="middle">Esféricas (r, θ, φ)</text><path class="" d="M120 160L120 30M117.1 35.3L120 30L122.9 35.3"/><path class="" d="M120 160L260 160M254.7 157.1L260 160L254.7 162.9"/><path class="" d="M120 160L50 215M55.9 214.0L50 215L52.4 209.5"/><text x="128" y="35" text-anchor="start">z</text><text x="265" y="165" text-anchor="start">y</text><text x="42" y="226" text-anchor="middle">x</text><path stroke-dasharray="4 4" d="M195 75V195"/><path class="f1" d="M120 160L195 195"/><circle class="f2" cx="195" cy="75" r="4"/><text x="205" y="75" text-anchor="start">P</text><path d="M100 176Q120 192 145 172"/><text x="124" y="200" text-anchor="middle">φ</text><text x="170" y="192" text-anchor="middle">ρ</text><text x="203" y="130" text-anchor="start">z</text><path class="" d="M420 160L420 30M417.1 35.3L420 30L422.9 35.3"/><path class="" d="M420 160L560 160M554.7 157.1L560 160L554.7 162.9"/><path class="" d="M420 160L350 215M355.9 214.0L350 215L352.4 209.5"/><text x="428" y="35" text-anchor="start">z</text><text x="565" y="165" text-anchor="start">y</text><text x="342" y="226" text-anchor="middle">x</text><path stroke-dasharray="4 4" d="M495 75V195"/><path class="f1" d="M420 160L495 195"/><circle class="f2" cx="495" cy="75" r="4"/><text x="505" y="75" text-anchor="start">P</text><path d="M400 176Q420 192 445 172"/><text x="424" y="200" text-anchor="middle">φ</text><path class="f2" d="M420 160L495 75"/><text x="468" y="122" text-anchor="middle">r</text><path d="M420 125Q438 122 443 134"/><text x="440" y="116" text-anchor="middle">θ</text></svg>
<figcaption>ρ se mide hasta el eje Z; r se mide hasta el origen. θ se mide desde el eje Z y φ desde el eje X.</figcaption>
</figure>

Mueve el punto y observa cómo cambian los tres juegos de coordenadas:

<div data-widget="po-coords"></div>

En todas las conversiones siguientes puedes usar solo las ecuaciones o abrir el desarrollo para ver de dónde salen.

### Cartesianas y cilíndricas

<p class="eq" data-tex>x=\rho\cos\varphi,\qquad y=\rho\,\mathrm{sen}\,\varphi,\qquad z=z</p>

<p class="eq" data-tex>\rho=\sqrt{x^2+y^2},\qquad \varphi=\mathrm{atan2}(y,x),\qquad z=z</p>

<details class="calc">
<summary>Desarrollo paso a paso</summary>

**Paso 1.** Proyecta el punto sobre el plano XY. La proyección está a una distancia `$\rho$` del origen y forma un ángulo `$\varphi$` con el eje X.

**Paso 2.** Tienes un triángulo rectángulo de hipotenusa `$\rho$` y catetos `$x$` e `$y$`. Por la definición de coseno y seno: `$\cos\varphi=x/\rho$` y `$\mathrm{sen}\,\varphi=y/\rho$`. Despejando salen `$x$` e `$y$`.

**Paso 3.** Para el camino inverso, eleva al cuadrado y suma: `$x^2+y^2=\rho^2(\cos^2\varphi+\mathrm{sen}^2\varphi)=\rho^2$`.

**Paso 4.** Divide las dos ecuaciones: `$\tan\varphi=y/x$`. La arcotangente por sí sola no distingue cuadrantes: `$(1,1)$` y `$(-1,-1)$` dan el mismo cociente. La función `$\mathrm{atan2}(y,x)$` mira los signos de ambos y elige el cuadrante correcto (si `$x<0$`, hay que sumar 180° a `$\arctan(y/x)$`).

**Paso 5.** La altura `$z$` significa lo mismo en los dos sistemas.

</details>

### Cartesianas y esféricas

<p class="eq" data-tex>x=r\,\mathrm{sen}\,\theta\cos\varphi,\qquad y=r\,\mathrm{sen}\,\theta\,\mathrm{sen}\,\varphi,\qquad z=r\cos\theta</p>

<p class="eq" data-tex>r=\sqrt{x^2+y^2+z^2},\qquad \theta=\arccos\frac{z}{r},\qquad \varphi=\mathrm{atan2}(y,x)</p>

<details class="calc">
<summary>Desarrollo paso a paso</summary>

**Paso 1.** Mira el plano vertical que contiene al eje Z y al punto. Allí `$r$` es la hipotenusa de un triángulo rectángulo con un cateto vertical `$z$` y otro horizontal `$\rho$`.

**Paso 2.** Como `$\theta$` se mide desde el eje Z: `$z=r\cos\theta$` y `$\rho=r\,\mathrm{sen}\,\theta$`.

**Paso 3.** Ahora usa lo que ya sabes de cilíndricas, `$x=\rho\cos\varphi$` e `$y=\rho\,\mathrm{sen}\,\varphi$`, y sustituye `$\rho=r\,\mathrm{sen}\,\theta$`.

**Paso 4.** Inverso: aplicando Pitágoras dos veces, `$r^2=\rho^2+z^2=x^2+y^2+z^2$`. De `$z=r\cos\theta$` se despeja `$\theta$` (válido si `$r\neq0$`).

</details>

### Cilíndricas y esféricas

<p class="eq" data-tex>\rho=r\,\mathrm{sen}\,\theta,\quad z=r\cos\theta\qquad\Longleftrightarrow\qquad r=\sqrt{\rho^2+z^2},\quad\theta=\mathrm{atan2}(\rho,z)</p>

<details class="calc">
<summary>Desarrollo paso a paso</summary>

Los dos sistemas comparten `$\varphi$`, así que solo cambia la pareja de coordenadas del plano vertical. En ese plano, `$(r,\theta)$` son las coordenadas polares del punto `$(\rho,z)$`, con el ángulo medido desde el eje Z.

</details>

### Cómo se transforman los vectores

Además del punto, hay que cambiar las **direcciones**. En cilíndricas y esféricas los vectores unitarios no son fijos: giran al moverte de un punto a otro.

**Cilíndricas:**

<p class="eq" data-tex>\begin{aligned}\vec u_\rho&=\cos\varphi\,\vec u_x+\mathrm{sen}\,\varphi\,\vec u_y\\ \vec u_\varphi&=-\mathrm{sen}\,\varphi\,\vec u_x+\cos\varphi\,\vec u_y\\ \vec u_z&=\vec u_z\end{aligned}</p>

<details class="calc">
<summary>Desarrollo paso a paso</summary>

**Paso 1.** `$\vec u_\rho$` apunta alejándose del eje. Forma un ángulo `$\varphi$` con X y su longitud es 1, así que sus proyecciones son `$\cos\varphi$` y `$\mathrm{sen}\,\varphi$`.

**Paso 2.** `$\vec u_\varphi$` apunta hacia donde crece `$\varphi$`: está girado 90° respecto a `$\vec u_\rho$`. Sus componentes son `$\cos(\varphi+90^\circ)=-\mathrm{sen}\,\varphi$` y `$\mathrm{sen}(\varphi+90^\circ)=\cos\varphi$`.

**Paso 3.** Para pasar componentes, proyecta el vector sobre cada dirección nueva: `$a_\rho=\vec a\cdot\vec u_\rho=a_x\cos\varphi+a_y\,\mathrm{sen}\,\varphi$` y `$a_\varphi=\vec a\cdot\vec u_\varphi=-a_x\,\mathrm{sen}\,\varphi+a_y\cos\varphi$`.

**Paso 4.** En sentido contrario: `$a_x=a_\rho\cos\varphi-a_\varphi\,\mathrm{sen}\,\varphi$` y `$a_y=a_\rho\,\mathrm{sen}\,\varphi+a_\varphi\cos\varphi$`.

</details>

**Esféricas:**

<p class="eq" data-tex>\begin{aligned}\vec u_r&=\mathrm{sen}\,\theta\cos\varphi\,\vec u_x+\mathrm{sen}\,\theta\,\mathrm{sen}\,\varphi\,\vec u_y+\cos\theta\,\vec u_z\\ \vec u_\theta&=\cos\theta\cos\varphi\,\vec u_x+\cos\theta\,\mathrm{sen}\,\varphi\,\vec u_y-\mathrm{sen}\,\theta\,\vec u_z\\ \vec u_\varphi&=-\mathrm{sen}\,\varphi\,\vec u_x+\cos\varphi\,\vec u_y\end{aligned}</p>

<details class="calc">
<summary>Desarrollo paso a paso</summary>

**Paso 1.** `$\vec u_r$` apunta del origen al punto: basta dividir la posición `$(x,y,z)$` entre `$r$`.

**Paso 2.** `$\vec u_\theta$` apunta hacia donde crece `$\theta$`. Está en el mismo plano vertical, girado 90° hacia abajo, así que se obtiene sustituyendo `$\theta$` por `$\theta+90^\circ$` en `$\vec u_r$`.

**Paso 3.** `$\vec u_\varphi$` es el mismo que en cilíndricas.

**Paso 4.** Cada componente nueva es un producto escalar, por ejemplo `$a_r=\vec a\cdot\vec u_r$`. Como los tres unitarios son perpendiculares, el camino inverso usa la matriz traspuesta: `$a_x=\vec a\cdot\vec u_x=a_r\,\mathrm{sen}\,\theta\cos\varphi+a_\theta\cos\theta\cos\varphi-a_\varphi\,\mathrm{sen}\,\varphi$`.

</details>

### Con matrices de rotación

Las mismas relaciones se pueden escribir como en Álgebra: **matriz por vector columna**. Cada fila de la matriz contiene las componentes de uno de los vectores unitarios nuevos.

**De cartesianas a cilíndricas** (giro de ángulo `$\varphi$` alrededor del eje Z):

<p class="eq" data-tex>\begin{pmatrix}a_\rho\\a_\varphi\\a_z\end{pmatrix}=\underbrace{\begin{pmatrix}\cos\varphi&\mathrm{sen}\,\varphi&0\\-\mathrm{sen}\,\varphi&\cos\varphi&0\\0&0&1\end{pmatrix}}_{C(\varphi)}\begin{pmatrix}a_x\\a_y\\a_z\end{pmatrix}</p>

<details class="calc">
<summary>Desarrollo paso a paso</summary>

**Paso 1.** La matriz de Álgebra que gira un **vector** un ángulo `$\varphi$` alrededor de Z es:

<p class="eq" data-tex>R_z(\varphi)=\begin{pmatrix}\cos\varphi&-\mathrm{sen}\,\varphi&0\\\mathrm{sen}\,\varphi&\cos\varphi&0\\0&0&1\end{pmatrix}</p>

**Paso 2.** Aquí el vector no se mueve: giran los **ejes**. Verlo desde unos ejes girados `$\varphi$` equivale a girar el vector `$-\varphi$`, así que `$C(\varphi)=R_z(-\varphi)=R_z^T(\varphi)$`.

**Paso 3.** La primera fila es `$\vec u_\rho$`, la segunda `$\vec u_\varphi$` y la tercera `$\vec u_z$`.

</details>

**De cilíndricas a esféricas** (giro de ángulo `$\theta$` alrededor de `$\vec u_\varphi$`):

<p class="eq" data-tex>\begin{pmatrix}a_r\\a_\theta\\a_\varphi\end{pmatrix}=\underbrace{\begin{pmatrix}\mathrm{sen}\,\theta&0&\cos\theta\\\cos\theta&0&-\mathrm{sen}\,\theta\\0&1&0\end{pmatrix}}_{E(\theta)}\begin{pmatrix}a_\rho\\a_\varphi\\a_z\end{pmatrix}</p>

<details class="calc">
<summary>Cómo se genera esta matriz</summary>

**Paso 1.** Ahora el eje que no se mueve es `$\vec u_\varphi$`, el segundo de la base cilíndrica. Giramos los ejes `$\vec u_\rho$` y `$\vec u_z$` un ángulo `$\theta$`. Es la traspuesta de la matriz de giro alrededor del eje Y:

<p class="eq" data-tex>R_y^T(\theta)=\begin{pmatrix}\cos\theta&0&-\mathrm{sen}\,\theta\\0&1&0\\\mathrm{sen}\,\theta&0&\cos\theta\end{pmatrix}</p>

**Paso 2.** Al aplicarla a `$(a_\rho,a_\varphi,a_z)$`, la primera fila da `$a_\theta$`, la segunda `$a_\varphi$` y la tercera `$a_r$`. Salen en el orden `$(\theta,\varphi,r)$`.

**Paso 3.** El orden habitual es `$(r,\theta,\varphi)$`, así que reordenamos las filas con una matriz de permutación `$P$`:

<p class="eq" data-tex>E(\theta)=\underbrace{\begin{pmatrix}0&0&1\\1&0&0\\0&1&0\end{pmatrix}}_{P}R_y^T(\theta)</p>

</details>

**De cartesianas a esféricas, pasando por cilíndricas.** Se encadenan los dos cambios anteriores: primero `$C(\varphi)$` y después `$E(\theta)$`.

<p class="eq" data-tex>\begin{pmatrix}a_r\\a_\theta\\a_\varphi\end{pmatrix}=E(\theta)\begin{pmatrix}a_\rho\\a_\varphi\\a_z\end{pmatrix}=E(\theta)\,C(\varphi)\begin{pmatrix}a_x\\a_y\\a_z\end{pmatrix}</p>

**El orden importa:** la matriz que se aplica primero se escribe **a la derecha**, pegada al vector. Por eso es `$E\,C$` y no `$C\,E$`; el producto de matrices no es conmutativo.

<p class="eq" data-tex>M=E(\theta)\,C(\varphi)=\begin{pmatrix}\mathrm{sen}\,\theta\cos\varphi&\mathrm{sen}\,\theta\,\mathrm{sen}\,\varphi&\cos\theta\\\cos\theta\cos\varphi&\cos\theta\,\mathrm{sen}\,\varphi&-\mathrm{sen}\,\theta\\-\mathrm{sen}\,\varphi&\cos\varphi&0\end{pmatrix}</p>

<details class="calc">
<summary>Producto paso a paso</summary>

Cada fila de `$M$` es una fila de `$E$` multiplicada por `$C$`, es decir, una combinación de las filas de `$C$`:

**Fila r:** `$\mathrm{sen}\,\theta$` por la primera fila de `$C$` más `$\cos\theta$` por la tercera: `$(\mathrm{sen}\,\theta\cos\varphi,\ \mathrm{sen}\,\theta\,\mathrm{sen}\,\varphi,\ \cos\theta)$`.

**Fila θ:** `$\cos\theta$` por la primera menos `$\mathrm{sen}\,\theta$` por la tercera: `$(\cos\theta\cos\varphi,\ \cos\theta\,\mathrm{sen}\,\varphi,\ -\mathrm{sen}\,\theta)$`.

**Fila φ:** la segunda fila de `$C$` sin cambios: `$(-\mathrm{sen}\,\varphi,\ \cos\varphi,\ 0)$`.

</details>

**Caminos inversos.** Todas estas matrices son ortogonales, así que la inversa es la traspuesta. Al trasponer un producto se invierte el orden: `$M^{-1}=M^T=C^T(\varphi)\,E^T(\theta)$`. Primero se vuelve a cilíndricas y después a cartesianas.

<details class="calc">
<summary>Ejemplo completo: pasar un campo de cilíndricas a cartesianas</summary>

Sea `$\vec a=\rho\,\vec u_\varphi$`. Sustituimos el unitario: `$\vec a=-\rho\,\mathrm{sen}\,\varphi\,\vec u_x+\rho\cos\varphi\,\vec u_y$`. Como `$\rho\,\mathrm{sen}\,\varphi=y$` y `$\rho\cos\varphi=x$`, queda `$\vec a=-y\,\vec u_x+x\,\vec u_y$`: un campo que gira alrededor del eje Z.

</details>

## 4. El operador nabla

El símbolo `$\nabla$` se llama **nabla**. Es un **operador**: por sí solo no vale nada, sino que es una instrucción que actúa sobre lo que se escribe a su derecha, igual que `$d/dx$`. En cartesianas se puede tratar como un «vector de derivadas»:

<p class="eq" data-tex>\nabla=\vec u_x\frac{\partial}{\partial x}+\vec u_y\frac{\partial}{\partial y}+\vec u_z\frac{\partial}{\partial z}</p>

Como se comporta como un vector, admite las tres operaciones que ya conoces con vectores, y cada una responde a una pregunta física distinta:

| Operación | Nombre | Entra | Sale | Pregunta que responde |
|---|---|---|---|---|
| `$\nabla f$` | Gradiente | Escalar | Vector | ¿Hacia dónde y cuánto crece? |
| `$\nabla\cdot\vec a$` | Divergencia | Vector | Escalar | ¿Nace o muere campo aquí? |
| `$\nabla\times\vec a$` | Rotacional | Vector | Vector | ¿Gira el campo aquí? |

El orden importa: `$\nabla f$` es un resultado, mientras que `$f\,\nabla$` sigue siendo un operador a la espera de algo que derivar. La expresión de nabla como suma de tres derivadas **solo es directa en cartesianas**; en otros sistemas aparecen factores adicionales (sección 8).

## 5. Gradiente

Piensa en un mapa de montaña. La altitud es un campo escalar. Desde donde estás, la pendiente depende de la dirección en la que camines. El **gradiente** es el vector que resume todas esas pendientes:

- su **dirección y sentido** señalan hacia donde la función crece más deprisa;
- su **módulo** es la pendiente en esa dirección (unidades de `$f$` por metro);
- es **perpendicular** a las curvas o superficies de nivel, donde `$f$` no cambia;
- es cero en cimas, fondos y puntos de silla.

<p class="eq" data-tex>\nabla f=\frac{\partial f}{\partial x}\vec u_x+\frac{\partial f}{\partial y}\vec u_y+\frac{\partial f}{\partial z}\vec u_z</p>

<figure class="fig">
<svg viewBox="0 0 600 210" role="img" aria-label="Curvas de nivel de una colina con flechas perpendiculares hacia la cima"><ellipse cx="300" cy="105" rx="51" ry="30"/><ellipse cx="300" cy="105" rx="102" ry="60"/><ellipse cx="300" cy="105" rx="153" ry="90"/><path class="f2" d="M453 105L395 105M400.1 107.9L395 105L400.1 102.1"/><path class="f2" d="M147 105L205 105M199.9 102.1L205 105L199.9 107.9"/><path class="f2" d="M300 195L300 154M297.1 159.8L300 154L302.9 159.8"/><path class="f2" d="M300 15L300 55M302.9 50.2L300 55L297.1 50.2"/><text x="300" y="109" text-anchor="middle">máximo</text></svg>
<figcaption>El gradiente (rojo) es perpendicular a las curvas de nivel y apunta hacia donde la función crece.</figcaption>
</figure>

Arrastra la sonda y gira la dirección en la que caminas. La pendiente es máxima cuando las dos flechas coinciden y nula cuando son perpendiculares.

<div data-widget="po-gradiente"></div>

<details class="calc">
<summary>Por qué el gradiente señala la máxima subida</summary>

Si das un paso pequeño `$d\vec l=(dx,dy,dz)$`, el cambio total de `$f$` es la suma de los cambios en cada dirección:

<p class="eq" data-tex>df=\frac{\partial f}{\partial x}dx+\frac{\partial f}{\partial y}dy+\frac{\partial f}{\partial z}dz=\nabla f\cdot d\vec l=|\nabla f|\,dl\cos\alpha</p>

Para un paso de longitud fija, `$df$` es máximo cuando `$\cos\alpha=1$` (caminas en la dirección del gradiente), cero cuando `$\alpha=90^\circ$` (sigues la curva de nivel) y mínimo cuando `$\alpha=180^\circ$`.

</details>

**Ejemplo.** Si `$f=x^2+3y$`, entonces `$\nabla f=2x\,\vec u_x+3\,\vec u_y$`. En el punto `$(2,0)$` vale `$(4,3)$`, con módulo 5: avanzando en esa dirección, `$f$` sube unas 5 unidades por cada unidad de distancia.

**En física**, muchas cosas se mueven «cuesta abajo» del gradiente, y por eso aparece un signo menos: el campo electrostático es `$\vec E=-\nabla V$` (de mayor a menor potencial), la fuerza que deriva de una energía potencial es `$\vec F=-\nabla U$`, y el calor fluye según `$\vec q=-k\nabla T$` (de caliente a frío).

## 6. Divergencia y rotacional

<figure class="fig">
<svg viewBox="0 0 600 185" role="img" aria-label="Tres patrones de flechas: salen, entran y giran"><text x="100" y="18" text-anchor="middle">Divergencia positiva</text><text x="300" y="18" text-anchor="middle">Divergencia negativa</text><text x="500" y="18" text-anchor="middle">Rotacional no nulo</text><path class="f1" d="M115 95L155 95M149.7 92.1L155 95L149.7 97.9"/><path class="f1" d="M355 95L315 95M320.3 97.9L315 95L320.3 92.1"/><path class="f1" d="M542 77L542 113M544.9 107.7L542 113L539.1 107.7"/><path class="f1" d="M111 106L139 134M137.2 128.1L139 134L133.1 132.2"/><path class="f1" d="M339 134L311 106M312.3 111.4L311 106L316.4 107.3"/><path class="f1" d="M542 112L517 137M522.7 135.7L517 137L518.7 131.7"/><path class="f1" d="M100 110L100 150M102.9 144.7L100 150L97.1 144.7"/><path class="f1" d="M300 150L300 110M297.1 115.3L300 110L302.9 115.3"/><path class="f1" d="M518 137L482 137M487.3 139.9L482 137L487.3 134.1"/><path class="f1" d="M89 106L61 134M66.9 132.2L61 134L62.8 128.1"/><path class="f1" d="M261 134L289 106M283.6 107.3L289 106L287.7 111.4"/><path class="f1" d="M483 137L458 112M459.3 117.7L458 112L463.3 113.7"/><path class="f1" d="M85 95L45 95M50.3 97.9L45 95L50.3 92.1"/><path class="f1" d="M245 95L285 95M279.7 92.1L285 95L279.7 97.9"/><path class="f1" d="M458 113L458 77M455.1 82.3L458 77L460.9 82.3"/><path class="f1" d="M89 84L61 56M62.8 61.9L61 56L66.9 57.8"/><path class="f1" d="M261 56L289 84M287.7 78.6L289 84L283.6 82.7"/><path class="f1" d="M458 78L483 53M477.3 54.3L483 53L481.3 58.3"/><path class="f1" d="M100 80L100 40M97.1 45.3L100 40L102.9 45.3"/><path class="f1" d="M300 40L300 80M302.9 74.7L300 80L297.1 74.7"/><path class="f1" d="M482 53L518 53M512.7 50.1L518 53L512.7 55.9"/><path class="f1" d="M111 84L139 56M133.1 57.8L139 56L137.2 61.9"/><path class="f1" d="M339 56L311 84M316.4 82.7L311 84L312.3 78.6"/><path class="f1" d="M517 53L542 78M540.7 72.3L542 78L536.7 76.3"/><text x="100" y="175" text-anchor="middle">carga +, grifo</text><text x="300" y="175" text-anchor="middle">carga −, desagüe</text><text x="500" y="175" text-anchor="middle">remolino</text></svg>
<figcaption>La divergencia detecta lo que sale o entra; el rotacional detecta el giro.</figcaption>
</figure>

### Divergencia

Imagina una caja diminuta alrededor de un punto. La **divergencia** es el flujo neto que sale de la caja dividido por su volumen, cuando la caja se hace infinitamente pequeña:

- **positiva**: sale más de lo que entra; el punto actúa como **fuente**;
- **negativa**: entra más de lo que sale; el punto actúa como **sumidero**;
- **cero**: todo lo que entra vuelve a salir.

<p class="eq" data-tex>\nabla\cdot\vec a=\frac{\partial a_x}{\partial x}+\frac{\partial a_y}{\partial y}+\frac{\partial a_z}{\partial z}</p>

<details class="calc">
<summary>De dónde sale la fórmula</summary>

Toma una caja de lados `$dx,dy,dz$`. Por las dos caras perpendiculares a X, de área `$dy\,dz$`, el flujo neto es lo que sale por la derecha menos lo que entra por la izquierda: `$[a_x(x+dx)-a_x(x)]\,dy\,dz=\frac{\partial a_x}{\partial x}dx\,dy\,dz$`. Haciendo lo mismo en Y y en Z, sumando y dividiendo entre el volumen `$dx\,dy\,dz$`, queda la fórmula.

</details>

**En electromagnetismo**, la ley de Gauss `$\nabla\cdot\vec D=\rho_v$` dice que las cargas son las fuentes y los sumideros del campo eléctrico (`$\rho_v$` es la carga por unidad de volumen; no la confundas con la coordenada `$\rho$`). La ley `$\nabla\cdot\vec B=0$` dice que no se han observado «cargas magnéticas» (monopolos): las líneas de `$\vec B$` no empiezan ni terminan.

**En física de partículas y de fluidos**, la ecuación de continuidad expresa que la carga (o la masa) se conserva:

<p class="eq" data-tex>\nabla\cdot\vec J=-\frac{\partial\rho_v}{\partial t}</p>

Si de una región sale corriente neta (`$\nabla\cdot\vec J>0$`), la carga de dentro tiene que disminuir. En las colisiones de partículas se pueden crear electrones y positrones, pero siempre de forma que la carga total se conserve.

### Rotacional

Coloca una rueda de paletas diminuta en un fluido cuya velocidad es el campo. Si la rueda gira, hay **rotacional**. El vector `$\nabla\times\vec a$` apunta a lo largo del eje de giro (regla de la mano derecha) y su módulo mide la intensidad del giro por unidad de área. En el caso de un fluido, es el doble de la velocidad angular de la rueda.

<p class="eq" data-tex>\nabla\times\vec a=\left(\frac{\partial a_z}{\partial y}-\frac{\partial a_y}{\partial z}\right)\vec u_x+\left(\frac{\partial a_x}{\partial z}-\frac{\partial a_z}{\partial x}\right)\vec u_y+\left(\frac{\partial a_y}{\partial x}-\frac{\partial a_x}{\partial y}\right)\vec u_z</p>

<details class="calc">
<summary>De dónde sale la componente z</summary>

Recorre en sentido antihorario un rectángulo pequeño de lados `$dx,dy$` en el plano XY. Los lados inferior y superior aportan `$-\frac{\partial a_x}{\partial y}dx\,dy$`; los lados derecho e izquierdo aportan `$\frac{\partial a_y}{\partial x}dx\,dy$`. Al dividir la suma entre el área `$dx\,dy$` queda `$\frac{\partial a_y}{\partial x}-\frac{\partial a_x}{\partial y}$`. Las otras componentes salen igual en los otros planos.

</details>

Que las líneas del campo sean curvas no basta para que haya rotacional, y que sean rectas no lo descarta. Lo comprobarás con los campos «Cizalla» y «Remolino ideal» de la sección 11.

**En electromagnetismo**, la ley de Faraday `$\nabla\times\vec E=-\partial\vec B/\partial t$` dice que un campo magnético variable crea un campo eléctrico que forma bucles (así funciona un transformador). La ley de Ampère-Maxwell `$\nabla\times\vec H=\vec J+\partial\vec D/\partial t$` dice que las corrientes y los campos eléctricos variables crean campo magnético que las rodea. Las dos juntas permiten que existan las ondas electromagnéticas.

## 7. Flujo y circulación

- El **flujo** `$\int_S\vec a\cdot d\vec S$` mide cuánto campo atraviesa una superficie. Solo cuenta la componente perpendicular a ella.
- La **circulación** `$\oint\vec a\cdot d\vec l$` mide cuánto empuja el campo a lo largo de un camino cerrado. Solo cuenta la componente tangente al camino.

Dos teoremas relacionan estas medidas «grandes», hechas sobre superficies y curvas, con la divergencia y el rotacional, que se calculan punto a punto. Son de los resultados más usados de toda la asignatura: permiten **cambiar una integral difícil por otra más fácil** y pasar las leyes del electromagnetismo de su forma integral a su forma diferencial.

### Teorema de la divergencia (Gauss)

El flujo total de un campo vectorial a través de **cualquier superficie cerrada** `$S$` es igual a la integral de su divergencia en el volumen `$V$` que encierra:

<p class="eq" data-tex>\oint_S\vec a\cdot d\vec S=\int_V\nabla\cdot\vec a\,dV</p>

<figure class="fig">
<svg viewBox="0 0 400 160" role="img" aria-label="Volumen cerrado con flechas saliendo por su superficie"><ellipse cx="200" cy="80" rx="95" ry="55"/><circle class="f1" cx="170" cy="70" r="4"/><circle class="f1" cx="225" cy="95" r="4"/><path class="f2" d="M295 80h45m-9-5l9 5l-9 5M105 80H60m9-5l-9 5l9 5M200 25V5m-5 9l5-9l5 9M200 135v22m-5-9l5 9l5-9"/><text x="180" y="65">fuentes en V</text><text x="258" y="35">superficie S</text></svg>
<figcaption>Todo lo que nace dentro del volumen tiene que salir por su superficie. Cada dS apunta hacia fuera.</figcaption>
</figure>

**Por qué es cierto:** divide el volumen en cajas diminutas. La divergencia por el volumen de cada caja es su flujo saliente. Al sumar todas, el flujo por cada cara interior se cancela (sale de una caja y entra en la vecina) y solo sobrevive el de la superficie exterior.

**Por qué es tan importante:** bajo ciertas circunstancias simplifica mucho los cálculos. Una integral de superficie puede exigir parametrizar varias caras, cada una con su normal; si la divergencia es sencilla, la integral de volumen es casi inmediata.

<details class="calc">
<summary>Ejemplo: flujo a través de un cubo, por los dos caminos</summary>

Sea `$\vec a=x\,\vec u_x+y\,\vec u_y+z\,\vec u_z$` y un cubo `$0\le x,y,z\le L$`.

**Por la superficie (seis integrales).** En la cara `$x=L$` la componente normal es `$L$` y el área `$L^2$`: aporta `$L^3$`. En la cara `$x=0$` la componente normal es 0. Repitiendo en Y y Z, el total es `$3L^3$`.

**Con Gauss (una integral).** `$\nabla\cdot\vec a=1+1+1=3$`, así que `$\int_V3\,dV=3L^3$`.

</details>

**Cuándo se puede usar:** la superficie debe ser cerrada y el campo tener derivadas continuas en **todo** el interior. Con una carga puntual dentro, la divergencia no está definida en la carga y no se puede aplicar sin más.

**Aplicación: ley de Gauss eléctrica.** El flujo de `$\vec E$` por una superficie cerrada es la carga encerrada entre `$\varepsilon$`: `$\oint_S\vec E\cdot d\vec S=\frac1\varepsilon\int_V\rho_v\,dV$`. Aplicando el teorema al miembro izquierdo queda `$\int_V\nabla\cdot\vec E\,dV=\int_V\rho_v/\varepsilon\,dV$`. Como vale para **cualquier** volumen, los integrandos son iguales: `$\nabla\cdot\vec E=\rho_v/\varepsilon$`.

### Teorema de Stokes

La circulación de un campo a lo largo de una línea cerrada `$C$` es igual al flujo de su rotacional a través de **cualquier superficie abierta** `$S$` que tenga a `$C$` como contorno. Es decir, basta integrar la componente del rotacional **normal** a la superficie:

<p class="eq" data-tex>\oint_C\vec a\cdot d\vec l=\int_S(\nabla\times\vec a)\cdot d\vec S</p>

<figure class="fig">
<svg viewBox="0 0 400 160" role="img" aria-label="Superficie abierta en forma de cúpula apoyada en un contorno"><ellipse class="f1" cx="200" cy="115" rx="100" ry="28"/><path d="M100 115C105 10 295 10 300 115"/><path class="f1" d="M196 137l12 6l-12 7"/><path class="f2" d="M200 37V8m-5 9l5-9l5 9"/><text x="212" y="18">dS</text><text x="305" y="125">contorno C</text><text x="180" y="75">superficie S</text></svg>
<figcaption>Regla de la mano derecha: los dedos siguen el sentido de C y el pulgar marca dS.</figcaption>
</figure>

**Por qué es cierto:** divide la superficie en pequeños circuitos. El rotacional por el área de cada uno es su circulación. Los lados compartidos se recorren en sentidos opuestos y se cancelan; solo queda el borde exterior.

**Por qué es útil:** puedes calcular la integral que te resulte más cómoda y, además, **elegir la superficie** más sencilla (normalmente la plana).

<details class="calc">
<summary>Ejemplo: comprobar Stokes en una circunferencia</summary>

Sea `$\vec a=-y\,\vec u_x+x\,\vec u_y$` y `$C$` la circunferencia de radio `$R$` en el plano XY, en sentido antihorario.

**Circulación.** El campo es tangente a `$C$` y vale `$R$`, así que `$\oint\vec a\cdot d\vec l=R\cdot2\pi R=2\pi R^2$`.

**Flujo del rotacional.** `$\nabla\times\vec a=2\,\vec u_z$`. Sobre el disco plano: `$2\cdot\pi R^2=2\pi R^2$`. Una semiesfera con el mismo borde da el mismo resultado.

</details>

**Aplicación: ley de Ampère en magnetostática.** `$\oint_C\vec B\cdot d\vec l=\mu\int_S\vec J\cdot d\vec S$`. Con Stokes, el miembro izquierdo es `$\int_S(\nabla\times\vec B)\cdot d\vec S$`. Como vale para cualquier superficie, `$\nabla\times\vec B=\mu\vec J$`.

Puedes comprobar los dos teoremas con números en el explorador de la sección 11.

## 8. Operadores en cilíndricas y esféricas

No basta con cambiar las letras: un paso `$d\varphi$` mide `$\rho\,d\varphi$` metros, y las caras de una caja pequeña cambian de tamaño al moverte. De ahí los factores `$\rho$`, `$r$` y `$\mathrm{sen}\,\theta$`. No hace falta memorizar estas fórmulas, pero sí saber elegirlas.

<details>
<summary>Fórmulas en cilíndricas</summary>

<p class="eq" data-tex>\nabla f=\frac{\partial f}{\partial\rho}\vec u_\rho+\frac1\rho\frac{\partial f}{\partial\varphi}\vec u_\varphi+\frac{\partial f}{\partial z}\vec u_z</p>

<p class="eq" data-tex>\nabla\cdot\vec a=\frac1\rho\frac{\partial(\rho a_\rho)}{\partial\rho}+\frac1\rho\frac{\partial a_\varphi}{\partial\varphi}+\frac{\partial a_z}{\partial z}</p>

<p class="eq" data-tex>\nabla\times\vec a=\left(\frac1\rho\frac{\partial a_z}{\partial\varphi}-\frac{\partial a_\varphi}{\partial z}\right)\vec u_\rho+\left(\frac{\partial a_\rho}{\partial z}-\frac{\partial a_z}{\partial\rho}\right)\vec u_\varphi+\frac1\rho\left(\frac{\partial(\rho a_\varphi)}{\partial\rho}-\frac{\partial a_\rho}{\partial\varphi}\right)\vec u_z</p>

</details>

<details>
<summary>Fórmulas en esféricas</summary>

<p class="eq" data-tex>\nabla f=\frac{\partial f}{\partial r}\vec u_r+\frac1r\frac{\partial f}{\partial\theta}\vec u_\theta+\frac1{r\,\mathrm{sen}\,\theta}\frac{\partial f}{\partial\varphi}\vec u_\varphi</p>

<p class="eq" data-tex>\nabla\cdot\vec a=\frac1{r^2}\frac{\partial(r^2a_r)}{\partial r}+\frac1{r\,\mathrm{sen}\,\theta}\frac{\partial(\mathrm{sen}\,\theta\,a_\theta)}{\partial\theta}+\frac1{r\,\mathrm{sen}\,\theta}\frac{\partial a_\varphi}{\partial\varphi}</p>

<p class="eq" data-tex>\begin{aligned}\nabla\times\vec a={}&\frac1{r\,\mathrm{sen}\,\theta}\left(\frac{\partial(\mathrm{sen}\,\theta\,a_\varphi)}{\partial\theta}-\frac{\partial a_\theta}{\partial\varphi}\right)\vec u_r\\&+\frac1r\left(\frac1{\mathrm{sen}\,\theta}\frac{\partial a_r}{\partial\varphi}-\frac{\partial(r a_\varphi)}{\partial r}\right)\vec u_\theta+\frac1r\left(\frac{\partial(r a_\theta)}{\partial r}-\frac{\partial a_r}{\partial\theta}\right)\vec u_\varphi\end{aligned}</p>

</details>

## 9. Campos irrotacionales, conservativos y solenoidales

### Campo irrotacional

Un campo es **irrotacional** cuando su rotacional es nulo en todos los puntos: `$\nabla\times\vec a=0$`. La rueda de paletas no gira, la pongas donde la pongas. Es una propiedad **local**, que se comprueba derivando.

En una región sin agujeros (simplemente conexa) estas afirmaciones son equivalentes:

<p class="eq" data-tex>\nabla\times\vec a=0\iff\vec a=\nabla\Phi\iff\vec a\text{ es conservativo}</p>

Stokes explica por qué: si el rotacional es cero en toda la superficie, la circulación por su borde es cero. El potencial `$\Phi$` no es único, porque `$\Phi+\text{cte}$` da el mismo campo; por eso hay que elegir un origen de potenciales, aunque las diferencias de potencial no dependen de él. Son irrotacionales el campo electrostático y el gravitatorio.

<details class="calc">
<summary>Ejemplo: comprobar que es irrotacional y hallar su potencial</summary>

Sea `$\vec a=2xy\,\vec u_x+x^2\,\vec u_y$`.

**Paso 1.** La única componente posible del rotacional es `$\partial_x(x^2)-\partial_y(2xy)=2x-2x=0$`.

**Paso 2.** De `$\partial\Phi/\partial x=2xy$` se obtiene `$\Phi=x^2y+g(y,z)$`.

**Paso 3.** `$\partial\Phi/\partial y=x^2+\partial g/\partial y$` debe ser `$x^2$`, y `$\partial\Phi/\partial z$` debe ser 0. Por tanto `$\Phi=x^2y+C$`.

**Contraejemplo.** `$\vec b=y\,\vec u_x+x\,\vec u_z$` tiene `$\nabla\times\vec b=-\vec u_y-\vec u_z\neq0$`: no existe ningún potencial.

</details>

### Campo conservativo

Un campo es **conservativo** cuando el trabajo que realiza al ir de un punto a otro **no depende del camino**. Equivale a decir que su circulación por cualquier camino cerrado es cero, y que se puede escribir como gradiente de una **función potencial**, `$\vec a=\nabla\Phi$` (en física se suele usar `$-\nabla V$`).

Se relaciona con el **rotacional**: todo campo conservativo tiene `$\nabla\times\vec a=0$`. El recíproco es cierto si la región no tiene agujeros (es simplemente conexa).

En el mundo físico significa que existe una energía potencial y que la energía no se «gana» dando vueltas:

- La gravedad y el campo electrostático son conservativos. Subir una masa y devolverla al punto de partida tiene trabajo neto cero.
- El campo eléctrico inducido por un `$\vec B$` variable **no** es conservativo: empuja las cargas vuelta tras vuelta y produce corriente en una espira.
- En aceleradores de partículas, un campo electrostático no puede dar energía neta a una partícula en cada vuelta de un recorrido cerrado. Hacen falta campos variables en el tiempo, como en un sincrotrón o un betatrón.

### Campo solenoidal

Un campo es **solenoidal** cuando su **divergencia** es cero en todos los puntos: no tiene fuentes ni sumideros. En una región sin huecos internos, esto equivale a que el flujo por cualquier superficie cerrada es cero y a que existe un **potencial vector** `$\vec b$` tal que `$\vec a=\nabla\times\vec b$`.

- `$\vec B$` es siempre solenoidal: si partes un imán, obtienes dos imanes, cada uno con polo norte y polo sur. El monopolo magnético se ha propuesto en teorías de partículas, pero no se ha confirmado.
- El campo eléctrico es solenoidal en las zonas donde no hay carga neta.
- El flujo de un fluido incompresible, como el agua en una tubería, es solenoidal.

### Resumen

| Propiedad | Operador que se anula | Integral que se anula | Se puede escribir como | Imagen física |
|---|---|---|---|---|
| Irrotacional (conservativo si no hay agujeros) | `$\nabla\times\vec a=0$` | Circulación | `$\vec a=\nabla\Phi$` | No hay giro que aporte energía. |
| Solenoidal | `$\nabla\cdot\vec a=0$` | Flujo cerrado | `$\vec a=\nabla\times\vec b$` | No hay fuentes ni sumideros. |

Las dos propiedades son independientes: un campo puede tener una, las dos o ninguna.

<details class="think">
<summary>¿Qué es el campo de una carga puntual lejos de la carga?</summary>

Es `$\vec E=k\,q\,\vec u_r/r^2$`. Su rotacional es cero y, para `$r\neq0$`, su divergencia también. Sin embargo, el flujo por una esfera que rodea la carga **no** es cero. La razón es que el punto `$r=0$` queda fuera del dominio y deja un hueco, así que no existe un potencial vector válido en toda la región.

</details>

## 10. Potencial vector y dos identidades

En magnetismo, como `$\nabla\cdot\vec B=0$`, se puede escribir `$\vec B=\nabla\times\vec A$`, donde `$\vec A$` es el potencial vector magnético. En el vacío `$\vec H=\vec B/\mu_0$`, y si nada cambia con el tiempo, la densidad de corriente es `$\vec J=\nabla\times\vec H$`. La corriente es **estacionaria** si `$\nabla\cdot\vec J=0$`.

<details>
<summary>El rotacional de un gradiente es cero</summary>

La componente `$x$` de `$\nabla\times\nabla f$` es `$\frac{\partial^2 f}{\partial y\,\partial z}-\frac{\partial^2 f}{\partial z\,\partial y}$`. Si las derivadas segundas son continuas, el orden no importa y la resta es 0. Las otras dos componentes son iguales.

</details>

<details>
<summary>La divergencia de un rotacional es cero</summary>

<p class="eq" data-tex>\partial_x(\partial_y a_z-\partial_z a_y)+\partial_y(\partial_z a_x-\partial_x a_z)+\partial_z(\partial_x a_y-\partial_y a_x)=0</p>

Cada derivada segunda aparece dos veces, con signos opuestos.

</details>

## 11. Experimenta con un campo

Arrastra la sonda. La rueda roja gira según el rotacional, y sobre el círculo naranja se calculan el flujo y la circulación (en 2D, el flujo se mide a través de la línea del círculo).

<div data-widget="po-campo"></div>

Comprueba estas ideas:

- Con «Cizalla», las flechas son rectas y aun así la rueda gira.
- Con «Remolino ideal», aleja el círculo del origen y después haz que lo rodee. Compara la circulación.
- Con «Silla», el flujo y la circulación son cero en cualquier posición.
