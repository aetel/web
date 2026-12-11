export const DHCP_MAGIC = 0x63825363;
export const DHCP_TYPE = { DISCOVER: 1, OFFER: 2, REQUEST: 3, DECLINE: 4, ACK: 5, NAK: 6, RELEASE: 7, INFORM: 8 };
export const OPT = {
	NETMASK: 1, ROUTER: 3, DNS: 6, HOSTNAME: 12, DOMAIN: 15, BROADCAST: 28, NTP: 42,
	REQUESTED_IP: 50, LEASE: 51, TYPE: 53, SERVER_ID: 54, PARAM_LIST: 55, MESSAGE: 56,
	T1: 58, T2: 59, CLIENT_ID: 61, END: 255,
};

const BOOTP_MIN = 300;
const FIXED = 240;

function u32(buf, o) {
	return ((buf[o] << 24) | (buf[o + 1] << 16) | (buf[o + 2] << 8) | buf[o + 3]) >>> 0;
}

function put32(buf, o, v) {
	buf[o] = v >>> 24;
	buf[o + 1] = (v >>> 16) & 255;
	buf[o + 2] = (v >>> 8) & 255;
	buf[o + 3] = v & 255;
}

export function ip_bytes(n) {
	const b = new Uint8Array(4);
	put32(b, 0, n >>> 0);
	return b;
}

export function u32_bytes(n) {
	return ip_bytes(n);
}

export function parse_dhcp(buf) {
	if (!(buf instanceof Uint8Array) || buf.length < FIXED + 1 || buf.length > 1500) {
		return null;
	}
	if (u32(buf, 236) !== DHCP_MAGIC) {
		return null;
	}
	const options = new Map();
	let i = FIXED;
	let ended = false;
	while (i < buf.length) {
		const code = buf[i];
		if (code === 0) {
			i++;
			continue;
		}
		if (code === 255) {
			ended = true;
			break;
		}
		if (i + 1 >= buf.length) {
			return null;
		}
		const len = buf[i + 1];
		if (i + 2 + len > buf.length) {
			return null;
		}
		if (!options.has(code)) {
			options.set(code, buf.slice(i + 2, i + 2 + len));
		}
		i += 2 + len;
	}
	if (!ended) {
		return null;
	}
	const type = options.get(OPT.TYPE);
	return {
		op: buf[0], htype: buf[1], hlen: buf[2], hops: buf[3],
		xid: u32(buf, 4), secs: (buf[8] << 8) | buf[9], flags: (buf[10] << 8) | buf[11],
		ciaddr: u32(buf, 12), yiaddr: u32(buf, 16), siaddr: u32(buf, 20), giaddr: u32(buf, 24),
		chaddr: buf.slice(28, 34),
		options,
		type: type && type.length === 1 ? type[0] : 0,
	};
}

export function option_ip(msg, code) {
	const v = msg.options.get(code);
	return v && v.length === 4 ? u32(v, 0) : null;
}

export function option_ips(msg, code) {
	const v = msg.options.get(code);
	if (!v || v.length < 4) {
		return [];
	}
	const out = [];
	for (let i = 0; i + 4 <= v.length; i += 4) {
		out.push(u32(v, i));
	}
	return out;
}

export function option_u32(msg, code) {
	return option_ip(msg, code);
}

export function build_dhcp(m) {
	const options = m.options || [];
	let size = FIXED + 1;
	for (const [, v] of options) {
		size += 2 + v.length;
	}
	const buf = new Uint8Array(Math.max(size, BOOTP_MIN));
	buf[0] = m.op;
	buf[1] = 1;
	buf[2] = 6;
	put32(buf, 4, m.xid >>> 0);
	buf[8] = (m.secs || 0) >> 8;
	buf[9] = (m.secs || 0) & 255;
	buf[10] = (m.flags || 0) >> 8;
	buf[11] = (m.flags || 0) & 255;
	put32(buf, 12, m.ciaddr || 0);
	put32(buf, 16, m.yiaddr || 0);
	put32(buf, 20, m.siaddr || 0);
	put32(buf, 24, m.giaddr || 0);
	buf.set(m.chaddr.subarray(0, 6), 28);
	put32(buf, 236, DHCP_MAGIC);
	let i = FIXED;
	for (const [code, v] of options) {
		buf[i++] = code;
		buf[i++] = v.length;
		buf.set(v, i);
		i += v.length;
	}
	buf[i] = OPT.END;
	return buf;
}

function mac_text(mac) {
	return Array.from(mac, b => b.toString(16).padStart(2, "0")).join(":");
}

