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

## Por qué esto no basta con "subir un fichero"

El cargador real no acepta cualquier perfil que le mandes: antes de instalarlo comprueba una
**firma criptográfica** contra una clave pública grabada de fábrica (ECDSA P-256, igual que
podrías ver en un bootloader tipo MCUboot). Sin esa firma, el firmware se descarta sin
instalarse — ni siquiera llega a ejecutarse.

Esto es lo que hace seguro un OTA en un dispositivo real: la clave privada de firma nunca debería
salir de la máquina de fabricación. El problema no es el algoritmo (ECDSA P-256 es robusto si se
usa bien) — es lo que pasa cuando **la clave privada se filtra** por un despliegue mal
gestionado, queda en un NAS de respaldos, en un histórico de comandos, en un correo. A partir de
ahí, cualquiera que la encuentre puede firmar lo que quiera y el dispositivo lo aceptará como si
viniera del fabricante: la firma es necesaria, pero no es *tuya* si no proteges la clave.

En el documento interno [`/intern/ups48-revc.html`](/intern/ups48-revc.html) hay un panel OTA que
hace esto de verdad con Web Crypto: firma con una clave privada (si la tienes) y verifica contra
la clave pública de fábrica antes de aplicar nada. Si la firma no verifica, se rechaza — igual
que haría el bootloader real.
