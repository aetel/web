---
title: "Ejercicio 3: Truxal con un retardo en la planta"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7303
resumen: "Regulador discreto por el método directo para una planta con un retardo, con error nulo y tiempo de establecimiento de 3,3 s: modelo con retardo añadido, FdeT del regulador y ecuación en diferencias."
keywords: [Truxal, retardo, causalidad, tiempo de establecimiento, error nulo, ecuación en diferencias, ejercicio]
refs:
  - { doc: resumen-t34, pagina: 8, texto: "obtención del controlador y elección del modelo M(z)" }
  - { doc: resumen-t34, pagina: 9, texto: "causalidad y retardos añadidos al modelo" }
---

**Enunciado.** Una planta continua tiene un equivalente discreto (EQD) simplificado a `$BG(z)=\dfrac{0{,}1904}{z\,(z-0{,}9048)}$` (rpm/V). Se pretende diseñar por el método directo de Truxal un regulador discreto que haga que el sistema de control, realimentado unitariamente, responda con **error nulo ante escalón** y un **tiempo de establecimiento de 3,3 s**. Periodo de muestreo: 100 ms. Se utilizará la aproximación `$L(0{,}05)\approx-\pi$`. La realimentación unitaria se consigue mediante un acondicionador software de la señal del sensor de velocidad.

a) Calcule la FdeT del regulador.
b) Obtenga la ecuación en diferencias del regulador.

**Conceptos que intervienen.**

- *Retardo de la planta.* En `$BG(z)=\dfrac{0{,}1904}{z\,(z-0{,}9048)}$` hay dos polos y ningún cero, de modo que la salida tarda al menos dos muestras en reaccionar a la entrada. Ningún regulador causal puede conseguir un lazo cerrado más rápido que eso.
- *Por qué se añade un polo en `$z=0$` al modelo.* Un modelo de primer orden tiene retardo 1, menos que la planta; el regulador resultante necesitaría información futura. Un polo en el origen equivale a un retardo de una muestra y hace el modelo realizable.
- *Por qué se resta una muestra a `$k_s$`.* Ese retardo añadido consume una muestra del tiempo de establecimiento pedido; la dinámica del polo real debe ocupar las restantes (`$k_s'=k_s-1$`).
- *Qué es la cancelación.* El regulador contiene el polo de la planta como cero (`$z-0{,}9048$`) y su retardo como polo en el origen, de modo que desaparecen del lazo cerrado.

*Dónde repasarlo:* [método de Truxal](/subjects/sistemas-control/t4-truxal/) (sección 3, causalidad), [diseño directo](/subjects/sistemas-control/t4-metodo-directo/) y [ejercicios de Truxal](/subjects/sistemas-control/t4-truxal-ejercicios/).

**Compruebe sus resultados** antes de consultar la solución:

<div data-widget="ev34-comprobar" data-cfg='{"items":[{"etq":"Polo del modelo p","valor":0.9065,"tol":0.001},{"etq":"Constante K_M del modelo","valor":0.0935,"tol":0.01},{"etq":"Ganancia del regulador (coeficiente de z² en el numerador)","valor":0.4911,"tol":0.005},{"etq":"Coeficiente de a[k−2] en la ecuación en diferencias","valor":0.0935,"tol":0.01}]}'></div>

**Exploración.** La herramienta calcula el regulador de Truxal para esta planta. Con la casilla de retardos desmarcada se obtiene un regulador no realizable (anticausal), que ilustra por qué es necesario añadir un polo en `$z=0$` al modelo. El selector de convenio permite ver cómo cambian `$p$` y `$F(z)$` según se descuente o no el retardo añadido del tiempo pedido.

<div data-widget="ev34-truxal" data-cfg='{"num":[0.1904],"den":[1,-0.9048,0],"T":0.1,"ks0":33,"erp":0}'></div>

<details>
<summary>Ver solución</summary>

**Causalidad.** El retardo entrada-salida de la planta es `$\deg D_{BG}-\deg N_{BG}=2-0=2$`. Un modelo de primer orden `$M=\dfrac{K_M}{z-p}$` solo tiene retardo 1, y con él el regulador sería no causal. Hay que **añadir un retardo** al modelo (un polo en `$z=0$`): `$D_M=z\,(z-p)$`, que ya tiene retardo 2.

**Dinámica.** `$k_s=\dfrac{3{,}3}{0{,}1}=33$` muestras. Como el polo añadido en `$z=0$` consume una muestra, el polo `$p$` se diseña para `$k_s'=33-1=32$`:

<p class="eq" data-tex>p=e^{-\pi/k_s'}=e^{-\pi/32}=0{,}9065</p>

**Estática.** Error nulo ante escalón implica `$M(1)=1$`, luego `$K_M=D_M(1)=1\cdot(1-0{,}9065)=0{,}0935$`:

<p class="eq" data-tex>M(z)=\frac{0{,}0935}{z\,(z-0{,}9065)}</p>

**Regulador.** Se calcula `$D_M-N_M=z^2-0{,}9065z-0{,}0935=(z-1)(z+0{,}0935)$`, donde aparece espontáneamente el integrador `$z-1$`. Con `$N_{BG}=0{,}1904$` y `$D_{BG}=z(z-0{,}9048)$`:

<p class="eq" data-tex>F(z)=\frac{N_M\,D_{BG}}{N_{BG}\,(D_M-N_M)}=\frac{0{,}0935\;z\,(z-0{,}9048)}{0{,}1904\,(z-1)(z+0{,}0935)}=0{,}4911\,\frac{z\,(z-0{,}9048)}{(z-1)(z+0{,}0935)}</p>

**(a)** La FdeT del regulador es

<p class="eq" data-tex>F(z)=\frac{0{,}4911\,z^2-0{,}4444\,z}{z^2-0{,}9065\,z-0{,}0935}</p>

**(b)** Dividiendo numerador y denominador por `$z^2$` y despejando `$a[k]$`:

<p class="eq" data-tex>a[k]=0{,}9065\,a[k-1]+0{,}0935\,a[k-2]+0{,}4911\,e[k]-0{,}4444\,e[k-1]</p>

**Comprobación.** El cero `$z=0$` del regulador compensa el retardo de la planta y el factor `$z-0{,}9048$` cancela su polo; en lazo cerrado queda únicamente `$M(z)$`. Al simular, la salida termina en 1 y entra definitivamente en la banda del 5 % en la muestra 32, es decir, a los 3,2 s.

**Nota sobre el convenio.** Si no se descuenta el retardo añadido del tiempo pedido, se emplea `$k_s=33$` y `$p=e^{-\pi/33}=0{,}9092$`; el resultado cambia en la tercera cifra y el tiempo medido en simulación es de 3,3 s. Conviene indicar en la respuesta qué convenio se ha utilizado.

</details>