export class DhcpServer {
	constructor(options) {
		this.server_ip = options.server_ip >>> 0;
		this.netmask = options.netmask >>> 0;
		this.network = (this.server_ip & this.netmask) >>> 0;
		this.broadcast = (this.network | (~this.netmask >>> 0)) >>> 0;
		this.router = options.router === undefined ? this.server_ip : options.router;
		this.dns = options.dns || [this.server_ip];
		this.ntp = options.ntp || [];
		this.domain = options.domain || null;
		this.pool_start = options.pool_start >>> 0;
		this.pool_end = options.pool_end >>> 0;
		this.lease_s = options.lease_s ?? 28800;
		this.now = options.now || Date.now;
		this.offer_ttl_ms = options.offer_ttl_ms ?? 60000;
		this.decline_ms = options.decline_ms ?? 600000;
		this.broadcast_replies = options.broadcast_replies !== false;
		this.stats = options.stats || {};
		this.by_mac = new Map();
		this.by_ip = new Map();
		this.declined = new Map();
		this.history = new Map();
	}

	count(name) {
		this.stats[name] = (this.stats[name] || 0) + 1;
	}

	in_pool(ip) {
		return ip >= this.pool_start && ip <= this.pool_end && ip > this.network && ip < this.broadcast && ip !== this.server_ip;
	}

	in_network(ip) {
		return ((ip & this.netmask) >>> 0) === this.network;
	}

	purge(ip) {
		const lease = this.by_ip.get(ip);
		if (lease && lease.expires <= this.now()) {
			this.by_ip.delete(ip);
			if (this.by_mac.get(lease.mac) === lease) {
				this.by_mac.delete(lease.mac);
			}
		}
	}

	is_free(ip, mac) {
		if (!this.in_pool(ip)) {
			return false;
		}
		const t = this.now();
		const until = this.declined.get(ip);
		if (until !== undefined) {
			if (until > t) {
				return false;
			}
			this.declined.delete(ip);
		}
		this.purge(ip);
		const lease = this.by_ip.get(ip);
		return !lease || lease.mac === mac;
	}

	pick(mac, wanted) {
		const own = this.by_mac.get(mac);
		if (own) {
			this.purge(own.ip);
			if (this.by_mac.get(mac) === own && this.is_free(own.ip, mac)) {
				return own.ip;
			}
		}
		if (wanted !== null && this.is_free(wanted, mac)) {
			return wanted;
		}
		const last = this.history.get(mac);
		if (last !== undefined && this.is_free(last, mac)) {
			return last;
		}
		for (let ip = this.pool_start; ip <= this.pool_end; ip++) {
			if (this.is_free(ip, mac)) {
				return ip;
			}
		}
		return null;
	}

	assign(mac, ip, state, ttl_ms) {
		const old = this.by_mac.get(mac);
		if (old && old.ip !== ip) {
			this.by_ip.delete(old.ip);
		}
		const lease = { mac, ip, state, expires: this.now() + ttl_ms };
		this.by_mac.set(mac, lease);
		this.by_ip.set(ip, lease);
		if (state === "bound") {
			this.history.set(mac, ip);
		}
		return lease;
	}

	drop(mac) {
		const lease = this.by_mac.get(mac);
		if (lease) {
			this.by_mac.delete(mac);
			if (this.by_ip.get(lease.ip) === lease) {
				this.by_ip.delete(lease.ip);
			}
		}
		return lease;
	}

	leases() {
		const t = this.now();
		const out = [];
		for (const l of this.by_mac.values()) {
			if (l.expires > t) {
				out.push({ mac: l.mac, ip: l.ip, state: l.state, expires_in_ms: l.expires - t });
			}
		}
		return out;
	}

	config_options(type, lease_s) {
		const o = [[OPT.TYPE, Uint8Array.of(type)], [OPT.SERVER_ID, ip_bytes(this.server_ip)]];
		if (lease_s !== null) {
			o.push([OPT.LEASE, u32_bytes(lease_s)], [OPT.T1, u32_bytes(Math.floor(lease_s / 2))], [OPT.T2, u32_bytes(Math.floor(lease_s * 7 / 8))]);
		}
		o.push([OPT.NETMASK, ip_bytes(this.netmask)]);
		if (this.router !== null) {
			o.push([OPT.ROUTER, ip_bytes(this.router)]);
		}
		if (this.dns.length) {
			const b = new Uint8Array(this.dns.length * 4);
			this.dns.forEach((d, i) => put32(b, i * 4, d));
			o.push([OPT.DNS, b]);
		}
		if (this.domain) {
			o.push([OPT.DOMAIN, new TextEncoder().encode(this.domain)]);
		}
		o.push([OPT.BROADCAST, ip_bytes(this.broadcast)]);
		if (this.ntp.length) {
			const b = new Uint8Array(this.ntp.length * 4);
			this.ntp.forEach((d, i) => put32(b, i * 4, d));
			o.push([OPT.NTP, b]);
		}
		return o;
	}

