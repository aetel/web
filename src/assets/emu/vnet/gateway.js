import { NetStack } from "./netstack.js";
import { DhcpServer, parse_dhcp } from "./dhcp.js";
import { parse_query, build_response, DNS_TYPE, DNS_RCODE, is_ipv4 } from "./dns.js";
import { ip_to_int, int_to_ip, parse_cidr } from "./topology.js";

const NTP_EPOCH_OFFSET = 2208988800;
const HOP_BY_HOP = new Set(["connection", "keep-alive", "proxy-connection", "te", "trailer", "transfer-encoding", "upgrade"]);
const REASONS = {
	100: "Continue", 200: "OK", 201: "Created", 202: "Accepted", 204: "No Content", 206: "Partial Content",
	301: "Moved Permanently", 302: "Found", 303: "See Other", 304: "Not Modified", 307: "Temporary Redirect", 308: "Permanent Redirect",
	400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 405: "Method Not Allowed",
	408: "Request Timeout", 413: "Payload Too Large", 431: "Request Header Fields Too Large",
	500: "Internal Server Error", 501: "Not Implemented", 502: "Bad Gateway", 503: "Service Unavailable", 504: "Gateway Timeout",
};
const latin1 = new TextDecoder("latin1");
const encoder = new TextEncoder();

function find_header_end(buf) {
	for (let i = 3; i < buf.length; i++) {
		if (buf[i] === 10 && buf[i - 1] === 13 && buf[i - 2] === 10 && buf[i - 3] === 13) {
			return i + 1;
		}
	}
	return -1;
}

function concat(a, b) {
	if (!a.length) {
		return b;
	}
	const out = new Uint8Array(a.length + b.length);
	out.set(a);
	out.set(b, a.length);
	return out;
}

function clean(value) {
	return String(value).replace(/[\r\n\0]/g, " ");
}

export function header_value(headers, name) {
	for (const [k, v] of headers) {
		if (k.toLowerCase() === name) {
			return v;
		}
	}
	return null;
}

// Incremental parser for requests of a keep-alive connection. push() returns
// completed requests; a protocol problem comes back as { error: { status, text } }.
export class HttpRequestParser {
	constructor(options = {}) {
		this.max_header = options.max_header ?? 16384;
		this.max_body = options.max_body ?? 4194304;
		this.buf = new Uint8Array(0);
		this.head = null;
		this.on_continue = options.on_continue || null;
		this.failed = false;
	}

	push(chunk) {
		const out = [];
		if (this.failed) {
			return out;
		}
		this.buf = concat(this.buf, chunk);
		for (;;) {
			const r = this.next();
			if (!r) {
				break;
			}
			out.push(r);
			if (r.error) {
				this.failed = true;
				break;
			}
		}
		return out;
	}

	next() {
		if (!this.head) {
			const end = find_header_end(this.buf);
			if (end < 0) {
				if (this.buf.length > this.max_header) {
					return { error: { status: 431, text: "headers too large" } };
				}
				return null;
			}
			if (end > this.max_header) {
				return { error: { status: 431, text: "headers too large" } };
			}
			const lines = latin1.decode(this.buf.subarray(0, end - 4)).split("\r\n");
			const m = /^([A-Za-z]+) (\S+) HTTP\/(1\.[01])$/.exec(lines[0]);
			if (!m) {
				return { error: { status: 400, text: "bad request line" } };
			}
			const headers = [];
			for (const line of lines.slice(1)) {
				const i = line.indexOf(":");
				if (i <= 0 || /\s/.test(line.slice(0, i))) {
					return { error: { status: 400, text: "bad header" } };
				}
				headers.push([line.slice(0, i), line.slice(i + 1).trim()]);
			}
			const te = (header_value(headers, "transfer-encoding") || "").toLowerCase();
			const cl = header_value(headers, "content-length");
			let mode = "none";
			let length = 0;
			if (te) {
				if (te !== "chunked") {
					return { error: { status: 501, text: "unsupported transfer-encoding" } };
				}
				mode = "chunked";
			} else if (cl !== null) {
				if (!/^\d{1,10}$/.test(cl)) {
					return { error: { status: 400, text: "bad content-length" } };
				}
				length = Number(cl);
				if (length > this.max_body) {
					return { error: { status: 413, text: "body too large" } };
				}
				mode = "length";
			}
			this.head = { method: m[1].toUpperCase(), target: m[2], version: m[3], headers, mode, length, body: [], size: 0, continued: false };
			this.buf = this.buf.slice(end);
		}
		const h = this.head;
		if (h.mode !== "none" && !h.continued && /100-continue/i.test(header_value(h.headers, "expect") || "")) {
			h.continued = true;
			if (this.on_continue) {
				this.on_continue();
			}
		}
		if (h.mode === "length") {
			if (this.buf.length < h.length) {
				return null;
			}
			h.body = [this.buf.slice(0, h.length)];
			this.buf = this.buf.slice(h.length);
		} else if (h.mode === "chunked") {
			const r = this.chunked(h);
			if (r !== true) {
				return r;
			}
		}
		this.head = null;
		let body = null;
		if (h.mode !== "none") {
			body = new Uint8Array(h.mode === "length" ? h.length : h.size);
			let o = 0;
			for (const part of h.body) {
				body.set(part, o);
				o += part.length;
			}
		}
		return { method: h.method, target: h.target, version: h.version, headers: h.headers, body };
	}

