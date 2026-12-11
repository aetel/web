import { RtcPort } from "./rtc_port.js";
import { PcapCapture } from "./pcap.js";
import { make_shaper } from "./shaper.js";
import { create_fetch_uplink } from "./uplink_fetch.js";
import { create_wisp_uplink } from "./uplink_wisp.js";
import { start_mqtt as real_start_mqtt, start_ftp as real_start_ftp, MemoryFs } from "./services/index.js";

// Glue between the shapes net-ui.js (T7) was written against and the real modules.

const PEER_STATE = { connected: "open", closed: "closed" };

export class RoomPort extends RtcPort {
	constructor(options) {
		const { code, ...rest } = options;
		super({ ...rest, room: code });
		this.on_event = null;
		this.announced = new Map();
		this.on_peers = list => this.sync_peers(list);
		this.on_error = info => this.fire({ type: "error", code: info && info.code });
		this.on_state = state => {
			if (state === "closed") {
				this.fire({ type: "closed" });
			}
		};
	}

	fire(event) {
		if (this.on_event) {
			try {
				this.on_event(event);
			} catch (e) {
				this.stats.errors++;
			}
		}
	}

	join() {
		this.connect();
	}

	leave() {
		this.close();
	}

	on_welcome(msg) {
		const you = msg && msg.you;
		if (you && typeof you.id === "string" && Array.isArray(msg.peers)) {
			this.announced.clear();
			for (const p of msg.peers) {
				if (p && typeof p.id === "string") {
					this.announced.set(p.id, null);
				}
			}
			this.fire({ type: "welcome", you, peers: msg.peers });
		}
		super.on_welcome(msg);
	}

	sync_peers(list) {
		const seen = new Set();
		for (const p of list) {
			seen.add(p.id);
			const patch = { state: PEER_STATE[p.state] || "connecting", rx: p.frames_in, tx: p.frames_out };
			const key = patch.state + ":" + patch.rx + ":" + patch.tx;
			if (!this.announced.has(p.id)) {
				this.fire({ type: "peer-joined", peer: { id: p.id, seq: p.seq, name: p.name } });
			}
			if (this.announced.get(p.id) !== key) {
				this.fire({ type: "peer-state", id: p.id, patch });
			}
			this.announced.set(p.id, key);
		}
		for (const id of [...this.announced.keys()]) {
			if (!seen.has(id)) {
				this.announced.delete(id);
				this.fire({ type: "peer-left", id });
			}
		}
	}
}

// PcapCapture taps a switch; the UI taps it itself and feeds frames through add().
export class PcapWriter {
	constructor(options = {}) {
		this.capture = new PcapCapture(null, options);
	}

	add(frame, t_ms) {
		const before = this.capture.counters.captured;
		this.capture.on_frame({ t: t_ms, port: null, frame });
		return this.capture.counters.captured > before;
	}

	get frames() {
		return this.capture.count();
	}

	get bytes() {
		return this.capture.bytes + 24;
	}

	to_bytes() {
		return this.capture.to_bytes();
	}
}

export function create_shaper(options, env = {}) {
	const { latency_ms = 0, jitter_ms = 0, loss = 0, rate_kbps = 0 } = options || {};
	return make_shaper({ delay_ms: latency_ms, jitter_ms, loss, rate_bps: rate_kbps * 1000 }, env);
}

export function create_uplink_fetch(options = {}) {
	return create_fetch_uplink({ cors_proxy: options.cors_proxy || undefined, log: options.log });
}

export function create_uplink_wisp(options = {}) {
	const url = String(options.relay_url || "").replace(/^wisps:/, "wss:").replace(/^wisp:/, "ws:");
	return create_wisp_uplink({ url, log: options.log });
}

export function start_mqtt(stack, options = {}) {
	const service = real_start_mqtt(stack, options);
	service.broker = {
		on_message(fn) {
			return service.subscribe_local("#", (topic, payload, meta) => fn({ topic, payload, retain: !!meta.retain, from: null }));
		},
		publish(topic, payload, retain = false) {
			service.publish(topic, payload, { retain });
		},
	};
	return service;
}

// The files of an FTP node written in a topology ("options": { "files": { "/hello.txt": "text" } }): absolute paths, text,
// at most 16 files and 64 KiB in all
export function ftp_files(files) {
	if (!files || typeof files !== "object" || Array.isArray(files)) {
		return null;
	}
	const out = {};
	let total = 0;
	for (const [path, text] of Object.entries(files).slice(0, 16)) {
		if (!/^\/[A-Za-z0-9._ \-\/]{1,120}$/.test(path) || path.includes("//") || path.split("/").includes("..") || typeof text !== "string") {
			continue;
		}
		total += text.length;
		if (total > 64 * 1024) {
			break;
		}
		out[path] = text;
	}
	return Object.keys(out).length ? out : null;
}

export function start_ftp(stack, options = {}) {
	const fs = options.fs || new MemoryFs(ftp_files(options.files) || { "/readme.txt": "vnet ftp\n" });
	const service = real_start_ftp(stack, { ...options, fs });
	service.fs = fs;
	return service;
}
