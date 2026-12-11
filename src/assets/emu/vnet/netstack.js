import { Port } from "./port.js";
import { parse_mac, mac_to_string } from "./frame.js";
import { ip_to_int, int_to_ip } from "./topology.js";
import { build_dhcp, parse_dhcp, option_ip, option_ips, DHCP_TYPE, OPT, ip_bytes } from "./dhcp.js";

const ETH_IP = 0x0800;
const ETH_ARP = 0x0806;
const P_ICMP = 1;
const P_TCP = 6;
const P_UDP = 17;
const FIN = 1;
const SYN = 2;
const RST = 4;
const PSH = 8;
const ACK = 16;
const BCAST_IP = 0xffffffff;
const BCAST_MAC = Uint8Array.of(255, 255, 255, 255, 255, 255);

const ST = { CLOSED: 0, SYN_SENT: 1, SYN_RCVD: 2, ESTABLISHED: 3, FIN_WAIT_1: 4, FIN_WAIT_2: 5, CLOSE_WAIT: 6, CLOSING: 7, LAST_ACK: 8, TIME_WAIT: 9 };

const seq_lt = (a, b) => ((a - b) | 0) < 0;
const seq_le = (a, b) => ((a - b) | 0) <= 0;
const seq_gt = (a, b) => ((a - b) | 0) > 0;
const seq_ge = (a, b) => ((a - b) | 0) >= 0;

function u16(b, o) {
	return (b[o] << 8) | b[o + 1];
}

function u32(b, o) {
	return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
}

function put16(b, o, v) {
	b[o] = (v >> 8) & 255;
	b[o + 1] = v & 255;
}

function put32(b, o, v) {
	b[o] = (v >>> 24) & 255;
	b[o + 1] = (v >>> 16) & 255;
	b[o + 2] = (v >>> 8) & 255;
	b[o + 3] = v & 255;
}

export function checksum_add(buf, start, end, sum = 0) {
	let i = start;
	for (; i + 1 < end; i += 2) {
		sum += (buf[i] << 8) | buf[i + 1];
	}
	if (i < end) {
		sum += buf[i] << 8;
	}
	return sum;
}

export function checksum_fold(sum) {
	while (sum > 0xffff) {
		sum = (sum & 0xffff) + Math.floor(sum / 65536);
	}
	return (~sum) & 0xffff;
}

function pseudo_sum(src, dst, proto, len) {
	return (src >>> 16) + (src & 0xffff) + (dst >>> 16) + (dst & 0xffff) + proto + len;
}

function ip_arg(v) {
	return typeof v === "number" ? v >>> 0 : ip_to_int(v);
}

function make_error(code, message) {
	const e = new Error(message);
	e.code = code;
	return e;
}

export class NetStack extends Port {
	constructor(options = {}) {
		super(options.name || "netstack", options.kind || "netstack");
		this.now = options.now || Date.now;
		this.set_timeout = options.set_timeout || ((fn, ms) => setTimeout(fn, ms));
		this.clear_timeout = options.clear_timeout || (h => clearTimeout(h));
		this.random = options.random || Math.random;
		this.log = options.log || null;
		this.opts = {
			mtu: options.mtu ?? 1500,
			arp_timeout_ms: options.arp_timeout_ms ?? 60000,
			arp_retry_ms: options.arp_retry_ms ?? 1000,
			arp_tries: options.arp_tries ?? 3,
			arp_queue_max: options.arp_queue_max ?? 16,
			arp_cache_max: options.arp_cache_max ?? 1024,
			max_connections: options.max_connections ?? 1024,
			rto_initial_ms: options.rto_initial_ms ?? 1000,
			rto_min_ms: options.rto_min_ms ?? 200,
			rto_max_ms: options.rto_max_ms ?? 30000,
			max_retries: options.max_retries ?? 8,
			syn_retries: options.syn_retries ?? 5,
			time_wait_ms: options.time_wait_ms ?? 1000,
			fin_wait2_ms: options.fin_wait2_ms ?? 30000,
			rcv_wnd: Math.min(options.rcv_wnd ?? 65535, 65535),
			init_cwnd_segments: options.init_cwnd_segments ?? 4,
			high_water: options.high_water ?? 262144,
			ooo_max: options.ooo_max ?? 128,
			syn_pending_ms: options.syn_pending_ms ?? 30000,
			dhcp_retry_ms: options.dhcp_retry_ms ?? 2000,
			dhcp_retry_max_ms: options.dhcp_retry_max_ms ?? 32000,
			hostname: options.hostname || null,
		};
		this.mss = this.opts.mtu - 40;
		const mac = options.mac;
		if (!mac || mac === "auto") {
			const b = new Uint8Array(6);
			for (let i = 1; i < 6; i++) {
				b[i] = Math.floor(this.random() * 256);
			}
			b[0] = 0x02;
			this.mac_bytes = b;
		} else {
			this.mac_bytes = typeof mac === "string" ? parse_mac(mac) : Uint8Array.from(mac);
			if (!this.mac_bytes || this.mac_bytes.length !== 6) {
				throw new Error("invalid mac " + mac);
			}
		}
		this.mac = mac_to_string(this.mac_bytes);
		this.ip = null;
		this.ip_n = null;
		this.netmask = null;
		this.netmask_n = 0;
		this.gateway_ip = null;
		this.gateway_n = null;
		this.dns_ip = null;
		this.ntp_ip = null;
		this.address_listeners = [];
		this.arp_cache = new Map();
		this.arp_pending = new Map();
		this.udp_listeners = new Map();
		this.tcp_listeners = new Map();
		this.tcp_conns = new Map();
		this.syn_pending = new Map();
		this.pings = new Map();
		this.ip_id = Math.floor(this.random() * 65536);
		this.next_port = 49152 + Math.floor(this.random() * 16000);
		this.next_ping = 1;
		this.timers = new Set();
		this.on_foreign_tcp = null;
		this.on_foreign_udp = null;
		this.closed = false;
		Object.assign(this.stats, {
			not_for_us: 0, bad_eth: 0, bad_ip: 0, bad_checksum: 0, fragments: 0, ttl_expired: 0, no_route: 0,
			arp_rx: 0, arp_tx: 0, arp_failed: 0, arp_queue_drop: 0, ip_conflict: 0,
			icmp_rx: 0, icmp_tx: 0, icmp_unreach_tx: 0, icmp_unreach_rx: 0, icmp_dropped: 0, icmp_foreign: 0,
			udp_rx: 0, udp_tx: 0, udp_no_listener: 0, udp_too_big: 0, udp_bad: 0,
			tcp_rx: 0, tcp_tx: 0, tcp_bad: 0, tcp_refused: 0, tcp_no_conn: 0, tcp_resets_rx: 0, tcp_retransmits: 0,
			tcp_fast_retransmits: 0, tcp_dup_acks: 0, tcp_ooo: 0, tcp_dup_data: 0, tcp_unacceptable: 0,
			tcp_conn_limit: 0, tcp_timeouts: 0, tcp_syn_dup: 0, tcp_replaced: 0, tcp_opened: 0, tcp_accepted: 0,
			callback_errors: 0, dhcp_client_rx: 0, dhcp_client_invalid: 0,
		});
		this.dhcp = null;
		if (options.ip === "dhcp") {
			this.dhcp_enabled = true;
		} else if (options.ip) {
			this.dhcp_enabled = false;
			this.set_address(options.ip, options.netmask || "255.255.255.0", options.gateway_ip || null, options.dns_ip || null, false);
		} else {
			this.dhcp_enabled = false;
		}
	}

	count(name) {
		this.stats[name]++;
	}

	guard(fn, ...args) {
		try {
			return fn(...args);
		} catch (e) {
			this.stats.callback_errors++;
			if (this.log) {
				this.log("error", "callback threw: " + (e && e.message), { stack: e && e.stack });
			}
		}
	}

	timer(fn, ms) {
		const h = this.set_timeout(() => {
			this.timers.delete(h);
			fn();
		}, ms);
		this.timers.add(h);
		return h;
	}

	untimer(h) {
		if (h !== null && h !== undefined) {
			this.timers.delete(h);
			this.clear_timeout(h);
		}
	}

	on_attach() {
		if (this.ip_n !== null) {
			this.announce();
		} else if (this.dhcp_enabled && !this.dhcp) {
			this.dhcp_start();
		}
	}

	on_link(up) {
		if (up && this.dhcp_enabled && this.ip_n === null && !this.dhcp) {
			this.dhcp_start();
		}
	}

