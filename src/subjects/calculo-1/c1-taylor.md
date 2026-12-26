---
title: "Teorema de Taylor y desarrollos de Maclaurin"
tipo: apunte
tema: "Tema 1 · Funciones de una variable"
orden: 1040
resumen: "Polinomio de Taylor con resto, desarrollos de Maclaurin que hay que saberse, cota del error y clasificación de puntos críticos con derivadas de orden superior."
keywords: [Taylor, Maclaurin, resto, error, polinomio de Taylor, extremos, inflexión, derivadas de orden superior]
---

## 1. Teorema de Taylor

Si `$f$` es `$n+1$` veces derivable en un entorno de `$x=a$`, en ese entorno se puede sustituir por un polinomio de grado `$n$` más un resto:

<p class="eq" data-tex>f(x)=\underbrace{f(a)+\frac{f'(a)}{1!}(x-a)+\frac{f''(a)}{2!}(x-a)^2+\dots+\frac{f^{(n)}(a)}{n!}(x-a)^n}_{P_n(x)}+\underbrace{\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1}}_{R_n(x)\ \text{(cota del error)}}</p>

con `$\xi$` un punto entre `$a$` y `$x$`.

**Acotar el error.** Si `$\lvert f^{(n+1)}(t)\rvert\le M$` en el intervalo entre `$a$` y `$x$`:

<p class="eq" data-tex>\lvert R_n(x)\rvert\le\frac{M}{(n+1)!}\lvert x-a\rvert^{n+1}</p>

## 2. Polinomios de Maclaurin

Es el polinomio de Taylor en `$a=0$`:

<p class="eq" data-tex>f(x)\approx f(0)+\frac{f'(0)}{1!}x+\frac{f''(0)}{2!}x^2+\dots+\frac{f^{(n)}(0)}{n!}x^n</p>

### Desarrollos importantes

| Función | Desarrollo | Válido |
|---------|-----------|--------|
| `$e^x$` | `$\displaystyle\sum_{n=0}^{\infty}\frac{x^n}{n!}=1+x+\frac{x^2}{2!}+\frac{x^3}{3!}+\dots$` | todo `$\mathbb R$` |
| `$\operatorname{sen}x$` | `$\displaystyle\sum_{n=0}^{\infty}(-1)^n\frac{x^{2n+1}}{(2n+1)!}=x-\frac{x^3}{3!}+\frac{x^5}{5!}-\frac{x^7}{7!}+\dots$` | todo `$\mathbb R$` |
| `$\cos x$` | `$\displaystyle\sum_{n=0}^{\infty}(-1)^n\frac{x^{2n}}{(2n)!}=1-\frac{x^2}{2!}+\frac{x^4}{4!}-\dots$` | todo `$\mathbb R$` |
| `$\ln(1+x)$` | `$\displaystyle\sum_{n=1}^{\infty}(-1)^{n+1}\frac{x^n}{n}=x-\frac{x^2}{2}+\frac{x^3}{3}-\dots$` | `$-1<x\le1$` |
| `$\dfrac{1}{1-x}$` | `$\displaystyle\sum_{n=0}^{\infty}x^n=1+x+x^2+\dots$` | `$-1<x<1$` |

## 3. Aproximar un valor y acotar el error

1. Calcula las derivadas hasta orden `$n$` en el punto y forma `$P_n$`.
2. Sustituye `$x$` en `$P_n$`: ese es el valor aproximado.
3. Para el error, acota `$\lvert f^{(n+1)}\rvert$` en el intervalo entre `$a$` y `$x$` y aplica la fórmula del resto.

El ejemplo completo (`$f(x)=\sqrt[3]{(x^2-4)^2}$`, aproximar `$f(0{,}2)$`) está en los ejemplos del tema.

## 4. Clasificar puntos críticos con derivadas superiores

Si `$f'(a)=0$` y la **primera derivada no nula** en `$a$` es la de orden `$k$`:

| `$k$` | Tipo de punto | Signo de `$f^{(k)}(a)$` |
|-------|---------------|------------------------|
| par | **extremo** | `$>0$` mínimo · `$<0$` máximo |
| impar | **punto de inflexión** | (la curvatura cambia de signo) |

Con `$k=2$` es el criterio de la segunda derivada de siempre.

**Convención de la academia.** `$f$` es **cóncava** (forma de «U») donde `$f''>0$` y **convexa** (forma de «∩») donde `$f''<0$`. Algunos libros usan la convención contraria, así que conviene dibujarlo cuando se explique.
