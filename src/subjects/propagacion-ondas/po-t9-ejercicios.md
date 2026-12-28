---
title: "Ejercicios resueltos de guías de onda"
tipo: ejercicio
tema: "Tema 9 · Ondas guiadas"
orden: 9020
resumen: "Contar modos, sacar los campos de un modo TE y analizar una guía rectangular."
keywords: [ejercicio, guía de onda, modo TE, frecuencia de corte, campo magnético, atenuación]
---

## Ejercicio 1. Cuántos modos pasan

Placas en el vacío, `$d=5$` cm, `$f=10$` GHz. ¿Qué modos se propagan? Para `$n=2$`, halla `$\lambda_g$` y las velocidades.

<details>
<summary>Solución</summary>

`$f_c=n\cdot3$` GHz: pasan `$n=1,2,3$`. Para `$n=2$`, `$\mathrm{sen}\,\theta=\sqrt{1-0{,}6^2}=0{,}8$`. `$\lambda_g=3/0{,}8=3{,}75$` cm, `$v_{fase}=3{,}75\cdot10^8$` y `$v_{energia}=2{,}4\cdot10^8$` m/s.

</details>

## Ejercicio 2. De E a H

En el vacío, `$E_y=40\,\mathrm{sen}(40\pi z)\,e^{i(\omega t-30\pi x)}$` V/m, `$d=5$` cm. Halla `$f$`, el modo, `$\vec H$` y la intensidad.

<details>
<summary>Solución</summary>

`$k=\sqrt{30^2+40^2}\,\pi=50\pi$`, `$f=7{,}5$` GHz. `$40\pi=n\pi/d\Rightarrow n=2$`.

De `$\nabla\times\vec E=-\mu_0\partial_t\vec H$`:

- `$H_x=-0{,}085\,i\cos(40\pi z)\,e^{i(\omega t-30\pi x)}$` A/m
- `$H_z=0{,}064\,\mathrm{sen}(40\pi z)\,e^{i(\omega t-30\pi x)}$` A/m

`$I=\frac12\cdot40\cdot0{,}064\,\mathrm{sen}^2(40\pi z)=1{,}27\,\mathrm{sen}^2(40\pi z)$` W/m².

</details>

## Ejercicio 3. Guía rectangular

`$a=4$` cm, `$b=2$` cm, vacío, 6 GHz. ¿Qué modos TE pasan? Halla las velocidades y cuánto se atenúa en intensidad el TE20 en 2 cm.

<details>
<summary>Solución</summary>

`$f_{10}=3{,}75$`, `$f_{01}=f_{20}=7{,}5$` GHz: solo pasa TE10. `$v_{fase}=3{,}84\cdot10^8$` y `$v_{energia}=2{,}34\cdot10^8$` m/s.

TE20: `$k=40\pi$`, `$k_c=50\pi$`, `$\beta=30\pi$` m⁻¹. Atenuación `$8{,}69\,\beta d=16{,}4$` dB.

</details>
