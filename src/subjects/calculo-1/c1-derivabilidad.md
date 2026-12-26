---
title: "Derivabilidad y teoremas del valor medio"
tipo: apunte
tema: "Tema 1 · Funciones de una variable"
orden: 1030
resumen: "Derivada por definición y laterales, recta tangente, relación con la continuidad, teoremas de Rolle, valor medio y Cauchy, y estudio práctico de la derivabilidad."
keywords: [derivada, derivabilidad, derivadas laterales, recta tangente, Rolle, valor medio, Lagrange, Cauchy, función a trozos]
---

## 1. Definición

`$f$` es **derivable en `$x=a$`** si existe y es **finito** el límite

<p class="eq" data-tex>f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}=\lim_{x\to a}\frac{f(x)-f(a)}{x-a}</p>

Es derivable por la derecha / izquierda si existen (finitos) los límites laterales `$f'(a^+)$` y `$f'(a^-)$`. Para que `$f$` sea derivable en `$a$` hace falta que:

<p class="eq" data-tex>f\ \text{continua en }a\qquad\text{y}\qquad f'(a^+)=f'(a^-)</p>

## 2. Interpretación geométrica

`$f'(a)$` es la **pendiente de la recta tangente** en `$(a,f(a))$`:

<p class="eq" data-tex>y-f(a)=f'(a)\,(x-a)</p>

## 3. Propiedades

- Toda función elemental es derivable en su dominio, y también sus sumas, restas, productos y cocientes (donde el denominador no se anula).
- **Derivable ⇒ continua.** Contrarrecíproco: si `$f$` no es continua en `$a$`, no es derivable en `$a$`.
- El recíproco es falso: `$\lvert x\rvert$` es continua en 0 y no derivable.

## 4. Teoremas fundamentales

**Teorema de Rolle.** Si `$f$` es continua en `$[a,b]$`, derivable en `$(a,b)$` y `$f(a)=f(b)$`, existe `$c\in(a,b)$` con `$f'(c)=0$`.

**Teorema del valor medio (Lagrange).** Si `$f$` es continua en `$[a,b]$` y derivable en `$(a,b)$`, existe `$c\in(a,b)$` con

<p class="eq" data-tex>f'(c)=\frac{f(b)-f(a)}{b-a}</p>

**Teorema de Cauchy (valor medio generalizado).** Si `$f,g$` son continuas en `$[a,b]$` y derivables en `$(a,b)$`, existe `$c\in(a,b)$` con

<p class="eq" data-tex>\frac{f'(c)}{g'(c)}=\frac{f(b)-f(a)}{g(b)-g(a)}</p>

Las **hipótesis** son lo que se pregunta en los exámenes: hay que comprobar que `$f$` es continua en el intervalo cerrado y derivable en el abierto. Si falla un punto (una esquina o una raíz cúbica, por ejemplo), no se puede aplicar el teorema.

## 5. Estudio práctico de la derivabilidad

- Aprovechamos que con funciones elementales obtenemos una función derivable en su dominio; los puntos de discontinuidad no son derivables.
- Solo analizamos con el **límite** los puntos que anulan denominadores o logaritmos y los puntos donde una función a trozos cambia de expresión.
- **Derivada en un punto concreto** (a trozos o con valor absoluto): se usa la **definición**. **Derivada de la función**: se usan las **tablas**.

### Ejemplo

<p class="eq" data-tex>f(x)=\begin{cases}\dfrac{e^x}{1-x} & x\ge0\\[6pt] \dfrac{e^x}{1+x} & x<0\end{cases}</p>

Es continua en 0 (`$f(0)=1$` y ambos límites laterales valen 1). Derivando cada rama:

<p class="eq" data-tex>f'(x)=\frac{e^x(2-x)}{(1-x)^2}\ (x>0),\qquad f'(x)=\frac{x\,e^x}{(1+x)^2}\ (x<0)</p>

Por tanto `$f'(0^+)=2$` y `$f'(0^-)=0$`. Como son distintas, **`$f$` no es derivable en 0** (tiene un punto anguloso).

> Atención al error típico: la condición es `$f'(a^+)=f'(a^-)$`. Las derivadas laterales **no** tienen que valer `$f(a)$`.
