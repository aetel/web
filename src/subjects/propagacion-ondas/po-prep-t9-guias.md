---
title: "Prepárate: guías de onda"
tipo: ejercicio
tema: "¡Prepárate!"
orden: 9190
resumen: "6 ejercicios completos, de varios apartados, con su resolución razonada."
keywords: [preparación, ejercicios completos, guía de onda, frecuencia de corte, modo TE, modo TM, atenuación]
---

Resuelve en papel antes de abrir la solución.

## Practica con datos nuevos

<div data-widget="po-examen" data-tipo="placas"></div>

## Ejercicios resueltos

## 1. Modos entre placas

`$d=3$` cm, vacío, 12 GHz. **a)** Modos que pasan. **b)** `$\lambda_g$` de cada uno. **c)** Velocidades de la energía.

<details>
<summary>Resolución</summary>

**a)** `$f_c=5n$` GHz: `$n=1,2$`.

**b)** `$\mathrm{sen}\,\theta=0{,}909$` y `$0{,}553$`: 2,75 y 4,52 cm.

**c)** `$2{,}73\cdot10^8$` y `$1{,}66\cdot10^8$` m/s.

</details>

## 2. Diseño

Se quiere que entre 8 y 12 GHz se propague un solo valor de `$n$`. **a)** Intervalo de `$d$` en el vacío. **b)** ¿Y con `$\varepsilon_r=4$`?

<details>
<summary>Resolución</summary>

**a)** `$f_{c1}\lt8$` y `$f_{c2}\ge12$` GHz: `$1{,}875\lt d\le2{,}5$` cm.

**b)** La velocidad se reduce a la mitad: `$0{,}94\lt d\le1{,}25$` cm.

</details>

## 3. Bajo el corte

`$d=10$` mm, `$\lambda_0=25$` mm, modo `$n=1$`. **a)** ¿Se propaga? **b)** `$\beta$`. **c)** Distancia para atenuar la intensidad 40 dB.

<details>
<summary>Resolución</summary>

**a)** No: `$\lambda_c=20$` mm.

**b)** `$\beta=2\pi\sqrt{1/20^2-1/25^2}=0{,}1885$` mm⁻¹.

**c)** `$8{,}69\,\beta x=40\Rightarrow x=24{,}4$` mm.

</details>

## 4. Modo TM

Vacío, `$d=5$` cm, `$H_y=0{,}1\cos(60\pi z)\,e^{i(\omega t-80\pi x)}$` A/m. **a)** `$f$` y modo. **b)** `$\vec E$`. **c)** Intensidad.

<details>
<summary>Resolución</summary>

**a)** `$k=100\pi$`, `$f=15$` GHz; `$60\pi=n\pi/d\Rightarrow n=3$`.

**b)** De `$\nabla\times\vec H=\varepsilon_0\partial_t\vec E$`: `$E_x=-22{,}6\,i\,\mathrm{sen}(60\pi z)$`, `$E_z=-30{,}2\cos(60\pi z)$`, por `$e^{i(\omega t-80\pi x)}$`.

**c)** `$I=1{,}51\cos^2(60\pi z)$` W/m².

</details>

## 5. Guía rectangular

`$a=2{,}3$` cm, `$b=1$` cm, vacío. **a)** Banda con un solo modo TE. **b)** A 10 GHz, velocidades. **c)** `$\lambda_g$`.

<details>
<summary>Resolución</summary>

**a)** Entre `$f_{10}=6{,}52$` y `$f_{20}=13{,}04$` GHz.

**b)** `$v_{fase}=3{,}96\cdot10^8$`, `$v_{energia}=2{,}27\cdot10^8$` m/s.

**c)** 3,96 cm.

</details>

## 6. Rellena de dieléctrico

La guía anterior con `$\varepsilon_r=4$`, a 10 GHz. **a)** Frecuencias de corte. **b)** Modos TE que pasan.

<details>
<summary>Resolución</summary>

**a)** Se dividen por 2: `$f_{10}=3{,}26$`, `$f_{20}=6{,}52$`, `$f_{01}=7{,}5$`, `$f_{11}=8{,}18$`, `$f_{30}=9{,}78$`, `$f_{21}=9{,}94$` GHz.

**b)** Los seis.

</details>
