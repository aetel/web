import { build_dns_query, create_doh_resolver, is_ipv4, parse_dns_response } from "./uplink_fetch.js";

export const PACKET = { CONNECT: 0x01, DATA: 0x02, CONTINUE: 0x03, CLOSE: 0x04, INFO: 0x05 };
export const STREAM = { TCP: 0x01, UDP: 0x02 };
export const CLOSE_REASON = {
	UNKNOWN: 0x01,
	VOLUNTARY: 0x02,
	UNEXPECTED: 0x03,
	INVALID: 0x41,
	UNREACHABLE: 0x42,
	TIMEOUT: 0x43,
	REFUSED: 0x44,
	TCP_TIMEOUT: 0x47,
	BLOCKED: 0x48,
	THROTTLED: 0x49,
	CLIENT_ERROR: 0x81,
};
export const EXT_UDP = 0x01;
export const EXT_PASSWORD = 0x02;

const MAX_PAYLOAD = 16 * 1024;
const MAX_QUEUED_BYTES = 1024 * 1024;
const BACKOFF_BASE_MS = 500;
const BACKOFF_MAX_MS = 30000;
const DNS_SERVER = "1.1.1.1";

export function encode_packet(type, stream_id, payload) {
	const len = payload ? payload.length : 0;
	const out = new Uint8Array(5 + len);
	out[0] = type;
	out[1] = stream_id & 0xff;
	out[2] = (stream_id >>> 8) & 0xff;
	out[3] = (stream_id >>> 16) & 0xff;
	out[4] = (stream_id >>> 24) & 0xff;
	if (len) {
		out.set(payload, 5);
	}
	return out;
}

export function decode_packet(bytes) {
	if (!(bytes instanceof Uint8Array) || bytes.length < 5) {
		return null;
	}
	return {
		type: bytes[0],
		stream_id: (bytes[1] | (bytes[2] << 8) | (bytes[3] << 16) | (bytes[4] << 24)) >>> 0,
		payload: bytes.subarray(5),
	};
}

function u32(value) {
	return new Uint8Array([value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff]);
}

function read_u32(bytes, pos) {
	return (bytes[pos] | (bytes[pos + 1] << 8) | (bytes[pos + 2] << 16) | (bytes[pos + 3] << 24)) >>> 0;
}

function connect_payload(stream_type, host, port) {
	const name = new TextEncoder().encode(host);
	const out = new Uint8Array(3 + name.length);
	out[0] = stream_type;
	out[1] = port & 0xff;
	out[2] = (port >>> 8) & 0xff;
	out.set(name, 3);
	return out;
}

function parse_info(payload) {
	if (payload.length < 2) {
		return null;
	}
	const extensions = new Map();
	let pos = 2;
	while (pos < payload.length) {
		if (pos + 5 > payload.length) {
			return null;
		}
		const id = payload[pos];
		const len = read_u32(payload, pos + 1);
		pos += 5;
		if (pos + len > payload.length) {
			return null;
		}
		extensions.set(id, payload.slice(pos, pos + len));
		pos += len;
	}
	return { major: payload[0], minor: payload[1], extensions };
}

function encode_info(major, minor, extension_ids) {
	const out = new Uint8Array(2 + extension_ids.length * 5);
	out[0] = major;
	out[1] = minor;
	extension_ids.forEach((id, i) => {
		out[2 + i * 5] = id;
	});
	return out;
}

class WispStream {
	constructor(owner, id, type, host, port) {
		this.owner = owner;
		this.id = id;
		this.type = type;
		this.remote = { ip: host, port };
		this.credit = owner.initial_credit;
		this.queue = [];
		this.queued_bytes = 0;
		this.closed = false;
		this.close_reason = 0;
		this.data_cb = null;
		this.close_cb = null;
		this.pending_data = [];
	}

	send(data) {
		if (this.closed || !(data instanceof Uint8Array)) {
			return;
		}
		if (this.type === STREAM.UDP) {
			if (data.length > MAX_PAYLOAD) {
				return;
			}
			this.queue.push(data.slice());
			this.queued_bytes += data.length;
		} else {
			for (let pos = 0; pos < data.length; pos += MAX_PAYLOAD) {
				this.queue.push(data.slice(pos, pos + MAX_PAYLOAD));
			}
			this.queued_bytes += data.length;
		}
		if (this.queued_bytes > MAX_QUEUED_BYTES) {
			this.owner.stats.queue_overflow++;
			this.owner.abort_stream(this, CLOSE_REASON.CLIENT_ERROR);
			return;
		}
		this.flush();
	}