	close() {
		this.closed = true;
		for (const c of [...this.tcp_conns.values()]) {
			c.destroy("closed");
		}
		for (const p of this.arp_pending.values()) {
			this.untimer(p.timer);
		}
		this.arp_pending.clear();
		for (const h of [...this.timers]) {
			this.untimer(h);
		}
		this.dhcp = null;
		super.close();
	}

	set_address(ip, netmask, gateway, dns, announce = true) {
		this.ip = ip;
		this.ip_n = ip_to_int(ip);
		if (this.ip_n === null) {
			throw new Error("invalid ip " + ip);
		}
		this.netmask = netmask;
		this.netmask_n = ip_to_int(netmask);
		this.gateway_ip = gateway || null;
		this.gateway_n = gateway ? ip_to_int(gateway) : null;
		this.dns_ip = dns || null;
		if (announce && this.switch) {
			this.announce();
		}
		for (const fn of [...this.address_listeners]) {
			this.guard(fn, ip);
		}
	}

	clear_address() {
		this.ip = null;
		this.ip_n = null;
		this.gateway_ip = null;
		this.gateway_n = null;
		for (const c of [...this.tcp_conns.values()]) {
			c.destroy("reset");
		}
	}

	on_address(fn) {
		this.address_listeners.push(fn);
		if (this.ip_n !== null) {
			this.guard(fn, this.ip);
		}
		return () => {
			const i = this.address_listeners.indexOf(fn);
			if (i >= 0) {
				this.address_listeners.splice(i, 1);
			}
		};
	}

	subnet_broadcast() {
		return ((this.ip_n & this.netmask_n) | (~this.netmask_n >>> 0)) >>> 0;
	}

	on_link_subnet(n) {
		return ((n & this.netmask_n) >>> 0) === ((this.ip_n & this.netmask_n) >>> 0);
	}

	deliver(frame) {
		if (this.closed || frame.length < 14) {
			this.stats.bad_eth++;
			return;
		}
		const m = this.mac_bytes;
		const to_us = frame[0] === m[0] && frame[1] === m[1] && frame[2] === m[2] && frame[3] === m[3] && frame[4] === m[4] && frame[5] === m[5];
		if (!to_us && !(frame[0] & 1)) {
			this.stats.not_for_us++;
			return;
		}
		const type = (frame[12] << 8) | frame[13];
		if (type === ETH_IP) {
			this.ip_input(frame, to_us);
		} else if (type === ETH_ARP) {
			this.arp_input(frame);
		}
	}

	send_frame(frame) {
		this.emit(frame);
	}

	arp_lookup(n) {
		const e = this.arp_cache.get(n);
		if (!e) {
			return null;
		}
		if (this.now() - e.t > this.opts.arp_timeout_ms) {
			this.arp_cache.delete(n);
			return null;
		}
		return e.mac;
	}

	arp_learn(n, mac) {
		if (n === 0 || n === BCAST_IP || (mac[0] & 1)) {
			return;
		}
		const e = this.arp_cache.get(n);
		if (e) {
			e.mac = mac.slice();
			e.t = this.now();
		} else {
			if (this.arp_cache.size >= this.opts.arp_cache_max) {
				this.arp_cache.delete(this.arp_cache.keys().next().value);
			}
			this.arp_cache.set(n, { mac: mac.slice(), t: this.now() });
		}
		const p = this.arp_pending.get(n);
		if (p) {
			this.untimer(p.timer);
			this.arp_pending.delete(n);
			for (const f of p.frames) {
				f.set(mac, 0);
				this.send_frame(f);
			}
		}
	}

	arp_frame(op, dst_mac, tha, spa, tpa) {
		const f = new Uint8Array(60);
		f.set(dst_mac, 0);
		f.set(this.mac_bytes, 6);
		put16(f, 12, ETH_ARP);
		put16(f, 14, 1);
		put16(f, 16, ETH_IP);
		f[18] = 6;
		f[19] = 4;
		put16(f, 20, op);
		f.set(this.mac_bytes, 22);
		put32(f, 28, spa);
		f.set(tha, 32);
		put32(f, 38, tpa);
		return f;
	}

	announce() {
		this.stats.arp_tx++;
		this.send_frame(this.arp_frame(1, BCAST_MAC, new Uint8Array(6), this.ip_n, this.ip_n));
	}

	arp_input(frame) {
		if (frame.length < 42 || u16(frame, 14) !== 1 || u16(frame, 16) !== ETH_IP || frame[18] !== 6 || frame[19] !== 4) {
			this.stats.bad_eth++;
			return;
		}
		this.stats.arp_rx++;
		const op = u16(frame, 20);
		const sha = frame.subarray(22, 28);
		const spa = u32(frame, 28);
		const tpa = u32(frame, 38);
		const mine = this.ip_n !== null && this.owns_ip(tpa);
		if (this.ip_n !== null && spa === this.ip_n && !this.same_mac(sha)) {
			this.stats.ip_conflict++;
			if (this.log) {
				this.log("warn", "address conflict for " + this.ip, { mac: mac_to_string(sha) });
			}
			if (op === 1 && mine) {
				this.arp_reply(frame, sha);
			}
			return;
		}
		if (spa !== 0) {
			this.arp_learn(spa, sha);
		}
		if (op === 1 && mine && !this.same_mac(sha)) {
			this.arp_reply(frame, sha);
		}
	}

	arp_reply(frame, sha) {
		this.stats.arp_tx++;
		const f = this.arp_frame(2, sha, sha, u32(frame, 38), u32(frame, 28));
		this.send_frame(f);
	}

	same_mac(b) {
		const m = this.mac_bytes;
		return b[0] === m[0] && b[1] === m[1] && b[2] === m[2] && b[3] === m[3] && b[4] === m[4] && b[5] === m[5];
	}

	owns_ip(n) {
		return n === this.ip_n;
	}

	arp_request(n, p) {
		p.tries++;
		this.stats.arp_tx++;
		this.send_frame(this.arp_frame(1, BCAST_MAC, new Uint8Array(6), this.ip_n || 0, n));
		p.timer = this.timer(() => {
			if (p.tries >= this.opts.arp_tries) {
				this.stats.arp_failed += 1;
				this.arp_pending.delete(n);
			} else {
				this.arp_request(n, p);
			}
		}, this.opts.arp_retry_ms);
	}

	route(dst) {
		if (this.ip_n === null) {
			return null;
		}
		if (this.on_link_subnet(dst) || this.arp_lookup(dst)) {
			return dst;
		}
		return this.gateway_n;
	}

	ip_frame(dst_mac, proto, src, dst, l4_len) {
		const total = 20 + l4_len;
		const f = new Uint8Array(Math.max(60, 14 + total));
		if (dst_mac) {
			f.set(dst_mac, 0);
		}
		f.set(this.mac_bytes, 6);
		put16(f, 12, ETH_IP);
		f[14] = 0x45;
		put16(f, 16, total);
		this.ip_id = (this.ip_id + 1) & 0xffff;
		put16(f, 18, this.ip_id);
		put16(f, 20, 0x4000);
		f[22] = 64;
		f[23] = proto;
		put32(f, 26, src);
		put32(f, 30, dst);
		put16(f, 24, checksum_fold(checksum_add(f, 14, 34)));
		return f;
	}

	send_ip_frame(f, dst, dst_mac) {
		if (dst_mac) {
			this.send_frame(f);
			return true;
		}
		if (dst === BCAST_IP || (this.ip_n !== null && dst === this.subnet_broadcast())) {
			f.set(BCAST_MAC, 0);
			this.send_frame(f);
			return true;
		}
		if ((dst >>> 28) === 14) {
			f[0] = 1;
			f[1] = 0;
			f[2] = 0x5e;
			f[3] = (dst >>> 16) & 0x7f;
			f[4] = (dst >>> 8) & 255;
			f[5] = dst & 255;
			this.send_frame(f);
			return true;
		}
		const hop = this.route(dst);
		if (hop === null) {
			this.stats.no_route++;
			return false;
		}
		const mac = this.arp_lookup(hop);
		if (mac) {
			f.set(mac, 0);
			this.send_frame(f);
			return true;
		}
		let p = this.arp_pending.get(hop);
		const fresh = !p;
		if (fresh) {
			p = { frames: [], tries: 0, timer: null };
			this.arp_pending.set(hop, p);
		}
		if (p.frames.length >= this.opts.arp_queue_max) {
			this.stats.arp_queue_drop++;
			return false;
		}
		p.frames.push(f);
		if (fresh) {
			this.arp_request(hop, p);
		}
		return true;
	}

