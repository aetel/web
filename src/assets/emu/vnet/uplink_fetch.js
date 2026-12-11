const DEFAULT_DOH = "https://cloudflare-dns.com/dns-query";
const MAX_BODY = 8 * 1024 * 1024;
const REQUEST_TIMEOUT_MS = 30000;
const DNS_TIMEOUT_MS = 5000;
const DNS_CACHE_MAX_S = 300;
const DNS_CACHE_ENTRIES = 256;

const DROP_REQUEST_HEADERS = new Set([
	"host", "content-length", "connection", "keep-alive", "transfer-encoding",
	"upgrade", "te", "trailer", "expect", "cookie", "accept-encoding",
	"proxy-authorization", "proxy-connection",
]);

const DROP_RESPONSE_HEADERS = new Set([
	"content-encoding", "keep-alive", "content-length", "transfer-encoding", "connection",
]);

const METHOD_RE = /^[A-Z]{3,10}$/;
const HEADER_KEY_RE = /^[\w-]+$/;
const HEADER_VALUE_RE = /^[\x20-\x7E]+$/;
const IPV4_RE = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

export function is_ipv4(text) {
	const m = IPV4_RE.exec(text);
	return !!m && m.slice(1).every(p => Number(p) <= 255);
}

export function build_dns_query(name, id, type = 1) {
	const labels = String(name).replace(/\.$/, "").split(".");
	let size = 12 + 1 + 4;
	for (const label of labels) {
		if (label.length === 0 || label.length > 63 || !/^[\x21-\x7E]+$/.test(label)) {
			throw new Error("invalid dns name");
		}
		size += label.length + 1;
	}
	if (size > 12 + 255 + 4 + 1) {
		throw new Error("dns name too long");
	}
	const out = new Uint8Array(size);
	out[0] = (id >> 8) & 0xff;
	out[1] = id & 0xff;
	out[2] = 0x01;
	out[5] = 1;
	let pos = 12;
	for (const label of labels) {
		out[pos++] = label.length;
		for (let i = 0; i < label.length; i++) {
			out[pos++] = label.charCodeAt(i);
		}
	}
	out[pos++] = 0;
	out[pos++] = (type >> 8) & 0xff;
	out[pos++] = type & 0xff;
	out[pos++] = 0;
	out[pos++] = 1;
	return out;
}

function skip_name(buf, pos) {
	let hops = 0;
	for (;;) {
		if (pos >= buf.length) {
			return -1;
		}
		const len = buf[pos];
		if (len === 0) {
			return pos + 1;
		}
		if ((len & 0xc0) === 0xc0) {
			return pos + 2 <= buf.length ? pos + 2 : -1;
		}
		if ((len & 0xc0) !== 0 || ++hops > 128) {
			return -1;
		}
		pos += 1 + len;
	}
}

// Returns null for anything that is not a well-formed response; never throws.
export function parse_dns_response(buf) {
	if (!(buf instanceof Uint8Array) || buf.length < 12) {
		return null;
	}
	const flags = (buf[2] << 8) | buf[3];
	if ((flags & 0x8000) === 0) {
		return null;
	}
	const qd = (buf[4] << 8) | buf[5];
	const an = (buf[6] << 8) | buf[7];
	let pos = 12;
	for (let i = 0; i < qd; i++) {
		pos = skip_name(buf, pos);
		if (pos < 0 || pos + 4 > buf.length) {
			return null;
		}
		pos += 4;
	}
	const ips = [];
	let min_ttl = Infinity;
	for (let i = 0; i < an; i++) {
		pos = skip_name(buf, pos);
		if (pos < 0 || pos + 10 > buf.length) {
			return null;
		}
		const type = (buf[pos] << 8) | buf[pos + 1];
		const ttl = ((buf[pos + 4] << 24) | (buf[pos + 5] << 16) | (buf[pos + 6] << 8) | buf[pos + 7]) >>> 0;
		const rdlen = (buf[pos + 8] << 8) | buf[pos + 9];
		pos += 10;
		if (pos + rdlen > buf.length) {
			return null;
		}
		if (type === 1 && rdlen === 4) {
			ips.push(`${buf[pos]}.${buf[pos + 1]}.${buf[pos + 2]}.${buf[pos + 3]}`);
			min_ttl = Math.min(min_ttl, ttl);
		}
		pos += rdlen;
	}
	return {
		id: (buf[0] << 8) | buf[1],
		rcode: flags & 0x0f,
		truncated: (flags & 0x0200) !== 0,
		ips,
		ttl: min_ttl === Infinity ? 0 : min_ttl,
	};
}