	flush() {
		while (this.queue.length > 0 && this.credit > 0 && !this.closed) {
			const chunk = this.queue.shift();
			this.queued_bytes -= chunk.length;
			this.credit--;
			this.owner.send_packet(PACKET.DATA, this.id, chunk);
			this.owner.stats.bytes_out += chunk.length;
		}
	}

	on_data(fn) {
		this.data_cb = fn;
		const held = this.pending_data;
		this.pending_data = [];
		for (const chunk of held) {
			this.deliver(chunk);
		}
	}

	on_close(fn) {
		this.close_cb = fn;
		if (this.closed && this.close_reason) {
			const reason = this.close_reason;
			this.close_reason = 0;
			this.owner.safe_call(fn, reason);
		}
	}

	deliver(chunk) {
		if (this.data_cb) {
			this.owner.safe_call(this.data_cb, chunk);
		} else if (this.pending_data.length < 256) {
			this.pending_data.push(chunk);
		}
	}

	finish(reason) {
		if (this.closed) {
			return;
		}
		this.closed = true;
		this.queue = [];
		this.queued_bytes = 0;
		this.owner.streams.delete(this.id);
		if (this.close_cb) {
			this.owner.safe_call(this.close_cb, reason);
		} else {
			this.close_reason = reason;
		}
	}

	close() {
		if (this.closed) {
			return;
		}
		this.closed = true;
		this.queue = [];
		this.queued_bytes = 0;
		this.owner.streams.delete(this.id);
		this.owner.send_packet(PACKET.CLOSE, this.id, new Uint8Array([CLOSE_REASON.VOLUNTARY]));
	}
}