	ip_input(frame, to_us) {
		const len = frame.length;
		if (len < 34 || (frame[14] >> 4) !== 4) {
			this.stats.bad_ip++;
			return;
		}
		const ihl = (frame[14] & 15) * 4;
		const total = u16(frame, 16);
		if (ihl < 20 || total < ihl || 14 + total > len) {
			this.stats.bad_ip++;
			return;
		}
		if (checksum_fold(checksum_add(frame, 14, 14 + ihl)) !== 0) {
			this.stats.bad_checksum++;
			return;
		}
		if (u16(frame, 20) & 0x3fff) {
			this.stats.fragments++;
			return;
		}
		if (frame[22] === 0) {
			this.stats.ttl_expired++;
			return;
		}
		const pkt = {
			frame, l4: 14 + ihl, l4len: total - ihl, ihl, total, proto: frame[23],
			src: u32(frame, 26), dst: u32(frame, 30), to_us, broadcast: false,
		};
		if (pkt.src === BCAST_IP || (pkt.src >>> 28) === 14 || (pkt.src === 0 && pkt.proto !== P_UDP)) {
			this.stats.bad_ip++;
			return;
		}
		const local = this.ip_n !== null && this.owns_ip(pkt.dst);
		pkt.broadcast = pkt.dst === BCAST_IP || (this.ip_n !== null && pkt.dst === this.subnet_broadcast());
		const multicast = (pkt.dst >>> 28) === 14;
		if (!local && !pkt.broadcast && !multicast) {
			if (this.ip_n === null && pkt.proto === P_UDP) {
				this.udp_input(pkt);
			} else if (to_us && this.ip_n !== null) {
				this.foreign_input(pkt);
			} else {
				this.stats.not_for_us++;
			}
			return;
		}
		if (to_us && pkt.src !== 0) {
			this.arp_learn(pkt.src, frame.subarray(6, 12));
		}
		if (multicast && pkt.proto !== P_UDP) {
			return;
		}
		switch (pkt.proto) {
			case P_ICMP:
				this.icmp_input(pkt);
				break;
			case P_UDP:
				this.udp_input(pkt);
				break;
			case P_TCP:
				if (local) {
					this.tcp_input(pkt);
				}
				break;
		}
	}

	foreign_input(pkt) {
		if (pkt.proto === P_TCP) {
			this.tcp_input(pkt);
		} else if (pkt.proto === P_UDP) {
			this.udp_input(pkt);
		} else if (pkt.proto === P_ICMP) {
			this.stats.icmp_foreign++;
		} else {
			this.stats.icmp_dropped++;
		}
	}

	send_l4(dst, proto, l4_len, fill, options = {}) {
		const src = options.src_ip ?? (this.ip_n ?? 0);
		const f = this.ip_frame(options.dst_mac || null, proto, src, dst, l4_len);
		fill(f, 34);
		return this.send_ip_frame(f, dst, options.dst_mac);
	}

	icmp_input(pkt) {
		const f = pkt.frame;
		const o = pkt.l4;
		if (pkt.l4len < 8 || checksum_fold(checksum_add(f, o, o + pkt.l4len)) !== 0) {
			this.stats.bad_checksum++;
			return;
		}
		this.stats.icmp_rx++;
		const type = f[o];
		if (type === 8) {
			if (pkt.broadcast || (pkt.dst >>> 28) === 14) {
				this.stats.icmp_dropped++;
				return;
			}
			const len = pkt.l4len;
			const body = f.slice(o, o + len);
			this.stats.icmp_tx++;
			this.send_l4(pkt.src, P_ICMP, len, (out, off) => {
				out.set(body, off);
				out[off] = 0;
				out[off + 2] = 0;
				out[off + 3] = 0;
				put16(out, off + 2, checksum_fold(checksum_add(out, off, off + len)));
			}, { src_ip: pkt.dst });
		} else if (type === 0) {
			const key = u16(f, o + 4) * 65536 + u16(f, o + 6);
			const p = this.pings.get(key);
			if (p) {
				this.pings.delete(key);
				this.untimer(p.timer);
				p.resolve({ rtt_ms: this.now() - p.t, ttl: f[22], src_ip: int_to_ip(pkt.src) });
			}
		} else if (type === 3) {
			this.stats.icmp_unreach_rx++;
			this.icmp_unreachable_in(pkt);
		}
	}

	icmp_unreachable_in(pkt) {
		const f = pkt.frame;
		const o = pkt.l4 + 8;
		if (pkt.l4len < 8 + 20 + 8 || f[o + 9] !== P_TCP) {
			return;
		}
		const ihl = (f[o] & 15) * 4;
		if (pkt.l4len < 8 + ihl + 8) {
			return;
		}
		const src = u32(f, o + 12);
		const dst = u32(f, o + 16);
		const sp = u16(f, o + ihl);
		const dp = u16(f, o + ihl + 2);
		const c = this.tcp_conns.get(src + ":" + sp + ":" + dst + ":" + dp);
		if (c && c.state === ST.SYN_SENT) {
			c.destroy("unreachable");
		}
	}

	ping(ip, options = {}) {
		const dst = ip_arg(ip);
		const size = options.size ?? 32;
		const timeout = options.timeout_ms ?? 1000;
		return new Promise((resolve, reject) => {
			const ident = Math.floor(this.random() * 65536);
			const seq = this.next_ping++ & 0xffff;
			const key = ident * 65536 + seq;
			const p = { resolve, t: this.now(), timer: null };
			p.timer = this.timer(() => {
				this.pings.delete(key);
				reject(make_error("ETIMEDOUT", "ping timeout"));
			}, timeout);
			this.pings.set(key, p);
			const len = 8 + size;
			const ok = this.send_l4(dst, P_ICMP, len, (f, o) => {
				f[o] = 8;
				put16(f, o + 4, ident);
				put16(f, o + 6, seq);
				for (let i = 0; i < size; i++) {
					f[o + 8 + i] = i & 255;
				}
				put16(f, o + 2, checksum_fold(checksum_add(f, o, o + len)));
			});
			if (!ok) {
				this.pings.delete(key);
				this.untimer(p.timer);
				reject(make_error("ENETUNREACH", "no route"));
			}
		});
	}

	send_icmp_error(type, code, pkt) {
		if (pkt.broadcast || (pkt.dst >>> 28) === 14 || pkt.src === 0) {
			return;
		}
		const f = pkt.frame;
		if (pkt.proto === P_ICMP && f[pkt.l4] !== 8 && f[pkt.l4] !== 0) {
			return;
		}
		const quoted = Math.min(pkt.ihl + 8, pkt.total);
		const data = f.slice(14, 14 + quoted);
		const len = 8 + data.length;
		this.stats.icmp_unreach_tx++;
		this.send_l4(pkt.src, P_ICMP, len, (out, off) => {
			out[off] = type;
			out[off + 1] = code;
			out.set(data, off + 8);
			put16(out, off + 2, checksum_fold(checksum_add(out, off, off + len)));
		}, { src_ip: this.ip_n ?? pkt.dst, dst_mac: pkt.to_us ? f.slice(6, 12) : undefined });
	}

	listen_udp(port, handler) {
		if (this.udp_listeners.has(port)) {
			throw new Error("udp port " + port + " in use");
		}
		this.udp_listeners.set(port, handler);
		return () => {
			if (this.udp_listeners.get(port) === handler) {
				this.udp_listeners.delete(port);
			}
		};
	}

	alloc_port(used) {
		for (let i = 0; i < 16384; i++) {
			const p = this.next_port;
			this.next_port = this.next_port >= 65535 ? 49152 : this.next_port + 1;
			if (!used(p)) {
				return p;
			}
		}
		return 0;
	}

	send_udp(ip, port, data, src_port) {
		return this.send_udp_ex({ dst_ip: ip, dst_port: port, data, src_port });
	}

	send_udp_ex(o) {
		const data = o.data;
		if (!(data instanceof Uint8Array)) {
			this.stats.udp_bad++;
			return false;
		}
		if (data.length > this.opts.mtu - 28) {
			this.stats.udp_too_big++;
			return false;
		}
		const dst = ip_arg(o.dst_ip);
		const src = o.src_ip === undefined || o.src_ip === null ? (this.ip_n ?? 0) : ip_arg(o.src_ip);
		const sport = o.src_port || this.alloc_port(p => this.udp_listeners.has(p));
		const len = 8 + data.length;
		this.stats.udp_tx++;
		return this.send_l4(dst, P_UDP, len, (f, off) => {
			put16(f, off, sport);
			put16(f, off + 2, o.dst_port);
			put16(f, off + 4, len);
			f.set(data, off + 8);
			let c = checksum_fold(checksum_add(f, off, off + len, pseudo_sum(src, dst, P_UDP, len)));
			if (c === 0) {
				c = 0xffff;
			}
			put16(f, off + 6, c);
		}, { src_ip: src, dst_mac: o.dst_mac || undefined });
	}

