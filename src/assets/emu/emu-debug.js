(function () {
"use strict";

const root = document.getElementById("emu");
if (!root || !window.Dap) {
	return;
}

const WS_URL = root.dataset.debugBridge || "ws://127.0.0.1:3241";
const state = { bridge: false, usbip: false, probe: false, halted: false, note: "" };
let dap = null;
let target = null;
let ws = null;

function el(tag, attrs, ...children) {
	const e = document.createElement(tag);
	for (const [k, v] of Object.entries(attrs || {})) {
		e.setAttribute(k, v);
	}
	e.append(...children);
	return e;
}

function wasm_target(cpu) {
	const w = cpu.wasm;
	const bytes = list => new Uint8Array(new Uint32Array(list).buffer);
	return {
		read(a, s) {
			const v = w.cm_dbg_read(a, s);
			return w.cm_dbg_fault() ? null : v >>> 0;
		},
		write(a, s, v) {
			w.cm_dbg_write(a, s, v);
			return !w.cm_dbg_fault();
		},
		halted: () => w.cm_dbg_halted() !== 0,
		halt: () => w.cm_dbg_halt(),
		resume() {
			w.cm_dbg_resume();
			cpu.stop_idling();
		},
		step: () => w.cm_dbg_step(),
		reg_get(n) {
			const v = w.cm_dbg_reg_get(n);
			return w.cm_dbg_fault() ? null : v >>> 0;
		},
		reg_set(n, v) {
			w.cm_dbg_reg_set(n, v);
			return !w.cm_dbg_fault();
		},
		set_breakpoints(list) {
			const b = bytes(list);
			const p = w.cm_alloc(b.length + 4);
			new Uint8Array(cpu.wasm_memory.buffer, p, b.length).set(b);
			w.cm_dbg_set_breakpoints(p, list.length);
			w.cm_free(p, b.length + 4);
		},
		reset() {
			w.cm_dbg_reset();
			cpu.stop_idling();
		},
		config: (d, h) => w.cm_dbg_config(d ? 1 : 0, h ? 1 : 0),
		take_reset: () => w.cm_dbg_take_reset() !== 0,
		cycles: () => w.cm_instructions(),
	};
}

// ---- card ----

const dot = el("span", { class: "emu-state" }, "");
const detail = el("p", { class: "emu-info" }, "");
const attach = el("button", { type: "button", class: "btn btn-outline" }, "Conectar Keil (usbip attach)");
const os = (name, ...steps) => [el("h4", {}, name), el("ol", { class: "emu-info" }, ...steps.map(t => el("li", {}, t)))];
const pop = el("div", { class: "card emu-debugpop", role: "dialog", "aria-label": "Depurador" },
	dot, detail, attach,
	...os("Windows (Keil)", "Una sola vez: instala usbip-win2.", "Arranca el puente: node usbip-bridge.js", "Pulsa «Conectar Keil» o ejecuta: usbip attach -r 127.0.0.1 -b 1-1", "En Keil: Options for Target › Debug › CMSIS-DAP Debugger."),
	...os("Linux (OpenOCD)", "Arranca el puente: node usbip-bridge.js", "sudo modprobe vhci-hcd", "sudo usbip attach -r 127.0.0.1 -b 1-1", "openocd -f interface/cmsis-dap.cfg -f target/stm32f4x.cfg (L432: stm32l4x.cfg)"));
pop.hidden = true;
root.querySelector(".emu-bar").append(pop);
// Icono "plug connect" de Denali Design (MIT), https://www.svgrepo.com/svg/445958/plug-connect/
const plug = window.EmuToolbar.add({
	id: "debug",
	icon: '<g transform="scale(.5)" fill="currentColor" stroke="none"><path d="M25.6,25.6,22.2,29,19,25.8l3.4-3.4a2,2,0,0,0-2.8-2.8L16.2,23l-1.3-1.3a1.9,1.9,0,0,0-2.8,0l-3,3a9.8,9.8,0,0,0-3,7,9.1,9.1,0,0,0,1.8,5.6L4.6,40.6a1.9,1.9,0,0,0,0,2.8,1.9,1.9,0,0,0,2.8,0l3.2-3.2a10.1,10.1,0,0,0,5.9,1.9,10.2,10.2,0,0,0,7.1-2.9l3-3a2,2,0,0,0,.6-1.4,1.7,1.7,0,0,0-.6-1.4L25,31.8l3.4-3.4a2,2,0,0,0-2.8-2.8ZM20.8,36.4a6.1,6.1,0,0,1-8.5,0l-.4-.4a6.4,6.4,0,0,1-1.8-4.3,6,6,0,0,1,1.8-4.2l1.6-1.6,8.8,8.9Z"/><path d="M43.4,4.6a1.9,1.9,0,0,0-2.8,0L37.2,8a10,10,0,0,0-13,.9l-3,3a2,2,0,0,0-.6,1.4,1.7,1.7,0,0,0,.6,1.4L32.9,26.4a1.9,1.9,0,0,0,2.8,0l3-2.9a9.9,9.9,0,0,0,2.9-7.1A10.4,10.4,0,0,0,40,10.9l3.4-3.5A1.9,1.9,0,0,0,43.4,4.6Zm-7.5,16-1.6,1.6-8.9-8.9L27,11.8a5.9,5.9,0,0,1,8.5,0l.4.3a6.3,6.3,0,0,1,1.7,4.3A5.9,5.9,0,0,1,35.9,20.6Z"/></g>',
	label: "Depurador",
	description: "Estado de la conexión y cómo conectar",
	order: 20,
	onclick() {
		pop.hidden = !pop.hidden;
	}
});
document.addEventListener("keydown", e => {
	if (e.key === "Escape") {
		pop.hidden = true;
	}
});

function render() {
	let text;
	let kind;
	if (!state.bridge) {
		text = "Puente no encontrado";
		kind = "";
	} else if (state.probe) {
		text = state.halted ? "Keil conectado · CPU detenida" : "Keil conectado";
		kind = state.halted ? "warn" : "ok";
	} else if (state.usbip) {
		text = "Sonda USB/IP lista · Keil sin conectar";
		kind = "ok";
	} else {
		text = "Puente conectado · falta usbip attach";
		kind = "warn";
	}
	plug.style.color = state.probe ? "var(--emu-ok, #1a7f37)" : "var(--emu-bad, #c62828)";
	plug.setAttribute("aria-label", "Depurador: " + text);
	dot.textContent = text;
	dot.className = "emu-state " + kind;
	detail.textContent = state.note;
	attach.disabled = !state.bridge;
	if (window.emu_app) {
		window.emu_app.debug_halted = state.probe && state.halted;
	}
}

attach.addEventListener("click", () => {
	state.note = "Ejecutando usbip attach…";
	render();
	if (ws) {
		ws.send(JSON.stringify({ cmd: "attach" }));
	}
});

// ---- bridge ----

function connect() {
	if (ws) {
		return;
	}
	let sock;
	try {
		sock = new WebSocket(WS_URL);
	} catch (e) {
		setTimeout(connect, 5000);
		return;
	}
	ws = sock;
	sock.binaryType = "arraybuffer";
	sock.onopen = () => {
		state.bridge = true;
		render();
	};
	sock.onmessage = e => {
		if (typeof e.data === "string") {
			const m = JSON.parse(e.data);
			if (m.event === "usbip" || m.event === "hello") {
				state.usbip = !!m.attached;
				if (!m.attached) {
					state.probe = false;
				}
			} else if (m.event === "attach") {
				state.note = m.ok ? "" : "usbip attach ha fallado: " + m.message;
			}
			render();
			return;
		}
		const req = new Uint8Array(e.data);
		const out = dap ? dap.handle(req) : new Uint8Array([0xff]);
		if (out) {
			sock.send(out);
		}
	};
	sock.onclose = () => {
		ws = null;
		state.bridge = state.usbip = state.probe = false;
		render();
		setTimeout(connect, 5000);
	};
}

document.addEventListener("emu-ready", e => {
	const cpu = e.detail.cpu;
	if (!cpu.wasm.cm_dbg_halted) {
		state.note = "Este emulador no incluye el puerto de depuración.";
		render();
		return;
	}
	target = wasm_target(cpu);
	dap = new Dap.Dap(target);
	dap.on_connect = c => {
		state.probe = c;
		render();
	};
	render();
});

document.addEventListener("emu-stop", () => {
	dap = null;
	target = null;
	state.halted = false;
	render();
});

setInterval(() => {
	if (target) {
		const h = target.halted();
		if (h !== state.halted) {
			state.halted = h;
			render();
		}
	}
}, 250);

render();
connect();
})();
