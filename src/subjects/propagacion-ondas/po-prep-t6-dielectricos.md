---
title: "Prepárate: dieléctricos y polarización"
tipo: ejercicio
tema: "¡Prepárate!"
orden: 9160
resumen: "Ocho ejercicios completos, de varios apartados, con su resolución razonada."
keywords: [preparación, ejercicios completos, polarización, campo magnético, Poynting, intensidad, permitividad]
---

Usa `$\mu=\mu_0$`. En cada uno identifica primero la dirección de avance, `$k$` y `$Z=120\pi/n$`.

## Practica con datos nuevos

<div data-widget="po-examen" data-tipo="dielectrico"></div>

## Ejercicios resueltos

## 1. Del magnético al eléctrico

`$\vec H=(0{,}3\,\vec u_x-0{,}4\,\vec u_y)\cos\phi$` A/m, `$\phi=6\pi\cdot10^8t-4\pi z$`. **a)** `$\varepsilon_r$`. **b)** `$\vec E$`. **c)** Polarización. **d)** Intensidad.

<details>
<summary>Resolución</summary>

**a)** `$v=1{,}5\cdot10^8$` m/s, `$n=2$`, `$\varepsilon_r=4$`.

**b)** `$\vec E=Z\vec H\times\vec u_z=-(24\pi\,\vec u_x+18\pi\,\vec u_y)\cos\phi$` V/m.

**c)** Componentes proporcionales: lineal.

**d)** `$I=\frac12ZH_0^2=\frac12(60\pi)(0{,}5)^2=23{,}6$` W/m².

</details>

## 2. Elipse alineada con los ejes

Onda de 100 MHz en el vacío hacia `$+x$`: `$\vec E=30\cos\phi\,\vec u_y+40\,\mathrm{sen}\,\phi\,\vec u_z$` V/m. **a)** `$\phi$`. **b)** Polarización. **c)** `$\vec H$`. **d)** `$\vec S$` e `$I$`.

<details>
<summary>Resolución</summary>

**a)** `$\phi=2\pi\cdot10^8t-\frac{2\pi}{3}x$`.

**b)** Desfase `$\pi/2$` y amplitudes distintas: elíptica.

**c)** `$\vec H=\frac{1}{120\pi}(30\cos\phi\,\vec u_z-40\,\mathrm{sen}\,\phi\,\vec u_y)$`.

**d)** `$\vec S=\frac{900\cos^2\phi+1600\,\mathrm{sen}^2\phi}{120\pi}\vec u_x$`, `$I=\frac{2500}{240\pi}=3{,}32$` W/m².

</details>

## 3. Desde el vector de Poynting

`$\vec S=168\cos^2(9\pi\cdot10^8t-7\pi y+\pi/4)\,\vec u_y$` W/m². **a)** `$\varepsilon_r$`. **b)** Polarización. **c)** Si `$\vec E$` va en `$z$`, escribe `$\vec E$` y `$\vec H$`.

<details>
<summary>Resolución</summary>

**a)** `$v=9\cdot10^8/7$`, `$n=7/3$`, `$\varepsilon_r=5{,}44$`, `$Z=161{,}6\ \Omega$`.

**b)** Un solo `$\cos^2$` indica componentes en fase u oposición: lineal.

**c)** `$E_0=\sqrt{168Z}=164{,}8$` V/m. Con la fase `$\phi$` del enunciado: `$\vec E=164{,}8\cos\phi\,\vec u_z$`, `$\vec H=1{,}02\cos\phi\,\vec u_x$`.

</details>

## 4. Dirección oblicua

Onda de 1 GHz en un medio con `$\varepsilon_r=9$` que avanza según `$0{,}6\,\vec u_x+0{,}8\,\vec u_z$`, con `$\vec E$` en `$y$`, amplitud 50 V/m y fase nula. **a)** `$\vec k$`. **b)** `$\vec E$` y `$\vec H$`. **c)** Intensidad.

<details>
<summary>Resolución</summary>