	reply(msg, type, yiaddr, lease_s) {
		const m = {
			op: 2, xid: msg.xid, secs: 0, flags: msg.flags, ciaddr: 0,
			yiaddr, siaddr: 0, giaddr: msg.giaddr, chaddr: msg.chaddr,
			options: this.config_options(type, lease_s),
		};
		let dst_ip;
		const dst_mac = msg.chaddr;
		if (type === DHCP_TYPE.NAK) {
			dst_ip = 0xffffffff;
		} else if (msg.ciaddr) {
			dst_ip = msg.ciaddr;
		} else if (this.broadcast_replies || (msg.flags & 0x8000)) {
			dst_ip = 0xffffffff;
		} else {
			dst_ip = yiaddr;
		}
		return { payload: build_dhcp(m), dst_ip, dst_mac };
	}

	nak(msg, text) {
		this.count("dhcp_nak");
		const r = this.reply(msg, DHCP_TYPE.NAK, 0, null);
		const m = parse_dhcp(r.payload);
		const options = [[OPT.TYPE, Uint8Array.of(DHCP_TYPE.NAK)], [OPT.SERVER_ID, ip_bytes(this.server_ip)], [OPT.MESSAGE, new TextEncoder().encode(text)]];
		r.payload = build_dhcp({ ...m, options, flags: msg.flags, chaddr: msg.chaddr });
		return r;
	}

	handle(msg) {
		if (!msg || msg.op !== 1 || msg.htype !== 1 || msg.hlen !== 6) {
			this.count("dhcp_invalid");
			return null;
		}
		const mac = mac_text(msg.chaddr);
		switch (msg.type) {
			case DHCP_TYPE.DISCOVER:
				return this.on_discover(msg, mac);
			case DHCP_TYPE.REQUEST:
				return this.on_request(msg, mac);
			case DHCP_TYPE.DECLINE: {
				const ip = option_ip(msg, OPT.REQUESTED_IP);
				const lease = this.by_mac.get(mac);
				if (ip !== null && (!lease || lease.ip === ip) && this.in_pool(ip)) {
					this.declined.set(ip, this.now() + this.decline_ms);
					this.drop(mac);
					this.count("dhcp_declined");
				}
				return null;
			}
			case DHCP_TYPE.RELEASE: {
				const lease = this.by_mac.get(mac);
				if (lease && lease.ip === msg.ciaddr) {
					this.drop(mac);
					this.count("dhcp_released");
				}
				return null;
			}
			case DHCP_TYPE.INFORM:
				this.count("dhcp_inform");
				return this.reply(msg, DHCP_TYPE.ACK, 0, null);
			default:
				this.count("dhcp_ignored");
				return null;
		}
	}

	on_discover(msg, mac) {
		this.count("dhcp_discover");
		const ip = this.pick(mac, option_ip(msg, OPT.REQUESTED_IP));
		if (ip === null) {
			this.count("dhcp_pool_exhausted");
			return null;
		}
		this.assign(mac, ip, "offered", this.offer_ttl_ms);
		this.count("dhcp_offer");
		return this.reply(msg, DHCP_TYPE.OFFER, ip, this.lease_s);
	}

	on_request(msg, mac) {
		this.count("dhcp_request");
		const server = option_ip(msg, OPT.SERVER_ID);
		const wanted = option_ip(msg, OPT.REQUESTED_IP);
		if (server !== null && server !== this.server_ip) {
			const lease = this.by_mac.get(mac);
			if (lease && lease.state === "offered") {
				this.drop(mac);
			}
			this.count("dhcp_other_server");
			return null;
		}
		const ip = server !== null || wanted !== null ? wanted : msg.ciaddr;
		if (!ip) {
			this.count("dhcp_invalid");
			return null;
		}
		if (!this.in_network(ip)) {
			return this.nak(msg, "wrong network");
		}
		if (!this.is_free(ip, mac)) {
			return this.nak(msg, "address not available");
		}
		this.assign(mac, ip, "bound", this.lease_s * 1000);
		this.count("dhcp_ack");
		return this.reply(msg, DHCP_TYPE.ACK, ip, this.lease_s);
	}
}
