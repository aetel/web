import { Port } from "../port.js";

// STUB of vnet/rtc_port.js (T3). Assumed API (CONTRACTS 6/7 do not fix it):
//   new RtcPort({ code, signaling_url, name, password, random, now })
//   join() -> Promise<void> (rejects never; errors arrive as events)
//   on_event = fn({ type, ... }):
//     { type: "welcome", you: { id, seq, name }, peers: [{ id, seq, name, state, rx, tx }] }
//     { type: "peer-joined", peer }  { type: "peer-state", id, patch: { state, rx, tx } }
//     { type: "peer-left", id }      { type: "error", code }   { type: "closed" }
//   on_gateway_host = fn(is_self, seq)       (CONTRACTS 7)
//   leave(), close()
// Codes that start with BADPASS, ROOMFULL, RATE or BADTOKEN fail with that error; UNREACHABLE never answers.
export class RtcPort extends Port {
	constructor(options) {
		super("room", "rtc");
		this.options = options;
		this.on_event = null;
		this.on_gateway_host = null;
		this.timers = [];
		this.joined = false;
	}

	later(fn, ms) {
		this.timers.push(setTimeout(fn, ms));
	}

	emit_event(event) {
		if (this.on_event) {
			this.on_event(event);
		}
	}

	async join() {
		const code = this.options.code.toUpperCase();
		const errors = { BADPASS: "bad-password", ROOMFULL: "room-full", RATE: "rate", BADTOKEN: "bad-token" };
		const failing = Object.keys(errors).find(k => code.startsWith(k));
		if (failing) {
			this.later(() => this.emit_event({ type: "error", code: errors[failing] }), 200);
			return;
		}
		if (code.startsWith("UNREACHABLE")) {
			return;
		}
		const first = code.startsWith("ALONE");
		this.later(() => {
			this.joined = true;
			const you = { id: "p-you", seq: first ? 1 : 3, name: this.options.name };
			const peers = first ? [] : [
				{ id: "p-ana", seq: 1, name: "ana", state: "open", rx: 0, tx: 0 },
				{ id: "p-leo", seq: 2, name: "leo", state: "connecting", rx: 0, tx: 0 },
			];
			this.emit_event({ type: "welcome", you, peers });
			this.host(first ? true : false, first ? 1 : 1);
		}, 400);
		if (!first) {
			this.later(() => this.emit_event({ type: "peer-state", id: "p-leo", patch: { state: "open" } }), 1200);
			let n = 0;
			const tick = () => {
				n += 7;
				this.emit_event({ type: "peer-state", id: "p-ana", patch: { rx: n, tx: n * 2 } });
				this.later(tick, 1000);
			};
			this.later(tick, 1500);
			this.later(() => this.emit_event({ type: "peer-joined", peer: { id: "p-eva", seq: 4, name: "eva\u202e", state: "connecting", rx: 0, tx: 0 } }), 4000);
		}
	}

	host(is_self, seq) {
		if (this.on_gateway_host) {
			this.on_gateway_host(is_self, seq);
		}
	}

	leave() {
		this.clear();
		this.joined = false;
	}

	clear() {
		for (const t of this.timers.splice(0)) {
			clearTimeout(t);
		}
	}

	close() {
		this.clear();
		super.close();
	}
}
