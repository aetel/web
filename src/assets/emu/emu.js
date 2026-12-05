(function () {
"use strict";

const root = document.getElementById("emu");
if (!root) {
	return;
}

const BASE = root.dataset.base || "/assets/emu/";
const BOARD_ID = root.dataset.board || "nucleo-f429zi";
const BOARD_URL = BASE + "boards/" + BOARD_ID + "/";
const STORE_KEY = "emu-config:" + BOARD_ID;
const NS = "http://www.w3.org/2000/svg";

const $ = id => document.getElementById(id);

const scope = () => ({ widgets: [], inputs: [], keys: new Map() });

const app = {
	board: null,
	base: null,
	base_svg: "",
	mcus: {},
	manifest: null,
	transient: false,
	buses: {},
	config: { parts: [] },
	preset: "custom",
	emulator: null,
	cpu: null,
	ready: false,
	firmware: null,
	fixed: scope(),
	dyn: scope(),
	pin_els: new Map(),
	marked: [],
	started: 0,
	last: null,
	wiring: new Map(),
	editing: -1,
};

// where the parts being built register their inputs and keys
let cur = app.fixed;

// page layout (card widths and order, open panels, probes), kept in the browser
const UI_KEY = "emu-ui:" + BOARD_ID;

// baudrates del terminal serie; "auto" sigue al del firmware
const BAUDS = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200, 230400, 460800, 921600];
const valid_baud = b => b === "auto" || BAUDS.includes(b);

const valid_macro = m => !!m && typeof m.name === "string" && typeof m.data === "string";

function ui_load() {
	let s = null;
	try {
		s = JSON.parse(localStorage.getItem(UI_KEY));
	} catch (e) {
		// (nothing saved, or damaged)
	}
	s = s && typeof s === "object" ? s : {};
	return {
		w: s.w || {},
		order: Array.isArray(s.order) ? s.order : [],
		open: s.open || {},
		probes: Array.isArray(s.probes) ? s.probes : [],
		macros: Array.isArray(s.macros) ? s.macros.filter(valid_macro) : null,
		baud: valid_baud(s.baud) ? s.baud : "auto",
		gh: typeof s.gh === "string" ? s.gh.slice(0, 300) : "",
	};
}

function ui_save() {
	try {
		localStorage.setItem(UI_KEY, JSON.stringify(app.ui));
	} catch (e) {
		// (storage may be off)
	}
}

app.ui = ui_load();

// a <details data-panel> that remembers whether it was open
function panel(d) {
	const k = d.dataset.panel;
	if (k in app.ui.open) {
		d.open = !!app.ui.open[k];
	}
	d.addEventListener("toggle", () => {
		app.ui.open[k] = d.open;
		ui_save();
	});
}

const ALL_PINS = [];
for (const port of "ABCDEFG") {
	for (let n = 0; n < 16; n++) {
		ALL_PINS.push("P" + port + n);
	}
}
ALL_PINS.push("PH0", "PH1");

// what a fresh page starts with (and "Restablecer" returns to)
const DEFAULT_PRESET = {
	"id": "default",
	"name": "Predeterminada",
	"parts": [
		{
			"id": "lcd",
			"type": "st7565r",
			"bus": "spi1",
			"pins": {
				"SCK": "PA5",
				"MOSI": "PA7",
				"CS": "PD14",
				"A0": "PF13",
				"RST": "PA6"
			}
		},
		{
			"id": "rgb",
			"type": "rgb_led",
			"active": "high",
			"pins": {
				"R": "PD13",
				"G": "PD12",
				"B": "PD11"
			}
		},
		{
			"id": "joy",
			"type": "joystick",
			"active": "high",
			"pins": {
				"UP": "PB10",
				"DOWN": "PE12",
				"LEFT": "PE14",
				"RIGHT": "PB11",
				"CENTER": "PE15"
			}
		},
		{
			"id": "lm75b",
			"type": "lm75b",
			"bus": "i2c1",
			"addr": "0x48",
			"value": 25,
			"pins": {
				"SCL": "PB8",
				"SDA": "PB9"
			}
		},
		{
			"id": "ina226",
			"type": "ina226",
			"bus": "i2c1",
			"addr": "0x40",
			"bus_v": 5,
			"current_ma": 509,
			"shunt_mohm": 100,
			"pins": {
				"SCL": "PB8",
				"SDA": "PB9"
			}
		}
	],
	"layout": {
		"w": {
			"joy": 6,
			"lcd": 12,
			"rgb": 6,
			"lm75b": 6,
			"ina226": 6,
			"probe-2": 12,
			"console-2": 12
		},
		"order": [
			"lcd",
			"joy",
			"ina226",
			"rgb",
			"lm75b",
			"console-2",
			"probe-2"
		]
	},
	"probes": [
		{
			"id": "probe-2",
			"tb": "50000",
			"ch": [
				{
					"pin": "PB0",
					"color": "green"
				},
				{
					"pin": "PB14",
					"color": "red"
				}
			]
		}
	]
};

// ---- what can be connected ----

const SPI_PINS = { SCK: "PA5", MOSI: "PA7", CS: "PD14", DC: "PF13", RST: "PA6" };
const I2C_PINS = { SCL: "PB8", SDA: "PB9" };

const CATALOG = {
	st7565r: {
		label: "Pantalla LCD ST7565R 128×32 (SPI)",
		bus: "spi",
		signals: ["SCK", "MOSI", "CS", "A0", "RST"],
		size: [128, 32],
		defaults: { id: "lcd", type: "st7565r", bus: "spi1", pins: { SCK: "PA5", MOSI: "PA7", CS: "PD14", A0: "PF13", RST: "PA6" } },
	},
	st7920: {
		label: "Pantalla gráfica 12864B V2.0 (ST7920, SPI serie)",
		info: "Módulo 12864 de la impresora 3D (RepRap Full Graphic Smart Controller): CS es el pin RS del módulo (activo en alto), MOSI es R/W (SID) y SCK es E. Modo gráfico; el modo texto no se dibuja.",
		bus: "spi",
		signals: ["SCK", "MOSI", "CS", "RST"],
		size: [128, 64],
		defaults: { id: "lcd12864", type: "st7920", bus: "spi1", pins: { SCK: "PA5", MOSI: "PA7", CS: "PD14", RST: "PA6" } },
	},
	st7735: {
		label: "Pantalla TFT ST7735 160×80 en color (SPI)",
		bus: "spi",
		signals: ["SCK", "MOSI", "CS", "DC", "RST"],
		size: [160, 80],
		defaults: { id: "tft", type: "st7735", bus: "spi1", pins: { ...SPI_PINS } },
	},
	"ssd1306-i2c": {
		label: "Pantalla OLED SSD1306 128×64 (I2C)",
		bus: "i2c",
		signals: ["SCL", "SDA"],
		size: [128, 64],
		addr: "0x3c",
		defaults: { id: "oled", type: "ssd1306", bus: "i2c1", addr: "0x3c", pins: { ...I2C_PINS } },
	},
	"ssd1306-spi": {
		label: "Pantalla OLED SSD1306 128×64 (SPI)",
		bus: "spi",
		signals: ["SCK", "MOSI", "CS", "DC", "RST"],
		size: [128, 64],
		defaults: { id: "oled", type: "ssd1306", bus: "spi1", pins: { ...SPI_PINS } },
	},
	lm75b: {
		label: "Sensor de temperatura LM75B (I2C)",
		bus: "i2c",
		signals: ["SCL", "SDA"],
		addr: "0x48",
		defaults: { id: "lm75b", type: "lm75b", bus: "i2c1", addr: "0x48", value: 25, pins: { ...I2C_PINS } },
	},
	ina226: {
		label: "Monitor de corriente INA226 (I2C)",
		bus: "i2c",
		signals: ["SCL", "SDA"],
		addr: "0x40",
		defaults: { id: "ina226", type: "ina226", bus: "i2c1", addr: "0x40", bus_v: 5, current_ma: 100, shunt_mohm: 100, pins: { ...I2C_PINS } },
	},
	bh1750: {
		label: "Sensor de luz BH1750 (I2C)",
		bus: "i2c",
		signals: ["SCL", "SDA"],
		addr: "0x23",
		defaults: { id: "bh1750", type: "bh1750", bus: "i2c1", addr: "0x23", value: 100, pins: { ...I2C_PINS } },
	},
	htu31d: {
		label: "Temperatura y humedad HTU31D (I2C)",
		bus: "i2c",
		signals: ["SCL", "SDA"],
		addr: "0x40",
		defaults: { id: "htu31d", type: "htu31d", bus: "i2c1", addr: "0x40", value: 25, rh: 50, pins: { ...I2C_PINS } },
	},
	ms5607: {
		label: "Barómetro MS5607 (I2C)",
		bus: "i2c",
		signals: ["SCL", "SDA"],
		addr: "0x76",
		defaults: { id: "ms5607", type: "ms5607", bus: "i2c1", addr: "0x76", value: 20, pressure: 1013.25, pins: { ...I2C_PINS } },
	},
	ltc2959: {
		label: "Medidor de batería LTC2959 (I2C)",
		bus: "i2c",
		signals: ["SCL", "SDA"],
		addr: "0x63",
		defaults: { id: "ltc2959", type: "ltc2959", bus: "i2c1", addr: "0x63", bus_v: 12, current_ma: 500, temp: 25, shunt_mohm: 50, pins: { ...I2C_PINS } },
	},
	ms1s1: {
		label: "Presión MS1S1 / MSP100 (SPI)",
		bus: "spi",
		signals: ["SCK", "MISO", "CS"],
		defaults: { id: "ms1s1", type: "ms1s1", bus: "spi4", psi: 50, value: 25, pins: { SCK: "PE2", MISO: "PE5", CS: "PE4" } },
	},
	encoder: {
		label: "Encoder rotatorio con pulsador",
		signals: ["A", "B", "SW"],
		active: true,
		defaults: { id: "enc", type: "encoder", active: "low", pins: { A: "PE9", B: "PE11", SW: "PE13" } },
	},
	"sdcard-sdio": {
		label: "Tarjeta SD (SDIO)",
		bus: "sdio",
		signals: ["CK", "CMD", "D0", "D1", "D2", "D3", "CD"],
		optional: ["D1", "D2", "D3", "CD"],
		card: true,
		defaults: { id: "sd", type: "sdcard", bus: "sdio1", size_mb: 16, pins: { CK: "PC12", CMD: "PD2", D0: "PC8", D1: "PC9", D2: "PC10", D3: "PC11" } },
	},
	"sdcard-spi": {
		label: "Tarjeta SD (SPI)",
		bus: "spi",
		signals: ["SCK", "MISO", "MOSI", "CS", "CD"],
		optional: ["CD"],
		card: true,
		defaults: { id: "sd", type: "sdcard", bus: "spi4", size_mb: 16, pins: { SCK: "PE2", MISO: "PE5", MOSI: "PE6", CS: "PE4" } },
	},
	potentiometer: {
		label: "Potenciómetro 0–3,3 V (ADC)",
		pin: true,
		defaults: { id: "pot", type: "potentiometer", pin: "PA3", value: 1.65 },
	},
	led: {
		label: "LED",
		pin: true,
		color: true,
		active: true,
		defaults: { id: "led", type: "led", pin: "PB0", color: "#ef4444", active: "high" },
	},
	rgb_led: {
		label: "LED RGB",
		signals: ["R", "G", "B"],
		active: true,
		defaults: { id: "rgb", type: "rgb_led", active: "high", pins: { R: "PD13", G: "PD12", B: "PD11" } },
	},
	button: {
		label: "Pulsador",
		pin: true,
		active: true,
		defaults: { id: "button", type: "button", pin: "PC13", active: "high" },
	},
	joystick: {
		label: "Joystick de 5 posiciones",
		signals: ["UP", "DOWN", "LEFT", "RIGHT", "CENTER"],
		active: true,
		defaults: { id: "joy", type: "joystick", active: "high", pins: { UP: "PB10", DOWN: "PE12", LEFT: "PE14", RIGHT: "PB11", CENTER: "PE15" } },
	},
};

function catalog_key(part) {
	if (part.type === "ssd1306") {
		const i2c = (part.pins && part.pins.SCL) || String(part.bus || "").toLowerCase().startsWith("i2c");
		return i2c ? "ssd1306-i2c" : "ssd1306-spi";
	}
	if (part.type === "sdcard") {
		const spi = (part.pins && (part.pins.MISO || part.pins.SCK)) || String(part.bus || "").toLowerCase().startsWith("spi");
		return spi ? "sdcard-spi" : "sdcard-sdio";
	}
	return part.type;
}

function wires_of(part) {
	const w = {};
	if (part.pin) {
		w.pin = part.pin;
	}
	Object.assign(w, part.pins || {});
	return w;
}

function bus_options(kind, bus, signal) {
	const b = app.buses[kind] && app.buses[kind][bus];
	return b && b[signal] ? b[signal].map(p => p.split(":")[0]) : [];
}

// ---- small helpers ----

function log(message, kind = "") {
	const row = document.createElement("div");
	row.className = kind;
	const time = document.createElement("time");
	time.textContent = new Date().toLocaleTimeString("es-ES");
	row.append(time, " " + message);
	$("emu-log").prepend(row);
	while ($("emu-log").children.length > 80) {
		$("emu-log").lastChild.remove();
	}
}

function set_state(text, kind) {
	$("emu-state").textContent = text;
	$("emu-state").className = "emu-state " + (kind || "");
}

function el(tag, attrs, ...children) {
	const e = document.createElement(tag);
	for (const [k, v] of Object.entries(attrs || {})) {
		if (k === "class") {
			e.className = v;
		} else {
			e.setAttribute(k, v);
		}
	}
	e.append(...children);
	return e;
}

function svg_el(tag, attrs) {
	const e = document.createElementNS(NS, tag);
	for (const [k, v] of Object.entries(attrs || {})) {
		e.setAttribute(k, v);
	}
	return e;
}

function parse_pin(name) {
	const m = /^P([A-K])(\d{1,2})$/.exec(String(name).trim().toUpperCase());
	if (!m || +m[2] > 15) {
		throw new Error("pin no válido: " + name);
	}
	return { port: m[1].charCodeAt(0) - 65, pin: +m[2] };
}

const clone = v => JSON.parse(JSON.stringify(v));

// ---- pins the host drives (buttons, joystick) ----

function make_input(pin_name, active) {
	const { port, pin } = parse_pin(pin_name);
	const pressed = active === "low" ? 0 : 1;
	const input = {
		down: false,
		listeners: [],
		rest() {
			if (app.cpu) {
				app.cpu.gpio_in(port, pin, 1 - pressed);
			}
		},
		set(down) {
			if (down === input.down) {
				return;
			}
			input.down = down;
			if (app.cpu) {
				app.cpu.gpio_in(port, pin, down ? pressed : 1 - pressed);
			}
			for (const f of input.listeners) {
				f(down);
			}
		},
	};
	cur.inputs.push(input);
	return input;
}

function bind_press(target, input) {
	target.addEventListener("pointerdown", e => {
		e.preventDefault();
		target.setPointerCapture(e.pointerId);
		input.set(true);
	});
	const up = () => input.set(false);
	target.addEventListener("pointerup", up);
	target.addEventListener("pointercancel", up);
	input.listeners.push(down => target.classList.toggle("down", down));
}

const all_inputs = () => app.fixed.inputs.concat(app.dyn.inputs);
const all_widgets = () => app.fixed.widgets.concat(app.dyn.widgets);
const key_input = key => app.dyn.keys.get(key) || app.fixed.keys.get(key);

// ---- the board's drawing ----

function scope_svg_style(svg) {
	const style = svg.querySelector("style");
	if (!style) {
		return;
	}
	style.textContent = style.textContent.replace(/(^|})\s*([^{}@]+)\{/g, (m, a, sel) => {
		return a + "\n" + sel.split(",").map(s => "#emu " + s.trim()).join(", ") + " {";
	});
}

function load_svg(board, source) {
	const holder = $("emu-svg");
	if (typeof source === "string") {
		holder.innerHTML = source;
	} else {
		holder.replaceChildren(document.importNode(source, true));
	}
	const svg = holder.querySelector("svg");
	svg.removeAttribute("width");
	svg.removeAttribute("height");
	svg.setAttribute("role", "img");
	svg.setAttribute("aria-label", "Placa " + board.name);
	scope_svg_style(svg);
	for (const pin of svg.querySelectorAll(".pin[data-stm]")) {
		app.pin_els.set(pin.dataset.stm, pin);
	}
	const overlay = svg_el("g", { id: "emu-overlay" });
	svg.append(overlay);
	svg.addEventListener("mouseover", e => {
		const pin = e.target.closest && e.target.closest(".pin");
		if (!pin) {
			return;
		}
		const funcs = (pin.dataset.funcs || "").split(" | ").filter(Boolean).join(" · ");
		$("emu-pininfo").textContent = (pin.dataset.stm || "") + " (" + (pin.dataset.zio || "") + ", " + pin.id + ")" + (funcs ? " — " + funcs : "");
	});
	return overlay;
}

function mark_wires(label, wires) {
	const pins = [];
	for (const [signal, name] of Object.entries(wires || {})) {
		const pin = app.pin_els.get(String(name).toUpperCase());
		if (!pin) {
			continue;
		}
		pin.classList.add("emu-wired");
		const title = svg_el("title", {});
		title.textContent = name + " · " + label + " " + signal;
		pin.append(title);
		app.marked.push({ pin, title });
		pins.push(pin);
	}
	return pins;
}

function unmark_wires() {
	for (const { pin, title } of app.marked) {
		title.remove();
		if (!pin.querySelector("title")) {
			pin.classList.remove("emu-wired", "emu-hl");
		}
	}
	app.marked = [];
}

function wires_list(wires) {
	const list = el("p", { class: "emu-wires" });
	for (const [signal, name] of Object.entries(wires || {})) {
		list.append(el("span", {}, (signal === "pin" ? "" : signal + " → ") + name));
	}
	return list;
}

function card(part, ...body) {
	const wires = wires_of(part);
	const pins = mark_wires(part.label || part.id, wires);
	const c = el("section", { class: "card emu-card", "data-part": part.id, "data-kind": part.type }, el("h3", {}, part.label || part.id));
	if (part.info) {
		c.append(el("p", { class: "emu-info" }, part.info));
	}
	c.append(...body);
	if (Object.keys(wires).length) {
		c.append(wires_list(wires));
	}
	const light = on => pins.forEach(p => p.classList.toggle("emu-hl", on));
	c.addEventListener("mouseenter", () => light(true));
	c.addEventListener("mouseleave", () => light(false));
	$("emu-modules").append(c);
	return c;
}

// ---- parts of the board itself (drawn on it) ----

const FIXED = {
	led(part, overlay) {
		const { port, pin } = parse_pin(part.pin);
		const [cx, cy] = part.at;
		const halo = svg_el("circle", { cx, cy, r: 5.5, fill: part.color, opacity: 0, "pointer-events": "none" });
		const dot = svg_el("circle", { cx, cy, r: 2.1, fill: part.color, opacity: 0, stroke: "#fff", "stroke-width": 0.3, "pointer-events": "none" });
		overlay.append(halo, dot);
		const lamp = el("i", { style: "--c:" + part.color });
		$("emu-chips").append(el("span", { class: "emu-chip" }, lamp, part.label));
		let shown = -1;
		return {
			tick(cpu) {
				const v = cpu.gpio_duty(port, pin);
				if (Math.abs(v - shown) < 0.01) {
					return;
				}
				shown = v;
				halo.setAttribute("opacity", (v * 0.6).toFixed(2));
				dot.setAttribute("opacity", (0.08 + 0.92 * v).toFixed(2));
				lamp.style.opacity = (0.15 + 0.85 * v).toFixed(2);
			},
		};
	},

	button(part, overlay) {
		const input = make_input(part.pin, part.active);
		const [cx, cy] = part.at;
		const hit = svg_el("circle", { cx, cy, r: part.r || 3, class: "emu-button" });
		overlay.append(hit);
		bind_press(hit, input);
		const chip = el("button", { type: "button", class: "emu-chipbtn" }, part.label + (part.key ? " (" + part.key + ")" : ""));
		bind_press(chip, input);
		$("emu-chips").append(chip);
		if (part.key) {
			cur.keys.set(part.key.toLowerCase(), input);
		}
		return {};
	},
};

// ---- parts the configuration says are connected ----

function display_widget(part, index) {
	const [w, h] = CATALOG[catalog_key(part)].size;
	const canvas = el("canvas", { class: "emu-lcd", width: w, height: h });
	canvas.style.aspectRatio = w + " / " + h;
	card({ ...part, info: part.info || CATALOG[catalog_key(part)].info }, el("div", { class: "emu-bezel" }, canvas));
	const ctx = canvas.getContext("2d");
	let image = ctx.createImageData(w, h);
	let seen = -1;
	let p = -1;
	return {
		boot(cpu) {
			p = cpu.panel_of_part(index);
			seen = -1;
		},
		tick(cpu) {
			if (p < 0) {
				return;
			}
			const d = cpu.panel(p, seen);
			if (d.frame === seen) {
				return;
			}
			seen = d.frame;
			if (d.frame === 0) {
				ctx.fillStyle = "#1d241d";
				ctx.fillRect(0, 0, canvas.width, canvas.height);
			} else if (d.pixels) {
				if (canvas.width !== d.width || canvas.height !== d.height) {
					canvas.width = d.width;
					canvas.height = d.height;
					canvas.style.aspectRatio = d.width + " / " + d.height;
					image = ctx.createImageData(d.width, d.height);
				}
				image.data.set(d.pixels);
				ctx.putImageData(image, 0, 0);
			}
		},
	};
}

function led_widget(part) {
	const { port, pin } = parse_pin(part.pin);
	const low = part.active === "low";
	const lamp = el("i", { style: "--c:" + (part.color || "#ef4444") });
	$("emu-chips").append(el("span", { class: "emu-chip" }, lamp, (part.id || "LED") + " · " + part.pin));
	mark_wires(part.id, { pin: part.pin });
	let shown = -1;
	return {
		tick(cpu) {
			const d = cpu.gpio_duty(port, pin);
			const v = low ? 1 - d : d;
			if (Math.abs(v - shown) < 0.01) {
				return;
			}
			shown = v;
			lamp.style.opacity = (0.15 + 0.85 * v).toFixed(2);
		},
	};
}

function button_widget(part) {
	const input = make_input(part.pin, part.active);
	const b = el("button", { type: "button", class: "emu-chipbtn" }, (part.id || "Pulsador") + " · " + part.pin);
	bind_press(b, input);
	$("emu-chips").append(b);
	mark_wires(part.id, { pin: part.pin });
	return {};
}

function rgb_widget(part) {
	const pins = {};
	for (const c of ["R", "G", "B"]) {
		pins[c] = parse_pin(part.pins[c]);
	}
	const low = part.active === "low";
	const lamp = el("div", { class: "emu-rgb" });
	const vals = {};
	const row = el("div", { class: "emu-rgbvals" });
	for (const c of ["R", "G", "B"]) {
		vals[c] = el("b", {}, "0 %");
		row.append(el("span", {}, c + " ", vals[c]));
	}
	const info = low ? "Ánodo común: se enciende con nivel bajo." : "Cátodo común: se enciende con nivel alto. PWM con TIM4 (PD12, PD13) o por software.";
	card({ ...part, info: part.info || info }, lamp, row);
	let last = "";
	return {
		tick(cpu) {
			const v = {};
			for (const c of ["R", "G", "B"]) {
				const d = cpu.gpio_duty(pins[c].port, pins[c].pin);
				v[c] = low ? 1 - d : d;
			}
			const color = "rgb(" + Math.round(v.R * 255) + "," + Math.round(v.G * 255) + "," + Math.round(v.B * 255) + ")";
			if (color === last) {
				return;
			}
			last = color;
			lamp.style.setProperty("--c", color);
			lamp.classList.toggle("lit", v.R + v.G + v.B > 0.02);
			for (const c of ["R", "G", "B"]) {
				vals[c].textContent = Math.round(v[c] * 100) + " %";
			}
		},
	};
}

function joystick_widget(part) {
	const keys = { UP: "ArrowUp", DOWN: "ArrowDown", LEFT: "ArrowLeft", RIGHT: "ArrowRight", CENTER: "c" };
	const layout = { UP: "u", LEFT: "l", CENTER: "c", RIGHT: "r", DOWN: "d" };
	const glyph = { UP: "▲", LEFT: "◀", CENTER: "●", RIGHT: "▶", DOWN: "▼" };
	const grid = el("div", { class: "emu-dpad" });
	for (const dir of ["UP", "LEFT", "CENTER", "RIGHT", "DOWN"]) {
		const input = make_input(part.pins[dir], part.active);
		const b = el("button", { type: "button", class: "emu-dir emu-dir-" + layout[dir], "aria-label": dir }, glyph[dir]);
		bind_press(b, input);
		grid.append(b);
		cur.keys.set(((part.keys && part.keys[dir]) || keys[dir]).toLowerCase(), input);
	}
	const info = (part.active === "low" ? "Pulsadores a masa (nivel bajo al pulsar)" : "Pulsadores a nivel alto al pulsar") + "; teclas: flechas y C.";
	card({ ...part, info: part.info || info }, grid);
	return {};
}

function potentiometer_widget(part, index) {
	const volts = el("input", { type: "range", min: 0, max: 3.3, step: 0.01, value: part.value === undefined ? 1.65 : part.value });
	const out = el("b", {}, "");
	const code = el("p", { class: "emu-read" }, "");
	const channel = (app.buses.adc.adc12 || []).indexOf(String(part.pin).toUpperCase());
	const apply = () => {
		const v = Number(volts.value);
		out.textContent = v.toFixed(2) + " V";
		code.textContent = "Lectura de 12 bits: " + Math.round(v / 3.3 * 4095) + (channel >= 0 ? " · canal " + channel : "");
		part.value = v;
		if (app.cpu) {
			app.cpu.part_set(index, 0, v);
		}
	};
	volts.addEventListener("input", () => {
		apply();
		save_config();
	});
	card({ ...part, info: part.info || "Entre GND y 3,3 V: el ADC lee la tensión del cursor." }, el("label", { class: "emu-label" }, "Tensión ", out, volts), code);
	apply();
	return { boot: apply };
}

function lm75b_widget(part, index) {
	const out = el("b", {}, "");
	const slider = el("input", { type: "range", min: -55, max: 125, step: 0.125, value: part.value === undefined ? 25 : part.value });
	const apply = () => {
		part.value = Number(slider.value);
		out.textContent = part.value.toFixed(3).replace(/0$/, "") + " °C";
		if (app.cpu) {
			app.cpu.part_set(index, 0, part.value);
		}
	};
	slider.addEventListener("input", () => {
		apply();
		save_config();
	});
	card({ ...part, info: part.info || "I2C, dirección " + (part.addr || "0x48") + ". Resolución 0,125 °C." }, el("label", { class: "emu-label" }, "Temperatura ", out, slider));
	apply();
	return { boot: apply };
}

function bh1750_widget(part, index) {
	const out = el("b", {}, "");
	const lux = v => Math.max(0, Math.round(Math.pow(10, v / 10) - 1));
	const pos = l => Math.log10(l + 1) * 10;
	const slider = el("input", { type: "range", min: 0, max: 48.2, step: 0.1, value: pos(part.value === undefined ? 100 : part.value) });
	const apply = () => {
		part.value = lux(Number(slider.value));
		out.textContent = part.value + " lx";
		if (app.cpu) {
			app.cpu.part_set(index, 0, part.value);
		}
	};
	slider.addEventListener("input", () => {
		apply();
		save_config();
	});
	card({ ...part, info: part.info || "I2C, dirección " + (part.addr || "0x23") + " (0x5C con ADDR a 3,3 V). Escala logarítmica." }, el("label", { class: "emu-label" }, "Luz ", out, slider));
	apply();
	return { boot: apply };
}

function slider_row(label, min, max, step, value, unit, digits) {
	const out = el("b", {}, "");
	const input = el("input", { type: "range", min, max, step, value });
	const show = () => {
		out.textContent = Number(input.value).toFixed(digits) + " " + unit;
	};
	show();
	return { input, show, row: el("label", { class: "emu-label" }, label + " ", out, input) };
}

// sensors with sliders: each slider is a parameter of the device (part_set); `defs` = [key, label, min, max, step, default, unit, digits]
function slider_widget(part, index, info, defs) {
	const rows = defs.map(([key, label, min, max, step, def, unit, digits]) => {
		const r = slider_row(label, min, max, step, part[key] === undefined ? def : part[key], unit, digits);
		return { key, ...r };
	});
	const apply = () => {
		rows.forEach((r, n) => {
			part[r.key] = Number(r.input.value);
			r.show();
			if (app.cpu) {
				app.cpu.part_set(index, n, part[r.key]);
			}
		});
	};
	for (const r of rows) {
		r.input.addEventListener("input", () => {
			apply();
			save_config();
		});
	}
	card({ ...part, info: part.info || info }, ...rows.map(r => r.row));
	apply();
	return { boot: apply };
}

const htu31d_widget = (part, index) => slider_widget(part, index, "I2C, dirección " + (part.addr || "0x40") + " (0x41 con ADDR alto). Las lecturas llevan CRC-8.",
	[["value", "Temperatura", -40, 125, 0.1, 25, "°C", 1], ["rh", "Humedad", 0, 100, 0.5, 50, "%", 1]]);
const ms5607_widget = (part, index) => slider_widget(part, index, "I2C, dirección " + (part.addr || "0x76") + " (0x77 con CSB a masa). PROM con CRC-4; el firmware compensa D1 y D2.",
	[["value", "Temperatura", -40, 85, 0.1, 20, "°C", 1], ["pressure", "Presión", 300, 1200, 0.25, 1013.25, "mbar", 2]]);
const ltc2959_widget = (part, index) => slider_widget(part, index, "I2C, dirección " + (part.addr || "0x63") + ", shunt " + (part.shunt_mohm || 50) + " mΩ. La carga acumulada avanza con la corriente.",
	[["bus_v", "Tensión", 0, 60, 0.1, 12, "V", 1], ["current_ma", "Corriente", -2000, 2000, 1, 500, "mA", 0], ["temp", "Temperatura", -20, 80, 0.5, 25, "°C", 1]]);
const ms1s1_widget = (part, index) => slider_widget(part, index, "SPI de solo lectura (SCK, MISO, CS). Trama de 32 bits: estado, presión de 14 bits, temperatura de 11.",
	[["psi", "Presión", 0, 100, 0.1, 50, "psi", 1], ["value", "Temperatura", -40, 125, 0.5, 25, "°C", 1]]);

// A, B and SW to the pins: a turn is 4 steps of the quadrature code, one per animation frame so the firmware sees each one
function encoder_widget(part) {
	const low = part.active === "low";
	const a = make_input(part.pins.A, part.active);
	const b = make_input(part.pins.B, part.active);
	const sw = make_input(part.pins.SW, part.active);
	const level = (inp, l) => inp.set(low ? l === 0 : l === 1);
	const code = [[0, 0], [1, 0], [1, 1], [0, 1]];
	let phase = 0;
	let chain = Promise.resolve();
	const frame_wait = () => new Promise(r => requestAnimationFrame(() => r()));
	const turn = dir => {
		chain = chain.then(async () => {
			for (let k = 0; k < 4; k++) {
				phase = (phase + dir + 4) % 4;
				level(a, code[phase][0]);
				level(b, code[phase][1]);
				await frame_wait();
			}
		});
	};
	const left = el("button", { type: "button", class: "btn btn-outline", "aria-label": "Girar a la izquierda" }, "↺");
	const right = el("button", { type: "button", class: "btn btn-outline", "aria-label": "Girar a la derecha" }, "↻");
	const push = el("button", { type: "button", class: "btn btn-outline", "aria-label": "Pulsador" }, "● Pulsar");
	left.addEventListener("click", () => turn(-1));
	right.addEventListener("click", () => turn(1));
	bind_press(push, sw);
	const spin = dir => ({ set(down) {
		if (down) {
			turn(dir);
		}
	} });
	cur.keys.set("q", spin(-1));
	cur.keys.set("w", spin(1));
	cur.keys.set("e", sw);
	card({ ...part, info: part.info || "Cada clic es una muesca (4 pasos A/B). Teclas: Q izquierda, W derecha, E pulsador." }, el("div", { class: "emu-cfgbar" }, left, push, right));
	level(a, 1);
	level(b, 1);
	return {};
}

function ina226_widget(part, index) {
	const volts = el("input", { type: "range", min: 0, max: 36, step: 0.05, value: part.bus_v === undefined ? 5 : part.bus_v });
	const amps = el("input", { type: "range", min: -1000, max: 1000, step: 1, value: part.current_ma === undefined ? 100 : part.current_ma });
	const shunt = el("input", { type: "number", min: 1, max: 1000, step: 1, value: part.shunt_mohm === undefined ? 100 : part.shunt_mohm, class: "emu-num" });
	const v_out = el("b", {}, "");
	const i_out = el("b", {}, "");
	const s_out = el("b", {}, "");
	const warn = el("p", { class: "emu-warn", hidden: "" }, "El INA226 satura con ±81,92 mV en el shunt: reduce la corriente o la resistencia.");
	const apply = () => {
		const v = Number(volts.value);
		const i = Number(amps.value);
		const r = Math.max(1, Number(shunt.value) || 1);
		part.bus_v = v;
		part.current_ma = i;
		part.shunt_mohm = r;
		v_out.textContent = v.toFixed(2) + " V";
		i_out.textContent = i + " mA";
		const mv = i * r / 1000;
		s_out.textContent = mv.toFixed(3) + " mV";
		warn.hidden = Math.abs(mv) <= 81.92;
		if (app.cpu) {
			app.cpu.part_set(index, 0, v);
			app.cpu.part_set(index, 1, i);
			app.cpu.part_set(index, 2, r);
		}
	};
	for (const e of [volts, amps, shunt]) {
		e.addEventListener("input", () => {
			apply();
			save_config();
		});
	}
	card({ ...part, info: part.info || "I2C, dirección " + (part.addr || "0x40") + ". El firmware escribe el registro de calibración." },
		el("label", { class: "emu-label" }, "Tensión del bus ", v_out, volts),
		el("label", { class: "emu-label" }, "Corriente ", i_out, amps),
		el("label", { class: "emu-label" }, "Shunt (mΩ) ", shunt),
		el("p", { class: "emu-read" }, "Tensión en el shunt: ", s_out),
		warn);
	apply();
	return { boot: apply };
}

// what the page keeps of each SD card across reboots: its image and whether
// it's out of the slot (by the part's name)
const sd_store = new Map();

function bytes_text(n) {
	return n >= 1 << 20 ? (n / (1 << 20)).toFixed(n % (1 << 20) ? 1 : 0) + " MB" : (n / 1024).toFixed(0) + " KB";
}

function sdcard_widget(part, index) {
	const keep = sd_store.get(part.id) || { image: null, out: false, name: "" };
	sd_store.set(part.id, keep);
	let cpu = null;
	let slot = -1;
	let seen = -1;
	let base = 0;
	let pending = 0;
	const status = el("p", { class: "emu-read" }, "");
	const file = el("input", { type: "file", hidden: "" });
	const load = el("label", { class: "btn btn-outline" }, "Cargar imagen", file);
	const save = el("button", { type: "button", class: "btn btn-outline" }, "Descargar imagen");
	const eject = el("button", { type: "button", class: "btn btn-outline" }, "");
	const show = () => {
		eject.textContent = keep.out ? "Meter tarjeta" : "Sacar tarjeta";
		if (!cpu || slot < 0) {
			status.textContent = "Sin tarjeta: revisa el conexionado.";
			return;
		}
		const size = bytes_text(cpu.sd_len(slot));
		status.textContent = (keep.out ? "Fuera de la ranura" : "En la ranura") + " · " + size + (keep.name ? " · " + keep.name : "") + (seen !== base ? " · modificada" : "");
	};
	card(part, el("div", { class: "emu-cfgbar" }, load, save, eject), status);
	file.addEventListener("change", async () => {
		const f = file.files[0];
		file.value = "";
		if (!f) {
			return;
		}
		if (f.size > 256 << 20) {
			log("La imagen " + f.name + " pasa de 256 MB", "bad");
			return;
		}
		keep.image = new Uint8Array(await f.arrayBuffer());
		keep.name = f.name;
		if (cpu && slot >= 0) {
			cpu.sd_load(slot, keep.image);
			seen = base = cpu.sd_changes(slot);
		}
		log("Tarjeta " + part.id + ": imagen " + f.name + " (" + bytes_text(keep.image.length) + ")", "ok");
		show();
	});
	save.addEventListener("click", () => {
		const bytes = cpu && slot >= 0 ? cpu.sd_image(slot) : keep.image;
		if (!bytes) {
			return;
		}
		const a = el("a", { href: URL.createObjectURL(new Blob([bytes])), download: (part.id || "sd") + ".img" });
		document.body.append(a);
		a.click();
		a.remove();
	});
	eject.addEventListener("click", () => {
		keep.out = !keep.out;
		if (cpu && slot >= 0) {
			cpu.sd_insert(slot, !keep.out);
		}
		show();
	});
	return {
		boot(c) {
			cpu = c;
			slot = cpu.sd_of_part(index);
			if (slot >= 0) {
				if (keep.image) {
					cpu.sd_load(slot, keep.image);
				}
				if (keep.out) {
					cpu.sd_insert(slot, false);
				}
				seen = base = cpu.sd_changes(slot);
			}
			pending = 0;
			show();
		},
		tick(c) {
			if (slot < 0) {
				return;
			}
			const n = c.sd_changes(slot);
			if (n !== seen) {
				seen = n;
				pending = performance.now();
				show();
			} else if (pending && performance.now() - pending > 1500) {
				// the firmware stopped writing: keep the card for the next boot
				pending = 0;
				keep.image = c.sd_image(slot);
			}
		},
	};
}

const DYNAMIC = {
	st7565r: display_widget,
	st7920: display_widget,
	st7735: display_widget,
	ssd1306: display_widget,
	led: led_widget,
	button: button_widget,
	rgb_led: rgb_widget,
	joystick: joystick_widget,
	potentiometer: potentiometer_widget,
	lm75b: lm75b_widget,
	bh1750: bh1750_widget,
	ina226: ina226_widget,
	htu31d: htu31d_widget,
	ms5607: ms5607_widget,
	ltc2959: ltc2959_widget,
	ms1s1: ms1s1_widget,
	encoder: encoder_widget,
	sdcard: sdcard_widget,
};

// ---- serial macros ----
// Text of a frame: bytes as 0x01 or 01, quoted ASCII "15:20:15", and {LEN}
// for the total length in bytes (SOH and EOT included).
const DEFAULT_MACROS = [
	{ name: "Puesta en hora 15:20:15 [0x20]", data: "0x01 0x20 {LEN} \"15:20:15\" 0xFE" },
	{ name: "Ax_r = 0.75 [0x25]", data: "0x01 0x25 {LEN} \"0.75\" 0xFE" },
	{ name: "Ay_r = 0.50 [0x26]", data: "0x01 0x26 {LEN} \"0.50\" 0xFE" },
	{ name: "Az_r = 0.25 [0x27]", data: "0x01 0x27 {LEN} \"0.25\" 0xFE" },
];

function macro_bytes(text) {
	const items = [];
	const re = /"([^"]*)"|(\{LEN\})|(\S+)/g;
	let m;
	while ((m = re.exec(text))) {
		if (m[1] !== undefined) {
			for (const ch of m[1]) {
				const c = ch.codePointAt(0);
				if (c > 255) {
					throw new Error("carácter fuera de Latin-1: " + ch);
				}
				items.push(c);
			}
		} else if (m[2]) {
			items.push(null);
		} else {
			const h = /^(?:0x)?([0-9a-f]{1,2})$/i.exec(m[3]);
			if (!h) {
				throw new Error("byte no válido: " + m[3]);
			}
			items.push(parseInt(h[1], 16));
		}
	}
	if (items.length > 255) {
		throw new Error("la trama pasa de 255 bytes");
	}
	return items.map(x => x === null ? items.length : x);
}

