export const text_encoder = new TextEncoder();

export function to_bytes(value) {
	if (value === null || value === undefined) {
		return new Uint8Array(0);
	}
	if (typeof value === "string") {
		return text_encoder.encode(value);
	}
	if (value instanceof Uint8Array) {
		return value;
	}
	if (ArrayBuffer.isView(value)) {
		return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
	}
	if (value instanceof ArrayBuffer) {
		return new Uint8Array(value);
	}
	if (Array.isArray(value)) {
		return Uint8Array.from(value);
	}
	throw new TypeError("expected string or bytes");
}

export function concat(chunks) {
	let total = 0;
	for (const c of chunks) {
		total += c.length;
	}
	const out = new Uint8Array(total);
	let off = 0;
	for (const c of chunks) {
		out.set(c, off);
		off += c.length;
	}
	return out;
}

export function make_clock(clock) {
	return {
		now: clock?.now ?? (() => Date.now()),
		set_timeout: clock?.set_timeout ?? ((fn, ms) => setTimeout(fn, ms)),
		clear_timeout: clock?.clear_timeout ?? ((id) => clearTimeout(id)),
	};
}

export function safe(fn, ...args) {
	try {
		return fn(...args);
	} catch (e) {
		return undefined;
	}
}

// Lazy inactivity watchdog: touch() only stores a time stamp, the timer
// re-arms itself for the remaining time, so busy connections cost no timers.
export class IdleWatch {
	constructor(clock, limit_ms, on_expire) {
		this.clock = clock;
		this.limit = limit_ms;
		this.on_expire = on_expire;
		this.timer = null;
		this.last = clock.now();
		this.stopped = false;
	}

	touch() {
		this.last = this.clock.now();
	}

	start() {
		this.stopped = false;
		this.arm();
	}

	reconfigure(limit_ms) {
		this.cancel();
		this.limit = limit_ms;
		this.touch();
		this.start();
	}

	arm() {
		if (this.stopped || this.timer !== null || !(this.limit > 0)) {
			return;
		}
		const wait = Math.max(1, this.limit - (this.clock.now() - this.last));
		this.timer = this.clock.set_timeout(() => this.check(), wait);
	}

	check() {
		this.timer = null;
		if (this.stopped) {
			return;
		}
		if (this.clock.now() - this.last >= this.limit) {
			this.stopped = true;
			this.on_expire();
		} else {
			this.arm();
		}
	}

	cancel() {
		if (this.timer !== null) {
			this.clock.clear_timeout(this.timer);
			this.timer = null;
		}
	}

	stop() {
		this.stopped = true;
		this.cancel();
	}
}

export function normalize_path(path) {
	const out = [];
	for (const part of path.split("/")) {
		if (part === "" || part === ".") {
			continue;
		}
		if (part === "..") {
			out.pop();
		} else {
			out.push(part);
		}
	}
	return "/" + out.join("/");
}

export function resolve_path(cwd, arg) {
	return normalize_path(arg.startsWith("/") ? arg : cwd + "/" + arg);
}

export function dirname(path) {
	const i = path.lastIndexOf("/");
	return i <= 0 ? "/" : path.slice(0, i);
}

export function basename(path) {
	return path.slice(path.lastIndexOf("/") + 1);
}