	udp_input(pkt) {
		const f = pkt.frame;
		const o = pkt.l4;
		if (pkt.l4len < 8) {
			this.stats.udp_bad++;
			return;
		}
		const ulen = u16(f, o + 4);
		if (ulen < 8 || ulen > pkt.l4len) {
			this.stats.udp_bad++;
			return;
		}
		if (u16(f, o + 6) !== 0 && checksum_fold(checksum_add(f, o, o + ulen, pseudo_sum(pkt.src, pkt.dst, P_UDP, ulen))) !== 0) {
			this.stats.bad_checksum++;
			return;
		}
		const sport = u16(f, o);
		const dport = u16(f, o + 2);
		if (this.ip_n === null && dport !== 68) {
			this.stats.not_for_us++;
			return;
		}
		this.stats.udp_rx++;
		const foreign = this.ip_n !== null && !pkt.broadcast && !this.owns_ip(pkt.dst) && (pkt.dst >>> 28) !== 14;
		if (foreign) {
			if (this.on_foreign_udp) {
				this.guard(this.on_foreign_udp, {
					src_ip: int_to_ip(pkt.src), src_port: sport, dst_ip: int_to_ip(pkt.dst), dst_port: dport,
					src_n: pkt.src, dst_n: pkt.dst, src_mac: f.slice(6, 12), data: f.slice(o + 8, o + ulen),
					unreachable: () => this.send_icmp_error(3, 3, pkt),
				});
			} else {
				this.send_icmp_error(3, 3, pkt);
			}
			return;
		}
		const listener = this.udp_listeners.get(dport);
		if (!listener) {
			this.stats.udp_no_listener++;
			this.send_icmp_error(3, 3, pkt);
			return;
		}
		const src_n = pkt.src;
		const reply_src = pkt.broadcast || (pkt.dst >>> 28) === 14 ? undefined : pkt.dst;
		const src_mac = f.slice(6, 12);
		this.guard(listener, {
			src_ip: int_to_ip(src_n), src_port: sport, dst_ip: int_to_ip(pkt.dst), dst_port: dport,
			src_n, dst_n: pkt.dst, src_mac, broadcast: pkt.broadcast, data: f.slice(o + 8, o + ulen),
		}, data => this.send_udp_ex({ src_ip: reply_src, src_port: dport, dst_ip: src_n, dst_port: sport, data }));
	}

	listen_tcp(port, on_connection) {
		if (this.tcp_listeners.has(port)) {
			throw new Error("tcp port " + port + " in use");
		}
		this.tcp_listeners.set(port, on_connection);
		return () => {
			if (this.tcp_listeners.get(port) === on_connection) {
				this.tcp_listeners.delete(port);
			}
		};
	}

	connect_tcp(ip, port, options = {}) {
		return new Promise((resolve, reject) => {
			const dst = ip_arg(ip);
			if (this.ip_n === null) {
				reject(make_error("ENETUNREACH", "no address"));
				return;
			}
			if (this.tcp_conns.size >= this.opts.max_connections) {
				this.stats.tcp_conn_limit++;
				reject(make_error("EMFILE", "too many connections"));
				return;
			}
			const lport = this.alloc_port(p => this.tcp_conns.has(this.ip_n + ":" + p + ":" + dst + ":" + port));
			const c = new TcpConn(this, this.ip_n, lport, dst, port);
			c.connect_cb = { resolve, reject };
			this.tcp_conns.set(c.key, c);
			this.stats.tcp_opened++;
			c.open_active();
			if (options.timeout_ms) {
				c.connect_timer = this.timer(() => {
					if (c.state === ST.SYN_SENT) {
						c.destroy("timeout");
					}
				}, options.timeout_ms);
			}
		});
	}

	tcp_emit(c, flags, seq, payload, with_mss) {
		const plen = payload ? payload.length : 0;
		const hlen = with_mss ? 24 : 20;
		const len = hlen + plen;
		this.stats.tcp_tx++;
		return this.send_l4(c.rip, P_TCP, len, (f, o) => {
			this.write_tcp(f, o, c.lip, c.rip, c.lport, c.rport, seq, c.rcv_nxt, flags, c.advertised_window(), payload, with_mss);
		}, { src_ip: c.lip, dst_mac: c.peer_mac || undefined });
	}

	write_tcp(f, o, src, dst, sport, dport, seq, ack, flags, window, payload, with_mss) {
		const hlen = with_mss ? 24 : 20;
		const plen = payload ? payload.length : 0;
		put16(f, o, sport);
		put16(f, o + 2, dport);
		put32(f, o + 4, seq >>> 0);
		put32(f, o + 8, flags & ACK ? ack >>> 0 : 0);
		f[o + 12] = (hlen / 4) << 4;
		f[o + 13] = flags;
		put16(f, o + 14, window);
		if (with_mss) {
			f[o + 20] = 2;
			f[o + 21] = 4;
			put16(f, o + 22, this.mss);
		}
		if (plen) {
			f.set(payload, o + hlen);
		}
		const len = hlen + plen;
		put16(f, o + 16, checksum_fold(checksum_add(f, o, o + len, pseudo_sum(src, dst, P_TCP, len))));
	}

	tcp_rst_for(pkt, seg) {
		this.stats.tcp_tx++;
		const dst_mac = pkt.to_us ? pkt.frame.slice(6, 12) : undefined;
		let seq = 0;
		let ack = 0;
		let flags = RST;
		if (seg.flags & ACK) {
			seq = seg.ack;
		} else {
			flags |= ACK;
			ack = (seg.seq + seg.data.length + (seg.flags & SYN ? 1 : 0) + (seg.flags & FIN ? 1 : 0)) >>> 0;
		}
		this.send_l4(pkt.src, P_TCP, 20, (f, o) => {
			this.write_tcp(f, o, pkt.dst, pkt.src, seg.dport, seg.sport, seq, ack, flags, 0, null, false);
		}, { src_ip: pkt.dst, dst_mac });
	}

	tcp_input(pkt) {
		const f = pkt.frame;
		const o = pkt.l4;
		if (pkt.l4len < 20) {
			this.stats.tcp_bad++;
			return;
		}
		const off = (f[o + 12] >> 4) * 4;
		if (off < 20 || off > pkt.l4len) {
			this.stats.tcp_bad++;
			return;
		}
		if (checksum_fold(checksum_add(f, o, o + pkt.l4len, pseudo_sum(pkt.src, pkt.dst, P_TCP, pkt.l4len))) !== 0) {
			this.stats.bad_checksum++;
			return;
		}
		this.stats.tcp_rx++;
		const seg = {
			sport: u16(f, o), dport: u16(f, o + 2), seq: u32(f, o + 4), ack: u32(f, o + 8),
			flags: f[o + 13], window: u16(f, o + 14), mss: 0, data: f.subarray(o + off, o + pkt.l4len),
		};
		if (seg.flags & SYN) {
			for (let i = o + 20; i < o + off;) {
				const kind = f[i];
				if (kind === 0) {
					break;
				}
				if (kind === 1) {
					i++;
					continue;
				}
				const l = f[i + 1];
				if (l < 2 || i + l > o + off) {
					break;
				}
				if (kind === 2 && l === 4) {
					seg.mss = u16(f, i + 2);
				}
				i += l;
			}
		}
		const key = pkt.dst + ":" + seg.dport + ":" + pkt.src + ":" + seg.sport;
		const c = this.tcp_conns.get(key);
		if (c) {
			if ((seg.flags & (SYN | ACK)) === SYN && c.state >= ST.ESTABLISHED && seg.seq !== c.irs) {
				this.stats.tcp_replaced++;
				c.destroy("reset");
			} else {
				c.peer_mac = pkt.to_us ? f.slice(6, 12) : c.peer_mac;
				c.input(seg);
				return;
			}
		}
		if (seg.flags & RST) {
			this.stats.tcp_resets_rx++;
			return;
		}
		if ((seg.flags & (SYN | ACK)) === SYN) {
			this.tcp_syn(pkt, seg, key);
		} else {
			this.stats.tcp_no_conn++;
			this.tcp_rst_for(pkt, seg);
		}
	}

