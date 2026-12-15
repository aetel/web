// Each board talks AT commands to its own virtual ESP32-C6; what one sends by TCP reaches the other as +IPD.
export default function link({ a, b, options = {} }) {
	const { baud = () => 115200, uart = 2 } = options;
	const enc = new TextEncoder();
	const sides = [a, b].map((board, i) => ({ board, ip: "192.168.4." + (i + 2), sent: 0 }));
	const reset = s => Object.assign(s, { line: "", echo: true, joined: false, open: false, need: 0, data: [], out: [], credit: 0 });
	const say = (s, text) => s.out.push(...enc.encode(text));
	const ok = (s, text = "") => say(s, text + "\r\nOK\r\n");

	function command(s, cmd) {
		if (cmd === "AT" || cmd.startsWith("AT+CWMODE=")) {
			ok(s);
		} else if (cmd === "ATE0" || cmd === "ATE1") {
			s.echo = cmd === "ATE1";
			ok(s);
		} else if (cmd === "AT+GMR") {
			ok(s, "AT version:emulador ESP32-C6\r\n");
		} else if (cmd === "AT+RST") {
			reset(s);
			ok(s);
			say(s, "\r\nready\r\n");
		} else if (cmd.startsWith("AT+CWJAP=")) {
			s.joined = true;
			ok(s, "WIFI CONNECTED\r\nWIFI GOT IP\r\n");
		} else if (cmd === "AT+CIFSR") {
			ok(s, '+CIFSR:STAIP,"' + (s.joined ? s.ip : "0.0.0.0") + '"\r\n');
		} else if (cmd.startsWith("AT+CIPSTART=") && s.joined) {
			s.open = true;
			ok(s, "CONNECT\r\n");
		} else if (cmd === "AT+CIPCLOSE" && s.open) {
			s.open = false;
			ok(s, "CLOSED\r\n");
		} else if (/^AT\+CIPSEND=\d+$/.test(cmd) && s.open) {
			const n = Number(cmd.split("=")[1]);
			if (n < 1 || n > 2048) {
				say(s, "\r\nERROR\r\n");
				return;
			}
			s.need = n;
			ok(s);
			say(s, ">");
		} else {
			say(s, "\r\nERROR\r\n");
		}
	}

	sides.forEach((s, i) => {
		const peer = sides[1 - i];
		reset(s);
		s.board.on("ready", () => reset(s));
		s.board.on("pin", () => {});
		s.board.on("uart", bytes => {
			for (const byte of bytes) {
				if (s.need) {
					s.data.push(byte);
					if (--s.need === 0) {
						if (peer.joined) {
							say(peer, "\r\n+IPD," + s.data.length + ":");
							peer.out.push(...s.data);
							s.sent += s.data.length;
							say(s, "\r\nSEND OK\r\n");
						} else {
							say(s, "\r\nSEND FAIL\r\n");
						}
						s.data = [];
					}
					continue;
				}
				if (s.echo) {
					s.out.push(byte);
				}
				if (byte === 10) {
					const cmd = s.line.trim();
					s.line = "";
					if (cmd) {
						command(s, cmd);
					}
				} else if (s.line.length < 256) {
					s.line += String.fromCharCode(byte);
				}
			}
		});
	});
	return {
		step(ms) {
			for (const s of sides) {
				s.credit += baud() / 10 * ms / 1000;
				const n = Math.min(Math.floor(s.credit), s.out.length);
				if (n > 0) {
					s.credit -= n;
					s.board.uart_in(uart, Uint8Array.from(s.out.splice(0, n)));
				} else if (!s.out.length) {
					s.credit = Math.min(s.credit, 1);
				}
			}
		},
		stats: () => sides.map(s => ({ sent: s.sent, queued: s.out.length })),
		dispose() {
			sides.forEach(reset);
		},
	};
}