**a)** `$k=20\pi$`: `$\vec k=12\pi\,\vec u_x+16\pi\,\vec u_z$`.

**b)** `$\vec E=50\cos\phi\,\vec u_y$`, `$\vec H=0{,}398\cos\phi\,(-0{,}8\,\vec u_x+0{,}6\,\vec u_z)$`, `$\phi=2\pi\cdot10^9t-12\pi x-16\pi z$`.

**c)** `$I=50^2/(2\cdot40\pi)=9{,}95$` W/m².

</details>

## 5. Hacia el sentido negativo

En el vacío `$\vec E=5\cos(\omega t+kx+\pi/3)\,\vec u_y+5\cos(\omega t+kx-\pi/6)\,\vec u_z$`. **a)** Dirección de avance. **b)** Polarización y `$|\vec E|$`. **c)** `$\vec H$`. **d)** Intensidad.

<details>
<summary>Resolución</summary>

**a)** Hacia `$-x$`.

**b)** Desfase `$\pi/2$`, amplitudes iguales: circular, `$|\vec E|=5$` V/m constante.

**c)** `$\vec H=\frac{(-\vec u_x)\times\vec E}{Z}=\frac{5}{120\pi}[\cos(\omega t+kx-\pi/6)\,\vec u_y-\cos(\omega t+kx+\pi/3)\,\vec u_z]$`.

**d)** `$I=\frac{5^2+5^2}{240\pi}=66{,}3$` mW/m².

</details>

## 6. Elipse general y polarizador

`$\vec E=6\cos\phi\,\vec u_x+8\cos(\phi+\pi/3)\,\vec u_y$` en un medio con `$n=1{,}5$`, avanzando en `$z$`. **a)** Polarización. **b)** Intensidad. **c)** Tras un polarizador ideal en `$y$`. **d)** Tras uno a 45°.

<details>
<summary>Resolución</summary>

**a)** Elíptica con ejes girados.

**b)** `$Z=80\pi$`, `$I=100/160\pi=199$` mW/m².

**c)** `$64/160\pi=127$` mW/m².

**d)** La componente es `$(E_x+E_y)/\sqrt2$`, con amplitud al cuadrado `$(36+64+96\cos60^\circ)/2=74$`: `$I=147$` mW/m².

</details>

## 7. Identificar el medio

Una onda tiene `$E_0=60$` V/m, `$H_0=1/\pi$` A/m y `$\lambda=0{,}5$` m. **a)** `$\varepsilon_r$`. **b)** Frecuencia. **c)** Intensidad. **d)** Densidad media de energía.

<details>
<summary>Resolución</summary>

**a)** `$Z=60\pi\ \Omega$`, `$n=2$`, `$\varepsilon_r=4$`.

**b)** `$f=v/\lambda=1{,}5\cdot10^8/0{,}5=300$` MHz.

**c)** `$I=\frac12E_0H_0=9{,}55$` W/m².

**d)** `$\langle w\rangle=I/v=6{,}37\cdot10^{-8}$` J/m³.

</details>

## 8. Tres dimensiones

En el vacío, 300 MHz: `$\vec E=10(-\vec u_x+\vec u_y+\sqrt2\,\vec u_z)\cos\phi$`, avanzando según `$(\vec u_x+\vec u_y)/\sqrt2$`. **a)** Comprueba que es transversal. **b)** `$\phi$` y amplitud. **c)** `$\vec H$`. **d)** Intensidad.

<details>
<summary>Resolución</summary>

**a)** `$\vec u_k\cdot\vec E\propto-1+1+0=0$`.

**b)** `$\phi=6\pi\cdot10^8t-\sqrt2\pi(x+y)$` (fase inicial nula), `$E_0=20$` V/m.

**c)** `$\vec H=\frac{10}{120\pi}(\vec u_x-\vec u_y+\sqrt2\,\vec u_z)\cos\phi$`.

**d)** `$I=400/240\pi=0{,}53$` W/m².

</details>
