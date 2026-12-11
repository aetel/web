import { mac_key, mac_to_string } from "./frame.js";

const MAX_PORT_ENTRIES = 256;
const IP_NAMES = { 1: "icmp", 2: "igmp", 6: "tcp", 17: "udp", 58: "icmpv6" };
const ETHER_NAMES = { 0x0800: "ipv4", 0x0806: "arp", 0x86dd: "ipv6" };

// Continuous-time EWMA: each advance folds the average rate of the elapsed
// interval in with weight 1 - exp(-dt / window), so idle time decays the rate.
class Rate {
	constructor(t, window_ms) {
		this.window_ms = window_ms;
		this.last = t;
		this.acc_frames = 0;
		this.acc_bytes = 0;
		this.fps = 0;
		this.bps = 0;
	}

	add(bytes) {
		this.acc_frames++;
		this.acc_bytes += bytes;
	}

	advance(t) {
		const dt = t - this.last;
		if (dt <= 0) {
			return;
		}
		const alpha = 1 - Math.exp(-dt / this.window_ms);
		this.fps += alpha * (this.acc_frames * 1000 / dt - this.fps);
		this.bps += alpha * (this.acc_bytes * 1000 / dt - this.bps);
		this.acc_frames = 0;
		this.acc_bytes = 0;
		this.last = t;
	}
}

function bump(map, key, bytes) {
	const entry = map.get(key);
	if (entry) {
		entry.frames++;
		entry.bytes += bytes;
	} else {
		map.set(key, { frames: 1, bytes });
	}
}

function classify(frame) {
	let type = (frame[12] << 8) | frame[13];
	let off = 14;
	if (type === 0x8100 && frame.length >= 18) {
		type = (frame[16] << 8) | frame[17];
		off = 18;
	}
	const ether = ETHER_NAMES[type] || "0x" + type.toString(16).padStart(4, "0");
	let ip = null;
	if (type === 0x0800 && frame.length >= off + 20 && frame[off] >> 4 === 4) {
		ip = frame[off + 9];
	} else if (type === 0x86dd && frame.length >= off + 40) {
		ip = frame[off + 6];
	}
	return { ether, ip: ip === null ? null : IP_NAMES[ip] || "proto-" + ip };
}

function plain(map) {
	const out = {};
	for (const [key, v] of map) {
		out[key] = { frames: v.frames, bytes: v.bytes };
	}
	return out;
}

// Counts every valid frame once, on ingress. Pass the same `now` as the switch.
export class Metrics {
	constructor(vswitch, options = {}) {
		this.vswitch = vswitch;
		this.now = options.now || Date.now;
		this.window_ms = options.window_ms ?? 5000;
		this.top_n = options.top_n ?? 10;
		this.max_talkers = options.max_talkers ?? 1024;
		if (!(this.window_ms > 0)) {
			throw new RangeError("window_ms must be positive");
		}
		this.reset();
		this.off = vswitch.add_tap(ev => this.on_frame(ev));
	}

	stop() {
		this.off?.();
		this.off = null;
	}

	reset() {
		const t = this.now();
		this.since = t;
		this.total = { frames: 0, bytes: 0, rate: new Rate(t, this.window_ms) };
		this.ports = new Map();
		this.talkers = new Map();
		this.ether = new Map();
		this.ip = new Map();
	}

	on_frame({ t, port, frame }) {
		const size = frame.length;
		this.total.frames++;
		this.total.bytes += size;
		this.total.rate.advance(t);
		this.total.rate.add(size);
		let p = this.ports.get(port);
		if (!p) {
			this.prune_ports();
			p = { id: port.id, name: port.name, frames: 0, bytes: 0, rate: new Rate(t, this.window_ms) };
			this.ports.set(port, p);
		}
		p.frames++;
		p.bytes += size;
		p.rate.advance(t);
		p.rate.add(size);
		this.count_talker(frame, size);
		const kind = classify(frame);
		bump(this.ether, kind.ether, size);
		if (kind.ip) {
			bump(this.ip, kind.ip, size);
		}
	}

	count_talker(frame, size) {
		const key = mac_key(frame, 6);
		const entry = this.talkers.get(key);
		if (entry) {
			entry.frames++;
			entry.bytes += size;
			return;
		}
		if (this.talkers.size >= this.max_talkers) {
			let victim = null;
			for (const [k, v] of this.talkers) {
				if (!victim || v.bytes < victim.v.bytes) {
					victim = { k, v };
				}
			}
			this.talkers.delete(victim.k);
		}
		this.talkers.set(key, { mac: mac_to_string(frame, 6), frames: 1, bytes: size });
	}

	prune_ports() {
		if (this.ports.size < MAX_PORT_ENTRIES) {
			return;
		}
		for (const port of this.ports.keys()) {
			if (port.switch !== this.vswitch) {
				this.ports.delete(port);
			}
		}
	}

	snapshot() {
		const t = this.now();
		this.total.rate.advance(t);
		const ports = [];
		for (const [port, p] of this.ports) {
			if (port.switch !== this.vswitch) {
				this.ports.delete(port);
				continue;
			}
			p.rate.advance(t);
			ports.push({ id: p.id, name: p.name, frames: p.frames, bytes: p.bytes, frames_per_s: p.rate.fps, bytes_per_s: p.rate.bps });
		}
		const talkers = [...this.talkers.values()]
			.sort((a, b) => b.bytes - a.bytes || b.frames - a.frames || (a.mac < b.mac ? -1 : 1))
			.slice(0, this.top_n)
			.map(v => ({ mac: v.mac, frames: v.frames, bytes: v.bytes }));
		return {
			t,
			since: this.since,
			window_ms: this.window_ms,
			total: {
				frames: this.total.frames,
				bytes: this.total.bytes,
				frames_per_s: this.total.rate.fps,
				bytes_per_s: this.total.rate.bps,
			},
			ports,
			talkers,
			protocols: { ethertype: plain(this.ether), ip: plain(this.ip) },
			switch: { ...this.vswitch.stats },
		};
	}
}
