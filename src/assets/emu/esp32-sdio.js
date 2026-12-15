// El ESP32-C6 del SDIO: un segundo modulo WebAssembly (esp32sim, crate sdio-card) que ejecuta el firmware
// ESP-Hosted. Da las importaciones "env.sdc_*" de v86-cm; el tiempo es el de la maquina STM32.
(function (root) {
	"use strict";
	const FILES = ["rom", "bootloader", "ptable", "app", "otadata"];

	// files: {rom, bootloader, ptable, app, otadata: Uint8Array}; memory(): la WebAssembly.Memory de v86-cm
	async function create(wasm, files, opts)
	{
		const module = wasm instanceof WebAssembly.Module ? wasm : await WebAssembly.compile(wasm);
		const imports = {};
		for(const i of WebAssembly.Module.imports(module)) (imports[i.module] ||= {})[i.name] = () => 0;
		const c = (await WebAssembly.instantiate(module, imports)).exports;
		const bytes = (p, n) => new Uint8Array(c.memory.buffer, p, n);
		const give = (data, fn) =>
		{
			const p = c.sc_alloc(data.length);
			bytes(p, data.length).set(data);
			const r = fn(p, data.length);
			c.sc_free(p, data.length);
			return r;
		};
		const out = n => bytes(c.sc_out(), n);
		const enc = new TextEncoder(), dec = new TextDecoder();
		FILES.forEach((f, i) => give(files[f], (p, n) => c.sc_file(i, p, n)));
		let memory = null;
		let console_cb = null;
		let line = "";

		function config(ssid, password, stubs)
		{
			give(enc.encode("ssid=" + ssid + ",psk=" + password), (w, wl) =>
				give(enc.encode(stubs || ""), (s, sl) => c.sc_config(w, wl, s, sl)));
		}

		function reset(ns)
		{
			const n = c.sc_reset(ns);
			if(n) throw new Error("ESP32-C6: " + dec.decode(out(n)));
		}

		function drain()
		{
			const n = c.sc_console();
			if(!n || !console_cb) return;
			line += dec.decode(out(n));
			const parts = line.split("\n");
			line = parts.pop();
			parts.forEach(console_cb);
		}

		const env = {
			sdc_cmd: (ns, cmd, arg, resp) =>
			{
				const st = c.sc_cmd(ns, cmd, arg >>> 0);
				if(st !== 1) new Uint8Array(memory().buffer, resp >>> 0, 4).set(out(4));
				return st;
			},
			sdc_read: (ns, p, n) =>
			{
				const st = c.sc_read(ns, n);
				if(!st) new Uint8Array(memory().buffer, p >>> 0, n).set(out(n));
				return st;
			},
			sdc_write: (ns, p, n) => give(new Uint8Array(memory().buffer, p >>> 0, n).slice(), (q, len) => c.sc_write(ns, q, len)),
			sdc_poll: ns => { c.sc_advance(ns); drain(); return c.sc_irq(); },
			sdc_en: (ns, level) => level ? reset(ns) : c.sc_off(),
		};
		return {
			env,
			config,
			reset,
			attach: f => { memory = f; },
			on_console: f => { console_cb = f; },
		};
	}

	root.Esp32Sdio = { create, FILES };
})(typeof window !== "undefined" ? window : globalThis);