const hex_byte = b => b.toString(16).padStart(2, "0").toUpperCase();
const hex_text = bytes => Array.from(bytes, hex_byte).join(" ");

// USART1-3, UART4-5, USART6, UART7-8 (indice = part.uart); 0 y 5 cuelgan de APB2
const USART_BASE = [0x40011000, 0x40004400, 0x40004800, 0x40004c00, 0x40005000, 0x40011400, 0x40007800, 0x40007c00];

// baudrate que el firmware ha programado (BRR, OVER8, UE) con el reloj del RCC; 0 si el puerto no esta activo
function firmware_baud(cpu, n) {
	const base = USART_BASE[n];
	if (base === undefined || !cpu || !cpu.wasm) {
		return 0;
	}
	const rd = a => cpu.wasm.cm_dbg_read(a, 4) >>> 0;
	const cr1 = rd(base + 0x0c);
	const brr = rd(base + 0x08) & 0xffff;
	if (!(cr1 & (1 << 13)) || !brr) {
		return 0;
	}
	const cfgr = rd(0x40023808);
	const pll = rd(0x40023804);
	let sys = 16e6;
	if (((cfgr >> 2) & 3) === 1) {
		sys = 8e6;
	} else if (((cfgr >> 2) & 3) === 2) {
		const m = pll & 0x3f;
		if (!m) {
			return 0;
		}
		sys = ((pll >> 22) & 1 ? 8e6 : 16e6) / m * ((pll >> 6) & 0x1ff) / ((((pll >> 16) & 3) + 1) * 2);
	}
	const h = (cfgr >> 4) & 15;
	const hclk = sys / (h < 8 ? 1 : [2, 4, 8, 16, 64, 128, 256, 512][h - 8]);
	const pp = (cfgr >> (n === 0 || n === 5 ? 13 : 10)) & 7;
	const pclk = hclk / (pp < 4 ? 1 : 2 ** (pp - 3));
	return Math.round(pclk * (cr1 & (1 << 15) ? 2 : 1) / brr);
}

