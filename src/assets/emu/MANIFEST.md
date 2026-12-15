# Manifest de repositorio (`Manifest.json`)

Si un repositorio público (GitHub, GitLab, Codeberg o cualquier Gitea/Forgejo) tiene `Manifest.json` en su raíz (también se lee `aetel-emu.json`, y `manifest.json` si contiene `"format": "aetel-emu"`), el emulador lo monta tal cual al cargar el enlace
(panel «Cargar desde un repositorio»): placa, microcontrolador, módulos conectados y firmware. Sin manifest, se busca el firmware: primero `proj.axf`, luego otros `.axf`/`.elf`, luego `.hex` y por último `.bin`.
También vale un enlace a un archivo `.json` (`…/blob/main/hw/Manifest.json`).

Enlace directo para compartir: `https://aetel.org/emuladores/?repo=usuario/repositorio` (vale cualquier enlace de los de abajo).
Atajo: configura los módulos en la web, carga el firmware desde un repositorio y pulsa **Guardar manifest** (en «Módulos conectados»): descarga un `Manifest.json` listo para subir, **con el firmware** que tengas cargado (`firmware` y, si no es el repositorio donde lo subas, `firmware_repo` y `firmware_ref`). Un firmware cargado desde un archivo de tu ordenador no se puede nombrar: el manifest sale sin `firmware` y el registro lo avisa.

## Qué repositorios se aceptan
Públicos, leídos desde el navegador (el servidor debe permitir CORS; si no, el error lo dice y queda subir el archivo).

| Escribes | Servidor |
|---|---|
| `usuario/repo`, `https://github.com/usuario/repo[/tree/rama]`, `…/blob/rama/ruta/proj.axf` | GitHub |
| `https://gitlab.com/grupo/subgrupo/repo[/-/tree/rama]`, `…/-/blob/rama/ruta/proj.axf` | GitLab |
| `https://codeberg.org/usuario/repo[/src/branch/rama/ruta/proj.axf]` | Codeberg (Forgejo) |
| `gitlab:servidor.org/grupo/repo` · `gitea:servidor.org/usuario/repo` (también `forgejo:`) | Servidor propio de GitLab o Gitea/Forgejo |
| `https://cualquier.sitio/ruta/proj.axf` (o `.hex`, `.bin`, `.json`) | Enlace directo a un archivo (sin búsqueda; los archivos relativos del manifest salen de su carpeta) |
| `local:/ruta/de/esta/web/` | Una carpeta de esta misma web con la estructura de un repositorio (así se publican las demos con la página). Solo de la misma web. |

Solo https, y sin direcciones IP ni nombres locales. Sin rama se usa la predeterminada.

## Qué puede decir (versión 1)

| Campo | Qué es |
|---|---|
| `format`, `version` | Siempre `"aetel-emu"` y `1`. |
| `name` | Nombre que sale en la web. |
| `mcu` | Microcontrolador: una clave de `mcus.json`. Hoy: `stm32f429zi` y `stm32l432kc`. `ch32v003` está listado pero sin máquina todavía (usa otra API en el reloj binario). |
| `svg` | Dibujo de **tu** placa (ruta relativa). Sin él se usa la NUCLEO. Se sanea: sin scripts, `foreignObject`, eventos ni referencias externas. |
| `parts_json` | Posiciones de piezas exportadas de KiCad (`{"w","h","parts":{REF:{"x","y"}},"labels":{}}`, x e y como fracción del dibujo), para usar `ref` en `onboard`. |
| `pins` | `{ "PA5": "id_del_pad" }`: qué elemento del SVG representa cada pin (se resalta al cablear un módulo). |
| `onboard` | LEDs y pulsadores de la placa: `{type: led|button, id, pin, at:[x,y] o ref, color, label, key, active}`. |
| `firmware` | Ruta del firmware compilado, en el repositorio (o en `firmware_repo`): `.axf` o `.elf`, un Intel HEX (`.hex`) o un binario (`.bin`). Sin este campo, y sin manifest, se busca en el repositorio. |
| `firmware_address` | Solo para un `.bin`: dónde se carga (`"0x08000000"`, el inicio de la flash, por defecto). Un `.hex` ya trae sus direcciones. |
| `firmware_repo`, `firmware_ref` | Opcionales: de dónde bajar el firmware si no está en el repositorio del manifest (`firmware_repo` con cualquiera de las formas de la tabla de arriba; `firmware_ref` rama, etiqueta o commit). |
| `parts` | Módulos conectados: los mismos objetos del JSON de conexionado (`type`: `lm75b`, `ina226`, `htu31d`, `ms5607`, `ltc2959`, `ms1s1`, `adxl34x` (`adxl343`…`adxl346`), `st7565r`, `st7920` (12864B de la Ender), `ssd1306`, `bh1750`, `encoder`, `joystick`, `rgb_led`, `potentiometer`, `ldr`, `sevenseg`…). `ms5607` es I2C (con `SCL`/`SDA` o `bus: "i2c1"`) o SPI (con `SCK`, `MOSI`, `MISO`, `CS` o `bus: "spi1"`). |
| `network` | La red virtual (solo en placas con Ethernet): `{ "mode": "none" \| "fetch" \| "wisp" }` o una topología completa `{ "version": 1, "networks": [...], "nodes": [...] }` (la del editor del panel Red: servidores simulados, direcciones, retardos). Sin contraseñas ni salas. **Guardar manifest** la incluye si la red está en marcha. |
| `script` | Ruta de un `.js` del repositorio que reacciona a lo que hace el microcontrolador (ver «Script de la placa»). |
| `presets`, `layout`, `probes`, `macros` | Como en el JSON de conexionado. |

