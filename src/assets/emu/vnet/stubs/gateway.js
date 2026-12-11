import { Port } from "../port.js";
import { mac_to_string, ethertype } from "../frame.js";
import { ip_to_int } from "../topology.js";

// STUB of vnet/gateway.js (T4): a port that answers ARP for its address and
// counts frames. Same constructor options as the real Gateway (CONTRACTS 8).
export class Gateway extends Port {
	constructor(options) {
		super(options.name || "gateway", "gateway");
		this.options = options;
		this.ip = options.ip;
		this.uplink = options.uplink || null;
		this.mac = new Uint8Array([0x02, 0xa6, 0x00, 0x00, 0x00, 0x01]);
		this.seen = 0;
	}

	deliver(frame) {
		this.seen++;
		if (ethertype(frame) !== 0x0806 || frame.length < 42 || frame[21] !== 1) {
			return;
		}
		const target = (((frame[38] * 256 + frame[39]) * 256 + frame[40]) * 256 + frame[41]);
		if (target !== ip_to_int(this.ip)) {
			return;
		}
		const reply = new Uint8Array(60);
		reply.set(frame.subarray(6, 12), 0);
		reply.set(this.mac, 6);
		reply.set([8, 6, 0, 1, 8, 0, 6, 4, 0, 2], 12);
		reply.set(this.mac, 22);
		reply.set(frame.subarray(38, 42), 28);
		reply.set(frame.subarray(22, 32), 32);
		this.emit(reply);
	}

	describe() {
		return mac_to_string(this.mac);
	}
}