function console_part(part) {
	const out = el("pre", { class: "emu-term" });
	const input = el("input", { type: "text", autocomplete: "off", placeholder: "Enviar al puerto serie (Enter)" });
	const form = el("form", { class: "emu-termin" }, input, el("button", { type: "submit", class: "btn btn-outline" }, "Enviar"));
	const hex = el("input", { type: "checkbox" });
	const sel = el("select", { "aria-label": "Macro" });
	const send = el("button", { type: "button", class: "btn btn-outline" }, "Enviar macro");
	const rows = el("div", { class: "emu-macros" });
	const add = el("button", { type: "button", class: "emu-mini" }, "＋ Macro");
	const restore = el("button", { type: "button", class: "emu-mini" }, "Restaurar ejemplos");
	const macros = () => app.ui.macros;

	const baud_sel = el("select", { "aria-label": "Baudrate del terminal" },
		el("option", { value: "auto" }, "Auto (el del firmware)"),
		...BAUDS.map(b => el("option", { value: String(b) }, b + " baudios")));
	const baud_info = el("p", { class: "emu-info" }, "");
	let mismatch = false;
	const baud_sync = () => {
		baud_sel.value = String(app.ui.baud);
	};
	// con un baudrate fijo distinto (>3 %) del del firmware, el terminal no se entiende, como en una conexion real
	const baud_update = () => {
		const fw = app.cpu ? firmware_baud(app.cpu, part.uart) : 0;
		const want = app.ui.baud === "auto" ? fw : app.ui.baud;
		mismatch = !!fw && !!want && Math.abs(fw - want) / want > 0.03;
		baud_info.textContent = (fw ? "Firmware: " + fw + " baudios." : "Firmware: puerto sin configurar.") +
			(mismatch ? " ⚠ El terminal está a " + want + ": se pierden los datos. Ajusta el baudrate." : "");
		baud_info.classList.toggle("bad", mismatch);
	};
	baud_sel.addEventListener("change", () => {
		app.ui.baud = baud_sel.value === "auto" ? "auto" : Number(baud_sel.value);
		ui_save();
		baud_update();
	});
	baud_sync();
	document.addEventListener("emu-ui-load", () => {
		baud_sync();
		baud_update();
	});
	setInterval(baud_update, 500);
	const tx_ok = () => {
		baud_update();
		if (mismatch) {
			log("Puerto serie: baudrate del terminal distinto al del firmware, no se envía nada", "bad");
		}
		return !mismatch;
	};

	const fill_select = () => {
		const keep = sel.selectedIndex;
		sel.replaceChildren(...macros().map(m => el("option", {}, m.name || "(sin nombre)")));
		sel.selectedIndex = Math.min(Math.max(keep, 0), macros().length - 1);
		send.disabled = !macros().length;
	};
	const render_rows = () => {
		rows.replaceChildren();
		macros().forEach((m, i) => {
			const name = el("input", { type: "text", value: m.name, class: "emu-macro-name", "aria-label": "Nombre de la macro" });
			const data = el("input", { type: "text", value: m.data, class: "emu-macro-data", spellcheck: "false", "aria-label": "Bytes de la macro" });
			const prev = el("div", { class: "emu-sum" }, "");
			const del = el("button", { type: "button", class: "emu-mini", title: "Quitar macro" }, "✕");
			const preview = () => {
				try {
					prev.textContent = hex_text(macro_bytes(data.value));
					prev.classList.remove("bad");
				} catch (e) {
					prev.textContent = "⚠ " + e.message;
					prev.classList.add("bad");
				}
			};
			name.addEventListener("input", () => {
				m.name = name.value;
				fill_select();
				ui_save();
			});
			data.addEventListener("input", () => {
				m.data = data.value;
				preview();
				ui_save();
			});
			del.addEventListener("click", () => {
				macros().splice(i, 1);
				render_rows();
				fill_select();
				ui_save();
			});
			preview();
			rows.append(el("div", { class: "emu-macrorow" }, name, data, del, prev));
		});
	};
	const all = () => {
		render_rows();
		fill_select();
	};
	add.addEventListener("click", () => {
		macros().push({ name: "Nueva macro", data: "0x01 0x00 {LEN} 0xFE" });
		all();
		sel.selectedIndex = macros().length - 1;
		ui_save();
	});
	restore.addEventListener("click", () => {
		app.ui.macros = clone(DEFAULT_MACROS);
		all();
		ui_save();
	});
	send.addEventListener("click", () => {
		const m = macros()[sel.selectedIndex];
		if (!m || !app.cpu || !tx_ok()) {
			return;
		}
		try {
			const bytes = macro_bytes(m.data);
			app.cpu.uart_input(part.uart, new Uint8Array(bytes));
			log("Macro «" + m.name + "»: " + hex_text(bytes));
		} catch (e) {
			log("Macro «" + m.name + "»: " + e.message, "bad");
		}
	});
	document.addEventListener("emu-ui-load", all);
	all();

	$("emu-modules").append(el("section", { class: "card emu-card", "data-fixed": "console-" + part.uart, "data-kind": "console" },
		el("h3", {}, part.label),
		el("div", { class: "emu-cfgbar" }, baud_sel),
		baud_info,
		out,
		form,
		el("label", { class: "emu-check" }, hex, " Ver lo recibido en hexadecimal"),
		el("div", { class: "emu-cfgbar" }, sel, send),
		el("details", { class: "emu-log" }, el("summary", {}, "Editar macros"),
			el("p", { class: "emu-info" }, "Bytes en hex (0x01 o 01), texto entre comillas y {LEN} para la longitud total de la trama."),
			rows,
			el("div", { class: "emu-cfgbar" }, add, restore))));
	form.addEventListener("submit", e => {
		e.preventDefault();
		if (app.cpu && tx_ok()) {
			app.cpu.uart_input(part.uart, new TextEncoder().encode(input.value + "\r"));
		}
		input.value = "";
	});
	const decoder = new TextDecoder();
	return {
		boot(cpu, emulator) {
			out.textContent = "";
			emulator.add_listener("cortex-m-uart" + part.uart, bytes => {
				baud_update();
				if (mismatch) {
					bytes = Uint8Array.from(bytes, () => Math.floor(Math.random() * 256));
				}
				const stick = out.scrollTop + out.clientHeight >= out.scrollHeight - 4;
				if (hex.checked) {
					out.append(Array.from(bytes, b => hex_byte(b) + (b === 0xfe ? "\n" : " ")).join(""));
				} else {
					out.append(decoder.decode(bytes, { stream: true }));
				}
				if (stick) {
					out.scrollTop = out.scrollHeight;
				}
			});
		},
	};
}

