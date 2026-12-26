---
title: "Continuidad y derivabilidad de funciones a trozos (exámenes 2010 y 2014)"
tipo: ejercicio
tema: "Tema 1 · Funciones de una variable"
orden: 1050
resumen: "Funciones a trozos con parámetro y con funciones trigonométricas: continuidad con límites laterales y derivabilidad por la definición."
keywords: [ejercicio, continuidad, derivabilidad, función a trozos, parámetro, derivadas laterales, Junio 2010, Enero 2014]
---

## Ejercicio 1 (Junio 2010)

**a)** Estudia la continuidad de `$f$` y de `$f'$`:

<p class="eq" data-tex>f(x)=\begin{cases}x^2\operatorname{sen}\dfrac1x & x\ne0\\[6pt] 0 & x=0\end{cases}</p>

**b)** Halla los valores de `$a$` para los que `$g$` es continua y, para ellos, estudia la derivabilidad:

<p class="eq" data-tex>g(x)=\begin{cases}x^2+1 & x\le a\\ 2ax-2a+1 & x>a\end{cases}</p>

<details>
<summary>Solución a)</summary>

- En `$x\ne0$`, `$f$` es continua (composición de elementales).
- En `$x=0$`: `$\lim_{x\to0}x^2\operatorname{sen}\frac1x=0=f(0)$`, porque `$\operatorname{sen}\frac1x\in[-1,1]$` está acotado y `$x^2\to0$`. **`$f$` es continua en 0.**
- Para `$x\ne0$`: `$f'(x)=2x\operatorname{sen}\frac1x-\cos\frac1x$`.
- En `$x=0$` la derivada **por definición** es `$f'(0)=\lim_{h\to0}\dfrac{h^2\operatorname{sen}(1/h)}{h}=\lim h\operatorname{sen}\frac1h=0$`. Existe.
- Pero `$\lim_{x\to0}f'(x)=\lim\bigl(2x\operatorname{sen}\frac1x-\cos\frac1x\bigr)$` **no existe** (el coseno oscila entre `$-1$` y `$1$`). Por tanto **`$f'$` no es continua en 0**, aunque `$f$` sea derivable ahí.

</details>

<details>
<summary>Solución b)</summary>

Continuidad en `$x=a$`: `$g(a^-)=a^2+1$` y `$g(a^+)=2a^2-2a+1$`. Igualando:

<p class="eq" data-tex>2a^2-2a+1=a^2+1\ \Rightarrow\ a^2-2a=0\ \Rightarrow\ a=0\ \text{ó}\ a=2</p>

Derivabilidad. Las derivadas de cada rama son `$2x$` (que en `$x=a$` vale `$2a$`) y la constante `$2a$`: coinciden siempre que haya continuidad.

- `$a=0$`: `$g=\begin{cases}x^2+1&x\le0\\1&x>0\end{cases}$`, `$g'(0^-)=\lim\frac{x^2}{x}=0$` y `$g'(0^+)=\lim\frac{1-1}{x}=0$`.
- `$a=2$`: `$g=\begin{cases}x^2+1&x\le2\\4x-3&x>2\end{cases}$`, `$g'(2^+)=\lim\frac{4x-8}{x-2}=4$` y `$g'(2^-)=\lim\frac{x^2-4}{x-2}=\lim(x+2)=4$`.

**En los dos casos `$g$` es continua y derivable.**

</details>

## Ejercicio 2 (Enero 2014)

Estudia la continuidad y la derivabilidad de

<p class="eq" data-tex>f(x)=\begin{cases}\dfrac{1+\cos x}{x-\pi} & x<\pi\\[8pt] \dfrac{2x}{\pi}-2 & x\ge\pi\end{cases}</p>

<details>
<summary>Solución</summary>

Fuera de `$x=\pi$` es continua. En `$x=\pi$`:

- Por la derecha: `$\frac{2\pi}{\pi}-2=0=f(\pi)$`.
- Por la izquierda: `$\frac00$`; L'Hôpital: `$\lim\dfrac{-\operatorname{sen}x}{1}=0$`.

**Continua en `$\pi$`.** Derivadas laterales:

- `$f'(\pi^+)=\lim\dfrac{\frac{2x}{\pi}-2-0}{x-\pi}=\lim\dfrac{2(x-\pi)}{\pi(x-\pi)}=\dfrac2\pi$`.
- `$f'(\pi^-)=\lim\dfrac{(1+\cos x)/(x-\pi)}{x-\pi}=\lim\dfrac{1+\cos x}{(x-\pi)^2}\overset{L'H}{=}\lim\dfrac{-\operatorname{sen}x}{2(x-\pi)}\overset{L'H}{=}\lim\dfrac{-\cos x}{2}=\dfrac12$`.

Como `$\frac2\pi\ne\frac12$`, **`$f$` no es derivable en `$x=\pi$`.**

</details>
