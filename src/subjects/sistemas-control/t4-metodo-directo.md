---
title: "Diseño directo: cancelar polos y ceros de la planta"
tipo: apunte
tema: "Tema 4 · Diseño de controladores"
orden: 4201
resumen: "La idea del método directo: partir del comportamiento deseado, obtener el modelo que lo produce y despejar el regulador. Se ve primero con la cancelación polo-cero en lazo abierto, en continuo y en discreto, y se justifica por qué no basta."
keywords: [método directo, cancelación polo-cero, lazo abierto, regulador, constante de tiempo, equivalente discreto, ecuación en diferencias, implementación analógica, amplificador operacional]
---

## 1. El problema inverso

En los temas anteriores se partía de un sistema `$M$` y se calculaba su respuesta. El **método directo** hace lo contrario:

1. Se escribe el **comportamiento deseado** (por ejemplo, «constante de tiempo de 0,5 s y sin error en régimen permanente»).
2. Se busca el **modelo de lazo cerrado** `$M(w)$` cuyos polos y ganancia producen ese comportamiento.
3. Se **despeja** el regulador `$F(w)$` de la relación entre `$M$`, la planta y la estructura del lazo.
4. Se **implementa** `$F$`: con amplificadores operacionales si es continuo, o como una ecuación en diferencias en un programa si es discreto.

El paso 3 es lo que cambia según el esquema. Esta página usa el esquema más sencillo, **sin realimentación**, para ver la mecánica. La página siguiente, [Método de Truxal](/subjects/sistemas-control/t4-truxal/), lo hace con realimentación, que es lo que se usa en la práctica.

## 2. Cancelación polo-cero en lazo abierto (caso continuo)

Sea una planta de primer orden y se quiere que la salida responda como un sistema más lento y con ganancia estática 1:

<p class="eq" data-tex>G(s)=\frac{N_G}{D_G}=\frac{4}{0{,}2\,s+1},\qquad \text{modelo deseado: } CA(s)=\frac{1}{0{,}5\,s+1}</p>

En el esquema `$R \to F \to G \to C$` la salida cumple `$C = F\,G\,R$`. Para que `$C/R$` sea el modelo deseado hay que elegir

<p class="eq" data-tex>F(s)=\frac{N_{CA}\,D_G}{D_{CA}\,N_G}=\frac{1}{0{,}5s+1}\cdot\frac{0{,}2s+1}{4}=0{,}25\,\frac{0{,}2s+1}{0{,}5s+1}</p>

El numerador de `$F$` **contiene el denominador de la planta**, así que su polo `$s=-5$` queda cancelado por el cero del regulador, y lo que queda es solo el polo del modelo. Por eso se llama *cancelación polo-cero*. Con ese `$F$`, `$C/R=1/(0{,}5s+1)$` exactamente (si la planta es la que has modelado).

**Implementación analógica.** Un amplificador inversor con una red RC en la realimentación y otra en la entrada realiza justo esa forma:

<p class="eq" data-tex>F(s)=-\frac{R_2}{R_1}\,\frac{sC_1R_1+1}{sC_2R_2+1}</p>

Basta igualar: `$R_1C_1=0{,}2$` s (cero), `$R_2C_2=0{,}5$` s (polo) y `$R_2/R_1=0{,}25$` (ganancia). Por ejemplo, `$C_1=10\,\mu$`F y `$R_1=20\,\mathrm{k}\Omega$`; `$R_2=5\,\mathrm{k}\Omega$` y `$C_2=100\,\mu$`F. El signo menos del inversor se compensa con otra etapa inversora o con el signo de la realimentación del sistema.

## 3. El mismo diseño en discreto

Con el equivalente discreto de la planta (ZOH y periodo `$T=50$` ms):

Si el regulador se parte de un `$F(s)$` continuo, mira [Discretización del PID](/subjects/sistemas-control/t4-discretizacion/).

<p class="eq" data-tex>B_0G(z)=\frac{b}{z-a},\qquad a=e^{-T/\tau}=e^{-0{,}25}=0{,}7788,\quad b=4\,(1-a)=0{,}8848</p>

El modelo deseado, con la misma constante de tiempo de 0,5 s, tiene el polo `$p_M=e^{-T/0{,}5}=0{,}9048$` y, para ganancia estática 1, `$K_M=1-p_M=0{,}0952$`:

<p class="eq" data-tex>CA(z)=\frac{0{,}0952}{z-0{,}9048}\;\Rightarrow\; F(z)=\frac{N_{CA}D_{BG}}{D_{CA}N_{BG}}=\frac{0{,}0952}{0{,}8848}\,\frac{z-0{,}7788}{z-0{,}9048}=0{,}1076\,\frac{1-0{,}7788\,z^{-1}}{1-0{,}9048\,z^{-1}}</p>

Una expresión en `$z^{-1}$` es directamente una **ecuación en diferencias**: `$A(z)(1-0{,}9048z^{-1}) = 0{,}1076\,R(z)(1-0{,}7788z^{-1})$` equivale a

```c
/* cada T = 50 ms */
a[k] = 0.9048*a[k-1] + 0.1076*r[k] - 0.0838*r[k-1];
```

Ese es todo el regulador: dos multiplicaciones por muestra más una resta, y se programa en cuatro líneas. Cambiar el comportamiento deseado solo exige recalcular tres números, y esa **flexibilidad** es la gran ventaja del control digital frente a los circuitos analógicos.

## 4. Por qué no basta (y qué se hace en realidad)

La cancelación en lazo abierto tiene tres defectos serios:

- **Sin realimentación no se corrige nada.** Si la ganancia real de la planta es un 10 % distinta de la modelada, la salida final es un 10 % distinta de la deseada. Una perturbación constante se traslada íntegra a la salida.
- **La cancelación solo es exacta si el modelo es exacto.** Una cancelación imperfecta deja un par polo-cero muy próximos que produce un transitorio lento y de poca amplitud.
- **No se pueden cancelar polos o ceros inestables** (fuera del semiplano izquierdo en `$s$` o del círculo unidad en `$z$`): una cancelación imperfecta deja un modo inestable que crece sin límite, aunque en el diagrama de bloques parezca cancelado.

La solución es **cerrar el lazo** y repetir el mismo razonamiento sobre el sistema realimentado: ese es el método de **Truxal**, donde la parte «anular el error» la hace automáticamente un integrador que aparece en el regulador.

## Resumen

- Método directo: especificaciones → modelo `$M$` → despejar `$F$` → implementar.
- En lazo abierto: `$F = N_{M}D_G/(D_M N_G)$`; el regulador contiene la **inversa** de la planta.
- En discreto, un `$F(z)$` en potencias de `$z^{-1}$` es directamente la ecuación en diferencias que se programa.
- Solo es válido con plantas cuyos polos y ceros sean estables y con un modelo muy preciso; por eso se pasa a lazo cerrado.
