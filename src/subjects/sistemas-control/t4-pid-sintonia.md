---
title: "Sintonía del PID con el lugar de las raíces"
tipo: apunte
tema: "Tema 4 · Regulación PID"
orden: 4211
resumen: "Cómo calcular Kp, Ti y Td a partir de las especificaciones: polo dominante pedido, condición angular para colocar el cero, condición del módulo para la ganancia, y conversión a parámetros del PID en continuo y en discreto. Con un ejemplo completo en discreto."
keywords: [sintonía, PID, lugar de las raíces, condición angular, condición del módulo, polo dominante, cero del regulador, PI, PD, Ti, Td, Kp, especificaciones, colocación de polos]
---

La sintonía por el lugar de las raíces es el puente entre el tema 3 y el PID. La idea es la de siempre: las especificaciones fijan **dónde debe estar el polo dominante** de lazo cerrado; hay que lograr que el lugar de las raíces **pase por ese punto** y elegir la ganancia que coloca el polo justo ahí. La novedad es que ahora se puede **modificar el LDR** con el regulador.

## 1. Del enunciado al polo pedido

El polo dominante pedido se llama `$z_r$` (discreto) o `$s_r$` (continuo). Se calcula con las relaciones del tema 2:

| Continuo (`$w=s$`) | Discreto (`$w=z$`) |
|---|---|
| `$\sigma=\pi/t_s$` (con `$L(0{,}05)\approx-\pi$`) | `$k_s=t_s/T$`, `$\lvert z_r\rvert=e^{-\pi/k_s}$` |
| `$\omega=2\pi/T_{osc}$`, o `$\omega=\dfrac{\pi\sigma}{\ln(1/M_p)}$` si piden sobreimpulso | `$\varphi=2\pi/k_d=2\pi T/T_{osc}$`, o `$\lvert z_r\rvert^{\pi/\varphi}=M_p$` |
| `$s_r=-\sigma\pm j\omega$` | `$z_r=\lvert z_r\rvert\,e^{\pm j\varphi}$` |

Si no piden oscilación, el polo es real: `$s_r=-\pi/t_s$` o `$z_r=e^{-\pi/k_s}$`.

## 2. Las dos condiciones

Un punto `$w_r$` pertenece al lugar de las raíces directo si en él se cumple la **condición angular**; y la **condición del módulo** da la ganancia que coloca allí el polo. Si el lazo abierto es `$CA(w)=K\,g\,\dfrac{\prod(w-c_j)}{\prod(w-p_i)}$`, con `$g$` la ganancia de la planta en forma mónica:

<p class="eq" data-tex>\sum_j\angle(w_r-c_j)-\sum_i\angle(w_r-p_i)=(2q+1)\pi\qquad\qquad K=\frac{\prod_i\lvert w_r-p_i\rvert}{g\,\prod_j\lvert w_r-c_j\rvert}</p>

Los ángulos y las distancias se miden desde cada polo `$p_i$` y cada cero `$c_j$` hasta el punto `$w_r$`, incluidos los del regulador.

## 3. Elegir el regulador

1. **Prueba con P.** Calcula la condición angular en `$w_r$` con los polos y ceros de la planta. Si se cumple, la ganancia sale de la condición del módulo. Comprueba que el error en régimen permanente cumple lo pedido.
2. **Si el LDR no pasa por `$w_r$`**, hay que modificarlo con un cero:
   - **PI** si hace falta *error nulo* ante escalón en una planta de tipo 0 (añade un polo en el origen y un cero).
   - **PD** si basta con *mejorar la dinámica* (añade solo un cero), por ejemplo en una planta con integrador.
   - **PID** si hacen falta ambas cosas.
3. El cero `$c$` del regulador es la incógnita: se calcula con la condición angular.

## 4. Calcular el cero

Con los ángulos que ya aportan los polos y ceros de la planta y el polo del regulador (en `$0$` para el PI continuo, en `$1$` para el PI discreto, en `$0$` para el PD discreto), el cero debe aportar

<p class="eq" data-tex>\Phi=\pi+\sum\angle(w_r-p_i)-\sum\angle(w_r-c_j^{planta})\pmod{2\pi}</p>

y como el cero es real, `$\Phi$` es el ángulo del segmento que une `$c$` con `$w_r$`. Con `$\operatorname{Re}[w_r]$` e `$\operatorname{Im}[w_r]$`:

<p class="eq" data-tex>c=\operatorname{Re}[w_r]-\frac{\operatorname{Im}[w_r]}{\tan\Phi}</p>

Si `$\Phi$` sale fuera de `$(0,\pi)$` no existe un cero real que lo consiga con esa estructura (hay que cambiar de regulador). Después se calcula `$K$` con la condición del módulo *incluyendo la distancia al cero y al polo del regulador*.

## 5. De (K, c) a Kp, Ti y Td

| Regulador | Forma | Continuo | Discreto |
|---|---|---|---|
| PI | `$K\dfrac{w-c}{w-\gamma}$` | `$K_p=K$` y `$T_i=-1/c$` | `$T_i=\dfrac{T(1+c)}{2(1-c)}$`, `$K_p=\dfrac{2T_i}{2T_i+T}K$` |
| PD | `$K\,(w-c)$` en `$s$`; `$K\dfrac{z-c}{z}$` en `$z$` | `$K_p=-Kc$`, `$T_d=-1/c$` | `$T_d=\dfrac{cT}{1-c}$`, `$K_p=\dfrac{T}{T+T_d}K$` |

