# Manifest de repositorio (`aetel-emu.json`)

Si un repositorio público de GitHub tiene `aetel-emu.json` en su raíz, el emulador lo monta tal cual al cargar el enlace
(panel «Cargar desde GitHub»): placa, microcontrolador, módulos conectados y firmware. Sin manifest, se busca el `.axf` como antes.
También vale un enlace a un archivo `.json` (`…/blob/main/hw/aetel-emu.json`), y `manifest.json` si contiene `"format": "aetel-emu"`.

Enlace directo para compartir: `https://aetel.org/emuladores/?repo=usuario/repositorio`.
Atajo: configura los módulos en la web y pulsa **Guardar manifest** (en «Módulos conectados»): descarga un `aetel-emu.json` listo para subir.

## Qué puede decir (versión 1)

| Campo | Qué es |
|---|---|
| `format`, `version` | Siempre `"aetel-emu"` y `1`. |
| `name` | Nombre que sale en la web. |
| `mcu` | Microcontrolador: una clave de `mcus.json`. Hoy: `stm32f429zi`. `ch32v003` está listado pero sin máquina todavía (usa otra API en el reloj binario). |
| `svg` | Dibujo de **tu** placa (ruta relativa). Sin él se usa la NUCLEO. Se sanea: sin scripts, `foreignObject`, eventos ni referencias externas. |
| `parts_json` | Posiciones de piezas exportadas de KiCad (`{"w","h","parts":{REF:{"x","y"}},"labels":{}}`, x e y como fracción del dibujo), para usar `ref` en `onboard`. |
| `pins` | `{ "PA5": "id_del_pad" }`: qué elemento del SVG representa cada pin (se resalta al cablear un módulo). |
| `onboard` | LEDs y pulsadores de la placa: `{type: led|button, id, pin, at:[x,y] o ref, color, label, key, active}`. |
| `firmware` | Ruta del `.axf`/`.elf` compilado, en el repositorio. |
| `parts` | Módulos conectados: los mismos objetos del JSON de conexionado (`type`: `lm75b`, `ina226`, `htu31d`, `ms5607`, `ltc2959`, `ms1s1`, `st7565r`, `st7920` (12864B de la Ender), `ssd1306`, `bh1750`, `encoder`, `joystick`, `rgb_led`…). |
| `presets`, `layout`, `probes`, `macros` | Como en el JSON de conexionado. |

La máquina es siempre una de las integradas: el manifest no puede traer su propio wasm ni código. Todo se valida campo a campo
(rutas relativas sin `..`, pines `PA0`–`PK15`, tipos conocidos, tamaños máximos) y los errores salen en el registro.

## Ejemplo

```json
{
	"$schema": "https://aetel.org/assets/emu/manifest.schema.json",
	"format": "aetel-emu",
	"version": 1,
	"name": "Práctica 3: estación meteo",
	"mcu": "stm32f429zi",
	"firmware": "build/proj.axf",
	"parts": [
		{ "id": "lcd", "type": "st7920", "bus": "spi1", "pins": { "SCK": "PA5", "MOSI": "PA7", "CS": "PD14", "RST": "PA6" } },
		{ "id": "htu31d", "type": "htu31d", "bus": "i2c1", "addr": "0x41", "value": 22, "rh": 40, "pins": { "SCL": "PB8", "SDA": "PB9" } },
		{ "id": "ms5607", "type": "ms5607", "bus": "i2c1", "addr": "0x76", "value": 20, "pressure": 1013.25, "pins": { "SCL": "PB8", "SDA": "PB9" } },
		{ "id": "enc", "type": "encoder", "active": "low", "pins": { "A": "PE9", "B": "PE11", "SW": "PE13" } }
	]
}
```

Con placa propia (la tuya, exportada de KiCad):

```json
{
	"format": "aetel-emu", "version": 1, "name": "Mi shield", "mcu": "stm32f429zi",
	"svg": "hw/pcb.svg", "parts_json": "hw/parts.json",
	"pins": { "PA5": "pad_sck" },
	"onboard": [
		{ "type": "led", "id": "d1", "pin": "PB0", "ref": "D1", "color": "#ff3030" },
		{ "type": "button", "id": "sw1", "pin": "PC13", "ref": "SW1", "active": "low", "key": "b" }
	],
	"firmware": "build/proj.axf",
	"parts": []
}
```

## Cómo se carga
1. `aetel-emu.json` (o `manifest.json` nuestro) por `raw.githubusercontent.com`; se valida.
2. Se descarga y sanea el SVG, y `parts_json` si lo hay.
3. Se monta la placa, el preset `repo` con los `parts`, y se descarga y arranca el firmware.
4. «Volver a la placa original» restaura la NUCLEO y su configuración (lo del manifest no se guarda en el navegador).

## Otro microcontrolador
Una entrada de `mcus.json` dice qué `arch` y qué wasm usa. Para el CH32V003 del reloj binario falta un adaptador en la web
(su API es `set_gpio_in`, `attach_rtc`, `read_memory` y `symbols.json`, no la de Cortex-M de `emu.js`) y su `.bin` en lugar de `.axf`.
Cuando exista, basta con poner `"supported": true`.

## Analógico (reservado, aún no funciona)
El campo `analog` se valida y se guarda, pero hoy se ignora con un aviso. Diseño previsto, para que los manifests de hoy no cambien:

```json
"analog": {
	"engine": "ngspice",
	"step_us": 10,
	"netlist": "analog/filtro.cir",
	"ports": {
		"VIN":  { "from": "PA4", "kind": "gpio" },
		"VADC": { "to": "PA3", "kind": "adc" }
	},
	"subsystems": [ { "id": "fuente", "netlist": "analog/buck.cir", "ports": { "EN": { "from": "PE5", "kind": "gpio" }, "VOUT": { "to": "PA0", "kind": "adc", "scale": 0.5 } } } ]
}
```
- Motor: ngspice compilado a WebAssembly (carga por demanda, como el wasm del MCU), en un `Worker`.
- Cosimulación por pasos: cada `step_us` de tiempo virtual el emulador pasa a SPICE el nivel de los pines `from` (fuentes lógicas o PWM por duty) y lee los nodos `to` para dárselos al ADC/comparador del MCU.
- Los subsistemas son netlists (`.cir`/`.subckt`) con puertos ligados a pines o a otros subsistemas; el SVG puede llevar sondas (nodos) que se pintan en el osciloscopio de la web.
- Los límites (tamaño de netlist, pasos, tiempo de CPU) se validarán igual que el resto del manifest: es datos, no código.
