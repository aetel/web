import { mac_to_string } from "./frame.js";

const MAGIC = 0xa1b2c3d4;
const MAGIC_NS = 0xa1b23c4d;
const FILE_HEADER = 24;
const RECORD_HEADER = 16;
const MAX_SNAPLEN = 262144;

function positive_int(name, value) {
	if (!Number.isInteger(value) || value < 1) {
		throw new RangeError(name + " must be a positive integer");
	}
	return value;
}

export class PcapCapture {
	// base_time_ms is added to the tap's t; use 0 when the switch clock is Date.now
	constructor(vswitch, options = {}) {
		this.vswitch = vswitch;
		this.max_bytes = positive_int("max_bytes", options.max_bytes ?? 8 * 1024 * 1024);
		this.max_frames = positive_int("max_frames", options.max_frames ?? 50000);
		this.snaplen = positive_int("snaplen", options.snaplen ?? 65535);
		if (this.snaplen > MAX_SNAPLEN) {
			throw new RangeError("snaplen too large");
		}
		this.filter = options.filter || null;
		this.base_time_ms = options.base_time_ms ?? 0;
		this.records = [];
		this.head = 0;
		this.bytes = 0;
		this.off = null;
		this.counters = { seen: 0, captured: 0, dropped_ring: 0, filtered: 0, filter_errors: 0 };
	}

	start() {
		this.off ??= this.vswitch.add_tap(ev => this.on_frame(ev));
	}

	stop() {
		this.off?.();
		this.off = null;
	}

	clear() {
		this.records = [];
		this.head = 0;
		this.bytes = 0;
	}

	on_frame({ t, port, frame }) {
		this.counters.seen++;
		if (this.filter) {
			let keep = false;
			try {
				keep = !!this.filter(frame, port);
			} catch (e) {
				this.counters.filter_errors++;
			}
			if (!keep) {
				this.counters.filtered++;
				return;
			}
		}
		const data = frame.slice(0, this.snaplen);
		this.records.push({ ts_ms: t + this.base_time_ms, orig_len: frame.length, data });
		this.bytes += RECORD_HEADER + data.length;
		this.counters.captured++;
		this.trim();
	}

	trim() {
		while (this.count() > 0 && (this.count() > this.max_frames || this.bytes > this.max_bytes)) {
			const rec = this.records[this.head++];
			this.bytes -= RECORD_HEADER + rec.data.length;
			this.counters.dropped_ring++;
		}
		if (this.head > 1024 && this.head * 2 > this.records.length) {
			this.records = this.records.slice(this.head);
			this.head = 0;
		}
	}

	count() {
		return this.records.length - this.head;
	}

	// bytes counts record headers and data, without the 24 byte file header
	stats() {
		return { running: !!this.off, frames: this.count(), bytes: this.bytes, ...this.counters };
	}

	to_bytes() {
		const out = new Uint8Array(FILE_HEADER + this.bytes);
		const view = new DataView(out.buffer);
		view.setUint32(0, MAGIC, true);
		view.setUint16(4, 2, true);
		view.setUint16(6, 4, true);
		view.setUint32(16, this.snaplen, true);
		view.setUint32(20, 1, true);
		let pos = FILE_HEADER;
		for (let i = this.head; i < this.records.length; i++) {
			const rec = this.records[i];
			const total_us = Math.round(rec.ts_ms * 1000);
			const sec = Math.floor(total_us / 1e6);
			view.setUint32(pos, sec >>> 0, true);
			view.setUint32(pos + 4, total_us - sec * 1e6, true);
			view.setUint32(pos + 8, rec.data.length, true);
			view.setUint32(pos + 12, rec.orig_len, true);
			out.set(rec.data, pos + RECORD_HEADER);
			pos += RECORD_HEADER + rec.data.length;
		}
		return out;
	}

	to_blob() {
		return new Blob([this.to_bytes()], { type: "application/vnd.tcpdump.pcap" });
	}

	download(filename = "capture.pcap") {
		if (typeof document === "undefined" || typeof URL === "undefined" || !URL.createObjectURL) {
			throw new Error("download needs a browser");
		}
		const url = URL.createObjectURL(this.to_blob());
		const a = document.createElement("a");
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}
}

