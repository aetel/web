const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function loadScript(src) {
	return new Promise((resolve, reject) => {
		const s = document.createElement("script");
		s.src = src;
		s.onload = resolve;
		s.onerror = () => reject(new Error("cannot load " + src));
		document.head.appendChild(s);
	});
}

export async function probeGuest(manifestUrl) {
	try {
		const r = await fetch(manifestUrl, { cache: "no-cache" });
		return r.ok ? await r.json() : null;
	} catch {
		return null;
	}
}

function options(m) {
	const opts = {
		memory_size: (m.memory_mb || 128) * 1024 * 1024,
		wasm_path: m.wasm,
		autostart: true,
		disable_keyboard: true,
		disable_mouse: true,
		disable_speaker: true
	};
	if (m.arch === "x86") {
		opts.bios = { url: m.bios };
		opts.vga_bios = { url: m.vga_bios };
		opts.vga_memory_size = 8 * 1024 * 1024;
		opts.cdrom = { url: m.cdrom };
	} else {
		opts.arch = m.arch;
		opts.bios = { url: m.bios };
		opts.kernel = { url: m.kernel };
		opts.hda = { url: m.rootfs, async: false };
		opts.cmdline = m.cmdline;
	}
	if (m.state) {
		opts.initial_state = { url: m.state };
	}
	return opts;
}

export async function bootGuest(manifest, { screen, onMagic }) {
	if (!window.V86) {
		await loadScript(manifest.lib);
	}
	const emu = new window.V86(options(manifest));
	const promptRe = new RegExp(manifest.prompt_regex || "[$#] $");
	const bootstrap = manifest.bootstrap || [];
	let state = "text";
	let osc = "";
	let tail = "";
	let phase = "booting";
	let muted = false;

	function handleText(ch) {
		tail = (tail + ch).slice(-80);
		if (muted) {
			if (tail.includes("STEVE_READY")) {
				muted = false;
				phase = "ready";
				screen.clear();
				emu.serial0_send("\n");
			}
			return;
		}
		screen.write(ch);
		if (phase === "booting" && promptRe.test(tail)) {
			phase = "bootstrap";
			muted = true;
			tail = "";
			emu.serial0_send(bootstrap.join("\n") + "\n");
		}
	}

	emu.add_listener("serial0-output-byte", (byte) => {
		const ch = String.fromCharCode(byte);
		if (state === "esc") {
			state = ch === "[" ? "csi" : ch === "]" ? "osc" : "text";
			osc = "";
		} else if (state === "csi") {
			if (ch >= "@" && ch <= "~") {
				state = "text";
			}
		} else if (state === "osc") {
			if (ch === "\x07") {
				state = "text";
				const m = osc.match(/^777;steve;(.*)$/s);
				if (m) {
					try {
						onMagic(JSON.parse(m[1]));
					} catch {}
				}
			} else {
				osc += ch;
			}
		} else if (ch === "\x1b") {
			state = "esc";
		} else if (ch !== "\r") {
			handleText(ch);
		}
	});

	return {
		send: (text) => emu.serial0_send(text),
		isReady: () => phase === "ready",
		destroy: () => emu.destroy()
	};
}
