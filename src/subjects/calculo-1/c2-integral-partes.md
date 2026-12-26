---
title: "Integral definida, propiedades e integración por partes"
tipo: apunte
tema: "Tema 2 · Integrales"
orden: 2010
resumen: "Integral definida como área, criterio de signos, regla de Barrow, propiedades (paridad incluida) e integración por partes con el orden de prioridad para elegir u."
keywords: [integral definida, Barrow, área, propiedades, función par, función impar, integración por partes]
---

## 1. Integral definida

<p class="eq" data-tex>\int_a^b f(x)\,dx=\text{área entre la gráfica de }f,\text{ el eje }x\text{ y las rectas }x=a,\ x=b</p>

**Criterio de signos** (área con signo):

- `$\int_a^b f>0$` si `$f>0$` en el intervalo.
- `$\int_a^b f<0$` si `$f<0$` en el intervalo.
- `$\int_a^b f=0$` si una parte es positiva y otra negativa y se compensan (o si `$a=b$`).

**Regla de Barrow.** Si `$F$` es una primitiva de `$f$` (`$F'=f$`):

<p class="eq" data-tex>\int_a^b f(x)\,dx=F(b)-F(a)</p>

## 2. Propiedades

- Linealidad: `$\int kf=k\int f$` y `$\int(f\pm g)=\int f\pm\int g$`.
- Inversión de límites: `$\int_a^b f=-\int_b^a f$`.
- Aditividad: `$\int_a^b f=\int_a^c f+\int_c^b f$`.
- **Función par** (`$f(x)=f(-x)$`): `$\displaystyle\int_{-a}^{a}f=2\int_0^a f$`.
- **Función impar** (`$f(x)=-f(-x)$`): `$\displaystyle\int_{-a}^{a}f=0$`.

## 3. Integración por partes

<p class="eq" data-tex>\int u\,dv=u\,v-\int v\,du</p>

**Orden de prioridad para elegir `$u$`** (de más a menos prioritario):

1. Arcos: `$\arccos x,\ \arcsen x,\ \operatorname{arctg}x$`
2. Logaritmos
3. Polinomios
4. Exponenciales
5. Senos y cosenos

El resto del integrando es `$dv$`. Se deriva `$u$` y se integra `$dv$`.

### Ejemplo 1

`$\displaystyle\int x^3\ln x\,dx$`: `$u=\ln x\Rightarrow du=\frac1x dx$`, `$dv=x^3dx\Rightarrow v=\frac{x^4}{4}$`.

<p class="eq" data-tex>\int x^3\ln x\,dx=\frac{x^4}{4}\ln x-\int\frac{x^3}{4}dx=\frac{x^4}{4}\ln x-\frac{x^4}{16}+C</p>

### Ejemplo 2: integral que se repite

`$\displaystyle I=\int e^t\cos t\,dt$`. Dos veces por partes (en ambas `$u=e^t$`):

<p class="eq" data-tex>I=e^t\operatorname{sen}t-\int e^t\operatorname{sen}t\,dt=e^t\operatorname{sen}t-\Bigl(-e^t\cos t+\int e^t\cos t\,dt\Bigr)=e^t(\operatorname{sen}t+\cos t)-I</p>

La integral original reaparece: se pasa al otro lado y se despeja.

<p class="eq" data-tex>2I=e^t(\operatorname{sen}t+\cos t)\ \Rightarrow\ I=\frac{e^t(\operatorname{sen}t+\cos t)}{2}+C</p>
