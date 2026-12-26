---
title: "Ejercicio 5: el PID más sencillo que mantiene el transitorio y anula el error"
tipo: ejercicio
tema: "Prepárate! (exámenes y ejercicios) · Evaluable temas 3 y 4"
orden: 7305
resumen: "Con la planta BG(z) = 0,0952/(z − 0,9048) y T = 50 ms, qué regulador PID (el más sencillo) deja el mismo régimen transitorio pero error nulo ante escalón: se cancela el polo de la planta con un PI y se obtienen Kp y Ti por Tustin."
keywords: [PID, PI, cancelación polo-cero, mismo transitorio, error nulo, Tustin, Truxal, discreto, ejercicio]
refs:
  - { doc: resumen-t34, pagina: 10, texto: "ejercicio 4 de Truxal: modelo igual a la planta, regulador PI" }
  - { doc: resumen-t34, pagina: 12, texto: "reguladores discretos PI, PD y PID" }
---

**Enunciado.** Una planta continua tiene el EQD `$BG(z)=\dfrac{0{,}0952}{z-0{,}9048}$` (m/s por V). Se pretende diseñar el **regulador PID más sencillo** que haga que el sistema de control de la planta, realimentado unitariamente, responda **con el mismo régimen transitorio que el de la planta, pero con error en régimen permanente nulo** ante escalón. Periodo de muestreo: 50 ms; aproximación trapezoidal de la integral (Tustin). La realimentación unitaria se consigue mediante un acondicionador software de la señal del sensor de velocidad.

a) Calcule la FdeT del regulador.
b) Calcule los parámetros de sintonía del PID `$(K_p,\,T_i,\,T_d)$`.

**Conceptos que intervienen.**

- *«Mismo transitorio».* La rapidez de un sistema de primer orden la determina su polo. Si el lazo cerrado debe responder como la planta, su polo debe seguir en `$z=0{,}9048$`: el regulador no debe moverlo, sino compensarlo.
- *«Error nulo».* Exige que el valor final de la salida sea igual al escalón, `$M(1)=1$`, y esto requiere un integrador en el regulador.
- *Por qué el PID más sencillo es un PI.* El integrador da el error nulo, y un cero cancela el polo de la planta para que el transitorio no cambie. La acción derivativa no es necesaria: la planta es de primer orden y no hay nada que anticipar.
- *Por qué `$T_i$` coincide con la constante de tiempo.* El cero del PI está en `$z=\dfrac{2T_i-T}{2T_i+T}$`; para cancelar el polo `$0{,}9048=e^{-T/\tau}$` hace falta `$T_i\approx\tau=0{,}5$ s.

*Dónde repasarlo:* [diseño directo por cancelación](/subjects/sistemas-control/t4-metodo-directo/), [ejercicios de Truxal](/subjects/sistemas-control/t4-truxal-ejercicios/) y [acciones P, I y D](/subjects/sistemas-control/t4-pid-acciones/).

**Compruebe sus resultados** antes de consultar la solución:

<div data-widget="ev34-comprobar" data-cfg='{"items":[{"etq":"Cero del regulador c","valor":0.9048,"tol":0.001},{"etq":"Kp","valor":0.9524,"tol":0.01},{"etq":"Tᵢ","valor":0.5,"tol":0.02,"unidad":"s"},{"etq":"T_d","valor":0,"tol":1}]}'></div>

**Exploración.** La curva naranja es la respuesta de la planta sola y la de color verde azulado la del lazo con el PI. Con la solución (`$K_p=0{,}952$`, `$T_i=0{,}5$` s) ambas tienen la misma constante de tiempo, pero el lazo cerrado termina en 1 exactamente. Al desviar `$T_i$` de `$0{,}5$` s el cero deja de cancelar el polo de la planta y la respuesta cambia de forma y de rapidez.

<div data-widget="ev34-pi" data-cfg='{"num":[0.0952],"den":[1,-0.9048],"T":0.05,"accion":"PI","Kp0":0.952,"Ti0":0.5,"rangoKp":[0.05,3,0.001],"rangoTi":[0.05,3,0.01],"tend":5,"referencia":true,"vista":{"x":0.9,"y":0,"R":0.25},"atajos":[["Solución (Kp = 0,952; Tᵢ = 0,5 s)",{"Kp":0.952,"Ti":0.5}],["Cero sin cancelar (Tᵢ = 1,5 s)",{"Kp":0.952,"Ti":1.5}],["Mayor ganancia (Kp = 2)",{"Kp":2,"Ti":0.5}]]}'></div>

<details>
<summary>Ver solución</summary>

**Interpretación del enunciado.** El régimen transitorio de la planta lo fija su polo `$p=0{,}9048=e^{-0{,}05/0{,}5}$`, es decir, una constante de tiempo de 0,5 s. «El mismo transitorio» significa que el modelo de lazo cerrado conserva ese polo; «error nulo» significa `$M(1)=1$`. Por tanto

<p class="eq" data-tex>M(z)=\frac{K_M}{z-0{,}9048},\qquad K_M=M(1)\,D_M(1)=1-0{,}9048=0{,}0952</p>

que coincide con la ganancia de la planta, porque esta ya tenía ganancia estática unitaria.

**(a) Truxal.** Se tiene `$D_M-N_M=z-0{,}9048-0{,}0952=z-1$`, de modo que

<p class="eq" data-tex>F(z)=\frac{N_M\,D_{BG}}{N_{BG}\,(D_M-N_M)}=\frac{0{,}0952\,(z-0{,}9048)}{0{,}0952\,(z-1)}=\frac{z-0{,}9048}{z-1}</p>

Es un **PI**: un integrador, que proporciona el error nulo, y un cero que cancela el polo de la planta. La acción derivativa no es necesaria, y por eso se trata del PID más sencillo posible. Con este `$F$`, `$F\,BG=\dfrac{0{,}0952}{z-1}$` y `$M=\dfrac{0{,}0952}{z-0{,}9048}$`, justamente el modelo pedido.

**(b) Parámetros.** Se identifica `$F(z)=K\,\dfrac{z-c}{z-1}$` con `$K=1$` y `$c=0{,}9048$`. Con [Tustin](/subjects/sistemas-control/t4-discretizacion/), `$c=\dfrac{2T_i-T}{2T_i+T}$` y `$K=K_p\,\dfrac{2T_i+T}{2T_i}$`, luego:

<p class="eq" data-tex>T_i=\frac{T(1+c)}{2(1-c)}=\frac{0{,}05\cdot1{,}9048}{2\cdot0{,}0952}=0{,}5002\text{ s}\qquad K_p=\frac{2T_i}{2T_i+T}\,K=\frac{1{,}0004}{1{,}0504}=0{,}9524\qquad T_d=0</p>

**Resultado: `$K_p=0{,}952$`, `$T_i\approx0{,}5$` s y `$T_d=0$`.** Obsérvese que `$T_i$` coincide con la constante de tiempo de la planta, `$\tau=0{,}5$` s: es la señal de que el cero del regulador cancela su polo.

**Ecuación en diferencias.** Con `$q_0=K_p\left(1+\dfrac{T}{2T_i}\right)=1$` y `$q_1=-K_p\left(1-\dfrac{T}{2T_i}\right)=-0{,}9048$`, resulta `$a[k]=a[k-1]+e[k]-0{,}9048\,e[k-1]$`.

</details>