La máquina es siempre una de las integradas: el manifest no puede traer su propio wasm. El único código que admite es `script`, que corre aislado. Todo se valida campo a campo
(rutas relativas sin `..`, pines `PA0`–`PK15`, tipos conocidos, tamaños máximos) y los errores salen en el registro.

## Índice de un repositorio de demos (`Manifest.json` con `"format": "aetel-emu-index"`)

Un repositorio con varias configuraciones y firmwares puede llevar en su raíz un índice que la página lee en vez de buscar:

```json
{
	"format": "aetel-emu-index", "version": 1,
	"name": "Demos de AETEL", "description": "…",
	"default": "sensors-demo",
	"demos": [{
		"id": "sensors-demo", "name": "Sensores I2C y SPI", "description": "…", "tags": ["i2c", "spi"],
		"targets": {
			"stm32f429zi": { "manifest": "projects/sensors-demo/target/f429/sensors-demo-f429.emu.json",
				"firmware": ["prebuilt/sensors-demo-f429.axf", { "path": "prebuilt/sensors-demo-f429.hex", "name": "Intel HEX" }] },
			"stm32l432kc": { "manifest": "…/sensors-demo-l432.emu.json", "firmware": ["…/sensors-demo-l432.axf"] }
		}
	}]
}
```

- Cada `targets.<mcu>` es la configuración de esa demo en esa placa (un manifest normal, de los de arriba) y la lista de firmwares que ofrece; el primero es el que se carga, y si hay varios la página deja elegir.
- La página lo enseña como tarjetas: cada demo con sus placas. Con la placa de la página, «Cargar»; con otra, «Abrir en…» (la misma página con esa placa: `?board=…&repo=…&path=…&fw=…`).
- La demo de la primera visita es `default` si tiene configuración para la placa, o la primera que la tenga.
- Nombres: la configuración de cada demo se llama `<proyecto>-<placa>.emu.json` para distinguirla fuera de su carpeta. Los nombres que busca la página en la raíz siguen siendo `Manifest.json`, `aetel-emu.json` y `manifest.json`.
- Rutas relativas a la raíz del repositorio, sin `..`; como máximo 64 demos, 8 placas por demo y 8 firmwares por placa.

## Módulos analógicos y de visualización

- `potentiometer`: `{ "value": 1.65, "pins": { "OUT": "PA0" } }` (o `"pin": "PA0"`). `value` son voltios (0 a 3,3) en la entrada del ADC.
- `ldr`: fotorresistencia en un divisor con una resistencia fija. `value` son lux (300 por defecto): la tensión es `3,3 · lux / (lux + half)`, con `half` = 300 lux (la mitad de la alimentación) salvo que lo cambies.
- `sevenseg`: display multiplexado de 1 a 4 dígitos: `{ "digits": 2, "common": "cathode" | "anode", "drive": "npn_high" | "pnp_low" | "direct", "pins": { "A".."G", "DP", "DIG1", "DIG2" } }`. Un segmento se enciende con nivel alto (cátodo común) o bajo (ánodo común); `drive` dice cómo se elige el dígito: nivel alto de un transistor NPN, nivel bajo de uno PNP, o el propio pin del microcontrolador (`direct`). Cada dígito brilla tanto como el tiempo que el firmware lo tiene encendido, así que se ven los dos aunque se barran a 1 kHz.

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

## Script de la placa (`script`)

