// The script of a manifest ("script": "ruta/board.js"): code of the repository that reacts to what
// the emulated microcontroller does (turn the LEDs of the board's drawing on, show a text, press a
// button...). Code from a repository is not trusted, so it never runs in the page:
//
//   - it runs in a Web Worker inside an <iframe sandbox="allow-scripts"> (no access to the page, its
//     cookies or its storage: the frame has an opaque origin);
//   - the frame's Content-Security-Policy is `default-src 'none'`: no request of any kind leaves it
//     (fetch, XHR, WebSocket, images, other scripts), and a worker made from a blob inherits it;
//   - it only talks to the page through messages that this file checks: it can read the pins that it
//     asks to watch and the text of the serial port, and it can change a few properties of the
//     elements of the board's drawing, press an input pin, and write to the log, at a limited rate;
//   - if it stops answering (an endless loop) the frame is removed.
//
// What the script sees (a global `emu`):
//   emu.watch(["PB0", { pin: "PB7", duty: true }])    pins to read (duty: the share of time high, for PWM)
//   emu.on("pin", "PB0", (level, duty) => {...})      a watched pin changed (level 0 or 1)
//   emu.on("uart", text => {...})                     the firmware wrote text to the serial port
//   emu.on("tick", ms => {...})                       about 30 times a second while the machine runs
//   emu.on("start", fn) / emu.on("stop", fn)          the machine (re)started / stopped
//   emu.led("d1", true, "#22c55e")                    element #d1 of the drawing lit / dark (and its colour)
//   emu.set("d1", { fill, opacity, visible, text })   what can be changed in an element
//   emu.text("lbl", "hola")                           the text of a <text> element
//   emu.pin("PA0", 1)                                 drive an input pin (a button, a sensor's line)
//   emu.log("texto")                                  a line in the page's log
//   emu.now()                                         ms of machine time

export const MAX_CODE = 64 * 1024;
export const MAX_PINS = 32;
export const ID_RE = /^[A-Za-z0-9_.:-]{1,64}$/;
export const PIN_RE = /^P[A-K](\d|1[0-5])$/i;
const COLOR_RE = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl)a?\([0-9\s.,%deg/-]{1,40}\))$/i;

// ---- what the page accepts from the script (checked here, tested in node) ----

// the properties of `emu.set`, or null if there is nothing valid
export function check_set(id, props) {
	if (typeof id !== "string" || !ID_RE.test(id) || !props || typeof props !== "object" || Array.isArray(props)) {
		return null;
	}
	const out = {};
	if (typeof props.fill === "string" && COLOR_RE.test(props.fill)) {
		out.fill = props.fill;
	}
	if (typeof props.opacity === "number" && Number.isFinite(props.opacity)) {
		out.opacity = Math.min(1, Math.max(0, props.opacity));
	}
	if (typeof props.visible === "boolean") {
		out.visible = props.visible;
	}
	if (typeof props.text === "string") {
		out.text = props.text.slice(0, 80);
	}
	return Object.keys(out).length ? out : null;
}

// the pins to watch: [{ name: "PB0", duty: false }]
export function check_watch(list) {
	if (!Array.isArray(list)) {
		return [];
	}
	const seen = new Set();
	const out = [];
	for (const e of list.slice(0, MAX_PINS)) {
		const name = typeof e === "string" ? e : e && typeof e === "object" ? e.pin : null;
		if (typeof name !== "string" || !PIN_RE.test(name) || seen.has(name.toUpperCase())) {
			continue;
		}
		seen.add(name.toUpperCase());
		out.push({ name: name.toUpperCase(), duty: !!(e && typeof e === "object" && e.duty) });
	}
	return out;
}

// at most `rate` messages a second
export function rate_limiter(rate, now) {
	let tokens = rate;
	let at = now();
	return () => {
		const t = now();
		tokens = Math.min(rate, tokens + ((t - at) / 1000) * rate);
		at = t;
		if (tokens < 1) {
			return false;
		}
		tokens -= 1;
		return true;
	};
}

// ---- the code that runs inside the worker ----

const PRELUDE = `"use strict";
(() => {
	const post = m => self.postMessage(m);
	const handlers = { pin: {}, uart: [], tick: [], start: [], stop: [] };
	const safe = fn => {
		try {
			fn();
		} catch (e) {
			post({ t: "error", text: String(e && e.message || e) });
		}
	};
	let machine_ms = 0;
	const emu = {
		watch: pins => post({ t: "watch", pins }),
		on(type, a, b) {
			if (type === "pin" && typeof b === "function") {
				(handlers.pin[String(a).toUpperCase()] ||= []).push(b);
			} else if (handlers[type] && type !== "pin" && typeof a === "function") {
				handlers[type].push(a);
			}
		},
		set: (id, props) => post({ t: "set", id, props }),
		led: (id, on, color) => post({ t: "set", id, props: on ? { opacity: 1, ...(color ? { fill: color } : {}) } : { opacity: 0.12 } }),
		text: (id, text) => post({ t: "set", id, props: { text: String(text) } }),
		pin: (name, level) => post({ t: "pin", name, level: level ? 1 : 0 }),
		log: text => post({ t: "log", text: String(text) }),
		now: () => machine_ms,
	};
	Object.freeze(emu);
	Object.defineProperty(self, "emu", { value: emu });
	self.onmessage = e => {
		const m = e.data;
		if (!m || typeof m !== "object") {
			return;
		}
		if (m.t === "state") {
			machine_ms = m.ms;
			for (const [name, v] of Object.entries(m.pins || {})) {
				for (const fn of handlers.pin[name] || []) {
					safe(() => fn(v[0], v[1]));
				}
			}
			if (m.uart) {
				for (const fn of handlers.uart) {
					safe(() => fn(m.uart));
				}
			}
			for (const fn of handlers.tick) {
				safe(() => fn(m.ms));
			}
		} else if (m.t === "event" && handlers[m.name]) {
			for (const fn of handlers[m.name]) {
				safe(() => fn());
			}
		}
		post({ t: "beat" });
	};
})();
`;