// ---- the configuration: what's connected ----

// what the "Guardar JSON" file holds: the wiring plus the page layout
function export_text() {
	return JSON.stringify({ mcu: app.board.mcu, parts: app.config.parts, layout: { w: app.ui.w, order: app.ui.order }, probes: app.ui.probes, macros: app.ui.macros, baud: app.ui.baud }, null, "\t");
}

function config_text(pretty) {
	return JSON.stringify({ mcu: app.board.mcu, parts: app.config.parts }, null, pretty ? "\t" : 0);
}

function save_config() {
	if (app.transient) {
		return;
	}
	try {
		localStorage.setItem(STORE_KEY, JSON.stringify({ preset: app.preset, parts: app.config.parts }));
	} catch (e) {
		// (storage may be off)
	}
}

function load_saved() {
	try {
		const s = JSON.parse(localStorage.getItem(STORE_KEY));
		if (s && Array.isArray(s.parts)) {
			return s;
		}
	} catch (e) {
		// (nothing saved, or damaged)
	}
	return null;
}

function unique_id(base) {
	const ids = new Set(app.config.parts.map(p => p.id));
	let id = base;
	for (let n = 2; ids.has(id); n++) {
		id = base + n;
	}
	return id;
}

function build_dynamic() {
	for (const c of $("emu-modules").querySelectorAll(":scope > [data-part]")) {
		c.remove();
	}
	for (const c of $("emu-chips").querySelectorAll("[data-dyn]")) {
		c.remove();
	}
	unmark_wires();
	for (const part of app.board.onboard || []) {
		mark_wires(part.label, { pin: part.pin });
	}
	app.dyn = scope();
	cur = app.dyn;
	const before = $("emu-chips").children.length;
	app.config.parts.forEach((part, index) => {
		const make = DYNAMIC[part.type];
		if (!make) {
			log("Módulo sin modelo en la web: " + part.type, "warn");
			return;
		}
		try {
			const w = make(part, index);
			if (w) {
				app.dyn.widgets.push(w);
			}
		} catch (e) {
			log("Módulo " + part.id + ": " + e.message, "bad");
		}
	});
	for (const c of [...$("emu-chips").children].slice(before)) {
		c.setAttribute("data-dyn", "");
	}
	cur = app.fixed;
	render_config();
}

