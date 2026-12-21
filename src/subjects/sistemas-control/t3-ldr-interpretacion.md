---
title: "Interpretación del lugar de las raíces: del plano al tiempo"
tipo: apunte
tema: "Tema 3 · Lugar de las raíces"
orden: 3192
resumen: "Qué significa cada zona del plano s y z (tiempo de establecimiento, de pico, sobreimpulso, estabilidad), cómo se leen las especificaciones sobre el LDR y cómo se calcula la ganancia que las cumple, con un ejemplo continuo y otro discreto."
keywords: [interpretación, lugar de las raíces, tiempo de establecimiento, tiempo de pico, sobreimpulso, amortiguamiento, plano s, plano z, sgrid, zgrid, ganancia, especificaciones]
---

Dibujado el LDR, el trabajo es **interpretarlo**: saber qué respuesta temporal corresponde a cada punto y, al revés, dónde hay que colocar el polo para cumplir una especificación.

## 1. Plano y tiempo

Para un par de polos dominantes, la posición en el plano determina la respuesta:

| Plano `$s$` (continuo) | Plano `$z$` (discreto) | Qué controla |
|---|---|---|
| Estabilidad: `$\operatorname{Re}[s]<0$` | `$\lvert z\rvert<1$` | Cruce del eje imaginario / de la circunferencia unidad |
| `$\operatorname{Re}[s]=-\sigma$` | `$\lvert z\rvert$` | **Tiempo de establecimiento**: `$t_s=\pi/\sigma$`; `$k_s=-\pi/\ln\lvert z\rvert$` |
| `$\operatorname{Im}[s]=\omega$` | fase `$\varphi=\angle z$` | **Pico y oscilación**: `$t_p=\pi/\omega$`, periodo `$2\pi/\omega$`; `$k_p=\pi/\varphi$`, `$k_d=2\pi/\varphi$` |
| Ángulo respecto al eje real | combinación de `$\lvert z\rvert$` y `$\varphi$` | **Sobreimpulso**: `$M_p=e^{-\pi\sigma/\omega}$`; `$M_p=\lvert z\rvert^{\pi/\varphi}$` |

(Se usa `$L(0{,}05)\approx-\pi$`.) De aquí salen las **curvas de especificación constante**, que se dibujan sobre el LDR:

- En `$s$`: una **recta vertical** es un `$t_s$` constante; una **recta horizontal**, un `$t_p$` constante; una **recta que sale del origen**, un `$M_p$` constante (porque depende de `$\sigma/\omega$`, la tangente del ángulo).
- En `$z$`: una **circunferencia** centrada en el origen es un `$k_s$` constante; una **recta que sale del origen**, una fase `$\varphi$` constante (un `$k_p$` o `$k_d$` fijos); una **espiral logarítmica**, un `$M_p$` constante.

En Matlab, `sgrid` y `zgrid` dibujan las rejillas de amortiguamiento y frecuencia natural, y se pueden añadir las rectas propias con `line`.

<div data-widget="p5-espec"></div>

## 2. Leer el LDR de una planta

Cada zona por donde pasa una rama indica un tipo de respuesta. Como ejemplo, el LDR de `$CA(s)=\dfrac{K}{s(s+2)}$`:

| Ganancia | Dónde están los polos | Respuesta |
|---|---|---|
| `$0<K<1$` | en el eje real, entre `$-2$` y `$0$` | sobreamortiguada: el polo dominante es el más cercano al origen |
| `$K=1$` | doble en `$s=-1$` | críticamente amortiguada |
| `$K>1$` | `$-1\pm j\sqrt{K-1}$`, en la recta vertical `$\operatorname{Re}=-1$` | **subamortiguada**: `$t_s=\pi$` s **constante**; al subir `$K$` disminuye `$t_p$` y aumenta `$M_p$` |

Es habitual que las preguntas sobre un LDR sean de este tipo, y en general se contestan así:

- **¿Es estable?** Mientras todas las ramas estén en el semiplano izquierdo (o dentro del círculo unidad). La estabilidad **se pierde** al cruzar el eje imaginario o la circunferencia: ahí está la ganancia crítica.
- **¿Qué pasa con la rapidez al subir `$K$`?** Si la rama se desplaza a la izquierda, `$t_s$` baja; si se mueve en vertical, `$t_s$` no cambia pero `$M_p$` sube; si se acerca al eje imaginario, la respuesta se vuelve oscilante y lenta.
- **¿Qué tipo de respuesta cerca de un punto de ruptura?** Antes del punto de dispersión, sobreamortiguada; en él, crítica; después, subamortiguada.
- **¿Respuesta casi instantánea con `$K$` muy alto?** Solo si los polos se alejan hacia la izquierda sin límite. Si hay asíntotas hacia el semiplano derecho o hacia el eje imaginario, subir mucho `$K$` desestabiliza o hace oscilar.