export function create_wisp_uplink({
	url,
	token,
	token_in = "query",
	WebSocket: WebSocketImpl = globalThis.WebSocket,
	log,
	now = Date.now,
	set_timeout = (...a) => globalThis.setTimeout(...a),
	clear_timeout = (...a) => globalThis.clearTimeout(...a),
	random = Math.random,
	fetch: fetch_fn,
	doh_server,
	connect_timeout_ms = 10000,
	probe_timeout_ms = 3000,
	dns_timeout_ms = 3000,
	max_streams = 16,
} = {}) {
	const stats = {
		connects: 0, connect_failures: 0, reconnects: 0, bad_packets: 0,
		streams_opened: 0, bytes_in: 0, bytes_out: 0, queue_overflow: 0,
	};
	const doh = create_doh_resolver({
		fetch: fetch_fn || ((...args) => globalThis.fetch(...args)),
		doh_server, now, set_timeout, clear_timeout, random, log,
	});
	const streams = new Map();
	let ws = null;
	let connect_promise = null;
	let user_closed = false;
	let fail_count = 0;
	let next_id = 1;
	let ever_connected = false;
	let udp_state = "unknown";
	let probe_promise = null;
	const self = { streams, stats, initial_credit: 0 };

	function emit_log(level, message, data) {
		if (log) {
			log(level, message, data);
		}
	}

	self.safe_call = (fn, arg) => {
		try {
			fn(arg);
		} catch (e) {
			emit_log("error", "callback threw", { error: String(e && e.message || e) });
		}
	};

	self.send_packet = (type, stream_id, payload) => {
		if (!ws || ws.readyState !== 1) {
			return;
		}
		try {
			ws.send(encode_packet(type, stream_id, payload));
		} catch (e) {
			emit_log("warn", "ws send failed", { error: String(e && e.message || e) });
		}
	};

	self.abort_stream = (stream, reason) => {
		if (stream.closed) {
			return;
		}
		self.send_packet(PACKET.CLOSE, stream.id, new Uint8Array([reason]));
		stream.finish(reason);
	};

	function backoff_ms() {
		if (fail_count === 0) {
			return 0;
		}
		const base = Math.min(BACKOFF_MAX_MS, BACKOFF_BASE_MS * 2 ** (fail_count - 1));
		return Math.round(base * (1 + 0.2 * random()));
	}

	function build_url() {
		if (token && token_in === "query") {
			const u = new URL(url);
			u.searchParams.set("token", token);
			return u.toString();
		}
		return url;
	}

	function drop_socket(socket) {
		if (ws !== socket) {
			return;
		}
		ws = null;
		for (const stream of Array.from(streams.values())) {
			stream.finish(CLOSE_REASON.UNEXPECTED);
		}
		probe_promise = null;
	}

	function open_socket() {
		return new Promise((resolve, reject) => {
			let socket;
			let settled = false;
			let timer = null;
			let ready = false;
			let v2 = false;

			function fail(error) {
				if (settled) {
					return;
				}
				settled = true;
				if (timer !== null) {
					clear_timeout(timer);
				}
				try {
					socket.close();
				} catch (e) {
					emit_log("debug", "close during failure threw", { error: String(e && e.message || e) });
				}
				reject(error);
			}

			try {
				socket = new WebSocketImpl(build_url());
			} catch (e) {
				reject(e);
				return;
			}
			socket.binaryType = "arraybuffer";
			timer = set_timeout(() => fail(new Error("wisp connect timeout")), connect_timeout_ms);

			socket.onopen = () => {
				if (token && token_in === "message") {
					socket.send(JSON.stringify({ token }));
				}
			};
			socket.onerror = () => {
				fail(new Error("wisp socket error"));
			};
			socket.onclose = () => {
				if (!settled) {
					fail(new Error("wisp socket closed before ready"));
					return;
				}
				drop_socket(socket);
			};
			socket.onmessage = event => {
				try {
					if (typeof event.data === "string") {
						return;
					}
					const bytes = new Uint8Array(event.data);
					stats.bytes_in += bytes.length;
					const packet = decode_packet(bytes);
					if (!packet) {
						stats.bad_packets++;
						return;
					}
					if (!ready) {
						if (packet.type === PACKET.INFO && packet.stream_id === 0) {
							const info = parse_info(packet.payload);
							if (!info) {
								stats.bad_packets++;
								return;
							}
							if (info.extensions.has(EXT_PASSWORD)) {
								fail(new Error("wisp server requires password auth (unsupported)"));
								return;
							}
							v2 = info.major >= 2;
							const offer = info.extensions.has(EXT_UDP) ? [EXT_UDP] : [];
							if (v2) {
								udp_state = offer.length ? "yes" : "no";
								socket.send(encode_packet(PACKET.INFO, 0, encode_info(2, 0, offer)));
							}
							return;
						}
						if (packet.type === PACKET.CONTINUE && packet.stream_id === 0 && packet.payload.length >= 4) {
							self.initial_credit = read_u32(packet.payload, 0);
							ready = true;
							settled = true;
							clear_timeout(timer);
							ws = socket;
							resolve();
							return;
						}
						stats.bad_packets++;
						return;
					}
					handle_packet(packet);
				} catch (e) {
					stats.bad_packets++;
					emit_log("error", "packet handler threw", { error: String(e && e.message || e) });
				}
			};
		});
	}

	function handle_packet(packet) {
		if (packet.type === PACKET.CONTINUE) {
			if (packet.payload.length < 4) {
				stats.bad_packets++;
				return;
			}
			const remaining = read_u32(packet.payload, 0);
			if (packet.stream_id === 0) {
				self.initial_credit = remaining;
				return;
			}
			const stream = streams.get(packet.stream_id);
			if (stream) {
				stream.credit = remaining;
				stream.flush();
			}
			return;
		}
		const stream = streams.get(packet.stream_id);
		if (!stream) {
			return;
		}
		if (packet.type === PACKET.DATA) {
			stream.deliver(packet.payload.slice());
		} else if (packet.type === PACKET.CLOSE) {
			const reason = packet.payload.length > 0 ? packet.payload[0] : CLOSE_REASON.UNKNOWN;
			stream.finish(reason);
		} else {
			stats.bad_packets++;
		}
	}

	function ensure_connected() {
		if (user_closed) {
			return Promise.reject(new Error("uplink closed"));
		}
		if (ws && ws.readyState === 1) {
			return Promise.resolve();
		}
		if (connect_promise) {
			return connect_promise;
		}
		connect_promise = (async () => {
			const delay = backoff_ms();
			if (delay > 0) {
				await new Promise(resolve => set_timeout(resolve, delay));
			}
			if (user_closed) {
				throw new Error("uplink closed");
			}
			stats.connects++;
			if (ever_connected) {
				stats.reconnects++;
			}
			try {
				await open_socket();
				fail_count = 0;
				ever_connected = true;
				emit_log("info", "wisp connected", { url });
			} catch (e) {
				fail_count++;
				stats.connect_failures++;
				emit_log("warn", "wisp connect failed", { error: String(e && e.message || e) });
				throw e;
			}
		})();
		const done = () => {
			connect_promise = null;
		};
		connect_promise.then(done, done);
		return connect_promise;
	}

	async function open_stream(type, host, port) {
		if (typeof host !== "string" || host.length === 0 || host.length > 255) {
			throw new Error("invalid host");
		}
		if (!Number.isInteger(port) || port < 1 || port > 65535) {
			throw new Error("invalid port");
		}
		await ensure_connected();
		if (streams.size >= max_streams) {
			throw new Error("too many streams");
		}
		const id = next_id++;
		if (next_id > 0xffffffff) {
			next_id = 1;
		}
		const stream = new WispStream(self, id, type, host, port);
		streams.set(id, stream);
		stats.streams_opened++;
		self.send_packet(PACKET.CONNECT, id, connect_payload(type, host, port));
		return stream;
	}

	function probe_udp() {
		if (udp_state !== "unknown") {
			return Promise.resolve(udp_state === "yes");
		}
		if (probe_promise) {
			return probe_promise;
		}
		probe_promise = (async () => {
			const stream = await open_stream(STREAM.UDP, DNS_SERVER, 53);
			const outcome = await new Promise(resolve => {
				const timer = set_timeout(() => resolve("no"), probe_timeout_ms);
				const finish = value => {
					clear_timeout(timer);
					resolve(value);
				};
				stream.on_data(() => finish("yes"));
				stream.on_close(() => finish("no"));
				stream.send(build_dns_query("example.com", 0x7777));
			});
			stream.close();
			if (udp_state === "unknown") {
				udp_state = outcome;
			}
			emit_log("info", "wisp udp probe", { udp: udp_state });
			return udp_state === "yes";
		})();
		const clear = () => {
			probe_promise = null;
		};
		probe_promise.then(clear, clear);
		return probe_promise;
	}

	async function resolve_udp(name) {
		const stream = await open_stream(STREAM.UDP, DNS_SERVER, 53);
		const id = Math.floor(random() * 0x10000);
		try {
			return await new Promise((resolve, reject) => {
				const timer = set_timeout(() => reject(new Error("dns timeout")), dns_timeout_ms);
				stream.on_close(() => {
					clear_timeout(timer);
					reject(new Error("dns stream closed"));
				});
				stream.on_data(data => {
					const parsed = parse_dns_response(data);
					if (!parsed || parsed.id !== id) {
						return;
					}
					clear_timeout(timer);
					if (parsed.rcode !== 0 && parsed.rcode !== 3) {
						reject(new Error(`dns rcode ${parsed.rcode}`));
					} else {
						resolve(parsed.ips);
					}
				});
				stream.send(build_dns_query(name, id));
			});
		} finally {
			stream.close();
		}
	}

	const uplink = {
		name: "wisp",
		stats,
		capabilities: {
			http: false,
			tcp: true,
			get udp() {
				return udp_state !== "no";
			},
		},
		probe_udp,
		get open_streams() {
			return streams.size;
		},
		async tcp_open(host, port) {
			return open_stream(STREAM.TCP, host, port);
		},
		async resolve(name) {
			if (typeof name === "string" && is_ipv4(name)) {
				return [name];
			}
			let udp_ok = false;
			try {
				udp_ok = await probe_udp();
			} catch (e) {
				emit_log("debug", "udp probe failed", { error: String(e && e.message || e) });
			}
			if (udp_ok) {
				try {
					return await resolve_udp(name);
				} catch (e) {
					emit_log("debug", "udp dns failed, using doh", { error: String(e && e.message || e) });
				}
			}
			return doh(name);
		},
		close() {
			user_closed = true;
			const socket = ws;
			ws = null;
			for (const stream of Array.from(streams.values())) {
				stream.finish(CLOSE_REASON.UNEXPECTED);
			}
			if (socket) {
				try {
					socket.close();
				} catch (e) {
					emit_log("debug", "close threw", { error: String(e && e.message || e) });
				}
			}
		},
	};

	Object.defineProperty(uplink, "udp_open", {
		enumerable: true,
		get() {
			if (udp_state === "no") {
				return undefined;
			}
			return async (host, port) => {
				if (!(await probe_udp())) {
					throw new Error("wisp server does not accept udp streams");
				}
				return open_stream(STREAM.UDP, host, port);
			};
		},
	});

	return uplink;
}
