---
title: "Modelado de plantas: caja blanca, caja negra y funciones de transferencia"
tipo: apunte
tema: "Tema 1 · Fundamentos"
orden: 1011
resumen: "Qué es un modelo y para qué sirve, tipos de modelo, forma de la función de transferencia (polinomial, factorizada, residual), modelado analítico (RC con amplificador, masa-muelle, motor de CC) y modelado experimental de un sistema de primer orden con la regla del 63,2 %, con ejemplos numéricos."
keywords: [modelado, función de transferencia, caja blanca, caja negra, motor de corriente continua, constante de tiempo, identificación, masa muelle amortiguador, amplificador operacional, tf, zpk, series, feedback]
---

## 1. Para qué se modela

Para diseñar un controlador hay que conocer, aunque sea de forma aproximada, cómo responde la planta. Un **modelo matemático** es un conjunto de ecuaciones que describen las características dinámicas del sistema: `$y(t)=g\bigl(x(t)\bigr)$`. Hay un compromiso entre **precisión** y **sencillez**: un modelo más fiel es más difícil de manejar, y uno más simple puede dejar de ser válido.

La metodología es siempre la misma: **elegir el tipo de modelo, calcular sus coeficientes y validar** el resultado.

| Método | Se basa en… | Se llama |
|---|---|---|
| **Analítico** | el conocimiento teórico de lo que ocurre dentro (leyes físicas) | modelo de *caja blanca* |
| **Experimental** | la respuesta observada ante entradas conocidas | modelo de *caja negra* |

## 2. Tipos de modelo

| Modelo | Cuando… | Opuesto |
|---|---|---|
| SISO | hay una sola entrada y una sola salida | MIMO |
| Lineal | las ecuaciones son lineales | no lineal |
| Invariante | los parámetros son constantes | variante |
| Continuo | describe el sistema en todo instante `$t$` | muestreado (ecuaciones en diferencias) |
| Entrada-salida | solo relaciona entrada y salida | espacio de estado |

La asignatura trabaja con modelos **entrada-salida, SISO, lineales e invariantes**: la **función de transferencia** (FdeT). Es la relación entre las transformadas de salida y entrada con condiciones iniciales nulas, en `$s$` (continuo) o en `$z$` (discreto).

## 3. La función de transferencia

Se puede escribir de tres formas equivalentes:

<p class="eq" data-tex>G(w)=\frac{b_0w^m+\dots+b_m}{a_0w^n+\dots+a_n}\;=\;\frac{b_0\prod_{j=1}^{m}(w-c_j)}{a_0\prod_{i=1}^{n}(w-p_i)}\;=\;\sum_{i=1}^{n}\frac{A_i}{w-p_i}</p>

(polinomial, factorizada y en fracciones simples o forma residual). Tres conceptos:

- El **orden** del sistema es `$n$`: el número de polos, es decir, las raíces del denominador `$D_G$`.
- Una FdeT **sin ceros finitos** se llama *canónica*.
- En un sistema **discreto**, el retardo entrada-salida es `$n-m$` muestras.

En Matlab:

```matlab
G1 = tf([3 4 -1], [4 0 5 0]);          % polinomial en s
G2 = tf([3 4 -1], [4 0 5 0], T);       % la misma, en z (con periodo T)
G3 = zpk(-1, [0 -2 -4], 2);            % factorizada: 2(s+1)/(s(s+2)(s+4))
zpk(G1)                                % pasa a forma factorizada
tf(G3)                                 % pasa a forma polinomial
[R, p, k] = residue([2 2], [1 6 8 0])  % fracciones simples
FG = series(F, G);                     % F*G
M  = feedback(G, H);                   % G/(1+G*H)
```

## 4. Modelado analítico (caja blanca)

### 4.1 Circuito con amplificador operacional

Un inversor con `$R_1$` a la entrada y el paralelo `$R_2\parallel C_2$` en la realimentación tiene la FdeT

<p class="eq" data-tex>G(s)=\frac{V_o(s)}{V_i(s)}=-\frac{R_2/R_1}{R_2C_2\,s+1}=-\frac{K}{\tau s+1}</p>

Con `$R_1=10$` k`$\Omega$`, `$R_2=50$` k`$\Omega$` y `$C_2=2\,\mu$`F: `$K=R_2/R_1=5$` y `$\tau=R_2C_2=0{,}1$` s. Es un sistema de primer orden inversor, con ganancia estática `$-5$` y polo en `$s=-10$`.