(`$\gamma=0$` en `$s$` y `$\gamma=1$` en `$z$`. Las columnas en `$z$` vienen de la [discretización del PID](/subjects/sistemas-control/t4-discretizacion/).) Los valores salen de comparar `$F$` con las formas de la [página de acciones](/subjects/sistemas-control/t4-pid-acciones/).

Dos observaciones de sentido común que ahorran errores:

- En **continuo**, un PI exige `$c<0$` y un PD también: un cero en el semiplano derecho daría `$T_i<0$` o `$T_d<0$`.
- En **discreto**, `$c$` debe estar en `$(-1,1)$` para que `$T_i$` y `$T_d$` sean positivos y finitos.

## 6. Ejemplo completo: PI discreto

Planta `$G(s)=\dfrac{2}{0{,}3\,s+1}$` con `$T=60$` ms. El equivalente discreto es `$BG(z)=\dfrac{b}{z-a}$` con `$a=e^{-0{,}06/0{,}3}=0{,}8187$` y `$b=2\,(1-a)=0{,}3625$`. Se pide error nulo ante escalón, `$t_s=1{,}2$` s y periodo de oscilación de 0,9 s.

**1. Polo pedido.** `$k_s=1{,}2/0{,}06=20$` y `$k_d=0{,}9/0{,}06=15$`:

<p class="eq" data-tex>\lvert z_r\rvert=e^{-\pi/20}=0{,}8546\qquad\varphi=\frac{2\pi}{15}=24^\circ\qquad z_r=0{,}7807+0{,}3476\,j</p>

**2. Estructura.** Error nulo con una planta de tipo 0: hace falta **PI**. El lazo abierto tendrá polos en `$a=0{,}8187$` (planta) y en `$1$` (regulador), y un cero `$c$` por determinar.

**3. Condición angular.** Ángulos de `$z_r$` respecto a los polos: `$\angle(z_r-0{,}8187)=96{,}2^\circ$` y `$\angle(z_r-1)=122{,}2^\circ$`. El cero debe aportar `$\Phi=96{,}2^\circ+122{,}2^\circ-180^\circ=38{,}5^\circ$`:

<p class="eq" data-tex>c=0{,}7807-\frac{0{,}3476}{\tan38{,}5^\circ}=0{,}3434</p>

**4. Condición del módulo.** Distancias a `$z_r$`: 0,3497 (al polo 0,8187), 0,4110 (al polo 1) y 0,5587 (al cero):

<p class="eq" data-tex>K=\frac{0{,}3497\cdot0{,}4110}{0{,}3625\cdot0{,}5587}=0{,}7095\qquad F(z)=0{,}7095\,\frac{z-0{,}3434}{z-1}</p>

**5. Parámetros del PID.**

<p class="eq" data-tex>T_i=\frac{0{,}06\,(1+0{,}3434)}{2\,(1-0{,}3434)}=0{,}0614\text{ s}\qquad K_p=\frac{2\cdot0{,}0614}{2\cdot0{,}0614+0{,}06}\,0{,}7095=0{,}4766</p>

Los coeficientes de programación son directamente `$q_0=K=0{,}7095$` y `$q_1=-Kc=-0{,}2437$`: `$a[k]=a[k-1]+0{,}7095\,e[k]-0{,}2437\,e[k-1]$`.

**6. Verificación.** Los polos de lazo cerrado salen exactamente en `$0{,}7807\pm0{,}3476\,j$`. Simulando, `$c(\infty)=1$` (error nulo), pero el sobreimpulso es del **34 %** y el establecimiento de 1,02 s, no 1,2 s: el motivo es el **cero del regulador** (`$z=0{,}34$`), que aparece en `$M(z)$`, no se cancela y empuja la respuesta hacia arriba. Es habitual: la condición angular garantiza dónde están los polos, no cómo se comporta la salida. Si el sobreimpulso real es demasiado alto, se pide un polo algo más amortiguado.

## 7. Herramienta

<div data-widget="pid-sintonia"></div>

El **punto rojo** es el polo pedido. Qué mirar:

- Con **P** en una planta de primer orden, ¿pasa el LDR por el punto? (Spoiler: casi nunca, el residuo lo dice.) Cambia a **PI** y verás cómo la rama se curva hasta pasar por él.
- Marca *colocar el cero a mano* y muévelo: la ganancia sale de la condición del módulo, pero el LDR ya no pasa por `$z_r$` y la respuesta real se aleja de lo que pediste.
- Compara el `tₛ` y el `Mₚ` **medidos** con los pedidos: casi siempre sale más sobreimpulso del esperado por el cero.
- Pon una planta **con integrador** y regulador **PD** para ver cómo un cero bien colocado mejora la dinámica sin tocar el tipo.

## Resumen

1. Especificaciones → polo pedido `$w_r$`.
2. Probar P; si no, PI / PD / PID.
3. Condición angular → posición del cero `$c$`.
4. Condición del módulo → ganancia `$K$`.
5. Tabla de conversión → `$K_p$`, `$T_i$`, `$T_d$` (o `$q_0,q_1,q_2$`).
6. **Verificar siempre** por simulación: el cero modifica el sobreimpulso.
