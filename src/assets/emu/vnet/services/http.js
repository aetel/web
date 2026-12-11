import { to_bytes, concat, make_clock, IdleWatch, safe, text_encoder, normalize_path } from "./util.js";

const REASONS = {
	100: "Continue", 200: "OK", 201: "Created", 202: "Accepted", 204: "No Content", 206: "Partial Content",
	301: "Moved Permanently", 302: "Found", 303: "See Other", 304: "Not Modified", 307: "Temporary Redirect",
	400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 405: "Method Not Allowed",
	408: "Request Timeout", 409: "Conflict", 413: "Payload Too Large", 414: "URI Too Long",
	431: "Request Header Fields Too Large", 500: "Internal Server Error", 501: "Not Implemented",
	503: "Service Unavailable", 505: "HTTP Version Not Supported",
};

const MIME = {
	html: "text/html; charset=utf-8", htm: "text/html; charset=utf-8", css: "text/css; charset=utf-8",
	js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8",
	json: "application/json", txt: "text/plain; charset=utf-8", csv: "text/csv; charset=utf-8",
	xml: "application/xml", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
	gif: "image/gif", ico: "image/x-icon", wasm: "application/wasm", pdf: "application/pdf",
	bin: "application/octet-stream",
};

const TOKEN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
const EMPTY = new Uint8Array(0);

export function mime_type(path) {
	const dot = path.lastIndexOf(".");
	return (dot >= 0 && MIME[path.slice(dot + 1).toLowerCase()]) || "application/octet-stream";
}

function latin1(bytes) {
	let s = "";
	for (let i = 0; i < bytes.length; i++) {
		s += String.fromCharCode(bytes[i]);
	}
	return s;
}

function find_crlf2(buf, limit) {
	const end = Math.min(buf.length - 3, limit + 1);
	for (let i = 0; i < end; i++) {
		if (buf[i] === 13 && buf[i + 1] === 10 && buf[i + 2] === 13 && buf[i + 3] === 10) {
			return i;
		}
	}
	return -1;
}

function find_crlf(buf, from) {
	for (let i = from; i + 1 < buf.length; i++) {
		if (buf[i] === 13 && buf[i + 1] === 10) {
			return i;
		}
	}
	return -1;
}

function fail(status, message) {
	return { error: { status, message } };
}

function normalize_entry(path, value) {
	if (value && typeof value === "object" && !(value instanceof Uint8Array) && "body" in value) {
		return { body: to_bytes(value.body), type: value.type || mime_type(path), headers: value.headers || null };
	}
	return { body: to_bytes(value), type: mime_type(path), headers: null };
}

function entries_of(x) {
	return x instanceof Map ? [...x] : Object.entries(x || {});
}

function header_pairs(h) {
	if (!h) {
		return [];
	}
	return Array.isArray(h) ? h : Object.entries(h);
}

