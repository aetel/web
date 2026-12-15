// TX of each board to the RX of the other, at the port's speed (10 bits per byte); the TX level goes at once.
// a, b: { on(event, fn), uart_in(n, bytes), pin_in(port, pin, level) }
export default function link({ a, b, options = {} }) {
	const { baud = () => 115200, uart = 2, max = 65536, wake = true, latency = 0, loss = 0, random = Math.random } = options;
	let clock = 0;
	const ways = [[a, b], [b, a]].map(([from, to]) => ({ from, to, queue: [], credit: 0, sent: 0, ready: false }));
	ways.forEach((w, i) => {
		const other = ways[1 - i];
		w.from.on("ready", () => {
			// this board (re)booted: what was on its way to it is stale
			other.ready = true;
			other.queue.length = 0;
			other.credit = 0;
		});
		w.from.on("pin", level => {
			if (wake) {
				w.to.pin_in(null, null, level);
			}
		});
		w.from.on("uart", bytes => {
			for (const byte of bytes) {
				if (w.queue.length < max && (!loss || random() >= loss)) {
					w.queue.push({ byte, at: clock + latency });
				}
			}
		});
	});
	return {
		step(ms) {
			clock += ms;
			for (const w of ways) {
				w.credit += baud() / 10 * ms / 1000;
				let n = 0;
				while (n < Math.floor(w.credit) && n < w.queue.length && w.queue[n].at <= clock) {
					n++;
				}
				if (n > 0 && w.ready) {
					w.credit -= n;
					w.sent += n;
					w.to.uart_in(uart, Uint8Array.from(w.queue.splice(0, n), x => x.byte));
				} else if (!w.queue.length || w.queue[0].at > clock) {
					w.credit = Math.min(w.credit, 1);
				}
			}
		},
		stats: () => ways.map(w => ({ sent: w.sent, queued: w.queue.length })),
		dispose() {
			ways.forEach(w => w.queue.length = 0);
		},
	};
}