Con `"script": "board.js"` el manifest trae código JavaScript que se ejecuta **aislado**: en un worker dentro de un `iframe sandbox` sin acceso a la página, sus cookies ni su almacenamiento, y con una política de seguridad (`default-src 'none'`) que impide cualquier petición de red. Solo habla con la página por mensajes que la página comprueba: puede leer los pines que pida y el texto del puerto serie, y cambiar `fill`, `opacity`, `visible` y `text` de elementos del dibujo SVG **por su `id`** (el SVG de tu placa, en `svg`), pulsar un pin de entrada y escribir en el registro, con un límite de mensajes por segundo. Si deja de responder (un bucle infinito) se detiene. Máximo 64 KB.

```js
emu.watch(["PB0", { pin: "PB7", duty: true }]);       // pines a vigilar (duty: fracción de tiempo en alto, para PWM)
emu.on("pin", "PB0", (level, duty) => emu.led("led1", level, "#22c55e"));
emu.on("uart", text => emu.text("pantalla", text.trim().slice(-16)));
emu.on("tick", ms => {});                              // unas 30 veces por segundo
emu.on("start", () => emu.log("arrancó"));             // también "stop"
emu.set("rele", { fill: "#ef4444", opacity: 1, visible: true });
emu.pin("PA0", 1);                                     // un pulsador, una línea de un sensor…
```

## Encoder (`encoder`)

Módulo con tres señales (`A`, `B`, `SW`) y `active` (`low` por defecto). La interfaz es una perilla (arrastrar, rueda, flechas; Intro o clic en el centro pulsan). Campos opcionales, que solo se guardan si se salen del valor por defecto:

| Campo | Valores | Defecto | Qué hace |
|---|---|---|---|
| `steps` | `1`, `2`, `4` | `4` | Cambios del código de cuadratura (A/B) por muesca. Hay encoders reales de cada tipo. |
| `detents` | `12`, `16`, `20`, `24`, `30` | `20` | Muescas por vuelta de la perilla (solo cambia el dibujo y cuánto hay que arrastrar). |
| `bounce` | `true` / `false` | `false` | Añade un par de rebotes antes de cada cambio real (el nivel va, vuelve y va otra vez). |

El código de cuadratura va en el orden A/B `00 → 10 → 11 → 01` al girar a la derecha (↻) y reposa en `11`. Cada cambio de nivel va en su propio fotograma (unas 60 por segundo), así que el giro máximo son unos 15 muescas por segundo con `steps: 4`; si se gira más deprisa, las muescas que pasan de 8 pendientes se descartan.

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

## Acelerómetro ADXL34x
`type`: `adxl34x` (o `adxl343`…`adxl346`; el 346 contesta DEVID 0xE6, el resto 0xE5). Por I2C (`SCL`, `SDA`, `addr` 0x53 o 0x1D) o por SPI de 4 hilos (`SCK`, `MOSI`, `MISO`, `CS`; trama: bit 7 lectura, bit 6 varios bytes). `INT1` e `INT2` son opcionales y llegan al pin indicado (configúralo como entrada o EXTI en el firmware). `x`, `y`, `z` son la aceleración en g (por defecto 0, 0, 1) y `noise_mg` el ruido.

```json
{ "id": "acc", "type": "adxl345", "bus": "i2c1", "addr": "0x53", "x": 0, "y": 0, "z": 1,
  "pins": { "SCL": "PB8", "SDA": "PB9", "INT1": "PG0", "INT2": "PG1" } }
```
Modelado: registros y valores de reinicio, ritmo de muestreo, rango y FULL_RES, offsets, FIFO (bypass, FIFO, stream, trigger), watermark, overrun, INT_ENABLE/INT_MAP/INT_SOURCE, INT_INVERT, golpe simple y doble, actividad (DC/AC), inactividad, enlace y auto-sleep, caída libre. No: SPI de 3 hilos, autotest, ancho de banda analógico, orientación del 344/346.

## La demo de la primera visita

Una página que lleva `data-demo-repo="usuario/demo_FWs"` (repositorio de demos) o `data-demo-local="/assets/emu/demos/"` (copia publicada con la propia web) carga, la primera vez que un visitante abre cada placa (si no abrió ningún enlace `?repo=` ni guardó nada), el manifest que dice `"demo"` en el `board.json` de esa placa. Si el repositorio no responde se usa la copia local, y si tampoco, el firmware de demostración de la propia placa. Después la página conserva el trabajo del visitante.

## Qué tiene cada placa