	tcp_syn(pkt, seg, key) {
		const local = this.owns_ip(pkt.dst);
		const listener = local ? this.tcp_listeners.get(seg.dport) : null;
		if (local && !listener) {
			this.stats.tcp_refused++;
			this.tcp_rst_for(pkt, seg);
			return;
		}
		if (!local && !this.on_foreign_tcp) {
			this.stats.tcp_refused++;
			this.tcp_rst_for(pkt, seg);
			return;
		}
		if (this.syn_pending.has(key)) {
			this.stats.tcp_syn_dup++;
			return;
		}
		if (this.tcp_conns.size + this.syn_pending.size >= this.opts.max_connections) {
			this.stats.tcp_conn_limit++;
			return;
		}
		const peer_mac = pkt.to_us ? pkt.frame.slice(6, 12) : null;
		const entry = { timer: null };
		const done = () => {
			this.untimer(entry.timer);
			this.syn_pending.delete(key);
		};
		entry.timer = this.timer(() => this.syn_pending.delete(key), this.opts.syn_pending_ms);
		this.syn_pending.set(key, entry);
		const info = {
			src_ip: int_to_ip(pkt.src), src_port: seg.sport, dst_ip: int_to_ip(pkt.dst), dst_port: seg.dport,
			src_n: pkt.src, dst_n: pkt.dst,
			accept: on_connection => {
				if (!this.syn_pending.has(key) || this.closed) {
					return null;
				}
				done();
				const c = new TcpConn(this, pkt.dst, seg.dport, pkt.src, seg.sport);
				c.peer_mac = peer_mac;
				c.on_established = on_connection;
				this.tcp_conns.set(c.key, c);
				this.stats.tcp_accepted++;
				c.open_passive(seg);
				return c;
			},
			reject: () => {
				if (this.syn_pending.has(key)) {
					done();
					this.stats.tcp_refused++;
					this.tcp_rst_for(pkt, { ...seg, data: seg.data });
				}
			},
		};
		if (local) {
			info.accept(listener);
		} else {
			this.guard(this.on_foreign_tcp, info);
		}
	}

	dhcp_start() {
		const d = this.dhcp = { state: "selecting", xid: Math.floor(this.random() * 0x100000000) >>> 0, tries: 0, timer: null, t0: this.now(), server: null, offer: null, lease: null };
		this.dhcp_unlisten = this.udp_listeners.has(68) ? null : this.listen_udp(68, (info) => this.dhcp_input(info));
		this.dhcp_send_discover(d);
	}

	dhcp_params() {
		return [OPT.PARAM_LIST, Uint8Array.of(OPT.NETMASK, OPT.ROUTER, OPT.DNS, OPT.DOMAIN, OPT.BROADCAST, OPT.NTP, OPT.LEASE, OPT.T1, OPT.T2)];
	}

	dhcp_msg(d, type, extra, ciaddr = 0) {
		const options = [[OPT.TYPE, Uint8Array.of(type)], ...extra, this.dhcp_params()];
		if (this.opts.hostname) {
			options.push([OPT.HOSTNAME, new TextEncoder().encode(this.opts.hostname)]);
		}
		return build_dhcp({ op: 1, xid: d.xid, secs: Math.min(65535, Math.floor((this.now() - d.t0) / 1000)), flags: ciaddr ? 0 : 0x8000, ciaddr, chaddr: this.mac_bytes, options });
	}

	dhcp_retry_delay(d) {
		return Math.min(this.opts.dhcp_retry_ms * 2 ** Math.max(0, d.tries - 1), this.opts.dhcp_retry_max_ms);
	}

	dhcp_send_discover(d) {
		d.tries++;
		this.untimer(d.timer);
		d.timer = this.timer(() => this.dhcp === d && d.state === "selecting" && this.dhcp_send_discover(d), this.dhcp_retry_delay(d));
		this.send_udp_ex({ src_ip: 0, src_port: 68, dst_ip: BCAST_IP, dst_port: 67, data: this.dhcp_msg(d, DHCP_TYPE.DISCOVER, []) });
	}

	dhcp_send_request(d) {
		d.tries++;
		let msg;
		let unicast = null;
		if (d.state === "requesting") {
			msg = this.dhcp_msg(d, DHCP_TYPE.REQUEST, [[OPT.REQUESTED_IP, ip_bytes(d.offer.yiaddr)], [OPT.SERVER_ID, ip_bytes(d.server)]]);
		} else if (d.state === "renewing") {
			msg = this.dhcp_msg(d, DHCP_TYPE.REQUEST, [], this.ip_n);
			unicast = d.server;
		} else {
			msg = this.dhcp_msg(d, DHCP_TYPE.REQUEST, [], this.ip_n);
		}
		this.untimer(d.timer);
		d.timer = null;
		if (d.state === "requesting") {
			d.timer = this.timer(() => {
				if (this.dhcp !== d || d.state !== "requesting") {
					return;
				}
				if (d.tries > 4) {
					this.dhcp_restart(d);
				} else {
					this.dhcp_send_request(d);
				}
			}, this.dhcp_retry_delay(d));
		}
		this.send_udp_ex({
			src_ip: d.state === "requesting" ? 0 : this.ip_n, src_port: 68, dst_ip: unicast ?? BCAST_IP, dst_port: 67, data: msg,
		});
	}

	dhcp_restart(d) {
		this.untimer(d.timer);
		d.xid = Math.floor(this.random() * 0x100000000) >>> 0;
		d.state = "selecting";
		d.tries = 0;
		d.t0 = this.now();
		this.dhcp_send_discover(d);
	}

	dhcp_input(info) {
		const d = this.dhcp;
		const msg = parse_dhcp(info.data);
		if (!d || !msg) {
			this.stats.dhcp_client_invalid++;
			return;
		}
		if (msg.op !== 2 || msg.xid !== d.xid || !this.same_mac(msg.chaddr)) {
			this.stats.dhcp_client_invalid++;
			return;
		}
		this.stats.dhcp_client_rx++;
		const server = option_ip(msg, OPT.SERVER_ID);
		if (msg.type === DHCP_TYPE.OFFER && d.state === "selecting" && server !== null && msg.yiaddr) {
			d.offer = msg;
			d.server = server;
			d.state = "requesting";
			d.tries = 0;
			this.untimer(d.timer);
			this.dhcp_send_request(d);
		} else if (msg.type === DHCP_TYPE.ACK && (d.state === "requesting" || d.state === "renewing" || d.state === "rebinding")) {
			this.dhcp_bind(d, msg, server);
		} else if (msg.type === DHCP_TYPE.NAK && d.state !== "selecting") {
			this.untimer(d.timer);
			if (this.ip_n !== null) {
				this.clear_address();
			}
			d.state = "selecting";
			d.timer = this.timer(() => this.dhcp === d && this.dhcp_restart(d), 1000);
		}
	}

	dhcp_bind(d, msg, server) {
		this.untimer(d.timer);
		const mask = option_ip(msg, OPT.NETMASK) ?? 0xffffff00;
		const routers = option_ips(msg, OPT.ROUTER);
		const dns = option_ips(msg, OPT.DNS);
		const ntp = option_ips(msg, OPT.NTP);
		const lease = option_ip(msg, OPT.LEASE);
		const was = this.ip_n;
		d.server = server ?? d.server;
		d.state = "bound";
		d.tries = 0;
		this.ntp_ip = ntp.length ? int_to_ip(ntp[0]) : null;
		const yi = msg.yiaddr || this.ip_n;
		if (was !== yi || this.netmask_n !== mask) {
			this.set_address(int_to_ip(yi), int_to_ip(mask), routers.length ? int_to_ip(routers[0]) : null, dns.length ? int_to_ip(dns[0]) : null);
		}
		d.lease = lease;
		if (lease === null || lease === 0xffffffff) {
			return;
		}
		const t1 = (option_ip(msg, OPT.T1) ?? Math.floor(lease / 2)) * 1000;
		const t2 = (option_ip(msg, OPT.T2) ?? Math.floor(lease * 7 / 8)) * 1000;
		const exp = lease * 1000;
		d.timer = this.timer(() => {
			if (this.dhcp !== d) {
				return;
			}
			d.state = "renewing";
			d.xid = Math.floor(this.random() * 0x100000000) >>> 0;
			this.dhcp_send_request(d);
			d.timer = this.timer(() => {
				if (this.dhcp !== d) {
					return;
				}
				d.state = "rebinding";
				this.dhcp_send_request(d);
				d.timer = this.timer(() => {
					if (this.dhcp !== d) {
						return;
					}
					this.clear_address();
					this.dhcp_restart(d);
				}, Math.max(0, exp - t2));
			}, Math.max(0, t2 - t1));
		}, t1);
	}

