// STUB of vnet/pcap.js (T8). Assumed API: new PcapWriter({ snaplen }),
// add(frame, t_ms), frames, bytes, to_bytes() -> Uint8Array (libpcap, Ethernet).
export class PcapWriter {
	constructor(options = {}) {
		this.snaplen = options.snaplen ?? 65535;
		this.records = [];
		this.frames = 0;
		this.bytes = 0;
		this.max_bytes = options.max_bytes ?? 32 * 1024 * 1024;
	}

	add(frame, t_ms) {
		if (this.bytes + frame.length > this.max_bytes) {
			return false;
		}
		this.records.push({ t_ms, frame: frame.slice(0, this.snaplen), length: frame.length });
		this.frames++;
		this.bytes += frame.length;
		return true;
	}

	to_bytes() {
		const size = 24 + this.records.reduce((n, r) => n + 16 + r.frame.length, 0);
		const out = new Uint8Array(size);
		const view = new DataView(out.buffer);
		view.setUint32(0, 0xa1b2c3d4, true);
		view.setUint16(4, 2, true);
		view.setUint16(6, 4, true);
		view.setUint32(16, this.snaplen, true);
		view.setUint32(20, 1, true);
		let at = 24;
		for (const r of this.records) {
			view.setUint32(at, Math.floor(r.t_ms / 1000), true);
			view.setUint32(at + 4, Math.floor(r.t_ms % 1000) * 1000, true);
			view.setUint32(at + 8, r.frame.length, true);
			view.setUint32(at + 12, r.length, true);
			out.set(r.frame, at + 16);
			at += 16 + r.frame.length;
		}
		return out;
	}
}