function base64url(bytes) {
	let bin = "";
	for (let i = 0; i < bytes.length; i++) {
		bin += String.fromCharCode(bytes[i]);
	}
	return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function with_timeout(ms, set_timeout, clear_timeout) {
	const controller = new AbortController();
	const timer = set_timeout(() => controller.abort(), ms);
	return { signal: controller.signal, done: () => clear_timeout(timer) };
}

export function create_doh_resolver({
	fetch: fetch_fn = (...args) => globalThis.fetch(...args),
	doh_server = DEFAULT_DOH,
	now = Date.now,
	set_timeout = (...a) => globalThis.setTimeout(...a),
	clear_timeout = (...a) => globalThis.clearTimeout(...a),
	timeout_ms = DNS_TIMEOUT_MS,
	random = Math.random,
	log,
} = {}) {
	const cache = new Map();

	async function lookup(name) {
		const query = build_dns_query(name, Math.floor(random() * 0x10000));
		const guard = with_timeout(timeout_ms, set_timeout, clear_timeout);
		try {
			const resp = await fetch_fn(`${doh_server}?dns=${base64url(query)}`, {
				method: "GET",
				headers: { accept: "application/dns-message" },
				signal: guard.signal,
			});
			if (resp.status !== 200) {
				throw new Error(`doh status ${resp.status}`);
			}
			const body = new Uint8Array(await resp.arrayBuffer());
			const parsed = parse_dns_response(body);
			if (!parsed || parsed.id !== ((query[0] << 8) | query[1])) {
				throw new Error("bad doh response");
			}
			if (parsed.rcode !== 0 && parsed.rcode !== 3) {
				throw new Error(`doh rcode ${parsed.rcode}`);
			}
			return parsed;
		} finally {
			guard.done();
		}
	}

	return async function resolve(name) {
		if (typeof name !== "string" || name.length === 0 || name.length > 253) {
			throw new Error("invalid name");
		}
		if (is_ipv4(name)) {
			return [name];
		}
		const key = name.toLowerCase();
		const hit = cache.get(key);
		if (hit && hit.expires > now()) {
			return hit.ips.slice();
		}
		const parsed = await lookup(key);
		if (log) {
			log("debug", "doh", { name: key, ips: parsed.ips, rcode: parsed.rcode });
		}
		if (cache.size >= DNS_CACHE_ENTRIES) {
			cache.delete(cache.keys().next().value);
		}
		const ttl_s = Math.min(Math.max(parsed.ttl, 5), DNS_CACHE_MAX_S);
		cache.set(key, { ips: parsed.ips, expires: now() + ttl_s * 1000 });
		return parsed.ips.slice();
	};
}

function filter_request_headers(headers, log) {
	const out = new Headers();
	for (const pair of headers || []) {
		if (!Array.isArray(pair) || pair.length !== 2) {
			continue;
		}
		const key = String(pair[0]);
		const value = String(pair[1]).trim();
		const lower = key.toLowerCase();
		if (!HEADER_KEY_RE.test(key) || !HEADER_VALUE_RE.test(value)) {
			if (log) {
				log("debug", "dropped bad request header", { key });
			}
			continue;
		}
		if (DROP_REQUEST_HEADERS.has(lower) || lower.startsWith("sec-") || lower.startsWith("proxy-")) {
			continue;
		}
		out.append(key, value);
	}
	return out;
}

function response_headers(resp) {
	const out = [];
	const headers = new Headers(resp.headers);
	const cookies = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : null;
	for (const [key, value] of headers.entries()) {
		if (DROP_RESPONSE_HEADERS.has(key)) {
			continue;
		}
		if (cookies && key === "set-cookie") {
			continue;
		}
		out.push([key, value]);
	}
	if (cookies) {
		for (const cookie of cookies) {
			out.push(["set-cookie", cookie]);
		}
	}
	out.push(["x-was-fetch-redirected", `${!!resp.redirected}`]);
	out.push(["x-fetch-resp-url", resp.url || ""]);
	return out;
}

function error_response(status, message) {
	return {
		status,
		headers: [["content-type", "text/plain"], ["x-vnet-error", "1"]],
		body: new TextEncoder().encode(message),
	};
}

function cancel_quiet(target) {
	if (target && typeof target.cancel === "function") {
		Promise.resolve(target.cancel()).catch(() => {});
	}
}

async function read_capped(resp, max_body) {
	const declared = Number(resp.headers && resp.headers.get ? resp.headers.get("content-length") : NaN);
	if (declared > max_body) {
		cancel_quiet(resp.body);
		return null;
	}
	if (!resp.body || !resp.body.getReader) {
		const buf = new Uint8Array(await resp.arrayBuffer());
		return buf.length > max_body ? null : buf;
	}
	const reader = resp.body.getReader();
	const chunks = [];
	let total = 0;
	for (;;) {
		const { value, done } = await reader.read();
		if (done) {
			break;
		}
		total += value.length;
		if (total > max_body) {
			cancel_quiet(reader);
			return null;
		}
		chunks.push(value);
	}
	const out = new Uint8Array(total);
	let pos = 0;
	for (const chunk of chunks) {
		out.set(chunk, pos);
		pos += chunk.length;
	}
	return out;
}

export function create_fetch_uplink({
	cors_proxy,
	doh_server = DEFAULT_DOH,
	log,
	fetch: fetch_fn = (...args) => globalThis.fetch(...args),
	timeout_ms = REQUEST_TIMEOUT_MS,
	max_body = MAX_BODY,
	now = Date.now,
	set_timeout = (...a) => globalThis.setTimeout(...a),
	clear_timeout = (...a) => globalThis.clearTimeout(...a),
	random = Math.random,
} = {}) {
	const stats = { requests: 0, errors: 0, timeouts: 0, too_large: 0, bytes_in: 0, bytes_out: 0 };
	const resolver = create_doh_resolver({
		fetch: fetch_fn, doh_server, now, set_timeout, clear_timeout, random, log,
	});
	let closed = false;

	async function http(request) {
		if (closed) {
			return error_response(502, "uplink closed");
		}
		stats.requests++;
		const method = request && typeof request.method === "string" ? request.method.toUpperCase() : "";
		let target;
		try {
			target = new URL(request.url);
		} catch (e) {
			return error_response(400, "invalid url");
		}
		if (!METHOD_RE.test(method) || (target.protocol !== "http:" && target.protocol !== "https:")) {
			return error_response(400, "unsupported request");
		}
		const body = request.body;
		if (body && (!(body instanceof Uint8Array) || body.length > max_body)) {
			return error_response(413, "request body rejected");
		}
		const opts = {
			method,
			headers: filter_request_headers(request.headers, log),
			redirect: "follow",
		};
		if (body && body.length > 0 && method !== "GET" && method !== "HEAD") {
			opts.body = body;
			stats.bytes_out += body.length;
		}
		const fetch_url = cors_proxy ? cors_proxy + encodeURIComponent(target.href) : target.href;
		const guard = with_timeout(timeout_ms, set_timeout, clear_timeout);
		opts.signal = guard.signal;
		try {
			const resp = await fetch_fn(fetch_url, opts);
			const data = await read_capped(resp, max_body);
			if (!data) {
				stats.too_large++;
				return error_response(502, "response too large");
			}
			stats.bytes_in += data.length;
			return { status: resp.status, headers: response_headers(resp), body: data };
		} catch (e) {
			if (guard.signal.aborted) {
				stats.timeouts++;
				return error_response(504, "upstream timeout");
			}
			stats.errors++;
			if (log) {
				log("warn", "fetch failed", { url: target.href, error: String(e && e.message || e) });
			}
			return error_response(502, `fetch failed: ${e && e.message || e}`);
		} finally {
			guard.done();
		}
	}

	return {
		name: "fetch",
		capabilities: { http: true, tcp: false, udp: false },
		stats,
		http,
		resolve: name => resolver(name),
		close() {
			closed = true;
		},
	};
}
