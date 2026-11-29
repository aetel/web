---
title: "Práctica 3: del tipo del sistema al error (estudio asistido)"
asignatura: sistemas-control
tipo: ejercicio
tema: "Laboratorio · Práctica 3"
orden: 171
resumen: "Guía paso a paso de la práctica 3: qué es el error en régimen permanente, de dónde salen las fórmulas, qué es el tipo de un sistema y cómo se aplican con escalón, rampa y perturbación. Con simuladores."
keywords: [práctica 3, régimen permanente, error en régimen permanente, tipo de un sistema, constante de error, Kp, Kv, escalón, rampa, perturbación, superposición, ganancia estática, regulador integral, Simulink]
---

Esta página no se limita a dar las fórmulas de la práctica 3: explica **de dónde salen**, para que no parezcan magia. La resolución con todos los números está en la [resolución de la práctica 3](/subjects/sistemas-control/practica_3_regimen_permanente/).

**Al terminar sabrás:**

1. Definir el **error en régimen permanente** y calcularlo sin resolver la ecuación diferencial.
2. Decir el **tipo** de un sistema mirando su cadena abierta, y qué constante de error (`$K_p$`, `$K_v$`) le toca.
3. Calcular salida, error y pendiente ante **escalón, rampa y perturbación**, aplicando superposición.
4. Explicar por qué un **integrador** anula el error ante escalón y por qué subir la ganancia nunca lo hace cero en tipo 0.
5. Interpretar «error infinito» en una simulación.

## 0. La práctica en un mapa

| Apartados | Sistema | Qué haces | Qué debes concluir |
|---|---|---|---|
| 3.1 | Motor `$3/(0{,}5s+1)$`, regulador `$K=1$` | Escalón y rampa con perturbación | Tipo 0: error finito ante escalón, infinito ante rampa |
| 3.2 | Mismo motor, `$K=2{,}33$` | Mismas entradas | Más ganancia reduce el error, pero no lo anula |
| 3.3 | Discreto con regulador integral | Mismas entradas | Tipo 1: error nulo ante escalón y finito ante rampa |

## 1. Qué es el error en régimen permanente

En un lazo con sensor `$H$`, la señal del sumador es `$e=r-v$` (con `$H=1$`, `$v=c$` y `$e=r-c$`). **Régimen permanente** es lo que queda cuando las exponenciales del transitorio se han apagado: se mide cuando `$t$` es mayor que el tiempo de establecimiento.

<div data-widget="figura" data-fig='{"tipo":"bloques","alto":280,"F":"KF","G":"KG\n0.05s + 1","H":"KH","capF":"F(s)","capG":"Sistema motorizado\nG(s)","capH":"H(s)","pert":"p(t)","senales":true,"displayError":true,"tituloEntrada":"Velocidad angular\ndeseada (rad/s)","tituloSalida":"Velocidad angular\ncontrolada (rad/s)"}'></div>

**Un dato clave:** no hace falta conocer la respuesta completa. El **teorema del valor final** da el valor al que tiende `$e(t)$` directamente desde `$E(s)$`:

<p class="eq" data-tex>e_{rp}=\lim_{t\to\infty}e(t)=\lim_{s\to0}s\,E(s)\qquad\text{con}\qquad E(s)=\frac{R(s)}{1+CA(s)}</p>

donde `$CA(s)=F(s)\,G(s)\,H(s)$` es la **cadena abierta**. Esa es toda la teoría: el resto es sustituir la entrada.

## 2. De dónde salen las fórmulas (sin magia)

**Escalón de amplitud `$R$`:** `$R(s)=R/s$`.

<p class="eq" data-tex>e_{rp}=\lim_{s\to0}s\,\frac{R/s}{1+CA(s)}=\frac{R}{1+CA(0)}=\frac{R}{1+K_p}</p>

**Rampa de pendiente `$S$`:** `$R(s)=S/s^2$`.

<p class="eq" data-tex>e_{rp}=\lim_{s\to0}s\,\frac{S/s^2}{1+CA(s)}=\lim_{s\to0}\frac{S}{s+s\,CA(s)}=\frac{S}{K_v}\qquad K_v=\lim_{s\to0}s\,CA(s)</p>

**Perturbación escalón `$P$`** que entra en la salida de la planta: se analiza con `$r=0$` y la perturbación vale `$P/s$`; el error resulta `$P/(1+CA(0))$`: tiene la **misma forma** que la de la referencia.

**Superposición:** el sistema es lineal, así que el error total es la suma de lo que produce cada entrada por separado.

## 3. El tipo del sistema

El **tipo** es el número de polos de la cadena abierta en `$s=0$` (en discreto, en `$z=1$`), es decir, de integradores. Decide qué pasa con `$CA(0)$` y `$s\,CA(s)$`:

| Tipo | `$CA(s)$` cerca de `$s=0$` | Error ante escalón | Error ante rampa |
|---|---|---|---|
| 0 | `$K_p$` (finito) | `$R/(1+K_p)$` | ∞ |
| 1 | `$\infty$` (un integrador) | 0 | `$S/K_v$` |
| 2 | `$\infty$` mayor | 0 | 0 |

Se lee así: en tipo 1, `$CA(0)=\infty$` y el error ante escalón es `$R/(1+\infty)=0$`; en tipo 0 ante rampa el denominador `$s+s\,CA(s)\to0$` y el error es `$S/0=\infty$`.

<div data-widget="p3-superposicion"></div>

## 4. Parte A: motor con regulador proporcional (K = 1)

`$CA(s)=\dfrac{3K}{0{,}5s+1}$`, `$K_p=3K$`. Con `$K=1$`:

- Escalón `$R=4$`: `$e=4/(1+3)=1$`, `$c=3$`.
- Perturbación `$P=1$`: error extra `$1/(1+3)=0{,}25$`. Total `$e=1{,}25$`, `$c=2{,}75$`.
- Rampa `$S=1$`: error ∞; la salida crece con pendiente `$\dfrac{3}{1+3}\cdot1=0{,}75$`.

**Qué debes concluir.** Con tipo 0, el error ante escalón es finito y proporcional a la amplitud (el 25 % de R), y la perturbación lo empeora.

## 5. Parte B: más ganancia (K = 2,33)

`$K_p=6{,}99$`: el error ante escalón cae a `$4/7{,}99=0{,}50$` y con perturbación a `$0{,}625$`. La pendiente de la salida sube a 0,875.

**Qué debes concluir.** Subir K ayuda, pero `$R/(1+3K)$` no se anula nunca. **No hay ganancia finita que anule el error en tipo 0**: hay que cambiar el tipo.

## 6. Parte C: discreto con regulador integral

El regulador `$F(z)=0{,}03333/(z-1)$` añade un polo en `$z=1$`: el sistema es de **tipo 1**. Ante escalón, error 0 también con perturbación. Ante rampa, `$K_v=\dfrac{0{,}03333\cdot 3}{0{,}05}=2$`, `$e=S/K_v=0{,}5$`. (El factor 3 es la ganancia estática del motor muestreado, `$BG(1)$`, y `$T$` divide: es lo que cambia al pasar a z.)

**Qué debes concluir.** El integrador anula el error ante escalón y hace finito el de la rampa, a costa de un transitorio mucho más lento (`$t_s\approx3{,}6$ s` frente a 0,4 s) y con sobreimpulso (`$M_p\approx21$ %`).

Reproduce las tres partes en el simulador (cambia el sistema, la ganancia y las entradas):

<div data-widget="p3-rp-tablas"></div>

## 7. Qué es el «infinito» en la simulación

Ante rampa en un sistema tipo 0, el error crece sin límite. En el simulador solo ves el valor a un tiempo finito (`$t=10$` s): si alargas la simulación, crece. Lo que **sí** es finito es la **pendiente de la salida**: `$S_c=\dfrac{K_p}{1+K_p}S$`. La diferencia de pendientes con la entrada es lo que hace crecer el error.

## 8. Resumen: qué se calcula y para qué

| Qué quieres | Fórmula | Cuándo vale |
|---|---|---|
| Error ante escalón (tipo 0) | `$R/(1+K_p)$` | `$K_p=CA(0)$` |
| Error ante rampa (tipo 1) | `$S/K_v$` | `$K_v=\lim s\,CA(s)$` |
| Efecto de una perturbación escalón | `$P/(1+K_p)$` (tipo 0), 0 (con integrador antes) | entra en la salida de la planta |
| Salida | `$c=r-e$` | `$H=1$` |
| Pendiente de la salida ante rampa (tipo 0) | `$\dfrac{K_p}{1+K_p}S$` | realimentación unitaria |

## 9. Errores típicos, para no caer

- **Tipo 0 con rampa: «el error es S/(1+K)».** No: es infinito.
- **Olvidar la perturbación.** Resta a la salida y suma al error; solo la rechaza un integrador.
- **Confundir error y salida.** `$c=r-e$`, no al revés.
- **Unidades.** KF en mV/rpm y KG en rpm/V no se multiplican sin convertir.
- **Creer que K grande da error nulo en tipo 0.** Da error pequeño.

## 10. Comprueba lo que has aprendido

Pasa ahora a la [guía de la prueba](/subjects/sistemas-control/p3-prueba-tipo/) para ver los tipos de pregunta y sus trampas, y practica en su [test](/subjects/sistemas-control/p3-prueba-tipo-test/).