	dhcp_release() {
		const d = this.dhcp;
		if (!d || this.ip_n === null) {
			return;
		}
		this.send_udp_ex({ src_port: 68, dst_ip: d.server, dst_port: 67, data: this.dhcp_msg(d, DHCP_TYPE.RELEASE, [[OPT.SERVER_ID, ip_bytes(d.server)]], this.ip_n) });
		this.untimer(d.timer);
		this.clear_address();
		d.state = "released";
	}
}

class TcpConn {
	constructor(stack, lip, lport, rip, rport) {
		this.stack = stack;
		this.lip = lip;
		this.lport = lport;
		this.rip = rip;
		this.rport = rport;
		this.key = lip + ":" + lport + ":" + rip + ":" + rport;
		this.remote = { ip: int_to_ip(rip), port: rport };
		this.local = { ip: int_to_ip(lip), port: lport };
		this.state = ST.CLOSED;
		this.mss = stack.mss;
		this.peer_mac = null;
		this.iss = 0;
		this.snd_una = 0;
		this.snd_nxt = 0;
		this.snd_max = 0;
		this.snd_wnd = 0;
		this.snd_wl1 = 0;
		this.snd_wl2 = 0;
		this.irs = 0;
		this.rcv_nxt = 0;
		this.sb = new Uint8Array(0);
		this.s_start = 0;
		this.s_end = 0;
		this.fin_requested = false;
		this.fin_sent = false;
		this.fin_seq = null;
		this.cwnd = 0;
		this.ssthresh = 0x40000000;
		this.dupacks = 0;
		this.recovery = false;
		this.recover = 0;
		this.srtt = null;
		this.rttvar = 0;
		this.rto = stack.opts.rto_initial_ms;
		this.rtt_seq = null;
		this.rtt_time = 0;
		this.retries = 0;
		this.timer = null;
		this.timer_kind = null;
		this.ooo = [];
		this.rx_queue = [];
		this.data_cb = null;
		this.close_cb = null;
		this.drain_cb = null;
		this.close_info = null;
		this.close_notified = false;
		this.close_delivered = false;
		this.connect_cb = null;
		this.connect_timer = null;
		this.on_established = null;
		this.on_destroy = null;
		this.outputting = false;
		this.output_again = false;
		this.stats = { tx_bytes: 0, rx_bytes: 0 };
	}

	advertised_window() {
		return this.stack.opts.rcv_wnd;
	}

	send_seg(flags, seq, payload, with_mss) {
		return this.stack.tcp_emit(this, flags, seq, payload, with_mss);
	}

	open_active() {
		const s = this.stack;
		this.iss = Math.floor(s.random() * 0x100000000) >>> 0;
		this.snd_una = this.iss;
		this.snd_nxt = (this.iss + 1) >>> 0;
		this.snd_max = this.snd_nxt;
		this.state = ST.SYN_SENT;
		this.cwnd = s.opts.init_cwnd_segments * this.mss;
		this.rtt_time = s.now();
		this.send_seg(SYN, this.iss, null, true);
		this.arm(this.rto, "rtx");
	}

	open_passive(seg) {
		const s = this.stack;
		this.irs = seg.seq;
		this.rcv_nxt = (seg.seq + 1) >>> 0;
		this.mss = Math.min(seg.mss || 536, s.mss);
		this.snd_wnd = seg.window;
		this.iss = Math.floor(s.random() * 0x100000000) >>> 0;
		this.snd_una = this.iss;
		this.snd_nxt = (this.iss + 1) >>> 0;
		this.snd_max = this.snd_nxt;
		this.snd_wl1 = seg.seq;
		this.snd_wl2 = this.iss;
		this.cwnd = s.opts.init_cwnd_segments * this.mss;
		this.state = ST.SYN_RCVD;
		this.rtt_time = s.now();
		this.send_seg(SYN | ACK, this.iss, null, true);
		this.arm(this.rto, "rtx");
	}

	arm(ms, kind) {
		this.disarm();
		this.timer_kind = kind;
		this.timer = this.stack.timer(() => {
			this.timer = null;
			this.on_timer(this.timer_kind);
		}, ms);
	}

	disarm() {
		if (this.timer !== null) {
			this.stack.untimer(this.timer);
			this.timer = null;
		}
	}

	buffered() {
		return this.s_end - this.s_start;
	}

	on_data(fn) {
		this.data_cb = fn;
		const q = this.rx_queue;
		this.rx_queue = [];
		for (const d of q) {
			this.stack.guard(fn, d);
		}
		if (this.close_notified && !this.close_delivered && this.close_cb) {
			this.deliver_close();
		}
	}

	on_close(fn) {
		this.close_cb = fn;
		if (this.close_notified && !this.close_delivered && (this.data_cb || !this.rx_queue.length)) {
			this.deliver_close();
		}
	}

	on_drain(fn) {
		this.drain_cb = fn;
	}

	deliver_close() {
		this.close_delivered = true;
		this.stack.guard(this.close_cb, this.close_info);
	}

	notify_close(reason) {
		if (this.close_notified) {
			return;
		}
		this.close_notified = true;
		this.close_info = { reason };
		if (this.close_cb && (this.data_cb || !this.rx_queue.length || reason !== "fin")) {
			this.deliver_close();
		}
	}

	send(data) {
		if (!(data instanceof Uint8Array)) {
			this.stack.stats.tcp_bad++;
			return false;
		}
		const st = this.state;
		if (this.fin_requested || st === ST.CLOSED || st > ST.CLOSE_WAIT) {
			return false;
		}
		if (data.length) {
			this.append(data);
			this.stats.tx_bytes += data.length;
			this.output();
		}
		return this.buffered() < this.stack.opts.high_water;
	}

	append(data) {
		const need = this.s_end - this.s_start + data.length;
		if (this.s_end + data.length > this.sb.length) {
			if (need <= this.sb.length && this.s_start > 0) {
				this.sb.copyWithin(0, this.s_start, this.s_end);
				this.s_end -= this.s_start;
				this.s_start = 0;
			} else {
				const grown = new Uint8Array(Math.max(need * 2, 4096));
				grown.set(this.sb.subarray(this.s_start, this.s_end));
				this.sb = grown;
				this.s_end -= this.s_start;
				this.s_start = 0;
			}
		}
		this.sb.set(data, this.s_end);
		this.s_end += data.length;
	}

	close() {
		switch (this.state) {
			case ST.SYN_SENT:
				this.destroy("closed");
				break;
			case ST.SYN_RCVD:
				this.send_seg(RST, this.snd_nxt, null, false);
				this.destroy("closed");
				break;
			case ST.ESTABLISHED:
			case ST.CLOSE_WAIT:
				this.fin_requested = true;
				this.output();
				break;
		}
	}

	abort() {
		if (this.state >= ST.SYN_RCVD && this.state !== ST.TIME_WAIT) {
			this.send_seg(RST | ACK, this.snd_nxt, null, false);
		}
		this.destroy("aborted");
	}

	destroy(reason) {
		if (this.state === ST.CLOSED && this.close_notified) {
			return;
		}
		const was = this.state;
		this.state = ST.CLOSED;
		this.disarm();
		this.stack.untimer(this.connect_timer);
		if (this.on_destroy) {
			const fn = this.on_destroy;
			this.on_destroy = null;
			fn();
		}
		if (this.stack.tcp_conns.get(this.key) === this) {
			this.stack.tcp_conns.delete(this.key);
		}
		if (this.connect_cb) {
			const cb = this.connect_cb;
			this.connect_cb = null;
			const codes = { refused: ["ECONNREFUSED", "connection refused"], timeout: ["ETIMEDOUT", "connection timed out"], unreachable: ["ENETUNREACH", "network unreachable"] };
			const [code, text] = codes[reason] || ["ECONNABORTED", "connection " + reason];
			cb.reject(make_error(code, text));
			return;
		}
		if (was !== ST.CLOSED) {
			this.notify_close(reason);
		}
	}