export function start_http(stack, options = {}) {
	const {
		port = 80,
		routes = {},
		files = {},
		max_header = 8192,
		max_uri = 2048,
		max_body = 1024 * 1024,
		max_connections = 16,
		keepalive_ms = 15000,
		max_requests = 100,
		server = "vnet-http",
		on_request = null,
		log = null,
	} = options;
	const clock = make_clock(options.clock);
	const stats = { connections: 0, rejected: 0, requests: 0, responses: 0, bad_requests: 0, errors: 0, bytes_in: 0, bytes_out: 0 };
	const exact = new Map();
	const prefixes = [];
	const statics = new Map();
	const conns = new Set();
	let stopped = false;

	function add_route(key, handler) {
		if (typeof handler !== "function") {
			throw new TypeError("route handler must be a function");
		}
		const m = /^([A-Z]+) (\/.*)$/.exec(key);
		const method = m ? m[1] : "*";
		const path = m ? m[2] : key;
		if (!path.startsWith("/")) {
			throw new TypeError("route path must start with /");
		}
		if (path.endsWith("*")) {
			const prefix = path.slice(0, -1);
			const i = prefixes.findIndex((p) => p.prefix === prefix && p.method === method);
			if (i >= 0) {
				prefixes.splice(i, 1);
			}
			prefixes.push({ prefix, method, handler });
			prefixes.sort((a, b) => b.prefix.length - a.prefix.length);
			return;
		}
		if (!exact.has(path)) {
			exact.set(path, new Map());
		}
		exact.get(path).set(method, handler);
	}

	function remove_route(key) {
		const m = /^([A-Z]+) (\/.*)$/.exec(key);
		const method = m ? m[1] : "*";
		const path = m ? m[2] : key;
		if (path.endsWith("*")) {
			const prefix = path.slice(0, -1);
			const i = prefixes.findIndex((p) => p.prefix === prefix && p.method === method);
			if (i >= 0) {
				prefixes.splice(i, 1);
			}
			return;
		}
		const e = exact.get(path);
		if (e) {
			e.delete(method);
			if (e.size === 0) {
				exact.delete(path);
			}
		}
	}

	function set_file(path, content, type) {
		const p = normalize_path(path);
		const e = normalize_entry(p, content);
		if (type) {
			e.type = type;
		}
		statics.set(p, e);
	}

	for (const [k, v] of entries_of(routes)) {
		add_route(k, v);
	}
	for (const [k, v] of entries_of(files)) {
		set_file(k, v);
	}

	function parse_target(method, target) {
		let t = target;
		if (/^https?:\/\//i.test(t)) {
			const i = t.indexOf("/", t.indexOf("//") + 2);
			t = i < 0 ? "/" : t.slice(i);
		}
		if (t === "*" && method === "OPTIONS") {
			return { path: "*", query_string: "" };
		}
		if (!t.startsWith("/")) {
			return null;
		}
		const q = t.indexOf("?");
		const raw = q < 0 ? t : t.slice(0, q);
		let path;
		try {
			path = decodeURIComponent(raw);
		} catch (e) {
			return null;
		}
		if (path.includes("\u0000") || path.includes("\\")) {
			return null;
		}
		const trailing = path.length > 1 && path.endsWith("/");
		path = normalize_path(path);
		if (trailing && path !== "/") {
			path += "/";
		}
		return { path, query_string: q < 0 ? "" : t.slice(q + 1) };
	}

	function parse_head(conn) {
		let start = 0;
		while (start < conn.buf.length && (conn.buf[start] === 13 || conn.buf[start] === 10)) {
			start++;
		}
		if (start) {
			conn.buf = conn.buf.subarray(start);
		}
		const idx = find_crlf2(conn.buf, max_header);
		if (idx < 0) {
			return conn.buf.length > max_header ? fail(431, "Header too large.") : null;
		}
		if (idx > max_header) {
			return fail(431, "Header too large.");
		}
		const lines = latin1(conn.buf.subarray(0, idx)).split("\r\n");
		conn.buf = conn.buf.subarray(idx + 4);
		const parts = lines[0].split(" ");
		if (parts.length !== 3 || !/^[A-Z]{1,16}$/.test(parts[0])) {
			return fail(400, "Bad request line.");
		}
		const [method, target, version] = parts;
		if (target.length > max_uri) {
			return fail(414, "URI too long.");
		}
		if (!/^HTTP\/\d\.\d$/.test(version)) {
			return fail(400, "Bad version.");
		}
		if (version !== "HTTP/1.1" && version !== "HTTP/1.0") {
			return fail(505, "HTTP version not supported.");
		}
		if (lines.length > 101) {
			return fail(431, "Too many headers.");
		}
		const headers = {};
		for (let i = 1; i < lines.length; i++) {
			const line = lines[i];
			const c = line.indexOf(":");
			if (c <= 0 || /[\r\n]/.test(line) || line[0] === " " || line[0] === "\t") {
				return fail(400, "Bad header line.");
			}
			const name = line.slice(0, c);
			if (!TOKEN.test(name)) {
				return fail(400, "Bad header name.");
			}
			const key = name.toLowerCase();
			const value = line.slice(c + 1).trim();
			if (key in headers) {
				if (key === "content-length" && headers[key] !== value) {
					return fail(400, "Conflicting Content-Length.");
				}
				if (key !== "content-length") {
					headers[key] += ", " + value;
				}
			} else {
				headers[key] = value;
			}
		}
		const t = parse_target(method, target);
		if (!t) {
			return fail(400, "Bad request target.");
		}
		const head = { method, target, version: version.slice(5), headers, ...t, mode: "none", length: 0 };
		const te = headers["transfer-encoding"];
		const cl = headers["content-length"];
		if (te !== undefined) {
			if (version === "HTTP/1.0" || cl !== undefined) {
				return fail(400, "Bad body framing.");
			}
			if (te.toLowerCase() !== "chunked") {
				return fail(501, "Unsupported transfer coding.");
			}
			head.mode = "chunked";
		} else if (cl !== undefined) {
			if (!/^\d{1,12}$/.test(cl)) {
				return fail(400, "Bad Content-Length.");
			}
			head.length = Number(cl);
			if (head.length > max_body) {
				return fail(413, "Payload too large.");
			}
			head.mode = head.length > 0 ? "length" : "none";
		}
		return head;
	}

	function step_chunked(conn) {
		const c = conn.chunk || (conn.chunk = { phase: "size", parts: [], total: 0, left: 0, trailer: 0 });
		const buf = conn.buf;
		let pos = 0;
		let result = null;
		for (;;) {
			if (c.phase === "size") {
				const e = find_crlf(buf, pos);
				if (e < 0) {
					if (buf.length - pos > 1024) {
						result = fail(400, "Bad chunk size.");
					}
					break;
				}
				const field = latin1(buf.subarray(pos, e)).split(";")[0].trim();
				if (!/^[0-9a-fA-F]{1,8}$/.test(field)) {
					result = fail(400, "Bad chunk size.");
					break;
				}
				pos = e + 2;
				const n = parseInt(field, 16);
				if (n === 0) {
					c.phase = "trailer";
				} else if (c.total + n > max_body) {
					result = fail(413, "Payload too large.");
					break;
				} else {
					c.left = n;
					c.phase = "data";
				}
			} else if (c.phase === "data") {
				const take = Math.min(c.left, buf.length - pos);
				if (take === 0) {
					break;
				}
				c.parts.push(buf.slice(pos, pos + take));
				c.total += take;
				c.left -= take;
				pos += take;
				if (c.left === 0) {
					c.phase = "crlf";
				}
			} else if (c.phase === "crlf") {
				if (buf.length - pos < 2) {
					break;
				}
				if (buf[pos] !== 13 || buf[pos + 1] !== 10) {
					result = fail(400, "Bad chunk terminator.");
					break;
				}
				pos += 2;
				c.phase = "size";
			} else {
				const e = find_crlf(buf, pos);
				if (e < 0) {
					if (buf.length - pos > 1024) {
						result = fail(431, "Trailer too large.");
					}
					break;
				}
				c.trailer += e - pos + 2;
				if (c.trailer > 2048) {
					result = fail(431, "Trailer too large.");
					break;
				}
				const empty = e === pos;
				pos = e + 2;
				if (empty) {
					result = { body: concat(c.parts) };
					conn.chunk = null;
					break;
				}
			}
		}
		conn.buf = buf.subarray(pos);
		return result;
	}

	function next_request(conn) {
		if (!conn.head) {
			const h = parse_head(conn);
			if (h === null || h.error) {
				return h;
			}
			conn.head = h;
			conn.continued = false;
		}
		const h = conn.head;
		let body = EMPTY;
		if (h.mode === "length") {
			if (conn.buf.length < h.length) {
				send_continue(conn, h);
				return null;
			}
			body = conn.buf.slice(0, h.length);
			conn.buf = conn.buf.subarray(h.length);
		} else if (h.mode === "chunked") {
			const r = step_chunked(conn);
			if (r === null) {
				send_continue(conn, h);
				return null;
			}
			if (r.error) {
				return r;
			}
			body = r.body;
		}
		conn.head = null;
		const connection = (h.headers.connection || "").toLowerCase();
		const keep = h.version === "1.1" ? !connection.includes("close") : connection.includes("keep-alive");
		const req = {
			method: h.method,
			url: h.target,
			path: h.path,
			query_string: h.query_string,
			query: Object.fromEntries(new URLSearchParams(h.query_string)),
			version: h.version,
			headers: h.headers,
			body,
			remote: conn.remote,
			text() {
				return new TextDecoder().decode(body);
			},
			json() {
				return JSON.parse(new TextDecoder().decode(body));
			},
		};
		return { req, keep };
	}

	function send_continue(conn, h) {
		if (!conn.continued && h.version === "1.1" && (h.headers.expect || "").toLowerCase() === "100-continue") {
			conn.continued = true;
			raw_send(conn, text_encoder.encode("HTTP/1.1 100 Continue\r\n\r\n"));
		}
	}

	function raw_send(conn, bytes) {
		if (conn.closed) {
			return;
		}
		try {
			for (let off = 0; off < bytes.length; off += 16384) {
				conn.sock.send(bytes.subarray(off, Math.min(off + 16384, bytes.length)));
			}
			stats.bytes_out += bytes.length;
		} catch (e) {
			kill(conn);
		}
	}

	function normalize_response(r) {
		if (r === null || r === undefined) {
			return { status: 204, headers: [], body: EMPTY, typed: false };
		}
		const status = Number.isInteger(r.status) && r.status >= 200 && r.status <= 599 ? r.status : r.status === undefined ? 200 : 500;
		const headers = [];
		let has_type = false;
		for (const [k, v] of header_pairs(r.headers)) {
			const name = String(k).toLowerCase();
			if (!TOKEN.test(name) || name === "content-length" || name === "transfer-encoding") {
				continue;
			}
			if (name === "content-type") {
				has_type = true;
			}
			headers.push([name, String(v).replace(/[\r\n]/g, " ")]);
		}
		let body;
		try {
			body = to_bytes(r.body);
		} catch (e) {
			return { status: 500, headers: [], body: text_encoder.encode("Invalid handler body.\n"), typed: false };
		}
		if (!has_type && body.length > 0) {
			headers.push(["content-type", typeof r.body === "string" ? "text/plain; charset=utf-8" : "application/octet-stream"]);
		}
		return { status, headers, body };
	}

	function find_handler(method, path) {
		const e = exact.get(path);
		const allowed = new Set();
		if (e) {
			for (const m of e.keys()) {
				allowed.add(m);
			}
			const h = e.get(method) || e.get("*") || (method === "HEAD" ? e.get("GET") : null);
			if (h) {
				return { handler: h };
			}
		}
		for (const p of prefixes) {
			if (path.startsWith(p.prefix)) {
				if (p.method === method || p.method === "*" || (method === "HEAD" && p.method === "GET")) {
					return { handler: p.handler };
				}
				allowed.add(p.method);
			}
		}
		return { handler: null, allowed };
	}

	async function dispatch(req) {
		if (req.method === "OPTIONS" && req.path === "*") {
			return { status: 204, headers: { allow: "GET, HEAD, POST, PUT, DELETE, OPTIONS" } };
		}
		const found = find_handler(req.method, req.path);
		if (found.handler) {
			return await found.handler(req);
		}
		let entry = statics.get(req.path);
		if (!entry && req.path.endsWith("/")) {
			entry = statics.get(req.path + "index.html");
		}
		if (entry) {
			if (req.method === "GET" || req.method === "HEAD") {
				return { status: 200, headers: [["content-type", entry.type], ...header_pairs(entry.headers)], body: entry.body };
			}
			return { status: 405, headers: { allow: "GET, HEAD" }, body: "Method not allowed.\n" };
		}
		const allowed = [...found.allowed].filter((m) => m !== "*");
		if (found.allowed.size > 0 && allowed.length > 0) {
			if (allowed.includes("GET") && !allowed.includes("HEAD")) {
				allowed.push("HEAD");
			}
			return { status: 405, headers: { allow: allowed.join(", ") }, body: "Method not allowed.\n" };
		}
		return { status: 404, body: "Not found.\n" };
	}

	function serialize(conn, req, res, keep) {
		const body = res.body;
		const no_body = res.status === 204 || res.status === 304;
		const reason = REASONS[res.status] || "Status";
		let head = `HTTP/1.1 ${res.status} ${reason}\r\nDate: ${new Date(clock.now()).toUTCString()}\r\nServer: ${server}\r\n`;
		for (const [k, v] of res.headers) {
			if (k === "connection" || k === "date" || k === "server") {
				continue;
			}
			head += `${k}: ${v}\r\n`;
		}
		if (!no_body) {
			head += `Content-Length: ${body.length}\r\n`;
		}
		head += `Connection: ${keep ? "keep-alive" : "close"}\r\n\r\n`;
		const out = [text_encoder.encode(head)];
		if (!no_body && !(req && req.method === "HEAD")) {
			out.push(body);
		}
		return concat(out);
	}

	function finish_request(conn, req, res) {
		stats.responses++;
		if (on_request) {
			safe(on_request, { method: req ? req.method : null, path: req ? req.path : null, status: res.status, remote: conn.remote, bytes: res.body.length });
		}
	}

	async function handle(req) {
		try {
			return normalize_response(await dispatch(req));
		} catch (e) {
			stats.errors++;
			if (log) {
				safe(log, "error", `http handler failed: ${e && e.message}`, { path: req.path });
			}
			return normalize_response({ status: 500, body: "Internal server error.\n" });
		}
	}

	async function pump(conn) {
		if (conn.busy) {
			return;
		}
		conn.busy = true;
		try {
			while (!conn.closed) {
				const r = next_request(conn);
				if (r === null) {
					break;
				}
				if (r.error) {
					stats.bad_requests++;
					const res = normalize_response({ status: r.error.status, body: r.error.message + "\n" });
					raw_send(conn, serialize(conn, null, res, false));
					finish_request(conn, null, res);
					close_after_flush(conn);
					break;
				}
				stats.requests++;
				const res = await handle(r.req);
				if (conn.closed) {
					break;
				}
				conn.served++;
				const keep = r.keep && conn.served < max_requests && !stopped;
				raw_send(conn, serialize(conn, r.req, res, keep));
				finish_request(conn, r.req, res);
				if (!keep) {
					close_after_flush(conn);
					break;
				}
			}
		} catch (e) {
			stats.errors++;
			kill(conn);
		} finally {
			conn.busy = false;
		}
	}

	function close_after_flush(conn) {
		kill(conn);
	}

	function kill(conn) {
		if (conn.closed) {
			return;
		}
		conn.closed = true;
		conn.watch.stop();
		conns.delete(conn);
		safe(() => conn.sock.close());
	}

	function accept(sock) {
		if (stopped || conns.size >= max_connections) {
			stats.rejected++;
			safe(() => sock.close());
			return;
		}
		const conn = {
			sock, buf: EMPTY, head: null, chunk: null, continued: false, busy: false,
			closed: false, served: 0, remote: sock.remote || {},
		};
		conn.watch = new IdleWatch(clock, keepalive_ms, () => kill(conn));
		conns.add(conn);
		stats.connections++;
		conn.watch.start();
		sock.on_data((d) => {
			if (conn.closed) {
				return;
			}
			try {
				const chunk = to_bytes(d);
				stats.bytes_in += chunk.length;
				conn.watch.touch();
				conn.buf = conn.buf.length ? concat([conn.buf, chunk]) : chunk.slice();
				if (conn.buf.length > max_header + max_body + 65536) {
					kill(conn);
					return;
				}
				pump(conn);
			} catch (e) {
				stats.errors++;
				kill(conn);
			}
		});
		sock.on_close(() => kill(conn));
	}

	const close_listener = stack.listen_tcp(port, accept);

	return {
		stats,
		set_route: add_route,
		remove_route,
		set_file,

		remove_file(path) {
			statics.delete(normalize_path(path));
		},

		stop() {
			if (stopped) {
				return;
			}
			stopped = true;
			safe(close_listener);
			for (const c of [...conns]) {
				kill(c);
			}
		},
	};
}
