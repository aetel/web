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
| `$K>1$` | `$-1\pm j\sqrt{K-1}$`, en la recta vertical `$\operatorname{Re}=-1$` | **subamortiguada**: `$t_s=\pi$ s` **constante**; al subir `$K$` disminuye `$t_p$` y aumenta `$M_p$` |

Es habitual que las preguntas sobre un LDR sean de este tipo, y en general se contestan así:

- **¿Es estable?** Mientras todas las ramas estén en el semiplano izquierdo (o dentro del círculo unidad). La estabilidad **se pierde** al cruzar el eje imaginario o la circunferencia: ahí está la ganancia crítica.
- **¿Qué pasa con la rapidez al subir `$K$`?** Si la rama se desplaza a la izquierda, `$t_s$` baja; si se mueve en vertical, `$t_s$` no cambia pero `$M_p$` sube; si se acerca al eje imaginario, la respuesta se vuelve oscilante y lenta.
- **¿Qué tipo de respuesta cerca de un punto de ruptura?** Antes del punto de dispersión, sobreamortiguada; en él, crítica; después, subamortiguada.
- **¿Respuesta casi instantánea con `$K$` muy alto?** Solo si los polos se alejan hacia la izquierda sin límite. Si hay asíntotas hacia el semiplano derecho o hacia el eje imaginario, subir mucho `$K$` desestabiliza o hace oscilar.

## 3. Ejemplo continuo: fijar `$t_s$` y `$M_p$`

`$CA(s)=\dfrac{K}{(s+1)(s+3)}$`. Los polos salen en el eje real, se juntan en `$s=-2$` (con `$K=1$`) y a partir de ahí suben y bajan por la recta `$\operatorname{Re}=-2$`.

**a) ¿Qué `$t_s$` se obtiene para `$K>1$`?** La parte real es `$-2$` siempre: `$t_s=\pi/2=1{,}57$ s`, constante.

**b) ¿Qué ganancia da `$M_p=20\,\%$`?** El polo debe estar en la recta de `$M_p=0{,}2$` que corta a `$\operatorname{Re}=-2$`: `$\omega=\dfrac{\pi\sigma}{\ln(1/M_p)}=\dfrac{2\pi}{\ln5}=3{,}904$`, luego `$s_r=-2+3{,}904j$`. Se comprueba que está en el lugar (la condición angular da `$-180^\circ$`) y la condición modular da

<p class="eq" data-tex>K=\lvert s_r+1\rvert\,\lvert s_r+3\rvert=\lvert-1+3{,}904j\rvert\,\lvert1+3{,}904j\rvert=16{,}24</p>

Con esa ganancia, `$t_p=\pi/\omega=0{,}805$ s` y `$t_s=1{,}57$ s`.

**c) ¿Se puede conseguir `$t_s=1$ s` con un regulador proporcional?** Haría falta `$\sigma=\pi$`, es decir, polos en `$\operatorname{Re}=-3{,}14$`, y ninguna rama pasa por ahí (el LDR está en `$-2$`). **No hay ganancia que lo consiga.** Ese es el motivo de introducir reguladores con ceros (PI, PD, PID), que modifican el LDR: es el tema de la [sintonía por LDR](/subjects/sistemas-control/t4-pid-sintonia/).

## 4. Ejemplo discreto: no se pueden fijar `$k_s$` y `$k_d$` a la vez

`$CA(z)=\dfrac{K}{(z-1)(z-0{,}6)}$` con `$T=0{,}5$ s`. En la zona subamortiguada, los polos tienen `$\operatorname{Re}=0{,}8$` y `$\lvert z\rvert^2=0{,}6+K$`.

- Con un `$k_s=20$` muestras (10 s), el módulo debe ser `$\lvert z\rvert=e^{-\pi/20}=0{,}8546$`. En el LDR: `$K=0{,}8546^2-0{,}6=0{,}130$` y la parte imaginaria es `$\sqrt{0{,}7304-0{,}64}=0{,}301$`.
- La fase resulta `$\varphi=\arctan(0{,}301/0{,}8)=20{,}6^\circ=0{,}36$ rad`, es decir, un periodo de oscilación `$k_d=2\pi/\varphi=17{,}5$ muestras` y un sobreimpulso `$M_p=0{,}8546^{\pi/0{,}36}\approx25\,\%$`.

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