// Returns { header, packets, truncated }. Reads both byte orders and the nanosecond magic.
export function parse_pcap(bytes, { summaries = true } = {}) {
	bytes = bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : bytes;
	if (!(bytes instanceof Uint8Array) || bytes.length < FILE_HEADER) {
		throw new Error("not a pcap file: too short");
	}
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	let little = true;
	let magic = view.getUint32(0, true);
	if (magic !== MAGIC && magic !== MAGIC_NS) {
		little = false;
		magic = view.getUint32(0, false);
		if (magic !== MAGIC && magic !== MAGIC_NS) {
			throw new Error("not a pcap file: bad magic");
		}
	}
	const nanos = magic === MAGIC_NS;
	const header = {
		little_endian: little,
		nanos,
		version_major: view.getUint16(4, little),
		version_minor: view.getUint16(6, little),
		snaplen: view.getUint32(16, little),
		linktype: view.getUint32(20, little),
	};
	const packets = [];
	let truncated = false;
	let pos = FILE_HEADER;
	while (pos < bytes.length) {
		if (pos + RECORD_HEADER > bytes.length) {
			truncated = true;
			break;
		}
		const sec = view.getUint32(pos, little);
		const frac = view.getUint32(pos + 4, little);
		const caplen = view.getUint32(pos + 8, little);
		const orig_len = view.getUint32(pos + 12, little);
		if (pos + RECORD_HEADER + caplen > bytes.length) {
			truncated = true;
			break;
		}
		const data = bytes.slice(pos + RECORD_HEADER, pos + RECORD_HEADER + caplen);
		packets.push({
			index: packets.length,
			ts_sec: sec,
			ts_usec: nanos ? Math.floor(frac / 1000) : frac,
			time_ms: sec * 1000 + (nanos ? frac / 1e6 : frac / 1000),
			caplen,
			orig_len,
			data,
			summary: summaries && header.linktype === 1 ? summarize_frame(data) : "",
		});
		pos += RECORD_HEADER + caplen;
	}
	return { header, packets, truncated };
}

export function summarize_frame(frame) {
	const d = decode_frame(frame);
	return d.proto + " " + d.src + " > " + d.dst + (d.info ? " " + d.info : "");
}

// Main fields only; never throws. src/dst are IP (with port) when known, else MAC.
export function decode_frame(frame) {
	try {
		return decode(frame);
	} catch (e) {
		return { proto: "ETH", src: "?", dst: "?", info: "undecodable" };
	}
}

