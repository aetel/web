---
title: "EDO lineales y de Bernoulli"
tipo: apunte
tema: "Tema 3 · Ecuaciones diferenciales"
orden: 3020
resumen: "Ecuaciones lineales no homogéneas resueltas con el cambio y = u·v (receta en seis pasos) y ecuaciones de Bernoulli reducidas a lineales con z = y^(1−n)."
keywords: [EDO lineal, no homogénea, Bernoulli, cambio de variable, y=uv, ecuación lineal primer orden]
---

## 1. Lineales no homogéneas

<p class="eq" data-tex>y'+f(x)\,y=g(x)</p>

**Receta (cambio `$y=u\,v$`)**

1. Se plantea `$y=uv$`, `$y'=u'v+uv'$`. La ecuación queda `$u'v+uv'+f\,uv=g$`.
2. Se saca factor común `$v$`: `$\;u\,v'+v\,(u'+f\,u)=g$`.
3. Se **impone** `$u'+f(x)\,u=0$` y se resuelve (es de variables separadas).
4. Se toma la solución `$u$` **más sencilla** posible (constante `$C=1$` si multiplica, `$C=0$` si suma) y se vuelve a la ecuación, que queda `$u\,v'=g$`.
5. Se resuelve esa ecuación de variables separadas para `$v$` (aquí aparece la constante de integración).
6. Se deshace el cambio: `$y=u\,v$`.

### Ejemplo 1: `$y'+\dfrac1x\,y=3\cos2x$`

Paso 3: `$u'+\dfrac ux=0\Rightarrow u=\dfrac1x$`. Paso 4: `$\dfrac1x\,v'=3\cos2x\Rightarrow v'=3x\cos2x$`. Integrando por partes:

<p class="eq" data-tex>v=\frac32\Bigl(x\operatorname{sen}2x+\frac12\cos2x\Bigr)+C\quad\Rightarrow\quad y=\frac1x\Bigl[\frac32\Bigl(x\operatorname{sen}2x+\frac12\cos2x\Bigr)+C\Bigr]</p>

### Ejemplo 2: `$x\,y'+2y=\operatorname{sen}x$`

Se divide entre `$x$`: `$y'+\dfrac2xy=\dfrac{\operatorname{sen}x}{x}$`. Entonces `$u'+\dfrac{2u}{x}=0\Rightarrow u=\dfrac1{x^2}$`, y `$\dfrac1{x^2}v'=\dfrac{\operatorname{sen}x}{x}\Rightarrow v'=x\operatorname{sen}x$`, `$v=-x\cos x+\operatorname{sen}x+C$`:

<p class="eq" data-tex>y=\frac1{x^2}\bigl[\operatorname{sen}x-x\cos x+C\bigr]</p>

## 2. Ecuación de Bernoulli

<p class="eq" data-tex>y'+f(x)\,y=g(x)\,y^n\qquad(n\ne0,1)</p>

1. Se divide por `$y^n$`: `$\dfrac{y'}{y^n}+\dfrac{f(x)}{y^{n-1}}=g(x)$`.
2. Cambio `$z=\dfrac{1}{y^{n-1}}=y^{1-n}$`, con `$z'=(1-n)\dfrac{y'}{y^n}$`. Resulta una **EDO lineal** en `$z$`:

<p class="eq" data-tex>\frac{z'}{1-n}+f(x)\,z=g(x)</p>

3. Se resuelve con `$z=uv$`.
4. Se deshace: `$y^{\,n-1}=\dfrac1z$`.

### Ejemplo 3: `$y'+2xy=xy^3$` (`$n=3$`)

Con `$z=y^{-2}$`, `$z'=-2y'/y^3$`: `$-\dfrac{z'}{2}+2xz=x\ \Rightarrow\ z'-4xz=-2x$`. Con `$z=uv$`: `$u'-4xu=0\Rightarrow u=e^{2x^2}$`, y `$e^{2x^2}v'=-2x\Rightarrow v'=-2x\,e^{-2x^2}$`, luego `$v=\tfrac12e^{-2x^2}+C$` y

<p class="eq" data-tex>z=\frac12+Ce^{2x^2}\quad\Longrightarrow\quad y^2=\frac1z=\frac{2}{1+2Ce^{2x^2}}=\frac{2}{1+K\,e^{2x^2}}</p>

> En los apuntes originales la solución aparece como `$y^2=\frac1{1+Ce^{2x^2}}$` (falta el factor 2, porque se integró `$-4x$` en vez de `$-2x$`). Se comprueba con `$K=0$`: `$y=\sqrt2$` cumple la ecuación, mientras que `$y=1$` no.

### Ejemplo 4: `$y'-y+2y^2e^x=0$` (`$n=2$`)

`$y'-y=-2y^2e^x$`. Con `$z=\dfrac1y$`, `$z'=-\dfrac{y'}{y^2}$` queda `$z'+z=2e^x$`. Con `$z=uv$`: `$u=e^{-x}$`, `$e^{-x}v'=2e^x\Rightarrow v=e^{2x}+C$`, `$z=e^x+Ce^{-x}$` y

<p class="eq" data-tex>y=\frac{1}{e^x+Ce^{-x}}</p>

## 3. Cómo reconocer el tipo

| Aspecto de la ecuación | Tipo | Método |
|---|---|---|
| `$y'=f(x)$` o `$y'=g(y)$` | integración directa | integrar |
| `$y'=f(x)g(y)$` | variables separadas | separar e integrar |
| `$y'=f(y/x)$` | homogénea | `$y=ux$` |
| `$y'+f(x)y=g(x)$` | lineal | `$y=uv$` |
| `$y'+f(x)y=g(x)y^n$` | Bernoulli | `$z=y^{1-n}$` y luego lineal |
