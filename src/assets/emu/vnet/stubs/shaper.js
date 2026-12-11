// STUB of vnet/shaper.js (T8). Assumed API:
// create_shaper({ latency_ms, jitter_ms, loss (0..1), rate_kbps }, { now, random, set_timeout })
//   -> fn(frame, proceed) for VSwitch.set_shaper (CONTRACTS 2)
export function create_shaper(options, env = {}) {
	const now = env.now || Date.now;
	const random = env.random || Math.random;
	const set_timeout = env.set_timeout || ((fn, ms) => setTimeout(fn, ms));
	let free_at = 0;
	const shaper = (frame, proceed) => {
		if (options.loss && random() < options.loss) {
			return;
		}
		let delay = options.latency_ms || 0;
		if (options.jitter_ms) {
			delay = Math.max(0, delay + (random() * 2 - 1) * options.jitter_ms);
		}
		if (options.rate_kbps) {
			const start = Math.max(now(), free_at);
			free_at = start + frame.length * 8 / options.rate_kbps;
			delay += free_at - now();
		}
		if (delay <= 0) {
			proceed(frame);
		} else {
			set_timeout(() => proceed(frame), delay);
		}
	};
	shaper.options = { ...options };
	return shaper;
}