	chunked(h) {
		for (;;) {
			let nl = -1;
			for (let i = 0; i + 1 < this.buf.length && i < 64; i++) {
				if (this.buf[i] === 13 && this.buf[i + 1] === 10) {
					nl = i;
					break;
				}
			}
			if (nl < 0) {
				return this.buf.length >= 64 ? { error: { status: 400, text: "bad chunk" } } : null;
			}
			const size_text = latin1.decode(this.buf.subarray(0, nl)).split(";")[0].trim();
			if (!/^[0-9a-fA-F]{1,8}$/.test(size_text)) {
				return { error: { status: 400, text: "bad chunk size" } };
			}
			const size = parseInt(size_text, 16);
			if (size === 0) {
				const end = find_header_end(concat(Uint8Array.of(13, 10), this.buf.subarray(nl + 2)));
				if (end < 0) {
					return this.buf.length > this.max_header ? { error: { status: 400, text: "bad trailer" } } : null;
				}
				this.buf = this.buf.slice(nl + 2 + end - 2);
				return true;
			}
			if (h.size + size > this.max_body) {
				return { error: { status: 413, text: "body too large" } };
			}
			if (this.buf.length < nl + 2 + size + 2) {
				return null;
			}
			h.body.push(this.buf.slice(nl + 2, nl + 2 + size));
			h.size += size;
			this.buf = this.buf.slice(nl + 2 + size + 2);
		}
	}
}