const u16 = (b, o) => (b[o] << 8) | b[o + 1];
const u32 = (b, o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
const ip4 = (b, o) => b[o] + "." + b[o + 1] + "." + b[o + 2] + "." + b[o + 3];
const hex = (n, w) => "0x" + n.toString(16).padStart(w, "0");

function decode(f) {
	if (f.length < 14) {
		return { proto: "ETH", src: "?", dst: "?", info: "short frame" };
	}
	const eth_dst = mac_to_string(f, 0);
	const eth_src = mac_to_string(f, 6);
	let type = u16(f, 12);
	let off = 14;
	let vlan = "";
	if (type === 0x8100 && f.length >= 18) {
		vlan = "vlan " + (u16(f, 14) & 0xfff) + " ";
		type = u16(f, 16);
		off = 18;
	}
	let d = null;
	if (type === 0x0806) {
		d = decode_arp(f, off);
	} else if (type === 0x0800) {
		d = decode_ipv4(f, off);
	}
	d ??= { proto: "ETH", info: "ethertype " + hex(type, 4) + " len " + f.length };
	d.src = d.src ?? eth_src;
	d.dst = d.dst ?? eth_dst;
	d.info = vlan + (d.info || "");
	d.eth_src = eth_src;
	d.eth_dst = eth_dst;
	return d;
}

function decode_arp(f, o) {
	if (f.length < o + 28) {
		return { proto: "ARP", info: "truncated" };
	}
	const op = u16(f, o + 6);
	const spa = ip4(f, o + 14);
	const tpa = ip4(f, o + 24);
	const info = op === 1 ? "who-has " + tpa + " tell " + spa : op === 2 ? spa + " is-at " + mac_to_string(f, o + 8) : "op " + op;
	return { proto: "ARP", src: spa, dst: tpa, info };
}

function decode_ipv4(f, o) {
	if (f.length < o + 20 || f[o] >> 4 !== 4) {
		return { proto: "IPv4", info: "malformed" };
	}
	const ihl = (f[o] & 15) * 4;
	const total = u16(f, o + 2);
	if (ihl < 20 || total < ihl || f.length < o + ihl) {
		return { proto: "IPv4", info: "malformed" };
	}
	const end = Math.min(o + total, f.length);
	const proto = f[o + 9];
	const frag = u16(f, o + 6);
	const src = ip4(f, o + 12);
	const dst = ip4(f, o + 16);
	const p = o + ihl;
	if (frag & 0x1fff) {
		return { proto: "IPv4", src, dst, info: "fragment proto " + proto + " offset " + (frag & 0x1fff) * 8 };
	}
	const d = decode_transport(f, p, end, proto, src, dst);
	d.info += frag & 0x2000 ? " (more fragments)" : "";
	return d;
}

function decode_transport(f, p, end, proto, src, dst) {
	if (proto === 6 && end - p >= 20) {
		const flags = f[p + 13];
		const names = ["FIN", "SYN", "RST", "PSH", "ACK", "URG"].filter((n, i) => flags & (1 << i));
		const len = Math.max(0, end - p - (f[p + 12] >> 4) * 4);
		return {
			proto: "TCP",
			src: src + ":" + u16(f, p),
			dst: dst + ":" + u16(f, p + 2),
			info: "[" + names.join(",") + "] seq=" + u32(f, p + 4) + " ack=" + u32(f, p + 8) + " win=" + u16(f, p + 14) + " len=" + len,
		};
	}
	if (proto === 17 && end - p >= 8) {
		return decode_udp(f, p, end, src, dst);
	}
	if (proto === 1 && end - p >= 4) {
		return { proto: "ICMP", src, dst, info: icmp_info(f, p, end) };
	}
	const names = { 1: "ICMP", 2: "IGMP", 6: "TCP", 17: "UDP" };
	return { proto: "IPv4", src, dst, info: (names[proto] || "proto " + proto) + " len " + (end - p) };
}

function icmp_info(f, p, end) {
	const type = f[p];
	const names = { 0: "echo reply", 3: "destination unreachable", 8: "echo request", 11: "time exceeded" };
	let info = names[type] || "type " + type;
	if ((type === 8 || type === 0) && end - p >= 8) {
		info += " id=" + u16(f, p + 4) + " seq=" + u16(f, p + 6);
	} else {
		info += " code " + f[p + 1];
	}
	return info;
}

function decode_udp(f, p, end, src, dst) {
	const sp = u16(f, p);
	const dp = u16(f, p + 2);
	const ulen = u16(f, p + 4);
	const body_end = Math.min(p + Math.max(ulen, 8), end);
	const out = { proto: "UDP", src: src + ":" + sp, dst: dst + ":" + dp, info: "len " + (body_end - p - 8) };
	if ((sp === 67 || sp === 68) && (dp === 67 || dp === 68)) {
		return { ...out, ...decode_dhcp(f, p + 8, body_end) };
	}
	if (sp === 53 || dp === 53) {
		return { ...out, ...decode_dns(f, p + 8, body_end) };
	}
	if (sp === 123 || dp === 123) {
		out.proto = "NTP";
	}
	return out;
}

const DHCP_TYPES = ["", "Discover", "Offer", "Request", "Decline", "Ack", "Nak", "Release", "Inform"];

function decode_dhcp(f, q, end) {
	if (end - q < 240) {
		return { proto: "BOOTP", info: "truncated" };
	}
	let kind = "";
	for (let i = q + 240; u32(f, q + 236) === 0x63825363 && i + 2 < end && f[i] !== 255; i += f[i] === 0 ? 1 : 2 + f[i + 1]) {
		if (f[i] === 53 && f[i + 1] === 1) {
			kind = DHCP_TYPES[f[i + 2]] || "type " + f[i + 2];
		}
	}
	const yiaddr = ip4(f, q + 16);
	let info = (kind || (f[q] === 1 ? "request" : "reply")) + " xid=" + hex(u32(f, q + 4), 8) + " chaddr=" + mac_to_string(f, q + 28);
	if (yiaddr !== "0.0.0.0") {
		info += " yiaddr=" + yiaddr;
	}
	return { proto: kind ? "DHCP" : "BOOTP", info };
}

const DNS_TYPES = { 1: "A", 2: "NS", 5: "CNAME", 12: "PTR", 15: "MX", 16: "TXT", 28: "AAAA" };

function decode_dns(f, q, end) {
	if (end - q < 12) {
		return { proto: "DNS", info: "truncated" };
	}
	const flags = u16(f, q + 2);
	const response = (flags & 0x8000) !== 0;
	let info = (response ? "response" : "query") + " id=" + hex(u16(f, q), 4);
	if (u16(f, q + 4) > 0) {
		const name = read_name(f, q, end, q + 12);
		if (name && name.next + 4 <= end) {
			const type = u16(f, name.next);
			info += " " + (DNS_TYPES[type] || "type " + type) + " " + (name.text || ".");
		}
	}
	if (response) {
		info += " answers=" + u16(f, q + 6) + " rcode=" + (flags & 15);
	}
	return { proto: "DNS", info };
}

function read_name(f, base, end, start) {
	const labels = [];
	let pos = start;
	let next = -1;
	for (let hops = 0; hops < 64; hops++) {
		if (pos >= end) {
			return null;
		}
		const len = f[pos];
		if ((len & 0xc0) === 0xc0) {
			if (pos + 1 >= end) {
				return null;
			}
			if (next < 0) {
				next = pos + 2;
			}
			pos = base + (((len & 0x3f) << 8) | f[pos + 1]);
		} else if (len === 0) {
			return { text: labels.join("."), next: next < 0 ? pos + 1 : next };
		} else if (len > 63 || pos + 1 + len > end) {
			return null;
		} else {
			labels.push(String.fromCharCode(...f.subarray(pos + 1, pos + 1 + len)).replace(/[^\x20-\x7e]/g, "?"));
			pos += 1 + len;
		}
	}
	return null;
}
