---
title: "Ejercicios resueltos de reflexión EM"
tipo: ejercicio
tema: "Tema 8 · Reflexión de ondas EM"
orden: 8020
resumen: "Ángulo de Brewster con las dos componentes, reflexión total y choque contra un conductor."
keywords: [ejercicio, Fresnel, Brewster, reflexión total, conductor, intensidad]
---

## Ejercicio 1. Las dos componentes a la vez

Del vacío (`$z>0$`) a un medio con `$n_2=\sqrt3$` en `$z=0$`, con `$\theta_i=60^\circ$`:
`$\vec E_i=(5\,\vec u_x+10\,\vec u_y+5\sqrt3\,\vec u_z)\cos(6\pi\cdot10^8t-\sqrt3\pi x+\pi z)$` V/m. Halla `$\vec E_r$` y `$\vec E_t$`.

<details>
<summary>Solución</summary>

`$\theta_t=30^\circ$`. La componente `$\perp$` es `$10\,\vec u_y$` y la `$\parallel$` mide 10 V/m. Es el ángulo de Brewster: `$r_\parallel=0$`, `$r_\perp=-0{,}5$`, `$t_\perp=0{,}5$`, `$t_\parallel=1/\sqrt3$`.

- `$\vec E_r=-5\,\vec u_y\cos(6\pi\cdot10^8t-\sqrt3\pi x-\pi z)$`
- `$\vec E_t=(5\,\vec u_x+5\,\vec u_y+2{,}89\,\vec u_z)\cos(6\pi\cdot10^8t-\sqrt3\pi x+3\pi z)$`

Comprobación: en `$z=0$` las componentes `$x$` e `$y$` coinciden a ambos lados.

</details>

## Ejercicio 2. Ángulos especiales

De `$n_1=2$` a `$n_2=1$`: halla el ángulo crítico y el de Brewster.

<details>
<summary>Solución</summary>

`$\theta_c=\arcsin0{,}5=30^\circ$` y `$\theta_B=\arctan0{,}5=26{,}6^\circ$`. Brewster siempre queda por debajo del crítico.

</details>

## Ejercicio 3. Contra un conductor

Desde el aire, incidencia normal, 5 W/m², `$n_{2c}=10(1-i)$`. ¿Cuánta intensidad entra?

<details>
<summary>Solución</summary>

`$R=\dfrac{|-9+10i|^2}{|11-10i|^2}=\dfrac{181}{221}=0{,}819$`. Entra `$5(1-R)=0{,}90$` W/m².

</details>
