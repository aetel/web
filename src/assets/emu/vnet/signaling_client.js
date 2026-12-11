const MAX_MESSAGE = 16384;
const HEARTBEAT_MS = 20000;
const PONG_MS = 10000;
const JOIN_MS = 10000;
const BACKOFF_MIN = 1000;
const BACKOFF_MAX = 30000;
const RATE_MAX = 15;
const QUEUE_MAX = 512;
const FATAL = new Set(["bad-room", "bad-password", "bad-token", "bad-message"]);

// Signaling protocol v1 (CONTRACTS.md section 6). States: idle, connecting, open,
// reconnecting, closed. A string token is sent on every join; pass a function
// (may return a promise) for single-use tokens.
export class SignalingClient {
	constructor(options) {
		this.url = options.url;
		this.name = options.name || "anon";
		this.password = options.password;
		this.token = options.token;
		this.WebSocket = options.WebSocket || globalThis.WebSocket;
		this.log = options.log || (() => {});
		this.now = options.now || Date.now;
		this.set_timeout = options.set_timeout || ((fn, ms) => setTimeout(fn, ms));
		this.clear_timeout = options.clear_timeout || (h => clearTimeout(h));
		this.state = "idle";
		this.stats = { sent: 0, received: 0, invalid: 0, dropped: 0, delayed: 0, reconnects: 0 };
		this.handlers = new Map();
		this.ws = null;
		this.wanted = false;
		this.fatal = false;
		this.attempts = 0;
		this.stamps = [];
		this.queue = [];
		this.timers = { heartbeat: null, pong: null, join: null, reconnect: null, pump: null };
		this.joined = false;
	}

	on(event, fn) {
		if (!this.handlers.has(event)) {
			this.handlers.set(event, new Set());
		}
		this.handlers.get(event).add(fn);
		return () => this.handlers.get(event).delete(fn);
	}

	emit(event, ...args) {
		for (const fn of [...(this.handlers.get(event) || [])]) {
			try {
				fn(...args);
			} catch (e) {
				this.log("error", "signaling handler " + event + " threw", String(e));
			}
		}
	}

	set_state(state) {
		if (state !== this.state) {
			this.state = state;
			this.emit("state", state);
		}
	}

	connect() {
		if (this.wanted) {
			return;
		}
		if (typeof this.WebSocket !== "function") {
			throw new Error("no WebSocket implementation");
		}
		this.wanted = true;
		this.fatal = false;
		this.open_socket();
	}

	close() {
		this.wanted = false;
		this.clear_all();
		const ws = this.ws;
		this.ws = null;
		this.queue.length = 0;
		this.joined = false;
		if (ws) {
			try {
				ws.close(1000);
			} catch (e) {}
		}
		this.set_state("closed");
	}

	clear_all() {
		for (const key of Object.keys(this.timers)) {
			if (this.timers[key] !== null) {
				this.clear_timeout(this.timers[key]);
				this.timers[key] = null;
			}
		}
	}

	timer(key, fn, ms) {
		if (this.timers[key] !== null) {
			this.clear_timeout(this.timers[key]);
		}
		this.timers[key] = this.set_timeout(() => {
			this.timers[key] = null;
			fn();
		}, ms);
	}

	cancel(key) {
		if (this.timers[key] !== null) {
			this.clear_timeout(this.timers[key]);
			this.timers[key] = null;
		}
	}

	open_socket() {
		this.set_state(this.attempts === 0 ? "connecting" : "reconnecting");
		let ws;
		try {
			ws = new this.WebSocket(this.url);
		} catch (e) {
			this.log("error", "websocket construction failed", String(e));
			this.after_close();
			return;
		}
		this.ws = ws;
		ws.onopen = () => {
			if (this.ws === ws) {
				this.send_join(ws);
			}
		};
		ws.onmessage = event => {
			if (this.ws === ws) {
				this.on_message(event.data);
			}
		};
		ws.onerror = () => this.log("warn", "websocket error", this.url);
		ws.onclose = () => {
			if (this.ws === ws) {
				this.ws = null;
				this.after_close();
			}
		};
	}