// the page of the frame: it makes the worker from the script and passes the messages along
function frame_html(code) {
	const boot = `
const prelude = ${JSON.stringify(PRELUDE)};
const user = ${JSON.stringify(code)};
let w = null;
const to_page = m => parent.postMessage(m, "*");
function start() {
	const text = prelude + "\\n;(function () {\\n" + user + "\\n})();\\n";
	try {
		w = new Worker(URL.createObjectURL(new Blob([text], { type: "text/javascript" })));
		w.onmessage = e => to_page(e.data);
		w.onerror = e => to_page({ t: "error", text: String(e.message || "error del script") });
	} catch (e) {
		// no workers here: it runs in the frame (it can still not reach the page nor the network)
		self.postMessage = m => to_page(m);
		try {
			(0, eval)(text);
		} catch (err) {
			to_page({ t: "error", text: String(err && err.message || err) });
		}
	}
	to_page({ t: "ready" });
}
addEventListener("message", e => {
	if (e.source !== parent) {
		return;
	}
	if (w) {
		w.postMessage(e.data);
	} else if (self.onmessage) {
		self.onmessage(e);
	}
});
start();`;
	return "<!doctype html><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:\"><script>" + boot.replace(/<\/script/gi, "<\\/script") + "</script>";
}

// ---- the host, in the page ----
//
// options: document, now() (ms), read_pin(name, duty) -> { level, duty }, apply_set(id, props), drive_pin(name, level),
//          log(text, kind), on_stop(reason)
export function create_script_host(options) {
	const doc = options.document;
	const now = options.now || (() => Date.now());
	let frame = null;
	let ready = false;
	let watched = [];
	let last_levels = new Map();
	let last_tick = 0;
	let last_beat = 0;
	let awaiting = false;
	let uart = "";
	let machine_start = 0;
	let limiter = rate_limiter(300, now);
	let listener = null;

	function post(m) {
		if (frame && frame.contentWindow) {
			frame.contentWindow.postMessage(m, "*");
		}
	}

	function stop(reason) {
		if (listener) {
			doc.defaultView.removeEventListener("message", listener);
			listener = null;
		}
		if (frame) {
			frame.remove();
			frame = null;
		}
		ready = false;
		watched = [];
		last_levels = new Map();
		if (reason && options.log) {
			options.log("Script: " + reason, "warn");
		}
	}

	function on_message(e) {
		if (!frame || e.source !== frame.contentWindow) {
			return;
		}
		const m = e.data;
		if (!m || typeof m !== "object") {
			return;
		}
		last_beat = now();
		awaiting = false;
		switch (m.t) {
			case "ready":
				ready = true;
				post({ t: "event", name: "start" });
				break;
			case "watch":
				watched = check_watch(m.pins);
				last_levels = new Map();
				break;
			case "set": {
				if (!limiter()) {
					break;
				}
				const props = check_set(m.id, m.props);
				if (props) {
					options.apply_set(m.id, props);
				}
				break;
			}
			case "pin":
				if (limiter() && typeof m.name === "string" && PIN_RE.test(m.name)) {
					options.drive_pin(m.name.toUpperCase(), m.level ? 1 : 0);
				}
				break;
			case "log":
				if (limiter() && typeof m.text === "string") {
					options.log("Script: " + m.text.slice(0, 200), "");
				}
				break;
			case "error":
				stop("error: " + String(m.text).slice(0, 200));
				break;
			default:
				break;
		}
	}

	return {
		get running() {
			return !!frame;
		},
		start(code) {
			stop();
			if (typeof code !== "string" || code.length > MAX_CODE) {
				options.log("Script: demasiado grande (" + (MAX_CODE / 1024) + " KB como máximo)", "warn");
				return false;
			}
			frame = doc.createElement("iframe");
			frame.setAttribute("sandbox", "allow-scripts");
			frame.setAttribute("aria-hidden", "true");
			frame.tabIndex = -1;
			frame.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden";
			frame.srcdoc = frame_html(code);
			listener = on_message;
			doc.defaultView.addEventListener("message", listener);
			machine_start = now();
			last_beat = now();
			limiter = rate_limiter(300, now);
			doc.body.append(frame);
			return true;
		},
		stop,
		// text of the serial port, to give on the next tick
		uart(text) {
			if (frame) {
				uart = (uart + text).slice(-2000);
			}
		},
		restarted() {
			machine_start = now();
			last_levels = new Map();
			if (ready) {
				post({ t: "event", name: "start" });
			}
		},
		machine_stopped() {
			if (ready) {
				post({ t: "event", name: "stop" });
			}
		},
		// called from the page's animation loop
		tick() {
			if (!frame || !ready) {
				return;
			}
			const t = now();
			if (awaiting && t - last_beat > 4000) {
				stop("no responde (¿un bucle infinito?): detenido");
				return;
			}
			if (t - last_tick < 33) {
				return;
			}
			last_tick = t;
			const pins = {};
			for (const p of watched) {
				const r = options.read_pin(p.name, p.duty);
				const key = p.duty ? r.level + ":" + Math.round(r.duty * 100) : String(r.level);
				if (last_levels.get(p.name) !== key) {
					last_levels.set(p.name, key);
					pins[p.name] = [r.level, r.duty];
				}
			}
			awaiting = true;
			post({ t: "state", ms: t - machine_start, pins, uart });
			uart = "";
		},
	};
}