### 4.2 Sistema mecánico masa-muelle-amortiguador

Con fuerza `$u$` (N), desplazamiento `$y$` (m), masa `$m$`, rozamiento `$b$` y rigidez `$k$`: `$m\ddot y+b\dot y+ky=u$`, y por tanto

<p class="eq" data-tex>G(s)=\frac{Y(s)}{U(s)}=\frac{1}{ms^2+bs+k}\quad[\text{m/N}]</p>

El sistema rotacional es idéntico con `$J$`, `$B$`, `$K$` y par `$T$`. Con `$m=2$` kg, `$b=4$` N·s/m y `$k=8$` N/m: `$G=\dfrac{1}{2s^2+4s+8}$`, con ganancia estática `$1/8=0{,}125$` m/N y polos en `$-1\pm1{,}73j$`: **subamortiguado**.

### 4.3 Motor de corriente continua

Con tensión de entrada `$v_i$` y posición angular `$\theta$` como salida, se usan tres relaciones:

- Circuito: `$V_i=R\,I_a+V_m$`.
- Fuerza contraelectromotriz: `$V_m=K_2\,s\,\Theta$`.
- Par: el par motor `$K_1I_a$` iguala al de inercia, `$J\,s^2\,\Theta=K_1I_a$`.

Sustituyendo, `$V_i=\dfrac{JR}{K_1}s^2\Theta+K_2s\Theta$` y

<p class="eq" data-tex>G_p(s)=\frac{\Theta(s)}{V_i(s)}=\frac{1/K_2}{s\,(\tau_m s+1)}=\frac{K_m}{s\,(\tau_ms+1)}\qquad \tau_m=\frac{J\,R}{K_1K_2}\quad K_m=\frac{1}{K_2}</p>

La **velocidad** `$\omega=\dot\theta$` es la derivada de la posición, `$\Omega=s\Theta$`, de modo que se cancela el integrador:

<p class="eq" data-tex>G_v(s)=\frac{\Omega(s)}{V_i(s)}=\frac{K_m}{\tau_ms+1}</p>

Ejemplo: `$R=2\,\Omega$`, `$K_1=K_2=0{,}1$` y `$J=0{,}001$` kg·m² dan `$\tau_m=\dfrac{0{,}001\cdot2}{0{,}1\cdot0{,}1}=0{,}2$` s y `$K_m=10$` (rad/s)/V. Ante un escalón de `$R$` voltios, la velocidad es `$\omega(t)=RK_m\,(1-e^{-t/\tau_m})$`, la curva de carga de un condensador.

## 5. Modelado experimental de un sistema de primer orden

Cuando no se conocen los detalles internos, se aplica un escalón y se observa la respuesta. Si la forma es la de una exponencial, el modelo es de primer orden, `$G(s)=\dfrac{K_m}{\tau s+1}$`, y se obtiene con tres lecturas:

1. **Ganancia estática:** `$K_m=\dfrac{c(\infty)}{r(\infty)}$` (salida final entre amplitud del escalón).
2. **Constante de tiempo:** es el tiempo en que la salida alcanza el **63,2 %** de su valor final, `$c(\tau)=0{,}632\,c(\infty)$`, porque `$1-e^{-1}=0{,}632$`.
3. **Validación:** el modelo y la planta real deben coincidir en `$t=\tau$` y en `$t\to\infty$` (y en la pendiente en el origen, `$K_m/\tau$`).

Ejemplo: un escalón de 2 V produce una velocidad final de 5 rad/s, y la salida llega a `$0{,}632\cdot5=3{,}16$` rad/s en 0,4 s. Entonces `$K_m=5/2=2{,}5$` (rad/s)/V y `$\tau=0{,}4$` s: `$G_v(s)=\dfrac{2{,}5}{0{,}4s+1}$`.

## Resumen

- Caja blanca (leyes físicas) frente a caja negra (respuesta medida); precisión frente a sencillez.
- La asignatura usa la FdeT, en `$s$` o en `$z$`; orden = número de polos; retardo discreto = `$n-m$`.
- Motor CC: `$G_v=K_m/(\tau_ms+1)$` y `$G_p=G_v/s$` con `$\tau_m=JR/(K_1K_2)$`.
- Primer orden experimental: `$K_m=c(\infty)/r$` y `$\tau$` donde `$c=0{,}632\,c(\infty)$`.
