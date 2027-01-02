---
title: "Reflexión, transmisión y ondas estacionarias"
tipo: apunte
tema: "Tema 4 · Reflexión y refracción acústica"
orden: 4010
resumen: "Qué pasa cuando el sonido llega a otro medio: ángulos, amplitudes, energía, ángulo crítico y ondas estacionarias."
keywords: [reflexión, transmisión, Snell, ángulo crítico, ángulo de intromisión, frontera, onda estacionaria, nodo, vientre]
---

## 1. La idea

Al llegar a otro medio, parte de la onda **rebota** (reflejada, `$r$`) y parte **pasa** (transmitida, `$t$`). La que llega es la incidente, `$i$`. Los ángulos se miden desde la **normal**, la línea perpendicular a la frontera.

<figure class="fig">
<svg viewBox="0 0 400 150" role="img" aria-label="Rayo incidente, reflejado y transmitido en una frontera"><path d="M40 75H360"/><path stroke-dasharray="4 4" d="M200 10V140"/><path class="f1" d="M100 15L200 75L300 15"/><path class="f2" d="M200 75L245 140"/><text x="90" y="30">i</text><text x="303" y="30">r</text><text x="250" y="132">t</text><text x="44" y="68">medio 1</text><text x="44" y="95">medio 2</text><text x="205" y="18">normal</text></svg>
<figcaption>La frontera separa dos medios con distinta impedancia.</figcaption>
</figure>

Lo que decide cuánto rebota es el **salto de impedancia** `$Z=\rho_0v$`. Si `$Z_1=Z_2$` (y no cambia el ángulo), la onda no «nota» la frontera. Cuanto más distintas son, más se refleja. Por eso las ecografías usan gel: elimina la capa de aire entre la sonda y la piel.

## 2. Direcciones

<p class="eq" data-tex>\theta_r=\theta_i,\qquad\frac{\mathrm{sen}\,\theta_i}{v_1}=\frac{\mathrm{sen}\,\theta_t}{v_2}</p>

Las tres ondas tienen la **misma frecuencia**, pero `$k=\omega/v$` cambia con el medio.

**Cómo montar los vectores** (frontera `$z=0$`, la onda baja desde `$z>0$`):

- `$\vec k_i=k_1(\mathrm{sen}\,\theta_i\,\vec u_x-\cos\theta_i\,\vec u_z)$`
- `$\vec k_r=k_1(\mathrm{sen}\,\theta_i\,\vec u_x+\cos\theta_i\,\vec u_z)$`
- `$\vec k_t=k_2(\mathrm{sen}\,\theta_t\,\vec u_x-\cos\theta_t\,\vec u_z)$`

La componente paralela a la frontera es igual en las tres: úsalo para comprobar.

## 3. Amplitudes

<p class="eq" data-tex>\frac{p_{0r}}{p_{0i}}=\frac{Z_2\cos\theta_i-Z_1\cos\theta_t}{Z_2\cos\theta_i+Z_1\cos\theta_t},\qquad\frac{p_{0t}}{p_{0i}}=\frac{2Z_2\cos\theta_i}{Z_2\cos\theta_i+Z_1\cos\theta_t}</p>

Si el primer cociente es negativo, la reflejada lleva un desfase de `$\pi$` (la amplitud se escribe positiva).

<details>
<summary>Demostración</summary>

En la frontera la presión es igual a los dos lados, `$p_i+p_r=p_t$`, y la velocidad perpendicular también: `$(v_i-v_r)\cos\theta_i=v_t\cos\theta_t$`. Sustituye `$v=p/Z$`:

<p class="eq" data-tex>\frac{(p_i-p_r)\cos\theta_i}{Z_1}=\frac{(p_i+p_r)\cos\theta_t}{Z_2}</p>

Despejando `$p_r/p_i$` sale la primera fórmula; con `$p_t=p_i+p_r$`, la segunda.

</details>

## 4. Energía

<p class="eq" data-tex>R=\left(\frac{p_{0r}}{p_{0i}}\right)^2,\qquad T=\frac{Z_1\cos\theta_t}{Z_2\cos\theta_i}\left(\frac{p_{0t}}{p_{0i}}\right)^2,\qquad R+T=1</p>

<details class="calc">
<summary>Ejemplo: del aire al agua con incidencia normal</summary>

Con `$Z_1=415$` y `$Z_2=1{,}48\cdot10^6$` rayl:

**Paso 1.** `$p_{0r}/p_{0i}=(Z_2-Z_1)/(Z_2+Z_1)=0{,}9994$`.

**Paso 2.** `$R=0{,}9989$` y `$T=1-R=0{,}0011$`.

**Paso 3.** Solo pasa el 0,11 % de la potencia: una pérdida de unos 29,5 dB. La amplitud transmitida casi se duplica, pero en el agua esa presión transporta muy poca energía.

</details>

## 5. Dos ángulos especiales

- **Crítico** (solo si `$v_2>v_1$`): `$\mathrm{sen}\,\theta_c=v_1/v_2$`. A partir de él no hay transmisión y las fórmulas de amplitud con `$\theta_t$` real dejan de servir.
- **De intromisión**: no hay reflexión, `$Z_2\cos\theta_i=Z_1\cos\theta_t$`.

Del aire al agua, `$\theta_c=\arcsin(343/1480)=13{,}4^\circ$`: casi todo el sonido que llega inclinado a una piscina se refleja.

## 6. Ondas estacionarias

Dos ondas iguales en sentidos opuestos forman un dibujo que no avanza. Con `$x$` = distancia a una pared que refleja todo:

<p class="eq" data-tex>p=p_0\cos kx\,e^{i\omega t},\qquad v_x=-i\frac{p_0}{Z_1}\,\mathrm{sen}\,kx\,e^{i\omega t},\qquad Z=\frac{iZ_1}{\tan kx}</p>

- **Nodos** (presión siempre nula): `$kx=(2n+1)\pi/2$`.
- **Vientres** (presión máxima): `$kx=n\pi$`.
- Entre nodos seguidos hay `$\lambda/2$`. No transportan energía: `$I=0$`.

Si la pared refleja solo una parte, los máximos valen `$p_{0i}+p_{0r}$` y los mínimos `$p_{0i}-p_{0r}$`.

## 7. Prueba los ángulos

<div data-widget="po-frontera"></div>
