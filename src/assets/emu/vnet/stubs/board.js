import { ws_accept_key } from "../../net-ui.js";

// STUB of the emulated board for the demo page: the board's side of a v86 bus
// (net0-mac, net0-send, net0-receive), an ARP announcement and an HTTP server
// on port 80 (a page, its CSS and a WebSocket at /ws).
export function create_fake_bus() {
	const listeners = new Map();
	const board_listeners = new Map();
	const add = (map, name, fn) => {
		if (!map.has(name)) {
			map.set(name, []);
		}
		map.get(name).push(fn);
	};
	return {
		register: (name, fn, ctx) => add(listeners, name, fn.bind(ctx)),
		unregister(name, fn) {
			listeners.delete(name);
		},
		send: (name, value) => (board_listeners.get(name) || []).forEach(fn => fn(value)),
		board_on: (name, fn) => add(board_listeners, name, fn),
		board_send: (name, value) => (listeners.get(name) || []).forEach(fn => fn(value)),
	};
}

function arp(op, mac, ip, target_mac, target_ip) {
	const f = new Uint8Array(60);
	f.set(op === 1 ? [255, 255, 255, 255, 255, 255] : target_mac, 0);
	f.set(mac, 6);
	f.set([8, 6, 0, 1, 8, 0, 6, 4, 0, op], 12);
	f.set(mac, 22);
	f.set(ip, 28);
	f.set(target_mac, 32);
	f.set(target_ip, 38);
	return f;
}

const PAGE = `<!doctype html><html><head><meta charset="utf-8"><title>NUCLEO</title>
<link rel="stylesheet" href="/style.css"></head><body>
<h1>NUCLEO-F429ZI</h1><p>Página de prueba servida por la placa simulada.</p>
<pre id="log">ws: sin conexión (necesita scripts)</pre>
<script>
var log = document.getElementById("log");
try {
	var ws = new WebSocket("ws://" + location.host + "/ws");
	ws.onopen = function () { log.textContent = "ws: abierto"; ws.send("hola"); };
	ws.onmessage = function (e) { log.textContent += "\\n" + e.data; };
	ws.onclose = function () { log.textContent += "\\nws: cerrado"; };
} catch (e) { log.textContent = "ws: " + e.message; }
</script></body></html>`;

const CSS = "body { font: 14px system-ui, sans-serif; margin: 1rem; } h1 { color: #007d75; } pre { background: #eee; padding: .5rem; }";

export class FakeNucleo {
	constructor(bus, options) {
		this.bus = bus;
		this.mac = options.mac || [0x02, 0x00, 0xde, 0xad, 0xbe, 0xef];
		this.ip = options.ip.split(".").map(Number);
		this.hosts = options.hosts;
		this.timers = [];
		this.ticks = 0;
		bus.board_on("net0-receive", frame => this.receive(frame));
		this.timers.push(setTimeout(() => this.boot(), options.delay_ms ?? 400));
	}

	boot() {
		this.bus.board_send("net0-mac", this.mac.map(b => b.toString(16).padStart(2, "0")).join(":"));
		const gw = [this.ip[0], this.ip[1], this.ip[2], 1];
		this.bus.board_send("net0-send", arp(1, this.mac, this.ip, [0, 0, 0, 0, 0, 0], gw));
		this.hosts.set(this.ip.join(".") + ":80", duplex => this.serve(duplex));
		this.timers.push(setInterval(() => this.bus.board_send("net0-send", arp(1, this.mac, this.ip, [0, 0, 0, 0, 0, 0], gw)), 5000));
	}

	receive(frame) {
		if (frame[12] === 8 && frame[13] === 6 && frame[21] === 1 && frame.subarray(38, 42).every((b, i) => b === this.ip[i])) {
			this.bus.board_send("net0-send", arp(2, this.mac, this.ip, frame.subarray(22, 28), frame.subarray(28, 32)));
		}
	}

	serve(duplex) {
		let text = "";
		duplex.on_data(chunk => {
			text += new TextDecoder().decode(chunk);
			const end = text.indexOf("\r\n\r\n");
			if (end < 0) {
				return;
			}
			const head = text.slice(0, end);
			text = "";
			this.answer(duplex, head);
		});
	}

	answer(duplex, head) {
		const [request_line, ...lines] = head.split("\r\n");
		const path = (request_line.split(" ")[1] || "/").split("?")[0];
		const headers = Object.fromEntries(lines.map(l => [l.slice(0, l.indexOf(":")).toLowerCase(), l.slice(l.indexOf(":") + 1).trim()]));
		if (path === "/ws" && headers.upgrade === "websocket") {
			this.upgrade(duplex, headers);
			return;
		}
		const routes = { "/": ["text/html", PAGE], "/style.css": ["text/css", CSS] };
		const route = routes[path];
		const body = new TextEncoder().encode(route ? route[1] : "not found");
		const status = route ? "200 OK" : "404 Not Found";
		const reply = "HTTP/1.0 " + status + "\r\nContent-Type: " + (route ? route[0] : "text/plain") + "\r\nContent-Length: " + body.length + "\r\n\r\n";
		const out = new Uint8Array(reply.length + body.length);
		out.set(new TextEncoder().encode(reply));
		out.set(body, reply.length);
		duplex.send(out);
		duplex.close();
	}

	async upgrade(duplex, headers) {
		const accept = await ws_accept_key(headers["sec-websocket-key"]);
		duplex.send(new TextEncoder().encode("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + accept + "\r\n\r\n"));
		const frame = text => {
			const payload = new TextEncoder().encode(text);
			const out = new Uint8Array(2 + payload.length);
			out[0] = 0x81;
			out[1] = payload.length;
			out.set(payload, 2);
			return out;
		};
		duplex.on_data(chunk => {
			if ((chunk[0] & 15) === 8) {
				duplex.close();
				return;
			}
			const n = chunk[1] & 127;
			const mask = chunk.subarray(2, 6);
			const data = chunk.slice(6, 6 + n).map((b, i) => b ^ mask[i & 3]);
			duplex.send(frame("eco: " + new TextDecoder().decode(data)));
		});
		const timer = setInterval(() => duplex.send(frame("tick " + ++this.ticks)), 2000);
		duplex.on_close(() => clearInterval(timer));
	}

	stop() {
		for (const t of this.timers.splice(0)) {
			clearTimeout(t);
			clearInterval(t);
		}
	}
}
