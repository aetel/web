// A student's link module, run in a sandboxed frame: opaque origin, no network, only the link API.

// runs inside the frame (it is serialized into it, so it can't use anything from outside)
export function child(win) {
	const on = [{}, {}];
	const send = msg => win.parent.postMessage(msg, "*");
	const boards = [0, 1].map(i => ({
		on: (name, fn) => on[i][name] = fn,
		uart_in: (n, bytes) => send({ op: "uart_in", to: i, n, bytes: Uint8Array.from(bytes) }),
		pin_in: (port, pin, level) => send({ op: "pin_in", to: i, port, pin, level: !!level }),
	}));
	win.addEventListener("message", async e => {
		const d = e.data;
		if (e.source !== win.parent || !d) {
			return;
		}
		try {
			if (d.source !== undefined) {
				const mod = await import("data:text/javascript," + encodeURIComponent(d.source));
				mod.default({ a: boards[0], b: boards[1], options: d.options, log: text => send({ op: "log", text: String(text) }) });
				send({ op: "loaded" });
			} else if (on[d.from][d.ev]) {
				on[d.from][d.ev](...d.args);
			}
		} catch (err) {
			send({ op: "log", text: "Error del enlace: " + err.message });
		}
	});
	send({ op: "hello" });
}

export default function link({ a, b, options, log = console.log }, win = window) {
	const boards = [a, b];
	const sent = [0, 0];
	const frame = win.document.createElement("iframe");
	const early = [];
	let loaded = false;
	const post = msg => frame.contentWindow.postMessage(msg, "*");
	const receive = e => {
		const d = e.data;
		if (e.source !== frame.contentWindow || !d) {
			return;
		}
		if (d.op === "hello") {
			post({ source: options.source, options: { ...options.user } });
		} else if (d.op === "loaded") {
			loaded = true;
			early.splice(0).forEach(post);
		} else if (d.op === "uart_in" && boards[d.to] && d.bytes instanceof Uint8Array) {
			sent[1 - d.to] += d.bytes.length;
			boards[d.to].uart_in(d.n, d.bytes);
		} else if (d.op === "pin_in" && boards[d.to]) {
			boards[d.to].pin_in(d.port, d.pin, d.level);
		} else if (d.op === "log") {
			log(String(d.text).slice(0, 500));
		}
	};
	const event = (from, ev, args) => {
		const msg = { from, ev, args };
		if (loaded) {
			post(msg);
		} else if (early.length < 1000) {
			early.push(msg);
		}
	};
	boards.forEach((board, i) => {
		board.on("ready", () => event(i, "ready", []));
		board.on("pin", level => event(i, "pin", [null, null, level]));
		board.on("uart", bytes => event(i, "uart", [options.uart === undefined ? 2 : options.uart, bytes]));
	});
	win.addEventListener("message", receive);
	frame.setAttribute("sandbox", "allow-scripts");
	frame.hidden = true;
	frame.srcdoc = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline' data:\"><script>(" + child + ")(window)</scr" + "ipt>";
	win.document.body.append(frame);
	return {
		step() {},
		stats: () => sent.map(n => ({ sent: n, queued: 0 })),
		dispose() {
			win.removeEventListener("message", receive);
			frame.remove();
		},
	};
}