	async send_join(ws) {
		try {
			const join = { t: "join", name: this.name };
			if (this.password !== undefined && this.password !== null) {
				join.password = this.password;
			}
			const token = typeof this.token === "function" ? await this.token() : this.token;
			if (token !== undefined && token !== null) {
				join.token = token;
			}
			if (this.ws !== ws) {
				return;
			}
			ws.send(JSON.stringify(join));
			this.stats.sent++;
			this.timer("join", () => this.drop_socket(ws, 4000), JOIN_MS);
		} catch (e) {
			this.log("error", "join failed", String(e));
			this.drop_socket(ws, 4000);
		}
	}

	drop_socket(ws, code) {
		if (this.ws !== ws) {
			return;
		}
		this.ws = null;
		try {
			ws.close(code);
		} catch (e) {}
		this.after_close();
	}

	after_close() {
		this.cancel("heartbeat");
		this.cancel("pong");
		this.cancel("join");
		this.cancel("pump");
		this.stats.dropped += this.queue.length;
		this.queue.length = 0;
		this.joined = false;
		if (!this.wanted || this.fatal) {
			this.wanted = false;
			this.set_state("closed");
			return;
		}
		const delay = Math.min(BACKOFF_MAX, BACKOFF_MIN * 2 ** this.attempts);
		this.attempts++;
		this.stats.reconnects++;
		this.set_state("reconnecting");
		this.timer("reconnect", () => {
			if (this.wanted) {
				this.open_socket();
			}
		}, delay);
	}

	on_message(data) {
		if (typeof data !== "string" || data.length > MAX_MESSAGE) {
			this.stats.invalid++;
			return;
		}
		let msg;
		try {
			msg = JSON.parse(data);
		} catch (e) {
			this.stats.invalid++;
			return;
		}
		if (!msg || typeof msg !== "object" || typeof msg.t !== "string") {
			this.stats.invalid++;
			return;
		}
		this.stats.received++;
		switch (msg.t) {
			case "welcome":
				this.joined = true;
				this.attempts = 0;
				this.cancel("join");
				this.set_state("open");
				this.schedule_heartbeat();
				this.emit("welcome", msg);
				break;
			case "pong":
				this.cancel("pong");
				break;
			case "error":
				this.on_error(msg);
				break;
			case "peer-joined":
			case "peer-left":
			case "signal":
				if (this.joined) {
					this.emit(msg.t, msg);
				} else {
					this.stats.invalid++;
				}
				break;
			default:
				this.stats.invalid++;
		}
	}

	on_error(msg) {
		const info = { code: String(msg.code), message: String(msg.message || "") };
		if (FATAL.has(info.code)) {
			this.fatal = true;
		}
		this.log("warn", "signaling error " + info.code, info.message);
		this.emit("error", info);
		if (this.fatal && this.ws) {
			this.drop_socket(this.ws, 1000);
		}
	}

	schedule_heartbeat() {
		this.timer("heartbeat", () => {
			const ws = this.ws;
			if (!ws || !this.joined) {
				return;
			}
			this.enqueue(JSON.stringify({ t: "ping" }), true);
			this.timer("pong", () => {
				this.log("warn", "signaling heartbeat lost", this.url);
				this.drop_socket(ws, 4001);
			}, PONG_MS);
			this.schedule_heartbeat();
		}, HEARTBEAT_MS);
	}

	// false when the message was not accepted (not joined, queue full)
	signal(to, data) {
		if (!this.joined || typeof to !== "string") {
			this.stats.dropped++;
			return false;
		}
		return this.enqueue(JSON.stringify({ t: "signal", to, data }), false);
	}

	enqueue(text, urgent) {
		if (text.length > MAX_MESSAGE) {
			this.stats.dropped++;
			return false;
		}
		if (this.queue.length >= QUEUE_MAX) {
			this.stats.dropped++;
			return false;
		}
		if (urgent) {
			this.queue.unshift(text);
		} else {
			this.queue.push(text);
		}
		this.pump();
		return true;
	}

	// stay under the server's 20 messages per second per peer
	pump() {
		const ws = this.ws;
		while (ws && this.queue.length) {
			const t = this.now();
			while (this.stamps.length && t - this.stamps[0] >= 1000) {
				this.stamps.shift();
			}
			if (this.stamps.length >= RATE_MAX) {
				this.stats.delayed++;
				this.timer("pump", () => this.pump(), Math.max(1, 1000 - (t - this.stamps[0])));
				return;
			}
			const text = this.queue.shift();
			try {
				ws.send(text);
				this.stats.sent++;
				this.stamps.push(t);
			} catch (e) {
				this.stats.dropped++;
				this.log("warn", "signaling send failed", String(e));
			}
		}
	}
}
