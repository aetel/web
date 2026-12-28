---
title: "Prepárate: ondas en conductores"
tipo: ejercicio
tema: "¡Prepárate!"
orden: 9170
resumen: "Ocho ejercicios completos, de varios apartados, con su resolución razonada."
keywords: [preparación, ejercicios completos, conductor, atenuación, profundidad de penetración, impedancia compleja]
---

Usa `$\mu=\mu_0$` en todos. Primero identifica `$\alpha$`, `$\beta$` y `$\theta$`; lo demás sale de ahí.

## Practica con datos nuevos

<div data-widget="po-examen" data-tipo="conductor"></div>

## Ejercicios resueltos

## 1. Del campo magnético al eléctrico

`$\vec H=2e^{-50x}\cos(2\pi\cdot10^6t-50x)\,\vec u_y$` A/m. **a)** Tipo de medio y `$\sigma$`. **b)** `$\vec E$`. **c)** Intensidad y profundidad de penetración.

<details>
<summary>Resolución</summary>

**a)** `$\alpha=\beta=50$`: buen conductor. `$\sigma=2\beta^2/\omega\mu=633$` S/m.

**b)** `$|Z_c|=\omega\mu/\sqrt2\beta=0{,}112\ \Omega$`. `$\vec u_k=\vec u_x$` y `$\vec E=Z\vec H\times\vec u_k$`: `$\vec E=-0{,}223\,e^{-50x}\cos(2\pi\cdot10^6t-50x+\pi/4)\,\vec u_z$` V/m.

**c)** `$I=\frac12E_0H_0\cos45^\circ e^{-100x}=0{,}158\,e^{-100x}$` W/m², `$\delta=2$` cm.

</details>

## 2. Desde el vector de Poynting

`$\vec S=S_0e^{-10\pi z}\cos(2\pi\cdot10^7t-5\pi z+\pi/6)\cos(2\pi\cdot10^7t-5\pi z-\pi/12)\,\vec u_z$`, con `$H_0=2$` A/m en `$z=0$` y polarización lineal. **a)** Tipo de medio. **b)** `$\sigma$` y `$E_0$`. **c)** Intensidad.

<details>
<summary>Resolución</summary>

**a)** `$2\beta=10\pi$`, `$\alpha=\beta=5\pi$`, y el desfase entre los cosenos es `$\pi/4$`: buen conductor.

**b)** `$\sigma=6{,}25$` S/m, `$|Z_c|=3{,}55\ \Omega$`, `$E_0=7{,}11$` V/m.

**c)** `$I=\frac12E_0H_0\cos45^\circ e^{-10\pi z}=5{,}03\,e^{-10\pi z}$` W/m².

</details>

## 3. Impedancia conocida

`$Z_c=100e^{i\pi/6}\ \Omega$` y `$\beta=2$` m⁻¹. **a)** `$\alpha$`. **b)** `$\omega$`. **c)** `$\varepsilon_r$` y `$\sigma$`. **d)** ¿Buen conductor?

<details>
<summary>Resolución</summary>

**a)** `$\alpha=\beta/\tan30^\circ=3{,}46$` m⁻¹.

**b)** `$\omega=|Z_c||k_c|/\mu=100\cdot4/\mu_0=3{,}18\cdot10^8$` rad/s.

**c)** De `$\alpha^2-\beta^2=8=\omega^2\mu\varepsilon$`: `$\varepsilon_r=7{,}1$`. `$\sigma=2\alpha\beta/\omega\mu=0{,}035$` S/m.

**d)** No: `$\theta\neq45^\circ$`, es un dieléctrico con pérdidas.

</details>

## 4. Polarización circular

`$\vec E=20e^{-3z}[\cos(\omega t-4z)\,\vec u_x+\mathrm{sen}(\omega t-4z)\,\vec u_y]$`, `$\omega=2\pi\cdot10^7$`. **a)** Polarización. **b)** `$\vec H$`. **c)** `$\vec S$` e intensidad. **d)** Atenuación en 10 cm.

<details>
<summary>Resolución</summary>

