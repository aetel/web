---
title: "Series trigonométricas de Fourier"
tipo: apunte
tema: "Tema 5 · Series de potencias y de Fourier"
orden: 5020
resumen: "Serie de Fourier de una función periódica, fórmulas de los coeficientes, simplificación por paridad, convergencia puntual (media de los límites laterales) y aplicación a sumar series."
keywords: [Fourier, serie trigonométrica, coeficientes, función par, función impar, convergencia puntual, periodo, suma de series]
---

## 1. Serie trigonométrica de Fourier

Permite expresar una función periódica `$f$` de periodo `$T$` como suma de senos y cosenos:

<p class="eq" data-tex>f(x)\sim a_0+\sum_{n=1}^{\infty}\Bigl[a_n\cos\Bigl(\frac{2\pi n x}{T}\Bigr)+b_n\operatorname{sen}\Bigl(\frac{2\pi nx}{T}\Bigr)\Bigr]</p>

**Coeficientes** (integrando en un periodo, `$[0,T]$` o `$[-T/2,T/2]$`):

<p class="eq" data-tex>a_0=\frac1T\int f(x)\,dx,\qquad a_n=\frac2T\int f(x)\cos\Bigl(\frac{2\pi nx}{T}\Bigr)dx,\qquad b_n=\frac2T\int f(x)\operatorname{sen}\Bigl(\frac{2\pi nx}{T}\Bigr)dx</p>

Datos útiles: `$\cos(n\pi)=(-1)^n$`, `$\operatorname{sen}(n\pi)=0$`, y para separar pares e impares se usa `$n=2k$` y `$n=2k-1$` con `$k=1,2,3,\dots$`.

## 2. Simetrías

| Función | Condición | `$a_0$` | `$a_n$` | `$b_n$` |
|---|---|---|---|---|
| **Par** | `$f(x)=f(-x)$` | `$\dfrac2T\displaystyle\int_0^{T/2}f$` | `$\dfrac4T\displaystyle\int_0^{T/2}f\cos\frac{2\pi nx}{T}$` | `$0$` |
| **Impar** | `$f(-x)=-f(x)$` | `$0$` | `$0$` | `$\dfrac4T\displaystyle\int_0^{T/2}f\operatorname{sen}\frac{2\pi nx}{T}$` |

Una función que no es par ni impar necesita los tres tipos de coeficiente.

## 3. Convergencia puntual

En los puntos donde `$f$` es continua, la serie converge a `$f(a)$`. En un punto de **salto** converge a la **media de los límites laterales**:

<p class="eq" data-tex>F(a)=\frac{f(a^+)+f(a^-)}{2}</p>

## 4. Sumar series numéricas con Fourier

Se evalúa la serie en un punto bien elegido donde los senos o cosenos toman valores sencillos (por ejemplo `$x=\pi/2$`) y se despeja la suma. Con `$f(x)=x$` en `$(-\pi,\pi)$` y `$T=2\pi$`:

<p class="eq" data-tex>x=\sum_{n=1}^{\infty}\frac{2(-1)^{n+1}}{n}\operatorname{sen}(nx)\ \xrightarrow{\ x=\pi/2\ }\ \frac\pi2=2\sum_{k=1}^{\infty}\frac{(-1)^{k+1}}{2k-1}\ \Rightarrow\ \sum_{k=1}^{\infty}\frac{(-1)^{k+1}}{2k-1}=\frac\pi4</p>

(solo sobreviven los `$n=2k-1$` impares, porque `$\operatorname{sen}(k\pi)=0$`, y `$\operatorname{sen}\frac{(2k-1)\pi}{2}=(-1)^{k+1}$`.)

La herramienta «Fourier: sumas parciales» permite ver cómo las sumas parciales se acercan a la función y el fenómeno de Gibbs en los saltos.
