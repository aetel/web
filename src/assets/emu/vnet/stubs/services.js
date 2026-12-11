// STUBS of vnet/services/*.js (T6). Assumed handles (CONTRACTS 9 says "etc."):
//   start_mqtt(stack, options) -> { stop(), broker: { on_message(fn) -> off, publish(topic, bytes, retain?) } }
//     fn({ topic, payload: Uint8Array, retain, from })
//   start_ftp(stack, options)  -> { stop(), fs: { list(path), read(path), write(path, bytes), remove(path), mkdir(path) } }
//     all return Promises; list -> [{ name, type: "file"|"dir", size }]
const encoder = new TextEncoder();

export function start_mqtt(stack, options = {}) {
	const handlers = new Set();
	const publish = (topic, payload, retain = false, from = "page") => {
		for (const fn of handlers) {
			fn({ topic, payload: payload.slice(), retain, from });
		}
	};
	const timer = options.simulate === false ? null : setInterval(() => {
		publish("board/temperature", encoder.encode((20 + Math.random() * 5).toFixed(2)), false, "board1");
	}, options.period_ms ?? 2000);
	return {
		broker: {
			on_message(fn) {
				handlers.add(fn);
				return () => handlers.delete(fn);
			},
			publish: (topic, payload, retain) => publish(topic, payload, retain, "ui"),
		},
		stop() {
			clearInterval(timer);
			handlers.clear();
		},
	};
}

export function start_ftp(stack, options = {}) {
	const files = new Map([
		["/", { type: "dir" }],
		["/readme.txt", { type: "file", data: encoder.encode("Servidor FTP de prueba\n") }],
		["/logs", { type: "dir" }],
		["/logs/boot.log", { type: "file", data: encoder.encode("boot ok\n") }],
	]);
	const children = dir => [...files.entries()].filter(([p]) => p !== "/" && p.slice(0, p.lastIndexOf("/")) === (dir === "/" ? "" : dir));
	const need = (path, type) => {
		const entry = files.get(path);
		if (!entry || (type && entry.type !== type)) {
			throw new Error("no such " + (type || "entry") + ": " + path);
		}
		return entry;
	};
	return {
		fs: {
			async list(path) {
				need(path, "dir");
				return children(path).map(([p, e]) => ({ name: p.slice(p.lastIndexOf("/") + 1), type: e.type, size: e.data ? e.data.length : 0 }));
			},
			async read(path) {
				return need(path, "file").data.slice();
			},
			async write(path, bytes) {
				need(path.slice(0, path.lastIndexOf("/")) || "/", "dir");
				files.set(path, { type: "file", data: bytes.slice() });
			},
			async remove(path) {
				need(path);
				for (const p of [...files.keys()]) {
					if (p === path || p.startsWith(path + "/")) {
						files.delete(p);
					}
				}
			},
			async mkdir(path) {
				files.set(path, { type: "dir" });
			},
		},
		stop() {
			files.clear();
		},
	};
}

export function start_http() {
	return { stop() {} };
}

export function start_ntp() {
	return { stop() {} };
}