	established() {
		this.state = ST.ESTABLISHED;
		this.retries = 0;
		this.stack.untimer(this.connect_timer);
		this.disarm();
		if (this.connect_cb) {
			const cb = this.connect_cb;
			this.connect_cb = null;
			cb.resolve(this);
		} else if (this.on_established) {
			const fn = this.on_established;
			this.on_established = null;
			this.stack.guard(fn, this);
		}
	}

	base_rto() {
		const o = this.stack.opts;
		if (this.srtt === null) {
			return o.rto_initial_ms;
		}
		return Math.min(o.rto_max_ms, Math.max(o.rto_min_ms, this.srtt + 4 * this.rttvar));
	}

	rtt_sample(r) {
		if (this.srtt === null) {
			this.srtt = r;
			this.rttvar = r / 2;
		} else {
			this.rttvar = 0.75 * this.rttvar + 0.25 * Math.abs(this.srtt - r);
			this.srtt = 0.875 * this.srtt + 0.125 * r;
		}
		this.rto = this.base_rto();
	}

	output() {
		if (this.outputting) {
			this.output_again = true;
			return;
		}
		this.outputting = true;
		try {
			do {
				this.output_again = false;
				this.output_once();
			} while (this.output_again);
		} finally {
			this.outputting = false;
		}
	}

	output_once() {
		const st = this.state;
		if (st < ST.ESTABLISHED || st === ST.FIN_WAIT_2 || st === ST.TIME_WAIT) {
			return;
		}
		while (!this.fin_sent && this.state !== ST.CLOSED) {
			const buffered = this.s_end - this.s_start;
			const off = (this.snd_nxt - this.snd_una) >>> 0;
			const pending = buffered - off;
			if (pending <= 0) {
				break;
			}
			let len = Math.min(pending, Math.min(this.snd_wnd, this.cwnd) - off, this.mss);
			if (len <= 0) {
				if (this.snd_wnd === 0 && off === 0) {
					len = 1;
				} else {
					break;
				}
			}
			const start = this.s_start + off;
			const seq = this.snd_nxt;
			const flags = ACK | (off + len === buffered ? PSH : 0);
			const payload = this.sb.subarray(start, start + len);
			if (this.rtt_seq === null) {
				this.rtt_seq = (seq + len) >>> 0;
				this.rtt_time = this.stack.now();
			}
			this.snd_nxt = (seq + len) >>> 0;
			if (seq_gt(this.snd_nxt, this.snd_max)) {
				this.snd_max = this.snd_nxt;
			}
			if (this.timer === null) {
				this.arm(this.rto, "rtx");
			}
			this.send_seg(flags, seq, payload, false);
		}
		if (this.state === ST.CLOSED) {
			return;
		}
		const buffered = this.s_end - this.s_start;
		if (this.fin_requested && !this.fin_sent && ((this.snd_nxt - this.snd_una) >>> 0) === buffered) {
			const seq = this.snd_nxt;
			this.fin_sent = true;
			this.fin_seq = seq;
			this.snd_nxt = (seq + 1) >>> 0;
			if (seq_gt(this.snd_nxt, this.snd_max)) {
				this.snd_max = this.snd_nxt;
			}
			if (this.state === ST.ESTABLISHED) {
				this.state = ST.FIN_WAIT_1;
			} else if (this.state === ST.CLOSE_WAIT) {
				this.state = ST.LAST_ACK;
			}
			if (this.timer === null) {
				this.arm(this.rto, "rtx");
			}
			this.send_seg(FIN | ACK, seq, null, false);
		}
		if (this.snd_una !== this.snd_max && this.timer === null && this.state !== ST.CLOSED) {
			this.arm(this.rto, "rtx");
		}
	}

	retransmit_head() {
		const buffered = this.s_end - this.s_start;
		this.stack.stats.tcp_retransmits++;
		this.rtt_seq = null;
		if (buffered > 0) {
			const len = Math.min(this.mss, buffered, Math.max(1, this.snd_wnd));
			this.send_seg(ACK, this.snd_una, this.sb.subarray(this.s_start, this.s_start + len), false);
		} else if (this.fin_seq !== null && this.snd_una === this.fin_seq) {
			this.send_seg(FIN | ACK, this.snd_una, null, false);
		}
	}

	on_timer(kind) {
		const s = this.stack;
		const o = s.opts;
		if (kind === "time_wait") {
			this.destroy("closed");
			return;
		}
		if (kind === "linger") {
			s.stats.tcp_timeouts++;
			this.destroy("timeout");
			return;
		}
		if (this.state === ST.SYN_SENT || this.state === ST.SYN_RCVD) {
			const limit = this.state === ST.SYN_SENT ? o.syn_retries : 3;
			if (++this.retries > limit) {
				s.stats.tcp_timeouts++;
				this.destroy("timeout");
				return;
			}
			this.rto = Math.min(this.rto * 2, o.rto_max_ms);
			s.stats.tcp_retransmits++;
			this.send_seg(this.state === ST.SYN_SENT ? SYN : SYN | ACK, this.iss, null, true);
			this.arm(this.rto, "rtx");
			return;
		}
		if (this.snd_una === this.snd_max) {
			return;
		}
		if (this.snd_wnd !== 0 && ++this.retries > o.max_retries) {
			s.stats.tcp_timeouts++;
			this.send_seg(RST | ACK, this.snd_nxt, null, false);
			this.destroy("timeout");
			return;
		}
		const flight = (this.snd_max - this.snd_una) >>> 0;
		this.ssthresh = Math.max(flight >> 1, 2 * this.mss);
		this.cwnd = this.mss;
		this.recovery = false;
		this.dupacks = 0;
		this.rto = Math.min(this.rto * 2, this.snd_wnd === 0 ? 5000 : o.rto_max_ms);
		this.rtt_seq = null;
		this.snd_nxt = this.snd_una;
		this.fin_sent = false;
		s.stats.tcp_retransmits++;
		this.output();
	}

	seg_acceptable(seq, slen) {
		const wnd = this.stack.opts.rcv_wnd;
		const end_w = (this.rcv_nxt + wnd) >>> 0;
		if (slen === 0) {
			return seq_le(this.rcv_nxt, seq) && seq_lt(seq, end_w) || seq === this.rcv_nxt;
		}
		const last = (seq + slen - 1) >>> 0;
		return (seq_le(this.rcv_nxt, seq) && seq_lt(seq, end_w)) || (seq_le(this.rcv_nxt, last) && seq_lt(last, end_w));
	}

	send_ack() {
		this.send_seg(ACK, this.snd_max, null, false);
	}

	input(seg) {
		const s = this.stack;
		if (this.state === ST.SYN_SENT) {
			this.input_syn_sent(seg);
			return;
		}
		const flags = seg.flags;
		if (this.state === ST.TIME_WAIT) {
			if (!(flags & RST)) {
				this.send_ack();
				this.arm(s.opts.time_wait_ms, "time_wait");
			}
			return;
		}
		const slen = seg.data.length + (flags & SYN ? 1 : 0) + (flags & FIN ? 1 : 0);
		if (!this.seg_acceptable(seg.seq, slen)) {
			s.stats.tcp_unacceptable++;
			if (!(flags & RST)) {
				this.send_ack();
			}
			return;
		}
		if (flags & RST) {
			s.stats.tcp_resets_rx++;
			this.destroy("reset");
			return;
		}
		if (flags & SYN) {
			if (this.state === ST.SYN_RCVD && seg.seq === this.irs) {
				this.send_seg(SYN | ACK, this.iss, null, true);
			} else {
				this.send_ack();
			}
			return;
		}
		if (!(flags & ACK)) {
			return;
		}
		if (this.state === ST.SYN_RCVD) {
			if (seq_lt(this.snd_una, seg.ack) && seq_le(seg.ack, this.snd_nxt)) {
				this.snd_una = seg.ack;
				this.snd_wnd = seg.window;
				this.snd_wl1 = seg.seq;
				this.snd_wl2 = seg.ack;
				if (this.retries === 0) {
					this.rtt_sample(Math.max(0, s.now() - this.rtt_time));
				}
				this.established();
				if (this.state === ST.CLOSED) {
					return;
				}
			} else {
				s.stats.tcp_no_conn++;
				this.send_seg(RST, seg.ack, null, false);
				return;
			}
		} else if (!this.process_ack(seg)) {
			return;
		}
		const st = this.state;
		if (st !== ST.ESTABLISHED && st !== ST.FIN_WAIT_1 && st !== ST.FIN_WAIT_2) {
			return;
		}
		if (seg.data.length || (flags & FIN)) {
			this.rx_data(seg.seq, seg.data, !!(flags & FIN));
		}
	}