- **NUCLEO-F429ZI**: SPI1 a SPI6, I2C1 a I2C3, ADC (potenciómetros), SDIO, Ethernet.
- **NUCLEO-L432KC**: SPI1 y SPI3, I2C1 e I2C3 (los mismos sensores y pantallas que la F429), ADC1 (potenciómetros y LDR en PA0 a PA7, PB0 y PB1), sin SDIO ni Ethernet. Los pines que existen son la lista `gpio` de su `board.json`, y los que puede ser cada señal están en `buses.json` (`mcus` → `stm32l432kc`).
- Los temporizadores leen un encoder en modo interfaz de encoder (`SMCR.SMS` = 1, 2 o 3) con las señales A y B de un módulo `encoder` conectadas a los pines TI1 y TI2 del temporizador (en alternate function), y capturan el contador en el flanco de una entrada (`CCxS` = 01). No hay filtros de entrada.

## Shunt (`ltc2959`, `ina226`)

`parts[].shunt_mohm`: resistencia de medida en mΩ, editable en «Módulos conectados». Por defecto 50 (LTC2959) y 100 (INA226). LTC2959: fondo de escala 97,5 mV / shunt.

## Varias instancias

`?inst=a` separa la configuración guardada. La web de la placa va en `board/a/<puerto>/`.

## Servicios

`"services": [{ "id": "web", "type": "http", "port": 80, "open": "panel", "scripts": false }]`. Botón en la barra cuando la placa tiene IP. Con `scripts`, la página corre con el origen del sitio.

## Créditos

Icono `website-generic.svg`: «Website (generic)», Amido, dominio público. https://www.svgrepo.com/svg/331785/website-generic/ (fuente: https://github.com/amido/azure-vector-icons).

## Cómo montar mi proyecto

1. Cablea los módulos en «Módulos conectados» y usa «Guardar manifest».
2. Sube al repositorio el manifest y el firmware.
3. SD con contenido: genera la imagen con `tools/make_sd_image.py` y pon `"image": "emu/sd/card.img"` en la parte `sdcard`. Las escrituras se guardan en el navegador.
4. Web de la placa: activa el servicio en RED, «Servicios habilitados del emulador».
5. Abre `/emuladores/?repo=usuario/repo`.

## Grupos y enlaces

En el índice: `"groups": [{ "id": "g", "name": "GardenISE completo", "members": ["master", "slave"], "link": { "preset": "uart-cross" } }]`. El selector ofrece «Abrir 2ª placa» (ventana aparte).

Enlaces: `uart-cross` (con línea de despertar), `uart-null` (sin ella), `bt-serial` (`options.latency` en ms, `options.loss` de 0 a 1). Servicios `mqtt` y `ftp`: botón que abre su sección en RED.

Plantillas: `plantillas/una-placa` y `plantillas/dos-placas`. Copia la carpeta y añade tu firmware en `firmware/`.

### Enlace propio

`"link": { "module": "emu/mi-enlace.js" }`. Módulo ES: `export default function link({ a, b, options, log })`. `a` y `b`: `on("uart", (n, bytes))`, `on("pin", (port, pin, nivel))`, `on("ready")`, `uart_in(n, bytes)`, `pin_in(port, pin, nivel)`. Corre aislado, sin red ni acceso a la página.

Ejemplo 1: `plantillas/dos-placas/emu/mi-enlace.js`. Ejemplo 2, eco en la propia placa:

```js
export default function link({ a }) {
	a.on("uart", (n, bytes) => a.uart_in(n, bytes));
}
```

Con más de dos miembros, el enlace une por parejas en orden (1.º con 2.º, 3.º con 4.º); una suelta va sin enlace.

`spi-master-slave` (`options.spi`: 1 a 3, por defecto 1): la respuesta del esclavo llega al maestro con retraso (0xFF hasta entonces); el protocolo debe tolerarlo. Sin DMA en el esclavo probado.

`i2c-master-slave` (`options.i2c`: 1 a 3): una placa es maestro y la otra esclavo; el reloj se estira mientras responde. Sin respuesta en 2 s, NACK. Usa timeouts del HAL de 3 s o más. Interrupciones y DMA sin probar.

`esp32c6-at`: cada placa habla por USART3 con un ESP32-C6 virtual. Comandos: `AT`, `ATE0/1`, `AT+GMR`, `AT+RST`, `AT+CWMODE=`, `AT+CWJAP=`, `AT+CIFSR`, `AT+CIPSTART=`, `AT+CIPSEND=n`, `AT+CIPCLOSE`. Lo enviado llega a la otra como `+IPD,n:`. No abre red real.

## Dos placas

En la barra: elegir canal y «Abrir 2ª placa». Se abre otra ventana del emulador; carga en ella su firmware. La primera ventana hace de enlace: no la cierres ni cambies de demo en ella.
