export const PRESETS = {
	lan: { delay_ms: 0.5, jitter_ms: 0.2, rate_bps: 100e6, queue_bytes: 512 * 1024 },
	wifi: { delay_ms: 3, jitter_ms: 4, loss: 0.005, rate_bps: 40e6, queue_bytes: 256 * 1024 },
	dsl: { delay_ms: 20, jitter_ms: 3, loss: 0.001, rate_bps: 8e6, queue_bytes: 64 * 1024 },
	"3g": { delay_ms: 100, jitter_ms: 40, loss: 0.01, rate_bps: 2e6, queue_bytes: 64 * 1024 },
	lossy: { delay_ms: 30, jitter_ms: 10, loss: 0.1, duplicate: 0.01, reorder: 0.05, rate_bps: 10e6 },
	satellite: { delay_ms: 300, jitter_ms: 15, loss: 0.01, rate_bps: 10e6, queue_bytes: 256 * 1024 },
};

const DEFAULTS = {
	delay_ms: 0,
	jitter_ms: 0,
	loss: 0,
	duplicate: 0,
	reorder: 0,
	rate_bps: 0,
	queue_bytes: 64 * 1024,
	burst_bytes: 0,
	reorder_delay_ms: null,
};
const PROBABILITIES = ["loss", "duplicate", "reorder"];
const EPSILON = 1e-6;

function resolve_options(input) {
	const given = typeof input === "string" ? { preset: input } : { ...input };
	if (given.preset !== undefined && !Object.hasOwn(PRESETS, given.preset)) {
		throw new RangeError("unknown preset " + given.preset);
	}
	const merged = { ...DEFAULTS, ...PRESETS[given.preset] };
	for (const key of Object.keys(DEFAULTS)) {
		if (given[key] !== undefined) {
			merged[key] = given[key];
		}
	}
	for (const key of Object.keys(DEFAULTS)) {
		const v = merged[key];
		const max = PROBABILITIES.includes(key) ? 1 : Infinity;
		if (v === null && key === "reorder_delay_ms") {
			continue;
		}
		if (typeof v !== "number" || !(v >= 0 && v <= max)) {
			throw new RangeError(key + " out of range");
		}
	}
	merged.reorder_delay_ms ??= Math.max(merged.delay_ms, 10);
	return merged;
}

// Returns fn(frame, proceed) for VSwitch.set_shaper. One instance per direction:
// state (queue, order, tokens) is shared by every frame that goes through it.
export function make_shaper(options = {}, env = {}) {
	const opts = resolve_options(options);
	const now = env.now || Date.now;
	const set_timeout = env.set_timeout || ((fn, ms) => setTimeout(fn, ms));
	const clear_timeout = env.clear_timeout || (handle => clearTimeout(handle));
	const random = env.random || Math.random;
	const bytes_per_ms = opts.rate_bps / 8000;
	const stats = { in: 0, out: 0, lost: 0, dropped_queue: 0, duplicated: 0, reordered: 0, cleared: 0, errors: 0 };
	let tokens = opts.burst_bytes;
	let last_refill = now();
	let last_release = 0;
	let queue = [];
	let queued_bytes = 0;
	let drain_entry = null;
	const timers = new Set();

	const call = (proceed, frame) => {
		try {
			proceed(frame);
			stats.out++;
		} catch (e) {
			stats.errors++;
		}
	};

	const refill = () => {
		const t = now();
		tokens = Math.min(opts.burst_bytes, tokens + (t - last_refill) * bytes_per_ms);
		last_refill = t;
	};

	// release times never go backwards, so jitter alone cannot reorder; a reordered
	// frame is held back by reorder_delay_ms and does not move the order barrier
	const release = (frame, proceed) => {
		const t = now();
		const jitter = opts.jitter_ms > 0 ? (random() * 2 - 1) * opts.jitter_ms : 0;
		let at = t + Math.max(0, opts.delay_ms + jitter);
		if (opts.reorder > 0 && random() < opts.reorder) {
			at += opts.reorder_delay_ms;
			stats.reordered++;
		} else {
			at = Math.max(at, last_release);
			last_release = at;
		}
		if (at <= t && timers.size === 0) {
			call(proceed, frame);
			return;
		}
		const entry = { handle: null };
		entry.handle = set_timeout(() => {
			timers.delete(entry);
			call(proceed, frame);
		}, Math.max(0, at - t));
		timers.add(entry);
	};

	const depart = (frame, proceed) => {
		release(frame, proceed);
		if (opts.duplicate > 0 && random() < opts.duplicate) {
			stats.duplicated++;
			release(frame, proceed);
		}
	};

	const schedule_drain = () => {
		if (drain_entry) {
			return;
		}
		drain_entry = { handle: null };
		const entry = drain_entry;
		entry.handle = set_timeout(() => {
			drain_entry = null;
			refill();
			while (queue.length && tokens >= -EPSILON) {
				const item = queue.shift();
				queued_bytes -= item.frame.length;
				tokens -= item.frame.length;
				depart(item.frame, item.proceed);
			}
			if (queue.length) {
				schedule_drain();
			}
		}, Math.max(0, -tokens / bytes_per_ms));
	};

	const shape = (frame, proceed) => {
		stats.in++;
		if (opts.loss > 0 && random() < opts.loss) {
			stats.lost++;
			return;
		}
		if (!bytes_per_ms) {
			depart(frame, proceed);
			return;
		}
		refill();
		if (queue.length === 0 && tokens >= -EPSILON) {
			tokens -= frame.length;
			depart(frame, proceed);
			return;
		}
		if (queued_bytes + frame.length > opts.queue_bytes) {
			stats.dropped_queue++;
			return;
		}
		queue.push({ frame, proceed });
		queued_bytes += frame.length;
		schedule_drain();
	};

	shape.clear = () => {
		if (drain_entry) {
			clear_timeout(drain_entry.handle);
			drain_entry = null;
		}
		for (const entry of timers) {
			clear_timeout(entry.handle);
		}
		stats.cleared += queue.length + timers.size;
		timers.clear();
		queue = [];
		queued_bytes = 0;
		tokens = opts.burst_bytes;
		last_refill = now();
		last_release = 0;
	};
	shape.state = () => ({ queued_frames: queue.length, queued_bytes, in_flight: timers.size });
	shape.stats = stats;
	shape.options = opts;
	return shape;
}
