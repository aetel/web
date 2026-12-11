import { mac_key, parse_mac, mac_to_string } from "./frame.js";

const ETH_ARP = 0x0806;
const ETH_IPV4 = 0x0800;
const ETH_VLAN = 0x8100;
const BOOTP_FIXED = 236;
const DHCP_COOKIE = 0x63825363;
const OPT_CLIENT_ID = 61;

// 02:a6:<device>:00:<seq hi>:<seq lo>; device 0 is the plain 02:a6:00:00:hi:lo form
export function room_mac(seq, device = 0) {
	if (!Number.isInteger(seq) || seq < 0 || seq > 0xffff || !Number.isInteger(device) || device < 0 || device > 0xff) {
		return null;
	}
	return new Uint8Array([0x02, 0xa6, device, 0x00, seq >> 8, seq & 0xff]);
}

export function is_room_mac(bytes, offset = 0) {
	return bytes[offset] === 0x02 && bytes[offset + 1] === 0xa6 && bytes[offset + 3] === 0x00;
}

function u16(frame, offset) {
	return (frame[offset] << 8) | frame[offset + 1];
}

function checksum_udp(frame, ip, udp, udp_len) {
	let sum = 0;
	for (let i = 12; i < 20; i += 2) {
		sum += u16(frame, ip + i);
	}
	sum += 17 + udp_len;
	for (let i = 0; i < udp_len; i += 2) {
		sum += i + 1 < udp_len ? u16(frame, udp + i) : frame[udp + i] << 8;
	}
	while (sum > 0xffff) {
		sum = (sum & 0xffff) + (sum >>> 16);
	}
	const result = ~sum & 0xffff;
	return result === 0 ? 0xffff : result;
}

// table: Map<mac_key, Uint8Array(6)>. Returns the same frame when nothing matched,
// otherwise a modified copy (frames are immutable). Length never changes.
export function rewrite_frame(frame, table, { src = false, dst = false } = {}) {
	if (!(frame instanceof Uint8Array) || frame.length < 14 || table.size === 0) {
		return frame;
	}
	let out = frame;
	const map = offset => {
		const to = table.get(mac_key(frame, offset));
		if (!to) {
			return false;
		}
		if (out === frame) {
			out = frame.slice();
		}
		out.set(to, offset);
		return true;
	};
	if (dst) {
		map(0);
	}
	if (src) {
		map(6);
	}
	let type = u16(frame, 12);
	let payload = 14;
	if (type === ETH_VLAN && frame.length >= 18) {
		type = u16(frame, 16);
		payload = 18;
	}
	if (type === ETH_ARP) {
		if (frame.length >= payload + 28 && u16(frame, payload) === 1 && u16(frame, payload + 2) === ETH_IPV4 &&
			frame[payload + 4] === 6 && frame[payload + 5] === 4) {
			map(payload + 8);
			map(payload + 18);
		}
		return out;
	}
	if (type !== ETH_IPV4 || frame.length < payload + 20 || frame[payload] >> 4 !== 4) {
		return out;
	}
	const ip = payload;
	const ihl = (frame[ip] & 15) * 4;
	const total = u16(frame, ip + 2);
	if (ihl < 20 || total < ihl + 8 || ip + total > frame.length || frame[ip + 9] !== 17 || (u16(frame, ip + 6) & 0x3fff) !== 0) {
		return out;
	}
	const udp = ip + ihl;
	const ports = [u16(frame, udp), u16(frame, udp + 2)];
	if (!ports.includes(67) && !ports.includes(68)) {
		return out;
	}
	const udp_len = u16(frame, udp + 4);
	if (udp_len < 8 + 34 || udp + udp_len > ip + total) {
		return out;
	}
	const bootp = udp + 8;
	if (frame[bootp + 1] !== 1 || frame[bootp + 2] !== 6) {
		return out;
	}
	let changed = map(bootp + 28);
	const end = udp + udp_len;
	const options = bootp + BOOTP_FIXED;
	if (options + 4 <= end && ((frame[options] << 24) | (frame[options + 1] << 16) | (frame[options + 2] << 8) | frame[options + 3]) >>> 0 === DHCP_COOKIE) {
		let i = options + 4;
		while (i < end) {
			const code = frame[i];
			if (code === 255) {
				break;
			}
			if (code === 0) {
				i++;
				continue;
			}
			if (i + 1 >= end) {
				break;
			}
			const len = frame[i + 1];
			if (i + 2 + len > end) {
				break;
			}
			if (code === OPT_CLIENT_ID && len === 7 && frame[i + 2] === 1) {
				changed = map(i + 3) || changed;
			}
			i += 2 + len;
		}
	}
	// the UDP checksum covers the BOOTP payload, so chaddr / option 61 changes need a new one
	if (changed && u16(frame, udp + 6) !== 0) {
		out[udp + 6] = 0;
		out[udp + 7] = 0;
		const sum = checksum_udp(out, ip, udp, udp_len);
		out[udp + 6] = sum >> 8;
		out[udp + 7] = sum & 0xff;
	}
	return out;
}

export class MacTranslator {
	constructor({ seq = null } = {}) {
		this.seq = seq;
		this.locals = [];
		this.to_room_table = new Map();
		this.to_local_table = new Map();
	}

	set_seq(seq) {
		this.seq = seq;
		this.rebuild();
	}

	// returns the room MAC for the device, or null if the MAC is invalid or there are too many devices
	register(mac) {
		const bytes = typeof mac === "string" ? parse_mac(mac) : mac instanceof Uint8Array && mac.length === 6 ? mac.slice() : null;
		if (!bytes) {
			return null;
		}
		let index = this.locals.findIndex(m => mac_key(m, 0) === mac_key(bytes, 0));
		if (index < 0) {
			if (this.locals.length > 255) {
				return null;
			}
			this.locals.push(bytes);
			index = this.locals.length - 1;
			this.rebuild();
		}
		return this.room_mac_of(index);
	}

	room_mac_of(index) {
		return this.seq === null ? null : room_mac(this.seq, index);
	}

	local_macs() {
		return this.locals.map(m => mac_to_string(m));
	}

	rebuild() {
		this.to_room_table.clear();
		this.to_local_table.clear();
		if (this.seq === null) {
			return;
		}
		this.locals.forEach((local, index) => {
			const room = room_mac(this.seq, index);
			if (!room) {
				return;
			}
			this.to_room_table.set(mac_key(local, 0), room);
			this.to_local_table.set(mac_key(room, 0), local);
		});
	}

	// local -> room: source MAC, ARP hardware addresses, DHCP chaddr / client id
	to_room(frame) {
		return rewrite_frame(frame, this.to_room_table, { src: true });
	}

	// room -> local: destination MAC, ARP hardware addresses, DHCP chaddr / client id
	from_room(frame) {
		return rewrite_frame(frame, this.to_local_table, { dst: true });
	}
}