function summary(part) {
	const bits = [];
	if (part.bus) {
		bits.push(String(part.bus).toUpperCase());
	}
	if (part.addr) {
		bits.push(part.addr);
	}
	const wires = wires_of(part);
	bits.push(Object.entries(wires).map(([s, p]) => (s === "pin" ? "" : s + " ") + p).join(", "));
	return bits.filter(Boolean).join(" · ");
}

function datalist(id, options) {
	let d = $(id);
	if (!d) {
		d = el("datalist", { id });
		root.append(d);
	}
	d.replaceChildren(...options.map(o => el("option", { value: o })));
	return id;
}

function pin_options(entry, part, signal) {
	if (entry.bus && signal !== "pin" && part.bus) {
		const valid = bus_options(entry.bus, part.bus, signal);
		if (valid.length) {
			return valid;
		}
	}
	return ALL_PINS;
}

function pin_input(part, entry, signal, form) {
	const list = datalist("emu-pins-" + (entry.bus || "gpio") + "-" + signal, pin_options(entry, part, signal));
	const current = signal === "pin" ? part.pin : (part.pins && part.pins[signal]) || "";
	const input = el("input", { type: "text", list, value: current || "", class: "emu-pin", "data-signal": signal, size: 5, autocomplete: "off", spellcheck: "false" });
	form.append(el("label", { class: "emu-field" }, signal === "pin" ? "Pin" : signal, input));
	return input;
}

function edit_form(index) {
	const part = app.config.parts[index];
	const entry = CATALOG[catalog_key(part)];
	const form = el("form", { class: "emu-form" });
	const id = el("input", { type: "text", value: part.id, size: 10 });
	form.append(el("label", { class: "emu-field" }, "Nombre", id));
	let bus = null;
	if (entry.bus) {
		bus = el("select", {});
		bus.append(el("option", { value: "" }, "automático"));
		for (let i = 1; i <= { spi: 6, i2c: 3, sdio: 1 }[entry.bus]; i++) {
			bus.append(el("option", { value: entry.bus + i }, (entry.bus + i).toUpperCase()));
		}
		bus.value = part.bus || "";
		form.append(el("label", { class: "emu-field" }, "Bus", bus));
	}
	const inputs = [];
	if (entry.pin) {
		inputs.push(pin_input(part, entry, "pin", form));
	}
	for (const s of entry.signals || []) {
		inputs.push(pin_input(part, entry, s, form));
	}
	if (bus) {
		// the pins that fit the bus
		bus.addEventListener("change", () => {
			const shown = { ...part, bus: bus.value };
			for (const i of inputs) {
				datalist(i.getAttribute("list"), pin_options(entry, shown, i.dataset.signal));
			}
		});
	}
	let addr = null;
	if (entry.addr) {
		addr = el("input", { type: "text", value: part.addr || entry.addr, size: 6 });
		form.append(el("label", { class: "emu-field" }, "Dirección I2C", addr));
	}
	let active = null;
	if (entry.active) {
		active = el("select", {}, el("option", { value: "high" }, "Nivel alto"), el("option", { value: "low" }, "Nivel bajo"));
		active.value = part.active || "high";
		form.append(el("label", { class: "emu-field" }, "Activo con", active));
	}
	let size = null;
	let cd_active = null;
	if (entry.card) {
		size = el("input", { type: "number", min: 1, max: 256, step: 1, value: part.size_mb || 16, size: 5 });
		form.append(el("label", { class: "emu-field" }, "Capacidad (MB)", size));
		cd_active = el("select", {}, el("option", { value: "low" }, "Detección con nivel bajo"), el("option", { value: "high" }, "Detección con nivel alto"));
		cd_active.value = part.cd_active || "low";
		form.append(el("label", { class: "emu-field" }, "Pin CD", cd_active));
	}
	let color = null;
	if (entry.color) {
		color = el("input", { type: "color", value: part.color || "#ef4444" });
		form.append(el("label", { class: "emu-field" }, "Color", color));
	}
	form.append(el("div", { class: "emu-formbtns" },
		el("button", { type: "submit", class: "btn" }, "Aplicar"),
		el("button", { type: "button", class: "btn btn-outline", "data-cancel": "" }, "Cancelar")));
	form.addEventListener("submit", e => {
		e.preventDefault();
		part.id = id.value.trim() || part.id;
		if (bus) {
			if (bus.value) {
				part.bus = bus.value;
			} else {
				delete part.bus;
			}
		}
		for (const i of inputs) {
			const v = i.value.trim().toUpperCase();
			if (!v && (entry.optional || []).includes(i.dataset.signal)) {
				if (part.pins) {
					delete part.pins[i.dataset.signal];
				}
			} else if (i.dataset.signal === "pin") {
				part.pin = v;
			} else {
				part.pins = { ...(part.pins || {}), [i.dataset.signal]: v };
			}
		}
		if (addr) {
			part.addr = addr.value.trim();
		}
		if (active) {
			part.active = active.value;
		}
		if (color) {
			part.color = color.value;
		}
		if (size) {
			part.size_mb = Math.min(256, Math.max(1, Math.round(Number(size.value)) || 16));
			part.cd_active = cd_active.value;
		}
		app.editing = -1;
		changed();
	});
	form.querySelector("[data-cancel]").addEventListener("click", () => {
		app.editing = -1;
		render_config();
	});
	return form;
}

function render_config() {
	const list = $("emu-partlist");
	list.replaceChildren();
	app.config.parts.forEach((part, index) => {
		const entry = CATALOG[catalog_key(part)];
		const msgs = app.wiring.get(part.id) || [];
		const row = el("li", { class: "emu-partrow" + (msgs.length ? " warn" : "") });
		const edit = el("button", { type: "button", class: "emu-mini", title: "Editar pines" }, "Editar");
		const del = el("button", { type: "button", class: "emu-mini", title: "Quitar" }, "✕");
		row.append(
			el("div", { class: "emu-partname" }, el("strong", {}, part.id), " ", el("span", { class: "emu-muted" }, entry ? entry.label : part.type)),
			el("div", { class: "emu-sum" }, summary(part)),
			el("div", { class: "emu-rowbtns" }, edit, del));
		for (const m of msgs) {
			row.append(el("div", { class: "emu-rowwarn" }, "⚠ " + m));
		}
		edit.addEventListener("click", () => {
			app.editing = app.editing === index ? -1 : index;
			render_config();
		});
		del.addEventListener("click", () => {
			app.config.parts.splice(index, 1);
			app.editing = -1;
			changed();
		});
		list.append(row);
		if (app.editing === index && entry) {
			list.append(el("li", { class: "emu-formrow" }, edit_form(index)));
		}
	});
	if (!app.config.parts.length) {
		list.append(el("li", { class: "emu-muted" }, "No hay ningún módulo conectado."));
	}
	$("emu-preset").value = app.preset;
}

function show_warnings(warnings) {
	const box = $("emu-warnings");
	box.replaceChildren();
	box.hidden = !warnings.length;
	if (warnings.length) {
		box.append(el("strong", {}, "Avisos del conexionado"));
		const ul = el("ul", {});
		for (const w of warnings) {
			ul.append(el("li", {}, w));
		}
		box.append(ul);
	}
}

// a change in what's connected: draw it again and start the machine anew
function changed(keep_preset) {
	if (!keep_preset) {
		app.preset = "custom";
	}
	save_config();
	build_dynamic();
	if (app.firmware) {
		log("Módulos cambiados: reinicio de la máquina");
		boot();
	}
}

function set_preset(id) {
	const p = (app.board.presets || []).find(x => x.id === id);
	if (!p) {
		return;
	}
	app.config.parts = clone(p.parts);
	app.preset = id;
	if (p.layout) {
		app.ui.w = clone(p.layout.w || {});
		app.ui.order = clone(p.layout.order || []);
		app.ui.probes = clone(p.probes || []);
		ui_save();
		document.dispatchEvent(new CustomEvent("emu-ui-load"));
	}
	app.editing = -1;
	changed(true);
}

