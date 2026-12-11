import { to_bytes, safe } from "./util.js";

const NTP_UNIX_OFFSET = 2208988800;

function write_ts(out, off, ms) {
	const secs = Math.floor(ms / 1000);
	const frac = Math.floor(((ms - secs * 1000) / 1000) * 4294967296);
	const s = (secs + NTP_UNIX_OFFSET) >>> 0;
	out[off] = s >>> 24;
	out[off + 1] = (s >>> 16) & 255;
	out[off + 2] = (s >>> 8) & 255;
	out[off + 3] = s & 255;
	out[off + 4] = frac >>> 24;
	out[off + 5] = (frac >>> 16) & 255;
	out[off + 6] = (frac >>> 8) & 255;
	out[off + 7] = frac & 255;
}

export function start_ntp(stack, options = {}) {
	const { port = 123, stratum = 2, now = () => Date.now(), log = null } = options;
	const stats = { requests: 0, replies: 0, dropped: 0 };
	let offset_ms = 0;
	const time = () => now() + offset_ms;

	function on_datagram(d, reply) {
		try {
			stats.requests++;
			const req = to_bytes(d.data);
			const version = (req[0] >> 3) & 7;
			const mode = req[0] & 7;
			if (req.length < 48 || version < 1 || version > 4 || (mode !== 3 && mode !== 1)) {
				stats.dropped++;
				return;
			}
			const rx = time();
			const out = new Uint8Array(48);
			out[0] = (version << 3) | (mode === 1 ? 2 : 4);
			out[1] = stratum;
			out[2] = Math.min(Math.max(req[2], 4), 10);
			out[3] = 0xec;
			out[7] = 0;
			out[8] = 0;
			out[9] = 0;
			out[10] = 1;
			out[11] = 0;
			if (stratum === 1) {
				out.set([0x4c, 0x4f, 0x43, 0x4c], 12);
			} else if (typeof stack.ip === "string") {
				const o = stack.ip.split(".").map(Number);
				if (o.length === 4 && o.every((x) => x >= 0 && x <= 255)) {
					out.set(o, 12);
				}
			}
			write_ts(out, 16, Math.floor(rx / 1000) * 1000 - 1000);
			out.set(req.subarray(40, 48), 24);
			write_ts(out, 32, rx);
			write_ts(out, 40, time());
			reply(out);
			stats.replies++;
		} catch (e) {
			stats.dropped++;
			if (log) {
				safe(log, "warn", `ntp request failed: ${e && e.message}`, null);
			}
		}
	}

	const close_listener = stack.listen_udp(port, on_datagram);

	return {
		stats,

		set_offset(ms) {
			offset_ms = Number(ms) || 0;
		},

		stop() {
			safe(close_listener);
		},
	};
}
