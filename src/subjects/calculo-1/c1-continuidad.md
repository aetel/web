---
title: "Continuidad y tipos de discontinuidad"
tipo: apunte
tema: "Tema 1 · Funciones de una variable"
orden: 1020
resumen: "Definición con límites laterales, propiedades, teorema de Bolzano, clasificación de discontinuidades y método práctico para estudiar la continuidad."
keywords: [continuidad, discontinuidad evitable, salto finito, salto infinito, Bolzano, límites laterales, dominio]
---

## 1. Definición

`$f$` es **continua en `$x=a$`** si existen los límites laterales, son iguales y coinciden con el valor de la función:

<p class="eq" data-tex>\lim_{x\to a^+}f(x)=\lim_{x\to a^-}f(x)=f(a)</p>

## 2. Propiedades

- Toda **función elemental** (polinomios, `$\operatorname{sen}x$`, `$\sqrt x$`, `$e^x$`, `$\ln x$`…) es continua en su dominio.
- Suma, resta, producto, cociente y composición de funciones elementales son continuas en su dominio.
- **Teorema de Bolzano.** Si `$f:[a,b]\to\mathbb R$` es continua en `$[a,b]$` y `$f(a)$` y `$f(b)$` tienen signos distintos, existe al menos un `$c\in(a,b)$` con `$f(c)=0$`.

Bolzano sirve para **probar que una ecuación tiene solución** (no para calcularla). Aplicado a `$f-k$` da el teorema de los valores intermedios: una función continua toma todos los valores entre dos que alcanza (por ejemplo, si `$f(0)=0$` y `$f\to\infty$, entonces `$f(x)=100$` tiene solución).

## 3. Tipos de discontinuidad

| Tipo | Condición en `$x=a$` | Aspecto |
|------|----------------------|---------|
| **Evitable** | los dos límites laterales existen, son finitos e iguales, pero `$\ne f(a)$` (o `$f(a)$` no existe) | un «agujero» |
| **1.ª especie, salto finito** | los dos límites laterales existen, son finitos y **distintos** | un escalón |
| **2.ª especie, salto infinito** | algún límite lateral es `$\pm\infty$` | asíntota vertical |

## 4. Estudio práctico de la continuidad

1. Calcula el **dominio**: la función es continua en él, por ser combinación de elementales.
2. Los puntos **sospechosos** son:
   - los que anulan un **denominador**,
   - los que anulan (o hacen negativo) el **interior de un logaritmo** o de una raíz,
   - los puntos donde una función **a trozos** cambia de expresión.
3. En cada uno, calcula los **dos límites laterales** y compáralos con el valor de la función.

### Ejemplo 1: `$f(x)=\dfrac{x+1}{\ln x}$`

Dominio: `$x>0$` y `$x\ne1$` (el logaritmo se anula en 1). Sospechosos: `$x=0$` y `$x=1$`.

- `$x=0$`: solo tiene sentido por la derecha, `$\lim_{x\to0^+}\dfrac{x+1}{\ln x}=\dfrac{1}{-\infty}=0$`. El punto no está en el dominio, pero el límite existe y es finito: es una discontinuidad **evitable** (definiendo `$f(0)=0$` se «tapa»).
- `$x=1$`: `$\lim_{x\to1^-}=\dfrac{2}{0^-}=-\infty$` y `$\lim_{x\to1^+}=\dfrac{2}{0^+}=+\infty$`. Discontinuidad de **2.ª especie**.

### Ejemplo 2: `$f(x)=\dfrac{e^x}{1-\lvert x\rvert}$`

El denominador se anula en `$x=\pm1$` y el valor absoluto cambia de expresión en `$x=0$`. Continua en `$\mathbb R\setminus\{-1,0,1\}$` y hay que estudiar esos tres puntos.

- `$x=0$`: por la izquierda `$\dfrac{e^x}{1+x}\to1$`, por la derecha `$\dfrac{e^x}{1-x}\to1$` y `$f(0)=1$`. **Continua.**
- `$x=1$`: `$\lim_{x\to1^+}\dfrac{e^x}{1-x}=\dfrac{e}{0^-}=-\infty$`, `$\lim_{x\to1^-}=+\infty$`. **2.ª especie.**
- `$x=-1$`: `$\lim_{x\to-1^+}\dfrac{e^x}{1+x}=\dfrac{e^{-1}}{0^+}=+\infty$`, `$\lim_{x\to-1^-}=-\infty$`. **2.ª especie.**

### Ejemplo 3: parámetro para que sea continua

Para que una función a trozos sea continua en el punto de unión se **igualan** los límites laterales y se despeja el parámetro. Está resuelto en los ejemplos de continuidad y derivabilidad.
