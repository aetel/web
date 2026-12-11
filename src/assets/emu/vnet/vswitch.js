import { is_multicast, is_valid_frame, mac_key, mac_to_string, MAX_FRAME } from "./frame.js";

export class VSwitch {
	constructor(options = {}) {
		this.name = options.name || "switch";
		this.mode = options.mode === "hub" ? "hub" : "switch";
		this.now = options.now || Date.now;
		this.aging_ms = options.aging_ms ?? 300000;
		this.max_ports = options.max_ports ?? 32;
		this.max_frame = options.max_frame ?? MAX_FRAME;
		this.on_error = options.on_error || null;
		this.ports = new Map();
		this.table = new Map();
		this.taps = new Set();
		this.queue = [];
		this.draining = false;
		this.next_id = 1;
		this.stats = { in: 0, out: 0, flooded: 0, unicast: 0, filtered: 0, invalid: 0, dropped_link: 0, errors: 0 };
	}

	attach(port) {
		if (port.switch) {
			throw new Error("port " + port.name + " is already attached");
		}
		if (this.ports.size >= this.max_ports) {
			throw new Error("switch " + this.name + " is full");
		}
		port.id = this.next_id++;
		port.switch = this;
		this.ports.set(port.id, port);
		port.on_attach();
		return port;
	}

	detach(port) {
		if (port.switch !== this) {
			return;
		}
		this.ports.delete(port.id);
		this.flush_port(port);
		port.switch = null;
		port.id = -1;
	}

	port_link_changed(port) {
		if (!port.link_up) {
			this.flush_port(port);
		}
	}

	flush_port(port) {
		for (const [key, entry] of this.table) {
			if (entry.port === port) {
				this.table.delete(key);
			}
		}
	}

	// tap({ t, port, frame }) sees every valid frame once, when it enters the switch
	add_tap(fn) {
		this.taps.add(fn);
		return () => this.taps.delete(fn);
	}

	// direction "in": fn(frame, proceed); "out": fn(frame, deliver); fn must call the
	// callback (now or later) or the frame is lost. null removes the shaper.
	set_shaper(port, direction, fn) {
		if (direction === "in") {
			port.shaper_in = fn;
		} else if (direction === "out") {
			port.shaper_out = fn;
		} else {
			throw new Error("direction must be in or out");
		}
	}

	ingress(port, frame) {
		if (port.switch !== this) {
			return;
		}
		if (!port.link_up) {
			port.stats.dropped++;
			this.stats.dropped_link++;
			return;
		}
		if (!is_valid_frame(frame, this.max_frame)) {
			port.stats.invalid++;
			this.stats.invalid++;
			return;
		}
		if (port.shaper_in) {
			port.shaper_in(frame, f => this.enqueue(port, f));
		} else {
			this.enqueue(port, frame);
		}
	}

	enqueue(port, frame) {
		if (port.switch !== this || !port.link_up) {
			return;
		}
		this.queue.push({ port, frame });
		this.drain();
	}

	drain() {
		if (this.draining) {
			return;
		}
		this.draining = true;
		try {
			while (this.queue.length) {
				const item = this.queue.shift();
				this.process(item.port, item.frame);
			}
		} finally {
			this.draining = false;
		}
	}

	process(port, frame) {
		port.stats.rx++;
		this.stats.in++;
		const t = this.now();
		for (const tap of this.taps) {
			this.guard(() => tap({ t, port, frame }));
		}
		if (this.mode === "switch" && this.learnable(frame)) {
			this.table.set(mac_key(frame, 6), { port, t, mac: frame.slice(6, 12) });
		}
		if (this.mode === "hub" || is_multicast(frame)) {
			this.flood(port, frame);
			return;
		}
		const entry = this.lookup(mac_key(frame, 0), t);
		if (!entry) {
			this.flood(port, frame);
		} else if (entry.port === port) {
			this.stats.filtered++;
		} else {
			this.stats.unicast++;
			this.send_to(entry.port, frame);
		}
	}

	learnable(frame) {
		if (frame[6] & 1) {
			return false;
		}
		for (let i = 6; i < 12; i++) {
			if (frame[i] !== 0) {
				return true;
			}
		}
		return false;
	}

	lookup(key, t) {
		const entry = this.table.get(key);
		if (!entry) {
			return null;
		}
		if (t - entry.t > this.aging_ms) {
			this.table.delete(key);
			return null;
		}
		return entry;
	}

	flood(from, frame) {
		this.stats.flooded++;
		for (const port of [...this.ports.values()]) {
			if (port !== from) {
				this.send_to(port, frame);
			}
		}
	}

	send_to(port, frame) {
		if (!port.link_up) {
			this.stats.dropped_link++;
			return;
		}
		const deliver = f => {
			if (port.switch !== this || !port.link_up) {
				return;
			}
			port.stats.tx++;
			this.stats.out++;
			this.guard(() => port.deliver(f));
		};
		if (port.shaper_out) {
			port.shaper_out(frame, deliver);
		} else {
			deliver(frame);
		}
	}

	guard(fn) {
		try {
			fn();
		} catch (e) {
			this.stats.errors++;
			if (this.on_error) {
				this.on_error(e);
			}
		}
	}

	mac_table() {
		const t = this.now();
		return [...this.table.values()].map(e => ({ mac: mac_to_string(e.mac), port: e.port.name, age_ms: t - e.t }));
	}

	close() {
		for (const port of [...this.ports.values()]) {
			this.detach(port);
		}
		this.taps.clear();
		this.queue.length = 0;
	}
}