	input_syn_sent(seg) {
		const flags = seg.flags;
		if (flags & ACK) {
			if (seq_le(seg.ack, this.iss) || seq_gt(seg.ack, this.snd_nxt)) {
				if (!(flags & RST)) {
					this.send_seg(RST, seg.ack, null, false);
				}
				return;
			}
		}
		if (flags & RST) {
			if (flags & ACK) {
				this.stack.stats.tcp_resets_rx++;
				this.destroy("refused");
			}
			return;
		}
		if (!(flags & SYN)) {
			return;
		}
		this.irs = seg.seq;
		this.rcv_nxt = (seg.seq + 1) >>> 0;
		this.mss = Math.min(seg.mss || 536, this.stack.mss);
		this.cwnd = this.stack.opts.init_cwnd_segments * this.mss;
		this.snd_wnd = seg.window;
		if (flags & ACK) {
			this.snd_una = seg.ack;
			this.snd_wl1 = seg.seq;
			this.snd_wl2 = seg.ack;
			if (this.retries === 0) {
				this.rtt_sample(Math.max(0, this.stack.now() - this.rtt_time));
			}
			this.send_ack();
			this.established();
		} else {
			this.state = ST.SYN_RCVD;
			this.send_seg(SYN | ACK, this.iss, null, true);
		}
	}

	process_ack(seg) {
		const s = this.stack;
		const ack = seg.ack;
		if (seq_gt(ack, this.snd_max)) {
			this.send_ack();
			return false;
		}
		if (seq_lt(ack, this.snd_una)) {
			return true;
		}
		const update_window = () => {
			if (seq_lt(this.snd_wl1, seg.seq) || (this.snd_wl1 === seg.seq && seq_le(this.snd_wl2, ack))) {
				this.snd_wnd = seg.window;
				this.snd_wl1 = seg.seq;
				this.snd_wl2 = ack;
			}
		};
		if (ack === this.snd_una) {
			const pure = seg.data.length === 0 && !(seg.flags & FIN) && this.snd_una !== this.snd_max && seg.window === this.snd_wnd;
			if (pure) {
				s.stats.tcp_dup_acks++;
				this.dupacks++;
				if (this.dupacks === 3 && !this.recovery) {
					const flight = (this.snd_max - this.snd_una) >>> 0;
					this.ssthresh = Math.max(flight >> 1, 2 * this.mss);
					this.recovery = true;
					this.recover = this.snd_max;
					s.stats.tcp_fast_retransmits++;
					this.retransmit_head();
					this.cwnd = this.ssthresh + 3 * this.mss;
				} else if (this.dupacks > 3 && this.recovery) {
					this.cwnd += this.mss;
					this.output();
				}
			} else {
				const before = this.snd_wnd;
				update_window();
				if (this.snd_wnd > before) {
					this.output();
				}
			}
			return true;
		}
		const n = (ack - this.snd_una) >>> 0;
		const fin_acked = this.fin_seq !== null && seq_gt(ack, this.fin_seq);
		const bytes = Math.min(fin_acked ? n - 1 : n, this.s_end - this.s_start);
		this.s_start += bytes;
		if (this.s_start === this.s_end) {
			this.s_start = 0;
			this.s_end = 0;
		}
		this.snd_una = ack;
		if (seq_lt(this.snd_nxt, ack)) {
			this.snd_nxt = ack;
		}
		this.retries = 0;
		this.dupacks = this.recovery ? this.dupacks : 0;
		if (this.rtt_seq !== null && seq_ge(ack, this.rtt_seq)) {
			this.rtt_sample(Math.max(0, s.now() - this.rtt_time));
			this.rtt_seq = null;
		} else {
			this.rto = this.base_rto();
		}
		update_window();
		if (this.recovery) {
			if (seq_ge(ack, this.recover)) {
				this.recovery = false;
				this.dupacks = 0;
				this.cwnd = this.ssthresh;
			} else {
				this.retransmit_head();
				this.cwnd = Math.max(this.mss, this.cwnd - bytes + this.mss);
			}
		} else if (this.cwnd < this.ssthresh) {
			this.cwnd += Math.min(bytes, this.mss);
		} else {
			this.cwnd += Math.max(1, Math.floor(this.mss * this.mss / this.cwnd));
		}
		if (this.snd_una === this.snd_max) {
			this.disarm();
		} else {
			this.arm(this.rto, "rtx");
		}
		if (fin_acked) {
			this.fin_acked();
		}
		this.output();
		if (this.drain_cb && this.buffered() < s.opts.high_water / 2) {
			const fn = this.drain_cb;
			this.drain_cb = null;
			s.guard(fn);
		}
		return true;
	}

	fin_acked() {
		this.disarm();
		if (this.state === ST.FIN_WAIT_1) {
			this.state = ST.FIN_WAIT_2;
			this.arm(this.stack.opts.fin_wait2_ms, "linger");
		} else if (this.state === ST.CLOSING) {
			this.enter_time_wait();
		} else if (this.state === ST.LAST_ACK) {
			this.destroy("closed");
		}
	}

	enter_time_wait() {
		this.state = ST.TIME_WAIT;
		this.arm(this.stack.opts.time_wait_ms, "time_wait");
		this.notify_close("closed");
	}

	deliver(d) {
		this.stats.rx_bytes += d.length;
		if (this.data_cb) {
			this.stack.guard(this.data_cb, d);
		} else {
			this.rx_queue.push(d);
		}
	}

	rx_data(seq, data, fin) {
		const s = this.stack;
		let start = seq;
		let d = data;
		if (seq_lt(start, this.rcv_nxt)) {
			const skip = (this.rcv_nxt - start) >>> 0;
			if (skip >= d.length) {
				if (d.length) {
					s.stats.tcp_dup_data++;
				}
				d = d.subarray(d.length);
			} else {
				d = d.subarray(skip);
			}
			start = this.rcv_nxt;
		}
		const wnd_end = (this.rcv_nxt + s.opts.rcv_wnd) >>> 0;
		if (seq_gt((start + d.length) >>> 0, wnd_end)) {
			d = d.subarray(0, (wnd_end - start) >>> 0);
			fin = false;
		}
		if (start === this.rcv_nxt) {
			if (d.length) {
				this.deliver(d.slice());
				this.rcv_nxt = (this.rcv_nxt + d.length) >>> 0;
			}
			if (fin && ((start + d.length) >>> 0) === this.rcv_nxt) {
				this.got_fin();
			}
			this.drain_ooo();
		} else if (d.length || fin) {
			s.stats.tcp_ooo++;
			this.store_ooo(start, d.slice(), fin);
		}
		if (this.state !== ST.CLOSED) {
			this.send_ack();
		}
	}

	store_ooo(seq, data, fin) {
		if (this.ooo.length >= this.stack.opts.ooo_max) {
			return;
		}
		let i = 0;
		while (i < this.ooo.length && seq_lt(this.ooo[i].seq, seq)) {
			i++;
		}
		if (i < this.ooo.length && this.ooo[i].seq === seq && this.ooo[i].data.length >= data.length) {
			return;
		}
		this.ooo.splice(i, 0, { seq, data, fin });
	}

	drain_ooo() {
		while (this.ooo.length && seq_le(this.ooo[0].seq, this.rcv_nxt) && this.state !== ST.CLOSED) {
			const e = this.ooo.shift();
			const skip = (this.rcv_nxt - e.seq) >>> 0;
			if (skip < e.data.length) {
				const d = e.data.subarray(skip);
				this.deliver(d);
				this.rcv_nxt = (this.rcv_nxt + d.length) >>> 0;
			}
			if (e.fin && ((e.seq + e.data.length) >>> 0) === this.rcv_nxt) {
				this.got_fin();
			}
		}
	}

	got_fin() {
		if (this.state !== ST.ESTABLISHED && this.state !== ST.FIN_WAIT_1 && this.state !== ST.FIN_WAIT_2) {
			return;
		}
		this.rcv_nxt = (this.rcv_nxt + 1) >>> 0;
		if (this.state === ST.ESTABLISHED) {
			this.state = ST.CLOSE_WAIT;
		} else if (this.state === ST.FIN_WAIT_1) {
			this.state = ST.CLOSING;
		} else {
			this.send_ack();
			this.state = ST.TIME_WAIT;
			this.arm(this.stack.opts.time_wait_ms, "time_wait");
			this.notify_close("fin");
			return;
		}
		this.notify_close("fin");
	}
}

export { TcpConn };
