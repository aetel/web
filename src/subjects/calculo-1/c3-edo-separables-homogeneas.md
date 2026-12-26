---
title: "EDO de primer orden: directas, separables y homogéneas"
tipo: apunte
tema: "Tema 3 · Ecuaciones diferenciales"
orden: 3010
resumen: "Qué es una EDO de primer orden y un problema de Cauchy; método de integración directa, variables separadas y ecuaciones homogéneas con el cambio y = u·x."
keywords: [EDO, ecuación diferencial, problema de Cauchy, variables separadas, integración directa, homogéneas, cambio de variable]
---

## 1. Definición

Una **EDO de primer orden** relaciona una función incógnita `$y=y(x)$`, su derivada `$y'$` y la variable `$x$`: `$F(y',y,x)=0$`.

- Admite **infinitas soluciones**, todas de la misma familia de funciones (se diferencian en una constante).
- Una solución concreta se obtiene con una **condición inicial**: es el **problema de Cauchy**

<p class="eq" data-tex>\begin{cases}F(y',y,x)=0\\ y(x_0)=y_0\end{cases}</p>

## 2. Integración directa

<p class="eq" data-tex>y'=f(x)\qquad\text{o}\qquad y'=g(y)\quad(\text{autónomas})</p>

1. Cambia `$y'=\dfrac{dy}{dx}$`.
2. **Agrupa variables**: todo lo que tenga `$x$` en un miembro y todo lo de `$y$` en el otro, con `$dx$` y `$dy$` multiplicando.
3. **Integra** los dos miembros, poniendo la constante solo en el lado de la `$x$`.
4. Si se puede, **despeja `$y$`**. Luego impón la condición inicial.

**Ejemplo.** `$y'=\cos2x,\ y(0)=1$`: `$dy=\cos2x\,dx\Rightarrow y=\tfrac12\operatorname{sen}2x+C$`, y con `$y(0)=1$` sale `$C=1$`, `$y=\tfrac12\operatorname{sen}2x+1$`.

**Ejemplo.** `$y'=\dfrac{10}{x^2+1},\ y(0)=0$`: `$y=10\operatorname{arctg}x+C$` y `$C=0$`.

## 3. Variables separadas

<p class="eq" data-tex>y'=f(x)\,g(y)\ \Longrightarrow\ \frac{dy}{g(y)}=f(x)\,dx\ \Longrightarrow\ \int\frac{dy}{g(y)}=\int f(x)\,dx</p>

Se resuelve igual que la integración directa. Al dividir por `$g(y)$` se pierden las soluciones constantes con `$g(y)=0$`; conviene comprobarlas.

**Ejemplo A.** `$y'=-\dfrac xy,\ y(1)=2$`:

<p class="eq" data-tex>y\,dy=-x\,dx\ \Rightarrow\ \frac{y^2}{2}=-\frac{x^2}{2}+C\ \Rightarrow\ x^2+y^2=K</p>

Son circunferencias de centro el origen. Con `$(1,2)$`: `$K=5$`, `$x^2+y^2=5$`.

**Ejemplo B.** `$y'=-\dfrac yx,\ y(1)=3$`: `$\dfrac{dy}{y}=-\dfrac{dx}{x}\Rightarrow\ln y=\ln\dfrac Cx\Rightarrow y=\dfrac Cx$`; con `$y(1)=3$`: `$y=\dfrac3x$`.

**Ejemplo C.** `$y'=\dfrac{x+xy^2}{4y},\ y(1)=0$`:

<p class="eq" data-tex>\frac{4y}{1+y^2}dy=x\,dx\ \Rightarrow\ 2\ln(1+y^2)=\frac{x^2}{2}+C\ \Rightarrow\ (1+y^2)^2=K\,e^{x^2/2}</p>

Con `$y(1)=0$`: `$1=Ke^{1/2}$`, luego `$K=e^{-1/2}$`.

## 4. Ecuaciones homogéneas

<p class="eq" data-tex>y'=f\!\left(\frac yx\right)</p>

1. Cambio de variable `$y=u\,x$`, con `$y'=u+u'x$` (`$u=u(x)$`).
2. Queda una EDO de **variables separadas** en `$u$` y `$x$`: se resuelve.
3. Se deshace el cambio, `$u=\dfrac yx$`.

**Ejemplo.** `$y'=\dfrac yx+\dfrac y{x^2},\ y(1)=1$`. Con `$y=ux$`:

<p class="eq" data-tex>u+u'x=u+\frac ux\ \Rightarrow\ \frac{du}{u}=\frac{dx}{x^2}\ \Rightarrow\ \ln u=-\frac1x+C\ \Rightarrow\ u=Ce^{-1/x}</p>

Luego `$y=Cx\,e^{-1/x}$`, y con `$y(1)=1$` resulta `$C=e$`, es decir `$y=x\,e^{\,1-1/x}$`.