**a)** Amplitudes iguales y desfase `$\pi/2$`: circular.

**b)** `$|Z_c|=\omega\mu/5=15{,}8\ \Omega$`, `$\theta=0{,}644$`: `$\vec H=1{,}27e^{-3z}[\cos(\omega t-4z-\theta)\,\vec u_y-\mathrm{sen}(\omega t-4z-\theta)\,\vec u_x]$`.

**c)** `$\vec S=E_0H_0\cos\theta\,e^{-6z}\vec u_z$`, sin dependencia temporal: `$I=20{,}3\,e^{-6z}$` W/m².

**d)** `$8{,}69\cdot3\cdot0{,}1=2{,}6$` dB. No se habla de amplitud del campo al no ser lineal.

</details>

## 5. A partir de la atenuación

En un buen conductor, a 1 MHz, la intensidad baja 17,37 dB en 10 cm. **a)** `$\beta$` y `$\delta$`. **b)** `$\sigma$`. **c)** Velocidad de fase y longitud de onda.

<details>
<summary>Resolución</summary>

**a)** `$8{,}69\,\beta\cdot0{,}1=17{,}37\Rightarrow\beta=20$` m⁻¹, `$\delta=5$` cm.

**b)** `$\sigma=2\beta^2/\omega\mu=101$` S/m.

**c)** `$\alpha=20$`: `$v=3{,}14\cdot10^5$` m/s, `$\lambda=31{,}4$` cm.

</details>

## 6. Agua de mar

`$\sigma=4$` S/m, `$\varepsilon_r=81$`. **a)** ¿Buen conductor a 10 kHz y a 1 GHz? **b)** Penetración en cada caso. **c)** ¿Cuál usarías para comunicar con un submarino?

<details>
<summary>Resolución</summary>

**a)** `$\sigma/\omega\varepsilon$` vale `$8{,}9\cdot10^4$` (sí) y 0,89 (no).

**b)** A 10 kHz, `$\delta=2{,}52$` m. A 1 GHz hay que usar la fórmula general, `$\beta=\omega\sqrt{\frac{\mu\varepsilon}{2}}\sqrt{\sqrt{1+(\sigma/\omega\varepsilon)^2}-1}=77{,}4$` m⁻¹: `$\delta=1{,}3$` cm.

**c)** La frecuencia baja, porque penetra mucho más.

</details>

## 7. Cobre

`$\sigma=5{,}8\cdot10^7$` S/m. **a)** Tiempo de relajación con `$\varepsilon=\varepsilon_0$`. **b)** `$\delta$` a 50 Hz y a 100 MHz. **c)** A 100 MHz, profundidad a la que la amplitud es el 1 %.

<details>
<summary>Resolución</summary>

**a)** `$\tau=\varepsilon/\sigma=1{,}5\cdot10^{-19}$` s con este modelo sencillo (el valor real es mayor, porque `$\sigma$` depende de la frecuencia).

**b)** `$\delta=\sqrt{2/\omega\mu\sigma}$`: 9,35 mm y 6,6 µm.

**c)** `$z=\delta\ln100=30$` µm.

</details>

## 8. Dirección y polarización

`$\vec H=e^{-4\pi y}(3\,\vec u_x+4\,\vec u_z)\cos(4\pi\cdot10^7t-4\pi y)$` A/m. **a)** Polarización y medio. **b)** `$\vec E$`. **c)** Intensidad.

<details>
<summary>Resolución</summary>

**a)** Componentes en fase: lineal. `$\alpha=\beta$`: buen conductor.

**b)** `$|Z_c|=8{,}89\ \Omega$` y `$\vec E=Z\vec H\times\vec u_y$`: `$\vec E=8{,}89\,e^{-4\pi y}(-4\,\vec u_x+3\,\vec u_z)\cos(4\pi\cdot10^7t-4\pi y+\pi/4)$` V/m.

**c)** `$I=\frac12(44{,}4)(5)\cos45^\circ e^{-8\pi y}=78{,}5\,e^{-8\pi y}$` W/m².

</details>