export function serialize_response(res, request_method, close) {
	const status = res.status >= 100 && res.status <= 599 ? res.status : 502;
	const body = res.body instanceof Uint8Array ? res.body : new Uint8Array(0);
	const lines = ["HTTP/1.1 " + status + " " + (REASONS[status] || "Status")];
	let upstream_length = null;
	for (const [k, v] of res.headers || []) {
		const name = clean(k).toLowerCase();
		if (name === "content-length") {
			upstream_length = clean(v);
		}
		if (HOP_BY_HOP.has(name) || name === "content-length" || !/^[!#$%&'*+.^_`|~0-9a-z-]+$/.test(name)) {
			continue;
		}
		lines.push(clean(k) + ": " + clean(v));
	}
	const bodyless = status === 204 || status === 304 || (status >= 100 && status < 200);
	const head = request_method === "HEAD";
	if (!bodyless) {
		lines.push("Content-Length: " + (head && upstream_length !== null && /^\d+$/.test(upstream_length) ? upstream_length : body.length));
	}
	lines.push("Connection: " + (close ? "close" : "keep-alive"));
	const head_bytes = encoder.encode(lines.join("\r\n") + "\r\n\r\n");
	if (bodyless || head) {
		return head_bytes;
	}
	const out = new Uint8Array(head_bytes.length + body.length);
	out.set(head_bytes);
	out.set(body, head_bytes.length);
	return out;
}

function ntp_timestamp(ms) {
	const secs = Math.floor(ms / 1000) + NTP_EPOCH_OFFSET;
	const frac = Math.floor((ms % 1000) / 1000 * 4294967296);
	return [secs >>> 0, frac >>> 0];
}

export function build_ntp_reply(request, rx_ms, tx_ms) {
	const out = new Uint8Array(48);
	const dv = new DataView(out.buffer);
	const version = Math.min(4, Math.max(1, (request[0] >> 3) & 7)) || 3;
	out[0] = (version << 3) | 4;
	out[1] = 1;
	out[2] = request[2] >= 4 && request[2] <= 17 ? request[2] : 6;
	out[3] = 0xec;
	dv.setUint32(8, 0x00000100);
	out.set(encoder.encode("LOCL"), 12);
	const [rs, rf] = ntp_timestamp(rx_ms);
	dv.setUint32(16, rs);
	dv.setUint32(20, rf);
	out.set(request.subarray(40, 48), 24);
	dv.setUint32(32, rs);
	dv.setUint32(36, rf);
	const [ts, tf] = ntp_timestamp(tx_ms);
	dv.setUint32(40, ts);
	dv.setUint32(44, tf);
	return out;
}

export class Gateway extends NetStack {
	constructor(options = {}) {
		const ip = options.ip;
		if (ip_to_int(ip) === null) {
			throw new Error("gateway needs a valid ip");
		}
		let netmask = options.netmask;
		if (!netmask) {
			const cidr = parse_cidr(options.subnet || ip + "/24");
			if (!cidr) {
				throw new Error("invalid subnet " + options.subnet);
			}
			netmask = int_to_ip((0xffffffff << (32 - cidr.prefix)) >>> 0);
		}
		super({ ...options, name: options.name || "gateway", kind: "gateway", ip, netmask, gateway_ip: null, dns_ip: null });
		this.config = {
			dns: options.dns === "doh" ? "doh" : "static",
			ntp: !!options.ntp,
			vnet_local_ip: options.vnet_local_ip || ip,
			dns_timeout_ms: options.dns_timeout_ms ?? 5000,
			dns_pending_max: options.dns_pending_max ?? 32,
			nat_connect_timeout_ms: options.nat_connect_timeout_ms ?? 10000,
			nat_udp_idle_ms: options.nat_udp_idle_ms ?? 60000,
			nat_max_tcp: options.nat_max_tcp ?? 256,
			nat_max_udp: options.nat_max_udp ?? 256,
			http_idle_ms: options.http_idle_ms ?? 60000,
			http_max_body: options.http_max_body ?? 4194304,
			http_max_header: options.http_max_header ?? 16384,
		};
		this.uplink = options.uplink || null;
		this.hosts = new Map();
		for (const [name, addr] of Object.entries(options.hosts || {})) {
			this.add_host(name, addr);
		}
		this.dns_cache = new Map();
		this.dns_pending = 0;
		this.udp_flows = new Map();
		this.nat_tcp_active = 0;
		Object.assign(this.stats, {
			dhcp_invalid: 0, dhcp_discover: 0, dhcp_offer: 0, dhcp_request: 0, dhcp_ack: 0, dhcp_nak: 0,
			dhcp_pool_exhausted: 0, dhcp_released: 0, dhcp_declined: 0, dhcp_inform: 0, dhcp_other_server: 0, dhcp_ignored: 0,
			dns_queries: 0, dns_answered: 0, dns_nxdomain: 0, dns_invalid: 0, dns_servfail: 0, dns_doh_lookups: 0, dns_dropped: 0,
			ntp_requests: 0, ntp_invalid: 0,
			nat_tcp_accepted: 0, nat_tcp_rst_no_uplink: 0, nat_tcp_uplink_fail: 0, nat_tcp_limit: 0, nat_bogon: 0,
			nat_udp_flows: 0, nat_udp_unreach: 0, nat_udp_limit: 0, nat_udp_rx: 0,
			http_requests: 0, http_errors: 0, http_bad_request: 0, http_uplink_fail: 0,
		});
		this.dhcp_server = null;
		if (options.dhcp && options.dhcp.start && options.dhcp.end) {
			const start = ip_to_int(options.dhcp.start);
			const end = ip_to_int(options.dhcp.end);
			if (start === null || end === null || end < start) {
				throw new Error("invalid dhcp range");
			}
			this.dhcp_server = new DhcpServer({
				server_ip: this.ip_n, netmask: this.netmask_n, pool_start: start, pool_end: end,
				dns: [this.ip_n], ntp: this.config.ntp ? [this.ip_n] : [], lease_s: options.dhcp.lease_s ?? 28800,
				now: this.now, stats: this.stats, broadcast_replies: options.dhcp.broadcast_replies,
				domain: options.dhcp.domain || null,
			});
			this.listen_udp(67, (info) => this.dhcp_serve(info));
		}
		this.listen_udp(53, (info, reply) => this.dns_serve(info, reply));
		if (this.config.ntp) {
			this.listen_udp(123, (info, reply) => this.ntp_serve(info, reply));
		}
		this.on_foreign_tcp = info => this.nat_tcp(info);
		this.on_foreign_udp = info => this.nat_udp(info);
	}

	add_host(name, ip) {
		if (!is_ipv4(ip)) {
			throw new Error("invalid host address " + ip);
		}
		this.hosts.set(String(name).toLowerCase(), ip);
	}

	remove_host(name) {
		this.hosts.delete(String(name).toLowerCase());
	}

	set_uplink(uplink) {
		this.uplink = uplink || null;
	}

	close() {
		for (const f of [...this.udp_flows.values()]) {
			this.udp_flow_close(f);
		}
		super.close();
	}

	dhcp_serve(info) {
		const msg = parse_dhcp(info.data);
		if (!msg) {
			this.stats.dhcp_invalid++;
			return;
		}
		const r = this.dhcp_server.handle(msg);
		if (!r) {
			return;
		}
		this.send_udp_ex({ src_ip: this.ip_n, src_port: 67, dst_ip: r.dst_ip, dst_port: 68, data: r.payload, dst_mac: r.dst_mac || (r.dst_ip === 0xffffffff ? undefined : info.src_mac) });
	}

	resolve_static(name) {
		const direct = this.hosts.get(name);
		if (direct) {
			return direct;
		}
		if (name === "vnet.local" || name.endsWith(".vnet.local")) {
			return this.config.vnet_local_ip;
		}
		return null;
	}

	dns_serve(info, reply) {
		const q = parse_query(info.data);
		this.stats.dns_queries++;
		if (!q || q.response) {
			this.stats.dns_invalid++;
			return;
		}
		if (q.opcode !== 0) {
			reply(build_response(q, DNS_RCODE.NOTIMP));
			return;
		}
		if (q.qdcount !== 1 || !q.question || q.question.class !== 1) {
			this.stats.dns_invalid++;
			reply(build_response(q, DNS_RCODE.FORMERR));
			return;
		}
		const { name, type } = q.question;
		if (type !== DNS_TYPE.A && type !== DNS_TYPE.ANY) {
			const known = this.resolve_static(name) !== null || is_ipv4(name);
			this.stats.dns_answered++;
			reply(build_response(q, known || this.config.dns === "doh" ? DNS_RCODE.OK : DNS_RCODE.NXDOMAIN));
			return;
		}
		const answer = ips => {
			if (!ips.length) {
				this.stats.dns_nxdomain++;
				reply(build_response(q, DNS_RCODE.NXDOMAIN));
			} else {
				this.stats.dns_answered++;
				reply(build_response(q, DNS_RCODE.OK, ips.slice(0, 8).map(ip => ({ type: DNS_TYPE.A, ip, ttl: 60 }))));
			}
		};
		if (is_ipv4(name)) {
			answer([name]);
			return;
		}
		const fixed = this.resolve_static(name);
		if (fixed) {
			answer([fixed]);
			return;
		}
		if (this.config.dns !== "doh" || !this.uplink || !this.uplink.resolve) {
			if (this.config.dns === "doh") {
				this.stats.dns_servfail++;
				reply(build_response(q, DNS_RCODE.SERVFAIL));
			} else {
				answer([]);
			}
			return;
		}
		const cached = this.dns_cache.get(name);
		if (cached && cached.expires > this.now()) {
			answer(cached.ips);
			return;
		}
		if (this.dns_pending >= this.config.dns_pending_max) {
			this.stats.dns_dropped++;
			return;
		}
		this.dns_pending++;
		this.stats.dns_doh_lookups++;
		let finished = false;
		const finish = fn => {
			if (finished) {
				return;
			}
			finished = true;
			this.dns_pending--;
			this.untimer(timer);
			this.guard(fn);
		};
		const timer = this.timer(() => finish(() => {
			this.stats.dns_servfail++;
			reply(build_response(q, DNS_RCODE.SERVFAIL));
		}), this.config.dns_timeout_ms);
		let p;
		try {
			p = Promise.resolve(this.uplink.resolve(name));
		} catch (e) {
			p = Promise.reject(e);
		}
		p.then(ips => finish(() => {
			const list = Array.isArray(ips) ? ips.filter(is_ipv4) : [];
			if (list.length) {
				if (this.dns_cache.size > 256) {
					this.dns_cache.clear();
				}
				this.dns_cache.set(name, { ips: list, expires: this.now() + 30000 });
			}
			answer(list);
		}), () => finish(() => {
			this.stats.dns_servfail++;
			reply(build_response(q, DNS_RCODE.SERVFAIL));
		}));
	}

	ntp_serve(info, reply) {
		const d = info.data;
		if (d.length < 48 || (d[0] & 7) !== 3) {
			this.stats.ntp_invalid++;
			return;
		}
		this.stats.ntp_requests++;
		const t = this.now();
		reply(build_ntp_reply(d, t, t));
	}

	nat_target_ok(n) {
		const top = n >>> 24;
		if (top === 0 || top === 127 || top >= 224 || n === 0xffffffff || this.on_link_subnet(n)) {
			this.stats.nat_bogon++;
			return false;
		}
		return true;
	}

	nat_tcp(info) {
		if (!this.nat_target_ok(info.dst_n)) {
			info.reject();
			return;
		}
		const up = this.uplink;
		const http_mode = info.dst_port === 80 && up && up.capabilities && up.capabilities.http && typeof up.http === "function";
		const tcp_mode = up && up.capabilities && up.capabilities.tcp && typeof up.tcp_open === "function";
		if (!http_mode && !tcp_mode) {
			this.stats.nat_tcp_rst_no_uplink++;
			info.reject();
			return;
		}
		if (this.nat_tcp_active >= this.config.nat_max_tcp) {
			this.stats.nat_tcp_limit++;
			info.reject();
			return;
		}
		if (http_mode) {
			this.nat_tcp_active++;
			const c = info.accept(conn => this.http_bridge(conn, info));
			if (c) {
				c.on_destroy = () => this.nat_tcp_active--;
			} else {
				this.nat_tcp_active--;
			}
			return;
		}
		this.nat_tcp_active++;
		let open;
		try {
			open = Promise.resolve(up.tcp_open(info.dst_ip, info.dst_port));
		} catch (e) {
			open = Promise.reject(e);
		}
		let settled = false;
		const timer = this.timer(() => {
			if (!settled) {
				settled = true;
				this.nat_tcp_active--;
				this.stats.nat_tcp_uplink_fail++;
				info.reject();
				open.then(d => d && d.close && d.close(), () => {});
			}
		}, this.config.nat_connect_timeout_ms);
		open.then(duplex => {
			if (settled) {
				return;
			}
			settled = true;
			this.untimer(timer);
			const conn = info.accept(c => this.tcp_bridge(c, duplex));
			if (!conn) {
				this.nat_tcp_active--;
				duplex.close();
			} else {
				conn.on_destroy = () => this.nat_tcp_active--;
			}
		}, () => {
			if (settled) {
				return;
			}
			settled = true;
			this.untimer(timer);
			this.nat_tcp_active--;
			this.stats.nat_tcp_uplink_fail++;
			info.reject();
		});
	}

	tcp_bridge(conn, duplex) {
		this.stats.nat_tcp_accepted++;
		conn.on_data(d => {
			this.guard(() => duplex.send(d));
		});
		conn.on_close(info => {
			if (info.reason === "fin") {
				duplex.close();
				conn.close();
			} else {
				duplex.close();
			}
		});
		duplex.on_data(d => {
			conn.send(d);
		});
		duplex.on_close(() => {
			conn.close();
		});
	}

	http_bridge(conn, info) {
		this.stats.nat_tcp_accepted++;
		const cfg = this.config;
		let busy = false;
		let closing = false;
		let idle = null;
		const queue = [];
		const reset_idle = () => {
			this.untimer(idle);
			idle = this.timer(() => conn.close(), cfg.http_idle_ms);
		};
		const send_error = (status, text) => {
			this.stats.http_errors++;
			const body = encoder.encode(text + "\n");
			conn.send(serialize_response({ status, headers: [["content-type", "text/plain"]], body }, "GET", true));
			conn.close();
			closing = true;
		};
		const parser = new HttpRequestParser({
			max_header: cfg.http_max_header, max_body: cfg.http_max_body,
			on_continue: () => conn.send(encoder.encode("HTTP/1.1 100 Continue\r\n\r\n")),
		});
		const run = () => {
			if (busy || closing || !queue.length) {
				return;
			}
			const req = queue.shift();
			busy = true;
			this.http_forward(req, info).then(res => {
				const close = req.version === "1.0" || /close/i.test(header_value(req.headers, "connection") || "") || res.error === true;
				conn.send(serialize_response(res, req.method, close));
				busy = false;
				if (close) {
					closing = true;
					conn.close();
				} else {
					reset_idle();
					run();
				}
			});
		};
		conn.on_data(d => {
			if (closing) {
				return;
			}
			reset_idle();
			for (const r of parser.push(d)) {
				if (r.error) {
					this.stats.http_bad_request++;
					queue.length = 0;
					send_error(r.error.status, r.error.text);
					return;
				}
				queue.push(r);
			}
			run();
		});
		conn.on_close(reason => {
			this.untimer(idle);
			if (reason.reason === "fin") {
				conn.close();
			}
		});
		reset_idle();
	}

	async http_forward(req, info) {
		this.stats.http_requests++;
		let url;
		if (/^https?:\/\//i.test(req.target)) {
			url = req.target;
		} else {
			const host = header_value(req.headers, "host") || info.dst_ip;
			url = "http://" + host + req.target;
		}
		const headers = req.headers.filter(([k]) => !HOP_BY_HOP.has(k.toLowerCase()) && k.toLowerCase() !== "content-length");
		if (req.body) {
			headers.push(["Content-Length", String(req.body.length)]);
		}
		try {
			const res = await this.uplink.http({ method: req.method, url, headers, body: req.body && req.body.length ? req.body : null });
			if (!res || typeof res.status !== "number") {
				throw new Error("bad uplink response");
			}
			return res;
		} catch (e) {
			this.stats.http_uplink_fail++;
			return { status: 502, headers: [["content-type", "text/plain"]], body: encoder.encode("bad gateway: " + clean(e && e.message) + "\n"), error: true };
		}
	}

	nat_udp(info) {
		const up = this.uplink;
		if (!this.nat_target_ok(info.dst_n) || !up || !up.capabilities || !up.capabilities.udp || typeof up.udp_open !== "function") {
			this.stats.nat_udp_unreach++;
			info.unreachable();
			return;
		}
		const key = info.src_n + ":" + info.src_port + ":" + info.dst_n + ":" + info.dst_port;
		let flow = this.udp_flows.get(key);
		if (!flow) {
			if (this.udp_flows.size >= this.config.nat_max_udp) {
				this.stats.nat_udp_limit++;
				return;
			}
			flow = { key, handle: null, queue: [], timer: null, dead: false, info };
			this.udp_flows.set(key, flow);
			this.stats.nat_udp_flows++;
			let open;
			try {
				open = Promise.resolve(up.udp_open(info.dst_ip, info.dst_port));
			} catch (e) {
				open = Promise.reject(e);
			}
			open.then(h => {
				if (flow.dead) {
					h.close();
					return;
				}
				flow.handle = h;
				h.on_data(data => {
					this.stats.nat_udp_rx++;
					this.send_udp_ex({ src_ip: info.dst_n, src_port: info.dst_port, dst_ip: info.src_n, dst_port: info.src_port, data, dst_mac: flow.mac });
				});
				for (const d of flow.queue) {
					this.guard(() => h.send(d));
				}
				flow.queue = [];
			}, () => {
				this.stats.nat_udp_unreach++;
				this.udp_flow_close(flow);
			});
		}
		flow.mac = info.src_mac;
		this.untimer(flow.timer);
		flow.timer = this.timer(() => this.udp_flow_close(flow), this.config.nat_udp_idle_ms);
		if (flow.handle) {
			this.guard(() => flow.handle.send(info.data));
		} else if (flow.queue.length < 16) {
			flow.queue.push(info.data);
		}
	}

	udp_flow_close(flow) {
		if (flow.dead) {
			return;
		}
		flow.dead = true;
		this.untimer(flow.timer);
		this.udp_flows.delete(flow.key);
		if (flow.handle) {
			this.guard(() => flow.handle.close());
		}
	}
}
