---
title: "Hoja de fórmulas del tema 4"
tipo: apunte
tema: "Tema 4 · Diseño de controladores"
orden: 4221
resumen: "Todas las fórmulas del diseño directo y del PID en una sola página, con una nota de cuándo se usa cada una y los errores que más se repiten."
keywords: [fórmulas, resumen, Truxal, PID, q0, q1, q2, condición angular, condición del módulo, tabla, examen]
---

## Del enunciado al modelo

| Quiero… | Fórmula |
|---|---|
| Polo real, discreto | `$p=e^{-\pi/k_s}$` con `$k_s=t_s/T$` |
| Polos complejos, discreto | `$\varphi=\pi/k_p$`, `$\lvert p\rvert=M_p^{1/k_p}$`; equivale a `$\varphi=2\pi/k_d$` si se pide el periodo (`$k_d=T_{osc}/T$`) |
| Polos, continuo | `$\sigma=\pi/t_s$`; `$\omega=\pi/t_p$` o `$2\pi/T_{osc}$` o `$\pi\sigma/\ln(1/M_p)$` |
| Ganancia de `$M$` ante escalón | `$M(1)=\dfrac{1-e_{rp}}{H(1)}$` |
| Error ante escalón (tipo 0) | `$e_{rp}=\dfrac{1}{1+K_0}$` |

## Truxal

| | |
|---|---|
| Regulador, `$H=1$` | `$F=\dfrac{N_M\,D_{BG}}{N_{BG}\,(D_M-N_M)}$` |
| Regulador, `$H$` constante | `$F=\dfrac{N_M\,D_{BG}}{N_{BG}\,(D_M-H\,N_M)}$` |
| Retardos a añadir | `$r=\max\bigl(0,\;(\deg D_{BG}-\deg N_{BG})-n_0\bigr)$`, con `$n_0=1$` o `$2$` |
| Tiempos con retardos | `$k_s'=k_s-r$`, `$k_p'=k_p-r$` |
| Ganancia del modelo | `$K_M=M(1)\cdot D_M(1)$` (con el `$D_M$` que ya incluye `$z^r$`) |
| Si `$M(1)=1$` | `$D_M-N_M$` se anula en 1: aparece un integrador en `$F$` |
| Condición de aplicabilidad | planta sin polos ni ceros fuera del círculo unidad; especificación estática solo ante escalón |

## PID

[Deducción paso a paso](/subjects/sistemas-control/t4-discretizacion/).

| | |
|---|---|
| Forma continua | `$F(s)=K_p\left(1+\dfrac{1}{T_is}+T_ds\right)$` |
| Discreto | `$F(z)=\dfrac{q_0+q_1z^{-1}+q_2z^{-2}}{1-z^{-1}}$` ; `$a[k]=a[k-1]+q_0e[k]+q_1e[k-1]+q_2e[k-2]$` |
| `$q_0$` | `$K_p\left(1+\dfrac{T}{2T_i}+\dfrac{T_d}{T}\right)$` |
| `$q_1$` | `$K_p\left(-1+\dfrac{T}{2T_i}-\dfrac{2T_d}{T}\right)$` |
| `$q_2$` | `$K_p\,\dfrac{T_d}{T}$` |
| Comprobación | `$q_0+q_1+q_2=K_pT/T_i$` |
| PI discreto | cero `$c=\dfrac{2T_i-T}{2T_i+T}$`, `$K=q_0=K_p\left(1+\dfrac{T}{2T_i}\right)$` |
| PD discreto | cero `$c=\dfrac{T_d}{T+T_d}$`, polo en 0 |

## Sintonía con el LDR

| | |
|---|---|
| Condición angular | `$\sum\angle(w_r-c_j)-\sum\angle(w_r-p_i)=(2q+1)\pi$` |
| Ángulo del cero | `$\Phi=\pi+\sum\angle(w_r-p_i)-\sum\angle(w_r-c_j)$` |
| Posición del cero | `$c=\operatorname{Re}[w_r]-\operatorname{Im}[w_r]/\tan\Phi$` |
| Condición del módulo | `$K=\dfrac{\prod\lvert w_r-p_i\rvert}{g\prod\lvert w_r-c_j\rvert}$` |
| PI, continuo | `$K_p=K$`, `$T_i=-1/c$` |
| PD, continuo | `$K_p=-Kc$`, `$T_d=-1/c$` |
| PI, discreto | `$T_i=\dfrac{T(1+c)}{2(1-c)}$`, `$K_p=\dfrac{2T_i}{2T_i+T}K$` |
| PD, discreto | `$T_d=\dfrac{cT}{1-c}$`, `$K_p=\dfrac{T}{T+T_d}K$` |

## Errores que se repiten

1. Olvidar **restar `$N_M$`** en `$D_M-N_M$` y perder el integrador.
2. No **descontar los retardos añadidos** de `$k_p$` o `$k_s$`.
3. Dar por bueno un `$F(z)$` **anticausal** sin comprobar los grados.
4. Confundir `$M(1)=1$` con `$M(1)=1/H$` cuando `$H\ne1$`.
5. Confundir **menor `$T_i$` = más integral** con lo contrario.
6. En la sintonía, **medir los ángulos desde el punto equivocado**: son siempre desde cada polo o cero hasta `$w_r$`, y el polo del regulador (0 o 1) cuenta.
7. No **verificar** por simulación: el cero del regulador cambia el sobreimpulso.