## 3. Ejemplo continuo: fijar `$t_s$` y `$M_p$`

### 3.1 De dónde salen las fórmulas

Un par de polos `$s=-\sigma\pm j\omega$` produce una respuesta oscilatoria cuya amplitud decae como `$e^{-\sigma t}$` (la «envolvente»):

- **`$t_s$`.** La respuesta se considera establecida cuando la envolvente baja del 5 %: `$e^{-\sigma t_s}=0{,}05$`, es decir, `$\sigma t_s=-\ln0{,}05=2{,}996$`. La aproximación `$L(0{,}05)\approx-\pi$` da `$t_s=\pi/\sigma$` (si el enunciado indica `$-3$`, se usa `$t_s=3/\sigma$`). **Solo importa la parte real:** cuanto más a la izquierda está el polo, más rápido se apaga.
- **`$t_p$`.** El primer máximo ocurre tras medio ciclo de la oscilación, `$\omega t_p=\pi$`, luego `$t_p=\pi/\omega$`. Solo importa la parte imaginaria.
- **`$M_p$`.** En ese instante la envolvente vale `$e^{-\sigma t_p}=e^{-\pi\sigma/\omega}$`, que es el sobreimpulso. Depende del cociente `$\sigma/\omega$`, es decir, del ángulo del polo con el eje real, no de su distancia al origen.

### 3.2 El ejemplo

`$CA(s)=\dfrac{K}{(s+1)(s+3)}$`. La ecuación característica es `$s^2+4s+3+K=0$`. La suma de las raíces vale `$-4$` sea cual sea `$K$` (regla de Grant), de modo que:

- Para `$K<1$` las raíces son reales y están entre `$-1$` y `$-3$`.
- En `$K=1$` son una raíz doble en `$s=-2$` (punto de dispersión).
- Para `$K>1$` son complejas, `$s=-2\pm j\sqrt{K-1}$`: la **parte real es `$-2$` para todo `$K$`** y solo crece la parte imaginaria. Las ramas suben y bajan por la recta vertical `$\operatorname{Re}=-2$`.

**a) ¿Qué `$t_s$` se obtiene para `$K>1$`?** Como la parte real no cambia, `$t_s=\pi/2=1{,}57$` s, constante: aumentar la ganancia no hace más rápido el sistema, solo más oscilatorio.

**b) ¿Qué ganancia da `$M_p=20\,\%$`?** Se despeja el cociente `$\sigma/\omega$` de `$M_p=e^{-\pi\sigma/\omega}$`: `$\omega=\dfrac{\pi\sigma}{\ln(1/M_p)}=\dfrac{2\pi}{\ln5}=3{,}904$`. El polo deseado es `$s_r=-2+3{,}904j$`, que está sobre el lugar (en `$\operatorname{Re}=-2$`). La condición modular da la ganancia en ese punto:

<p class="eq" data-tex>K=\lvert s_r+1\rvert\,\lvert s_r+3\rvert=\lvert-1+3{,}904j\rvert\,\lvert1+3{,}904j\rvert=16{,}24</p>

Con esa ganancia, `$t_p=\pi/\omega=0{,}805$` s y `$t_s=1{,}57$` s.

**c) ¿Se puede conseguir `$t_s=1$` s con un regulador proporcional?** Se necesita `$\sigma=\pi/1=3{,}14$`: polos con parte real `$-3{,}14$` o menor. Pero el lugar completo está sobre el eje real (entre `$-1$` y `$-3$`) o sobre la recta `$\operatorname{Re}=-2$`: **ninguna rama llega a `$-3{,}14$`**. Ninguna ganancia lo consigue, porque con un solo parámetro `$K$` solo se recorre una curva fija del plano.

### 3.3 Por qué un cero resuelve el problema

Para mover la curva hay que cambiar la cadena abierta, y la forma más sencilla es **añadir un cero** con un regulador PD, `$F=K_p(1+T_ds)$`, cuyo cero está en `$s=-1/T_d$`. Dos razones:

1. **Cada rama termina en un cero.** Un cero en el semiplano izquierdo atrae hacia sí una rama, que ya no puede subir por la vertical: se curva hacia la izquierda.
2. **Condición angular.** Un punto `$s_x$` está en el lugar si la suma de los ángulos de los ceros menos la de los polos hasta `$s_x$` vale `$-180^\circ$`. Con solo polos, a la izquierda de `$-2$` los dos ángulos (cada uno mayor de `$90^\circ$`) suman más de lo permitido y el punto no pertenece al lugar. El cero suma un ángulo positivo `$\varphi_c$` que **compensa el exceso**: al elegir su posición se elige por dónde pasa el lugar.