function setup_config_card() {
	const presets = el("select", { id: "emu-preset" }, el("option", { value: "custom" }, "Personalizada"));
	for (const p of app.board.presets || []) {
		presets.append(el("option", { value: p.id }, p.name));
	}
	const add_type = el("select", { id: "emu-add-type" });
	for (const [k, v] of Object.entries(CATALOG)) {
		add_type.append(el("option", { value: k }, v.label));
	}
	const add = el("button", { type: "button", class: "btn btn-outline" }, "Añadir módulo");
	const exp = el("button", { type: "button", class: "btn btn-outline" }, "Guardar JSON");
	const man = el("button", { type: "button", class: "btn btn-outline", title: "aetel-emu.json para tu repositorio" }, "Guardar manifest");
	const file = el("input", { type: "file", accept: ".json,application/json", hidden: "" });
	const load = el("label", { class: "btn btn-outline" }, "Cargar JSON", file);
	const reset = el("button", { type: "button", class: "btn btn-outline" }, "Restablecer");
	const panel_el = el("details", { class: "card emu-card emu-panel", id: "emu-config", "data-panel": "config" },
		el("summary", {}, "Módulos conectados"),
		el("p", { class: "emu-info" }, "Elige qué hay conectado a la placa y a qué pines. Al cambiarlo, la máquina se reinicia con el nuevo conexionado."),
		el("div", { class: "emu-cfgbar" }, presets),
		el("ul", { class: "emu-parts", id: "emu-partlist" }),
		el("div", { class: "emu-cfgbar" }, add_type, add),
		el("div", { class: "emu-cfgbar" }, exp, man, load, reset),
		el("div", { class: "emu-warnbox", id: "emu-warnings", hidden: "" }));
	$("emu-addons").prepend(panel_el);
	panel(panel_el);
	presets.addEventListener("change", () => {
		if (presets.value !== "custom") {
			set_preset(presets.value);
		}
	});
	add.addEventListener("click", () => {
		const part = clone(CATALOG[add_type.value].defaults);
		part.id = unique_id(part.id);
		app.config.parts.push(part);
		app.editing = app.config.parts.length - 1;
		changed();
	});
	exp.addEventListener("click", () => {
		const blob = new Blob([export_text() + "\n"], { type: "application/json" });
		const a = el("a", { href: URL.createObjectURL(blob), download: "conexionado-" + BOARD_ID + ".json" });
		document.body.append(a);
		a.click();
		a.remove();
	});
	man.addEventListener("click", () => {
		const blob = new Blob([manifest_text() + "\n"], { type: "application/json" });
		const a = el("a", { href: URL.createObjectURL(blob), download: "aetel-emu.json" });
		document.body.append(a);
		a.click();
		a.remove();
	});
	file.addEventListener("change", async () => {
		const f = file.files[0];
		file.value = "";
		if (!f) {
			return;
		}
		try {
			const j = JSON.parse(await f.text());
			const parts = Array.isArray(j) ? j : Array.isArray(j.parts) ? j.parts : j.config && j.config.parts;
			if (!Array.isArray(parts)) {
				throw new Error("falta la lista \"parts\"");
			}
			app.config.parts = clone(parts);
			if (!Array.isArray(j) && (j.layout || j.probes || j.macros || j.baud)) {
				if (j.layout) {
					app.ui.w = j.layout.w || {};
					app.ui.order = Array.isArray(j.layout.order) ? j.layout.order : [];
				}
				if (Array.isArray(j.probes)) {
					app.ui.probes = j.probes;
				}
				if (Array.isArray(j.macros)) {
					app.ui.macros = j.macros.filter(valid_macro);
				}
				if (valid_baud(j.baud)) {
					app.ui.baud = j.baud;
				}
				ui_save();
				document.dispatchEvent(new CustomEvent("emu-ui-load"));
			}
			app.editing = -1;
			log("Conexionado cargado de " + f.name + " (" + parts.length + " módulos)", "ok");
			changed();
		} catch (e) {
			log("No se pudo leer " + f.name + ": " + e.message, "bad");
			show_warnings(["No se pudo leer " + f.name + ": " + e.message]);
		}
	});
	reset.addEventListener("click", () => {
		app.ui.w = {};
		app.ui.order = [];
		app.ui.probes = [];
		ui_save();
		document.dispatchEvent(new CustomEvent("emu-ui-load"));
		const first = (app.board.presets || [])[0];
		if (first) {
			set_preset(first.id);
		}
	});
}

// ---- the machine ----

function boot() {
	const board = app.board;
	app.ready = false;
	app.last = null;
	app.wiring = new Map();
	set_state("Arrancando", "");
	document.dispatchEvent(new CustomEvent("emu-stop"));
	if (app.emulator) {
		app.emulator.destroy();
		app.emulator = null;
		app.cpu = null;
	}
	const emulator = new V86({
		arch: board.arch,
		wasm_path: BASE + board.wasm,
		bios: { buffer: app.firmware.slice(0) },
		// the modules wired to the board, for the machine
		spi_flash: { buffer: new TextEncoder().encode(config_text(false)).buffer },
		autostart: false,
		disable_keyboard: true,
		disable_mouse: true,
		disable_speaker: true,
	});
	app.emulator = emulator;
	emulator.add_listener("cortex-m-init-error", why => {
		app.ready = false;
		log("No se pudo crear la máquina: " + why, "bad");
		show_warnings([String(why)]);
		set_state("Error en la configuración", "bad");
	});
	emulator.add_listener("emulator-ready", () => {
		const cpu = emulator.v86.cpu;
		if (cpu.failed) {
			return;
		}
		app.cpu = cpu;
		for (const input of all_inputs()) {
			input.down = false;
			input.rest();
		}
		for (const w of all_widgets()) {
			if (w.boot) {
				w.boot(app.cpu, emulator);
			}
		}
		const warnings = cpu.board_warnings();
		show_warnings(warnings);
		for (const w of warnings) {
			log("Conexionado: " + w, "warn");
		}
		app.ready = true;
		app.started = performance.now();
		window.emu_app = app;
		document.dispatchEvent(new CustomEvent("emu-ready", { detail: app }));
		emulator.run();
		log("Máquina en marcha: " + board.mcu, "ok");
		set_state("En marcha", "ok");
	});
	emulator.add_listener("cortex-m-halted", () => {
		log("La CPU se ha parado (lockup): revisa el firmware", "bad");
		set_state("CPU parada", "bad");
	});
}

function load_firmware(buffer, name) {
	app.firmware = buffer;
	$("emu-fwname").textContent = name;
	$("emu-fwsize").textContent = (buffer.byteLength / 1024).toFixed(1) + " KB";
	log("Firmware: " + name + " (" + buffer.byteLength + " bytes)");
	boot();
}

// ---- manifest of a repository (aetel-emu.json): the board, what is wired to it and the firmware ----
// Format and examples: MANIFEST.md. Nothing in it is code: it is checked field by field, the drawing is
// sanitized and the machine is always one of the built-in ones (mcus.json).

const MANIFEST_NAMES = ["aetel-emu.json", "manifest.json"];
const MANIFEST_MAX = 256 * 1024;
const SVG_MAX = 2 * 1024 * 1024;
const REL_PATH = /^[A-Za-z0-9_][A-Za-z0-9_ .\/-]*$/;
const PIN_NAME = /^P[A-K](\d|1[0-5])$/i;
const MAN_ID = /^[A-Za-z0-9_-]{1,32}$/;
const MAX_PARTS = 64;

const rel_ok = p => typeof p === "string" && p.length < 200 && REL_PATH.test(p) && !p.split("/").some(s => s === "" || s === "." || s === "..");

// a copy with only plain data (no prototypes, bounded depth and size)
function clean(v, depth = 0) {
	if (typeof v === "string") {
		return v.slice(0, 300);
	}
	if (typeof v === "number" || typeof v === "boolean") {
		return v;
	}
	if (depth < 3 && Array.isArray(v)) {
		return v.slice(0, 64).map(x => clean(x, depth + 1));
	}
	if (depth < 3 && v && typeof v === "object") {
		return Object.fromEntries(Object.entries(v).filter(([k]) => k !== "__proto__").slice(0, 32).map(([k, x]) => [k, clean(x, depth + 1)]));
	}
	return null;
}

function parts_check(list, where, err, warn) {
	if (!Array.isArray(list)) {
		err('"' + where + '" debe ser una lista');
		return [];
	}
	if (list.length > MAX_PARTS) {
		err('"' + where + '" tiene más de ' + MAX_PARTS + " módulos");
	}
	const out = [];
	const ids = new Set();
	list.slice(0, MAX_PARTS).forEach((p, i) => {
		const at = where + "[" + i + "]";
		if (!p || typeof p !== "object" || Array.isArray(p)) {
			err(at + ": debe ser un objeto");
			return;
		}
		if (!MAN_ID.test(String(p.id || ""))) {
			err(at + ': "id" debe ser texto de hasta 32 letras, cifras, _ o -');
			return;
		}
		if (typeof p.type !== "string" || !DYNAMIC[p.type]) {
			err(at + " (" + p.id + '): tipo "' + p.type + '" sin modelo en la web');
			return;
		}
		if (ids.has(p.id)) {
			warn(at + ': "id" repetido: ' + p.id);
		}
		ids.add(p.id);
		const c = clean(p);
		for (const [signal, pin] of Object.entries(c.pins || {})) {
			if (typeof pin !== "string" || !(PIN_NAME.test(pin) || pin === "")) {
				err(at + " (" + p.id + "): pin " + signal + ' no válido: "' + pin + '"');
			}
		}
		out.push(c);
	});
	return out;
}

