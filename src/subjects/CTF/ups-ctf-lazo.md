---
title: "Lazo de carga del UPS"
tipo: herramienta
tema: UPS
orden: 1
tags: []
noindex: true
resumen: "El lazo de control que carga las baterías de plomo del UPS: toca FLOAT_VOLTAGE_MV y la rampa, y mira si Steve se entera."
keywords: [UPS, buck-boost, TIM1, PI, carga de baterías, plomo-ácido, CTF]
---

Esto es lo que corre de verdad dentro del UPS: un regulador PI que ajusta el PWM de TIM1 para el buck-boost que carga las baterías de plomo-ácido.

<div data-widget="ups-ctf-lazo"></div>

`FLOAT_VOLTAGE_MV` y `CHARGE_RAMP_MVPS` son los mismos nombres que `app/charge_profile.h` del firmware. Lo demás — `GASSING_THRESHOLD_MV`, `STEVE_HARD_TRIP_MV`, `STEVE_RATE_TRIP_MVPS` — no se toca desde el cargador: son de fábrica.