El simulador siguiente muestra la planta `$\dfrac{1}{(s+1)(s+3)}$` con regulador PD. La zona verde es la que cumple `$t_s\le1$` s (a la izquierda de la recta) y `$M_p\le20\,\%$` (dentro del ángulo). Con `$T_d=0$` (regulador P) el lugar no entra en ella; al aumentar `$T_d$` el cero se acerca desde la izquierda y el lugar se curva hasta atravesarla.

<div data-widget="ev34-ldr-cero" data-cfg='{"g":1,"den":[1,4,3],"sigma":3.1416,"zeta":0.456,"Kp0":16.24,"Td0":0,"Kpmax":80,"ext":{"x":24,"y":10},"tmax":3,"tsPedido":1,"atajos":[["Solo P con Mp = 20 % (K = 16,24)",{"Kp":16.24,"Td":0}],["PD que cumple (Kp = 44,5; Td = 0,051)",{"Kp":44.5,"Td":0.051}],["Cero lejano (Td = 0,01)",{"Kp":16.24,"Td":0.01}]]}'></div>

Con el cero situado según la condición angular (`$\varphi_c=20{,}6^\circ$`, cero en `$s=-19{,}5$`, `$T_d=0{,}051$` s) y la condición modular (`$K_p=44{,}5$`) el polo queda exactamente en `$s_r=-3{,}14+6{,}13j$`. La respuesta real tiene algo más de sobreimpulso que el 20 %, porque el cero del regulador también aparece en la FdeT de lazo cerrado (es una de las advertencias de la [sintonía por LDR](/subjects/sistemas-control/t4-pid-sintonia/)). El ejercicio 1 de los [ejemplos del evaluable](/subjects/sistemas-control/t34-evaluable/) aplica esta idea a un doble integrador.

## 4. Ejemplo discreto: no se pueden fijar `$k_s$` y `$k_d$` a la vez

`$CA(z)=\dfrac{K}{(z-1)(z-0{,}6)}$` con `$T=0{,}5$` s. En la zona subamortiguada, los polos tienen `$\operatorname{Re}=0{,}8$` y `$\lvert z\rvert^2=0{,}6+K$`.

- Con un `$k_s=20$` muestras (10 s), el módulo debe ser `$\lvert z\rvert=e^{-\pi/20}=0{,}8546$`. En el LDR: `$K=0{,}8546^2-0{,}6=0{,}130$` y la parte imaginaria es `$\sqrt{0{,}7304-0{,}64}=0{,}301$`.
- La fase resulta `$\varphi=\arctan(0{,}301/0{,}8)=20{,}6^\circ=0{,}36$` rad, es decir, un periodo de oscilación `$k_d=2\pi/\varphi=17{,}5$` muestras y un sobreimpulso `$M_p=0{,}8546^{\pi/0{,}36}\approx25\,\%$`.

Se obtiene `$k_d=17{,}5$` y `$M_p=25\,\%$` **sin poder elegirlos**: una vez fijado `$k_s$` queda determinado todo lo demás, porque el lugar es una sola curva. Además, esta planta no admite `$k_s<12{,}3$` (ya que `$\lvert z\rvert^2\ge0{,}6$` en la zona compleja).

Es la limitación de tener un solo parámetro libre `$K$`. Con un regulador con más parámetros (PI, PD, PID) se pueden fijar a la vez la rapidez y la oscilación.

## 5. En Matlab

```matlab
G = tf(1, [1 4 3]);              % K/((s+1)(s+3))
rlocus(G); sgrid;                % LDR con rejilla de amortiguamiento y frecuencia
[K, p] = rlocfind(G);            % haz clic en el punto elegido: devuelve K y los polos
line([-2 -2], [-4 4]);           % recta de ts constante (Re = -2)

BG = tf(1, [1 -1.6 0.6], 0.5);   % cadena abierta discreta con T = 0,5 s
rlocus(BG); zgrid;
```

## Resumen

- Re[s] ↔ `$t_s$`; Im[s] ↔ `$t_p$` y periodo; ángulo ↔ `$M_p$`. En `$z$`: módulo ↔ `$k_s$`; fase ↔ `$k_p$` y `$k_d$`.
- Especificación constante = curva fija sobre el plano; el objetivo es que el LDR **pase** por el punto donde se cortan.
- La ganancia se obtiene con la condición modular; la comprobación, con la angular.
- Si el LDR no pasa por el punto pedido, ningún `$K$` sirve: hace falta otro regulador.