// -> { m, errors, warnings }; m is null if the manifest can't be used
function manifest_check(j, mcus) {
	const errors = [];
	const warnings = [];
	const err = t => errors.push(t);
	const warn = t => warnings.push(t);
	if (!j || typeof j !== "object" || Array.isArray(j)) {
		return { m: null, errors: ["el manifest debe ser un objeto JSON"], warnings };
	}
	if (j.format !== "aetel-emu") {
		err('falta "format": "aetel-emu"');
	}
	if (j.version !== 1) {
		err('"version" debe ser 1');
	}
	const mcu = mcus && mcus[j.mcu];
	if (!mcu) {
		const ok = Object.keys(mcus || {}).filter(k => mcus[k].supported);
		err('"mcu" desconocido: "' + j.mcu + '" (disponibles: ' + ok.join(", ") + ")");
	} else if (!mcu.supported) {
		err('"mcu" ' + j.mcu + " aún no tiene máquina en este emulador" + (mcu.note ? ": " + mcu.note : ""));
	}
	const m = { name: String(j.name || "Repositorio").slice(0, 80), mcu: j.mcu };
	for (const k of ["svg", "firmware", "parts_json"]) {
		if (j[k] === undefined) {
			continue;
		}
		if (!rel_ok(j[k])) {
			err('"' + k + '" debe ser una ruta relativa dentro del repositorio');
		} else {
			m[k] = j[k];
		}
	}
	if (m.svg && !/\.svg$/i.test(m.svg)) {
		err('"svg" debe terminar en .svg');
	}
	if (m.firmware && !GH_ELF.test(m.firmware)) {
		err('"firmware" debe ser .axf o .elf');
	}
	if (m.parts_json && !/\.json$/i.test(m.parts_json)) {
		err('"parts_json" debe terminar en .json');
	}
	m.parts = parts_check(j.parts === undefined ? [] : j.parts, "parts", err, warn);
	if (Array.isArray(j.presets)) {
		m.presets = [];
		j.presets.slice(0, 8).forEach((p, i) => {
			if (!p || !MAN_ID.test(String(p.id || "")) || p.id === "repo" || p.id === "default") {
				err("presets[" + i + ']: "id" no válido');
				return;
			}
			m.presets.push({ id: p.id, name: String(p.name || p.id).slice(0, 80), parts: parts_check(p.parts, "presets[" + i + "].parts", err, warn) });
		});
	}
	if (j.pins !== undefined) {
		m.pins = {};
		for (const [pin, id] of Object.entries(j.pins && typeof j.pins === "object" ? j.pins : {})) {
			if (PIN_NAME.test(pin) && typeof id === "string" && /^#?[A-Za-z0-9_.:-]{1,80}$/.test(id)) {
				m.pins[pin.toUpperCase()] = id.replace(/^#/, "");
			} else {
				err('"pins": entrada no válida ' + pin);
			}
		}
		if (!m.svg) {
			warn('"pins" solo se usa con "svg" propio');
		}
	}
	if (j.onboard !== undefined) {
		m.onboard = [];
		const list = Array.isArray(j.onboard) ? j.onboard : [];
		list.slice(0, 32).forEach((o, i) => {
			const at = "onboard[" + i + "]";
			if (!o || (o.type !== "led" && o.type !== "button") || !MAN_ID.test(String(o.id || "")) || !PIN_NAME.test(String(o.pin || ""))) {
				err(at + ': hace falta "type" (led o button), "id" y "pin"');
				return;
			}
			const part = { type: o.type, id: o.id, pin: String(o.pin).toUpperCase(), label: String(o.label || o.id).slice(0, 40) };
			if (Array.isArray(o.at) && o.at.length === 2 && o.at.every(Number.isFinite)) {
				part.at = o.at;
			} else if (typeof o.ref === "string" && MAN_ID.test(o.ref)) {
				part.ref = o.ref;
			} else {
				err(at + ': hace falta "at": [x, y] (unidades del SVG) o "ref" (con "parts_json")');
				return;
			}
			if (o.type === "led") {
				part.color = /^#[0-9a-f]{3,8}$/i.test(o.color || "") ? o.color : "#ff3030";
			} else {
				part.active = o.active === "low" ? "low" : "high";
				if (typeof o.key === "string" && o.key.length === 1) {
					part.key = o.key;
				}
				if (Number.isFinite(o.r)) {
					part.r = o.r;
				}
			}
			m.onboard.push(part);
		});
		if (m.onboard.some(o => o.ref) && !m.parts_json) {
			err('"ref" necesita "parts_json"');
		}
	}
	if (j.layout && typeof j.layout === "object") {
		m.layout = { w: clean(j.layout.w || {}), order: Array.isArray(j.layout.order) ? j.layout.order.slice(0, 64).map(String) : [] };
	}
	if (Array.isArray(j.probes)) {
		m.probes = clean(j.probes);
	}
	if (Array.isArray(j.macros)) {
		m.macros = j.macros.filter(valid_macro).slice(0, 32);
	}
	if (j.analog !== undefined) {
		// reserved: ngspice and analogue subsystems (MANIFEST.md); it's read and kept but nothing runs it yet
		m.analog = clean(j.analog);
		warn('"analog": el motor analógico aún no está disponible; se ignora');
	}
	for (const k of Object.keys(j)) {
		if (!["format", "version", "name", "mcu", "svg", "firmware", "parts_json", "parts", "presets", "pins", "onboard", "layout", "probes", "macros", "analog", "$schema", "description"].includes(k)) {
			warn('campo desconocido: "' + k + '"');
		}
	}
	return { m: errors.length ? null : m, errors, warnings };
}

// ---- the drawing of a board that isn't ours: only plain shapes, no scripts or outside references ----

const SVG_OK = new Set(["svg", "g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan", "defs", "use",
	"title", "desc", "style", "clippath", "mask", "lineargradient", "radialgradient", "stop", "pattern", "symbol", "metadata"]);

function sanitize_svg(text) {
	if (text.length > SVG_MAX) {
		throw new Error("el SVG es demasiado grande");
	}
	const doc = new DOMParser().parseFromString(text, "image/svg+xml");
	const root = doc.documentElement;
	if (!root || root.localName.toLowerCase() !== "svg" || doc.querySelector("parsererror")) {
		throw new Error("el SVG no es válido");
	}
	for (const node of [...doc.querySelectorAll("*")]) {
		const tag = node.localName.toLowerCase();
		if (!SVG_OK.has(tag)) {
			node.remove();
			continue;
		}
		if (tag === "style") {
			node.textContent = node.textContent.replace(/@import[^;]*;?/gi, "").replace(/url\(\s*(['"]?)(?!#)[^)]*\)/gi, "url(#)");
		}
		for (const a of [...node.attributes]) {
			const name = a.name.toLowerCase();
			const value = a.value.trim();
			const href = name === "href" || name.endsWith(":href");
			if (name.startsWith("on") || (href && !value.startsWith("#")) || /javascript:|data:text\/html/i.test(value) ||
				(name === "style" && /url\(\s*['"]?(?!#)|@import|expression\(/i.test(value))) {
				node.removeAttribute(a.name);
			}
		}
	}
	return root;
}

// a file of the repository, as text
async function gh_text(g, path, max) {
	const r = await fetch("https://raw.githubusercontent.com/" + g.owner + "/" + g.repo + "/" + gh_path(g.ref) + "/" + gh_path(path), { cache: "no-store" });
	if (r.status === 404) {
		throw new Error("No se encuentra " + path + " en el repositorio");
	}
	if (!r.ok) {
		throw new Error("GitHub respondió HTTP " + r.status);
	}
	const text = await r.text();
	if (text.length > max) {
		throw new Error(path + " es demasiado grande");
	}
	return text;
}

// aetel-emu.json at the repository's root (manifest.json too, if it says it is ours); null if there is none
async function gh_find_manifest(g) {
	for (const name of MANIFEST_NAMES) {
		let text;
		try {
			text = await gh_text(g, name, MANIFEST_MAX);
		} catch (e) {
			continue;
		}
		if (name === MANIFEST_NAMES[0]) {
			return text;
		}
		try {
			if (JSON.parse(text).format === "aetel-emu") {
				return text;
			}
		} catch (e) {
			// (some other manifest.json)
		}
	}
	return null;
}

// "ref": a part's place from the KiCad export (parts.json: x, y as fractions of the drawing) -> [x, y] in the SVG's units
function place_refs(list, data, root) {
	const vb = (root.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number);
	const [vx, vy, vw, vh] = vb.length === 4 && vb.every(Number.isFinite) ? vb : [0, 0, 100, 100];
	const parts = (data && data.parts) || {};
	const labels = (data && data.labels) || {};
	return list.flatMap(o => {
		if (!o.ref) {
			return [o];
		}
		const p = parts[o.ref] || parts[labels[o.ref]];
		if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) {
			log("parts_json: falta " + o.ref + " (" + o.id + ")", "warn");
			return [];
		}
		const { ref, ...rest } = o;
		return [{ ...rest, at: [vx + p.x * vw, vy + p.y * vh] }];
	});
}

async function apply_manifest(g, m) {
	const mcu = app.mcus[m.mcu];
	let source = app.base_svg;
	const board = { ...app.base, name: m.name, mcu: m.mcu, arch: mcu.arch, wasm: mcu.wasm };
	if (m.svg) {
		const root = sanitize_svg(await gh_text(g, m.svg, SVG_MAX));
		for (const [pin, id] of Object.entries(m.pins || {})) {
			const e = [...root.querySelectorAll("[id]")].find(x => x.getAttribute("id") === id);
			if (!e) {
				log("pins: no hay ningún elemento #" + id + " para " + pin, "warn");
				continue;
			}
			e.setAttribute("class", ((e.getAttribute("class") || "") + " pin").trim());
			e.setAttribute("data-stm", pin);
		}
		source = root;
		board.svg = m.svg;
		board.onboard = [];
	}
	if (m.onboard) {
		let data = null;
		if (m.parts_json) {
			try {
				data = JSON.parse(await gh_text(g, m.parts_json, MANIFEST_MAX));
			} catch (e) {
				log("parts_json: " + e.message, "warn");
			}
		}
		const root = typeof source === "string" ? new DOMParser().parseFromString(source, "image/svg+xml").documentElement : source;
		board.onboard = place_refs(m.onboard, data, root);
	}
	board.presets = [{ id: "repo", name: m.name + " (repositorio)", parts: m.parts, layout: m.layout, probes: m.probes }]
		.concat(m.presets || [], [DEFAULT_PRESET]);
	app.transient = true;
	app.manifest = m;
	app.firmware = null;
	setup_board(board, source);
	if (m.macros) {
		app.ui.macros = clone(m.macros);
	}
	refresh_presets();
	set_preset("repo");
	if (m.firmware) {
		load_firmware(await gh_download({ ...g, path: m.firmware }), g.repo + "/" + m.firmware);
	} else {
		log("El manifest no dice qué firmware cargar: súbelo o indica \"firmware\"", "warn");
	}
}

async function load_manifest(g, text) {
	let j;
	try {
		j = JSON.parse(text);
	} catch (e) {
		throw new Error("el manifest no es JSON válido: " + e.message);
	}
	const { m, errors, warnings } = manifest_check(j, app.mcus);
	for (const w of warnings) {
		log("manifest: " + w, "warn");
	}
	if (!m) {
		throw new Error("manifest no válido: " + errors.join("; "));
	}
	await apply_manifest(g, m);
	return m;
}

// back to the page's own board
async function restore_board() {
	app.transient = false;
	app.manifest = null;
	app.firmware = null;
	setup_board(app.base, app.base_svg);
	refresh_presets();
	set_preset(app.base.presets[0].id);
	if (app.base.firmware) {
		try {
			const r = await fetch(BOARD_URL + app.base.firmware);
			if (r.ok) {
				load_firmware(await r.arrayBuffer(), app.base.firmware);
			}
		} catch (e) {
			log("No se pudo cargar el firmware de la placa: " + e.message, "warn");
		}
	}
}

function refresh_presets() {
	const sel = $("emu-preset");
	if (!sel) {
		return;
	}
	sel.replaceChildren(el("option", { value: "custom" }, "Personalizada"), ...(app.board.presets || []).map(p => el("option", { value: p.id }, p.name)));
	sel.value = app.preset;
}

// the board as it is now, as a manifest to save in the repository
function manifest_text() {
	const base = app.manifest || {};
	const m = { format: "aetel-emu", version: 1, name: base.name || app.board.name, mcu: app.board.mcu };
	for (const k of ["svg", "parts_json", "pins", "onboard"]) {
		if (base[k]) {
			m[k] = base[k];
		}
	}
	m.firmware = base.firmware || "build/proj.axf";
	m.parts = app.config.parts;
	m.layout = { w: app.ui.w, order: app.ui.order };
	m.probes = app.ui.probes;
	m.macros = app.ui.macros;
	return JSON.stringify(m, null, "\t");
}

// ---- firmware from a public GitHub repository ----
// raw.githubusercontent.com and api.github.com send CORS headers, so the browser can read them directly

const GH_MAX_BYTES = 16 * 1024 * 1024;
const GH_NAME = /^[A-Za-z0-9_.-]+$/;
const GH_ELF = /\.(axf|elf)$/i;
const gh_path = p => p.split("/").map(encodeURIComponent).join("/");

// "usuario/repo", "https://github.com/usuario/repo[/tree/rama]", "https://github.com/usuario/repo/blob/rama/ruta/proj.axf"
// or a raw.githubusercontent.com link -> { owner, repo, ref, path } (path "" = look for it in the repository)
function gh_parse(text) {
	let t = String(text || "").trim().replace(/[?#].*$/, "").replace(/\/+$/, "");
	let owner, repo, ref = "HEAD", path = "";
	const raw = /^https?:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\/(.+)$/i.exec(t);
	if (raw) {
		[, owner, repo, ref, path] = raw;
	} else {
		t = t.replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\.git$/, "");
		if (/^https?:/i.test(t)) {
			throw new Error("Solo se admiten enlaces de github.com");
		}
		const parts = t.split("/").filter(Boolean);
		[owner, repo] = parts;
		if (parts[2] === "blob" && parts.length > 4) {
			ref = parts[3];
			path = parts.slice(4).join("/");
		} else if (parts[2] === "tree" && parts.length > 3) {
			ref = parts[3];
		} else if (parts.length !== 2) {
			throw new Error("Escribe usuario/repositorio o el enlace al repositorio o al archivo");
		}
	}
	path = decodeURIComponent(path);
	ref = decodeURIComponent(ref);
	if (!GH_NAME.test(owner || "") || !GH_NAME.test(repo || "")) {
		throw new Error("Nombre de usuario o repositorio no válido");
	}
	if (path && !GH_ELF.test(path) && !/\.json$/i.test(path)) {
		throw new Error("El archivo debe ser .axf, .elf o el manifest .json");
	}
	if (path.split("/").includes("..") || ref.split("/").includes("..")) {
		throw new Error("Ruta no válida");
	}
	return { owner, repo, ref, path };
}

// .axf / .elf files of the repository (git tree), proj.axf and the shortest paths first
async function gh_search(g) {
	const r = await fetch("https://api.github.com/repos/" + g.owner + "/" + g.repo + "/git/trees/" + gh_path(g.ref) + "?recursive=1",
		{ headers: { Accept: "application/vnd.github+json" } });
	if (r.status === 404) {
		throw new Error("No existe el repositorio o la rama, o es privado (solo funcionan los públicos)");
	}
	if (r.status === 403 || r.status === 429) {
		throw new Error("GitHub limita las consultas desde esta red. Espera unos minutos o escribe la ruta del archivo (enlace «blob»)");
	}
	if (!r.ok) {
		throw new Error("GitHub respondió HTTP " + r.status);
	}
	const j = await r.json();
	const found = (j.tree || []).filter(f => f.type === "blob" && GH_ELF.test(f.path) && (f.size || 0) <= GH_MAX_BYTES).map(f => f.path);
	const rank = p => (/(^|\/)proj\.axf$/i.test(p) ? 0 : 1);
	found.sort((a, b) => rank(a) - rank(b) || a.length - b.length || a.localeCompare(b));
	return { files: found, truncated: !!j.truncated };
}

async function gh_download(g) {
	const url = "https://raw.githubusercontent.com/" + g.owner + "/" + g.repo + "/" + gh_path(g.ref) + "/" + gh_path(g.path);
	const r = await fetch(url, { cache: "no-store" });
	if (r.status === 404) {
		throw new Error("No se encuentra " + g.path + " (¿está subido al repositorio? ¿es público?)");
	}
	if (!r.ok) {
		throw new Error("GitHub respondió HTTP " + r.status);
	}
	const buf = await r.arrayBuffer();
	if (buf.byteLength > GH_MAX_BYTES) {
		throw new Error("El archivo es demasiado grande");
	}
	const b = new Uint8Array(buf);
	if (b.length < 20 || b[0] !== 0x7f || b[1] !== 0x45 || b[2] !== 0x4c || b[3] !== 0x46) {
		throw new Error(g.path + " no es un ejecutable ELF");
	}
	if (b[18] !== 0x28 || b[19] !== 0x00) {
		throw new Error(g.path + " no es para ARM (compila para el STM32F429)");
	}
	return buf;
}

// panel "Cargar desde GitHub"; also ?repo=usuario/repo[&ref=rama][&path=ruta/proj.axf] in the page's address.
// Returns true when the address asks for a repository (then the demo firmware is not loaded).
function github_setup() {
	const input = el("input", { type: "text", autocomplete: "off", spellcheck: "false", placeholder: "usuario/repositorio  ·  o enlace al archivo .axf", "aria-label": "Repositorio de GitHub" });
	const find = el("button", { type: "button", class: "btn btn-outline" }, "Buscar y cargar");
	const pick = el("select", { "aria-label": "Archivo compilado" });
	const load = el("button", { type: "button", class: "btn btn-outline" }, "Cargar");
	const back = el("button", { type: "button", class: "btn btn-outline" }, "Volver a la placa original");
	back.addEventListener("click", () => {
		restore_board();
		say("Placa original");
	});
	const msg = el("p", { class: "emu-info" }, "");
	const choose = el("div", { class: "emu-cfgbar" }, pick, load);
	choose.hidden = true;
	const box = el("details", { class: "emu-log" }, el("summary", {}, "Cargar desde GitHub"),
		el("p", { class: "emu-info" }, "Repositorio público. Si tiene aetel-emu.json (placa, MCU, módulos y firmware; ver MANIFEST.md) se monta tal cual; si no, se busca el .axf compilado (por ejemplo Objects/proj.axf) y, si hay varios, eliges uno. GitHub puede tardar unos minutos en servir un archivo recién subido."),
		el("div", { class: "emu-cfgbar" }, input, find), choose, el("div", { class: "emu-cfgbar" }, back), msg);
	$("emu-fw").closest(".emu-bar").after(box);

	let target = null;
	let busy = false;
	const say = (t, bad) => {
		msg.textContent = t;
		msg.classList.toggle("bad", !!bad);
	};
	const guard = async fn => {
		if (busy) {
			return;
		}
		busy = true;
		find.disabled = load.disabled = true;
		try {
			await fn();
		} catch (e) {
			say(e.message || String(e), true);
			log("GitHub: " + (e.message || e), "bad");
		}
		busy = false;
		find.disabled = load.disabled = false;
	};
	const fetch_and_boot = async g => {
		say("Descargando " + g.path + "…");
		const buf = await gh_download(g);
		load_firmware(buf, g.repo + "/" + g.path);
		say("Cargado " + g.owner + "/" + g.repo + "/" + g.path);
	};
	const search = async g => {
		choose.hidden = true;
		if (g.path && /\.json$/i.test(g.path)) {
			const m = await load_manifest(g, await gh_text(g, g.path, MANIFEST_MAX));
			say("Manifest cargado: " + m.name);
			return;
		}
		if (g.path) {
			await fetch_and_boot(g);
			return;
		}
		say("Buscando aetel-emu.json en " + g.owner + "/" + g.repo + "…");
		const found = await gh_find_manifest(g);
		if (found) {
			const m = await load_manifest(g, found);
			say("Manifest cargado: " + m.name + " (" + m.mcu + ")");
			return;
		}
		say("Sin manifest; buscando .axf/.elf en " + g.owner + "/" + g.repo + "…");
		const { files, truncated } = await gh_search(g);
		if (!files.length) {
			throw new Error("No hay ningún .axf/.elf en el repositorio" + (truncated ? " (es muy grande, la búsqueda quedó incompleta: usa el enlace al archivo)" : "") + ". Sube el compilado o pega el enlace a su archivo");
		}
		target = g;
		pick.replaceChildren(...files.map(f => el("option", { value: f }, f)));
		if (files.length === 1) {
			await fetch_and_boot({ ...g, path: files[0] });
			return;
		}
		choose.hidden = false;
		say("Hay " + files.length + " archivos: elige uno y pulsa Cargar.");
	};
	const go = (g) => {
		app.ui.gh = input.value.trim();
		ui_save();
		return guard(() => search(g));
	};
	find.addEventListener("click", () => {
		let g;
		try {
			g = gh_parse(input.value);
		} catch (e) {
			say(e.message, true);
			return;
		}
		go(g);
	});
	input.addEventListener("keydown", e => {
		if (e.key === "Enter") {
			e.preventDefault();
			find.click();
		}
	});
	load.addEventListener("click", () => {
		if (target && pick.value) {
			guard(() => fetch_and_boot({ ...target, path: pick.value }));
		}
	});

	input.value = app.ui.gh;
	const q = new URLSearchParams(location.search);
	if (!q.get("repo")) {
		return false;
	}
	box.open = true;
	try {
		const g = gh_parse(q.get("repo"));
		if (q.get("ref")) {
			g.ref = q.get("ref");
		}
		if (q.get("path")) {
			g.path = q.get("path");
			gh_parse("a/b/blob/" + g.ref + "/" + g.path);
		}
		input.value = q.get("repo");
		go(g);
	} catch (e) {
		say(e.message, true);
	}
	return true;
}

// ---- refresh, keyboard and statistics ----

function frame() {
	if (app.ready) {
		for (const w of all_widgets()) {
			if (w.tick) {
				w.tick(app.cpu);
			}
		}
	}
	requestAnimationFrame(frame);
}

const typing = target => target instanceof Element && target.matches("input, textarea, select");

root.addEventListener("keydown", e => {
	const input = key_input(e.key.toLowerCase());
	if (!input || e.repeat || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) {
		return;
	}
	e.preventDefault();
	input.set(true);
});
root.addEventListener("keyup", e => {
	const input = key_input(e.key.toLowerCase());
	if (input) {
		input.set(false);
	}
});
const release_all = () => all_inputs().forEach(i => i.set(false));
root.addEventListener("focusout", e => {
	if (!root.contains(e.relatedTarget)) {
		release_all();
	}
});
window.addEventListener("blur", release_all);

function clock_text(secs) {
	const pad = v => String(v).padStart(2, "0");
	return [Math.floor(secs / 3600), Math.floor(secs / 60) % 60, secs % 60].map(pad).join(":");
}

// what the firmware did with the wired pins, against the wiring
function check_wiring(cpu) {
	const map = new Map();
	for (const [part, message] of cpu.wiring_report()) {
		if (!map.has(part)) {
			map.set(part, []);
		}
		map.get(part).push(message);
	}
	if (JSON.stringify([...map]) !== JSON.stringify([...app.wiring])) {
		app.wiring = map;
		render_config();
	}
}

setInterval(() => {
	if (!app.ready) {
		return;
	}
	const cpu = app.cpu;
	const now = { t: performance.now(), c: cpu.get_instruction_counter(), m: cpu.wasm["cm_now_ms"]() };
	const prev = app.last;
	app.last = now;
	$("emu-uptime").textContent = clock_text(Math.round((now.t - app.started) / 1000));
	if (now.t - app.started > 2000) {
		check_wiring(cpu);
	}
	if (!prev) {
		return;
	}
	const dt = (now.t - prev.t) / 1000;
	$("emu-mips").textContent = (((now.c - prev.c) >>> 0) / dt / 1e6).toFixed(1) + " MIPS";
	const speed = (now.m - prev.m) / (now.t - prev.t);
	$("emu-speed").textContent = "×" + speed.toFixed(2);
	if (app.debug_halted) {
		set_state("Detenida por el depurador", "warn");
	} else if (document.hidden) {
		set_state("Pestaña en segundo plano", "warn");
	} else if (speed < 0.9) {
		set_state("Emulador lento", "warn");
	} else {
		set_state("En marcha", "ok");
	}
}, 1000);

// ---- start ----

// draws the board and its own parts (LEDs and buttons on it); also for another board loaded from a manifest
function setup_board(board, source) {
	app.board = board;
	app.pin_els.clear();
	app.fixed = scope();
	for (const c of [...$("emu-chips").children]) {
		c.remove();
	}
	const overlay = load_svg(board, source);
	cur = app.fixed;
	for (const part of board.onboard || []) {
		try {
			const w = FIXED[part.type](part, overlay);
			if (w) {
				app.fixed.widgets.push(w);
			}
		} catch (e) {
			log("Pieza " + part.id + ": " + e.message, "bad");
		}
	}
}

async function main() {
	const board = await (await fetch(BOARD_URL + "board.json")).json();
	app.base = board;
	app.buses = await (await fetch(BASE + "buses.json")).json();
	try {
		app.mcus = await (await fetch(BASE + "mcus.json")).json();
	} catch (e) {
		app.mcus = {};
	}
	app.base_svg = await (await fetch(BOARD_URL + board.svg)).text();
	setup_board(board, app.base_svg);
	board.presets = [DEFAULT_PRESET].concat((board.presets || []).filter(p => p.id !== DEFAULT_PRESET.id));
	if (!app.ui.macros) {
		app.ui.macros = clone(DEFAULT_MACROS);
	}
	const saved = load_saved();
	const first = board.presets[0];
	if (saved) {
		app.config.parts = saved.parts;
		app.preset = saved.preset || "custom";
	} else if (first) {
		app.config.parts = clone(first.parts);
		app.preset = first.id;
	}
	let fresh = true;
	try {
		fresh = localStorage.getItem(UI_KEY) === null;
	} catch (e) {
		// (storage may be off)
	}
	if (fresh && first.layout) {
		app.ui.w = clone(first.layout.w || {});
		app.ui.order = clone(first.layout.order || []);
		app.ui.probes = clone(first.probes || []);
		ui_save();
	}
	setup_config_card();
	for (const d of root.querySelectorAll("details[data-panel]")) {
		panel(d);
	}
	for (const part of board.consoles || []) {
		app.fixed.widgets.push(console_part(part));
	}
	build_dynamic();
	$("emu-fw").addEventListener("change", async e => {
		const file = e.target.files[0];
		if (file) {
			load_firmware(await file.arrayBuffer(), file.name);
		}
		e.target.value = "";
	});
	const from_github = github_setup();
	$("emu-restart").addEventListener("click", () => {
		if (app.firmware) {
			log("Reinicio completo de la máquina");
			boot();
		}
	});
	requestAnimationFrame(frame);
	if (board.firmware && !from_github) {
		try {
			const r = await fetch(BOARD_URL + board.firmware);
			if (!r.ok) {
				throw new Error("HTTP " + r.status);
			}
			load_firmware(await r.arrayBuffer(), board.firmware);
			return;
		} catch (e) {
			log("No hay firmware de demostración (" + e.message + ")", "warn");
		}
	}
	set_state("Carga un firmware", "warn");
}

window.emu_api = { app, $, el, log, clone, parse_pin, ui_save, panel, ALL_PINS };

main().catch(e => {
	log("Error: " + e.message, "bad");
	set_state("Error", "bad");
});
})();
