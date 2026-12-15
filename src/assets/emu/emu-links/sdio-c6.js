// An ESP32-C6 from esp32sim as the STM32's SDIO card: its slave hardware answers, with no C6 firmware yet.

export async function load_c6(url) {
	const mod = await WebAssembly.compile(await (await fetch(url)).arrayBuffer());
	return make_c6(mod);
}

export async function make_c6(mod) {
	const imports = {};
	for (const i of WebAssembly.Module.imports(mod)) {
		(imports[i.module] ||= {})[i.name] = i.kind === "function" ? () => 0 : undefined;
	}
	const x = (await WebAssembly.instantiate(mod, imports)).exports;
	const name = new TextEncoder().encode("esp32c6");
	const at = x.esp32sim_alloc(name.length);
	new Uint8Array(x.memory.buffer, at, name.length).set(name);
	const emu = x.esp32sim_new(at, name.length, 4, 0);
	const out = x.esp32sim_alloc(4);
	const buf = x.esp32sim_alloc(65536);
	const bytes = n => new Uint8Array(x.memory.buffer, buf, n);
	return {
		// the response word, or null when the card stays silent
		command: (cmd, arg) => x.esp32sim_sdio_command(emu, cmd, arg, out) ? null : new DataView(x.memory.buffer).getUint32(out, true),
		read(n) {
			bytes(n).fill(0);
			x.esp32sim_sdio_data(emu, 0, buf, n);
			return bytes(n).slice();
		},
		write(data) {
			bytes(data.length).set(data);
			x.esp32sim_sdio_data(emu, 1, buf, data.length);
		},
	};
}

// call often; wasm is the STM32 core's exports
export function bridge(c6, card = 0) {
	let out = null;
	return wasm => {
		if (out) {
			for (let b; out.data.length < out.len && (b = wasm.cm_sdio_pop(card)) >= 0;) {
				out.data.push(b);
			}
			if (out.data.length >= out.len) {
				c6.write(Uint8Array.from(out.data));
				out = null;
			}
		}
		const cmd = wasm.cm_sdio_take(card);
		if (cmd < 0) {
			return;
		}
		const arg = wasm.cm_sdio_info(card, 0) >>> 0;
		const len = Math.min(wasm.cm_sdio_info(card, 1), 65536);
		const response = c6.command(cmd, arg);
		out = null;
		if (cmd === 53 && response !== null && len) {
			if (arg >>> 31) {
				out = { len, data: [] };
			} else {
				c6.read(len).forEach(b => wasm.cm_sdio_push(card, b));
			}
		}
		wasm.cm_sdio_reply(card, response === null ? 0 : 1, response || 0);
	};
}
