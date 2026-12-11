import { to_bytes, concat, make_clock, IdleWatch, text_encoder, safe } from "./util.js";

const CONNECT = 1, CONNACK = 2, PUBLISH = 3, PUBACK = 4, PUBREC = 5, PUBREL = 6, PUBCOMP = 7;
const SUBSCRIBE = 8, SUBACK = 9, UNSUBSCRIBE = 10, UNSUBACK = 11, PINGREQ = 12, PINGRESP = 13, DISCONNECT = 14;

const text_decoder = new TextDecoder("utf-8", { fatal: true });
const BAD = Symbol("bad");

class Malformed extends Error {}

class Reader {
	constructor(bytes) {
		this.b = bytes;
		this.o = 0;
	}

	get left() {
		return this.b.length - this.o;
	}

	u8() {
		if (this.o >= this.b.length) {
			throw new Malformed("short packet");
		}
		return this.b[this.o++];
	}

	u16() {
		const hi = this.u8();
		return (hi << 8) | this.u8();
	}

	bytes(n) {
		if (n > this.left) {
			throw new Malformed("short packet");
		}
		const out = this.b.subarray(this.o, this.o + n);
		this.o += n;
		return out;
	}

	bin() {
		return this.bytes(this.u16());
	}

	str() {
		let s;
		try {
			s = text_decoder.decode(this.bin());
		} catch (e) {
			throw new Malformed("bad utf-8");
		}
		if (s.includes("\u0000")) {
			throw new Malformed("NUL in string");
		}
		return s;
	}

	rest() {
		return this.bytes(this.left);
	}
}

// returns null when more bytes are needed, BAD on protocol violation
export function parse_packet(buf, max_packet) {
	if (buf.length < 2) {
		return null;
	}
	let len = 0;
	let mul = 1;
	let i = 1;
	for (let n = 0; ; n++) {
		if (i >= buf.length) {
			return null;
		}
		const b = buf[i++];
		len += (b & 127) * mul;
		mul *= 128;
		if (!(b & 128)) {
			break;
		}
		if (n === 3) {
			return BAD;
		}
	}
	const total = i + len;
	if (total > max_packet) {
		return BAD;
	}
	if (buf.length < total) {
		return null;
	}
	return { type: buf[0] >> 4, flags: buf[0] & 15, body: buf.subarray(i, total), used: total };
}

export function valid_filter(filter) {
	if (typeof filter !== "string" || filter.length === 0 || filter.includes("\u0000")) {
		return false;
	}
	if (text_encoder.encode(filter).length > 65535) {
		return false;
	}
	const levels = filter.split("/");
	for (let i = 0; i < levels.length; i++) {
		const l = levels[i];
		if (l === "#") {
			if (i !== levels.length - 1) {
				return false;
			}
		} else if (l !== "+" && (l.includes("+") || l.includes("#"))) {
			return false;
		}
	}
	return true;
}

export function valid_topic(topic) {
	return typeof topic === "string" && topic.length > 0 && !/[+#\u0000]/.test(topic)
		&& text_encoder.encode(topic).length <= 65535;
}

export function topic_matches(filter, topic) {
	const f = filter.split("/");
	const t = topic.split("/");
	if (t[0].startsWith("$") && (f[0] === "#" || f[0] === "+")) {
		return false;
	}
	for (let i = 0; i < f.length; i++) {
		if (f[i] === "#") {
			return true;
		}
		if (i >= t.length) {
			return false;
		}
		if (f[i] !== "+" && f[i] !== t[i]) {
			return false;
		}
	}
	return f.length === t.length;
}

function enc_str(s) {
	const b = text_encoder.encode(s);
	const out = new Uint8Array(2 + b.length);
	out[0] = b.length >> 8;
	out[1] = b.length & 255;
	out.set(b, 2);
	return out;
}

function frame(first, ...parts) {
	const body = concat(parts);
	const head = [first];
	let n = body.length;
	do {
		let d = n % 128;
		n = Math.floor(n / 128);
		head.push(n > 0 ? d | 128 : d);
	} while (n > 0);
	return concat([Uint8Array.from(head), body]);
}

function require_flags(p, flags) {
	if (p.flags !== flags) {
		throw new Malformed("bad fixed header flags");
	}
}

/**
 * MQTT 3.1.1 broker. Granted QoS is capped at 1: SUBSCRIBE with QoS 2 is
 * granted 1, inbound QoS 2 PUBLISH is deduplicated (PUBREC/PUBREL/PUBCOMP) and
 * forwarded at QoS 1. Unacked QoS 1 messages are redelivered (DUP) only when a
 * persistent session reconnects, as the spec requires.
 */
export function start_mqtt(stack, options = {}) {
	const {
		port = 1883,
		log = null,
		on_event = null,
		authenticate = null,
		max_clients = 16,
		max_packet = 65536,
		max_inflight = 16,
		max_queue = 256,
		max_retained = 256,
		max_subscriptions = 64,
		max_sessions = 64,
		connect_timeout_ms = 10000,
	} = options;
	const clock = make_clock(options.clock);
	const stats = {
		connections: 0, rejected: 0, packets_in: 0, packets_out: 0, published: 0,
		delivered: 0, dropped: 0, malformed: 0, timeouts: 0, wills: 0, errors: 0, retained: 0,
	};
	const sessions = new Map();
	const conns = new Set();
	const retained = new Map();
	const locals = new Set();
	let auto_id = 0;
	let stopped = false;

	function event(type, data) {
		if (log) {
			safe(log, "debug", `mqtt ${type}`, data);
		}
		if (on_event) {
			safe(on_event, { type, ...data });
		}
	}

	function send(conn, bytes) {
		if (conn.closed) {
			return;
		}
		try {
			conn.sock.send(bytes);
			stats.packets_out++;
		} catch (e) {
			drop(conn, false);
		}
	}

	function connack(conn, code, present = false) {
		send(conn, Uint8Array.of(CONNACK << 4, 2, present ? 1 : 0, code));
	}

	function send_publish(conn, topic, payload, qos, retain, pid, dup) {
		const first = (PUBLISH << 4) | (dup ? 8 : 0) | (qos << 1) | (retain ? 1 : 0);
		const id = qos ? Uint8Array.of(pid >> 8, pid & 255) : new Uint8Array(0);
		send(conn, frame(first, enc_str(topic), id, payload));
	}

	function new_session(id, clean) {
		return { id, clean, subs: new Map(), inflight: new Map(), queue: [], next_pid: 1, conn: null };
	}

	function alloc_pid(sess) {
		for (let i = 0; i < 65535; i++) {
			const pid = sess.next_pid;
			sess.next_pid = pid % 65535 + 1;
			if (!sess.inflight.has(pid)) {
				return pid;
			}
		}
		return 0;
	}

	function start_inflight(sess, msg) {
		const pid = alloc_pid(sess);
		if (!pid) {
			stats.dropped++;
			return;
		}
		sess.inflight.set(pid, msg);
		stats.delivered++;
		send_publish(sess.conn, msg.topic, msg.payload, 1, msg.retain, pid, false);
	}

	function drain(sess) {
		while (sess.conn && sess.queue.length > 0 && sess.inflight.size < max_inflight) {
			start_inflight(sess, sess.queue.shift());
		}
	}

	function deliver(sess, topic, payload, qos, retain) {
		if (sess.conn) {
			if (qos === 0) {
				stats.delivered++;
				send_publish(sess.conn, topic, payload, 0, retain, 0, false);
				return;
			}
			if (sess.inflight.size < max_inflight) {
				start_inflight(sess, { topic, payload, retain });
				return;
			}
		} else if (qos === 0) {
			stats.dropped++;
			return;
		}
		if (sess.queue.length >= max_queue) {
			sess.queue.shift();
			stats.dropped++;
		}
		sess.queue.push({ topic, payload, retain });
	}

	function route(topic, payload, qos, retain, origin) {
		stats.published++;
		if (retain) {
			if (payload.length === 0) {
				retained.delete(topic);
			} else if (retained.has(topic) || retained.size < max_retained) {
				retained.set(topic, { payload, qos });
			} else {
				stats.dropped++;
			}
			stats.retained = retained.size;
		}
		for (const sess of [...sessions.values()]) {
			let granted = -1;
			for (const [f, q] of sess.subs) {
				if (q > granted && topic_matches(f, topic)) {
					granted = q;
				}
			}
			if (granted >= 0) {
				deliver(sess, topic, payload, Math.min(qos, granted), false);
			}
		}
		for (const l of [...locals]) {
			if (topic_matches(l.filter, topic)) {
				safe(l.fn, topic, payload.slice(), { qos, retain: false });
			}
		}
		event("publish", { topic, payload, qos, retain, client_id: origin });
	}

	function drop(conn, clean) {
		if (conn.closed) {
			return;
		}
		conn.closed = true;
		conn.watch.stop();
		conns.delete(conn);
		const sess = conn.session;
		if (sess && sess.conn === conn) {
			sess.conn = null;
			if (sess.clean && sessions.get(sess.id) === sess) {
				sessions.delete(sess.id);
			}
		}
		const will = clean ? null : conn.will;
		conn.will = null;
		safe(() => conn.sock.close());
		if (sess) {
			event("disconnect", { client_id: sess.id, clean });
		}
		if (will) {
			stats.wills++;
			event("will", { client_id: sess.id, topic: will.topic });
			route(will.topic, will.payload, Math.min(will.qos, 1), will.retain, sess.id);
		}
	}

	function malformed(conn, why) {
		stats.malformed++;
		if (log) {
			safe(log, "warn", `mqtt malformed packet: ${why}`, { client_id: conn.session?.id ?? null });
		}
		drop(conn, false);
	}

	function accept(sock) {
		if (stopped || conns.size >= max_clients) {
			stats.rejected++;
			safe(() => sock.close());
			return;
		}
		const conn = {
			sock, buf: new Uint8Array(0), state: "new", session: null, will: null,
			qos2_in: new Set(), username: null, keep_alive: 0, connected_at: 0,
			closed: false, paused: false, remote: sock.remote || {},
		};
		conn.watch = new IdleWatch(clock, connect_timeout_ms, () => {
			stats.timeouts++;
			drop(conn, false);
		});
		conns.add(conn);
		stats.connections++;
		conn.watch.start();
		sock.on_data((d) => on_data(conn, d));
		sock.on_close(() => drop(conn, false));
	}

	function on_data(conn, data) {
		if (conn.closed) {
			return;
		}
		try {
			const chunk = to_bytes(data);
			conn.watch.touch();
			conn.buf = conn.buf.length ? concat([conn.buf, chunk]) : chunk.slice();
			pump(conn);
		} catch (e) {
			stats.errors++;
			drop(conn, false);
		}
	}

	function pump(conn) {
		for (let guard = 0; !conn.closed && !conn.paused && guard < 10000; guard++) {
			const p = parse_packet(conn.buf, max_packet);
			if (p === null) {
				return;
			}
			if (p === BAD) {
				malformed(conn, "bad length");
				return;
			}
			conn.buf = conn.buf.subarray(p.used);
			stats.packets_in++;
			try {
				dispatch(conn, p);
			} catch (e) {
				if (e instanceof Malformed) {
					malformed(conn, e.message);
				} else {
					stats.errors++;
					if (log) {
						safe(log, "error", `mqtt internal error: ${e && e.message}`, null);
					}
					drop(conn, false);
				}
				return;
			}
		}
	}

	function dispatch(conn, p) {
		if (conn.state !== "ready") {
			if (conn.state !== "new" || p.type !== CONNECT) {
				throw new Malformed("expected a single CONNECT first");
			}
			require_flags(p, 0);
			on_connect(conn, p);
			return;
		}
		switch (p.type) {
			case PUBLISH:
				on_publish(conn, p);
				break;
			case PUBACK: {
				require_flags(p, 0);
				const r = new Reader(p.body);
				const pid = r.u16();
				const sess = conn.session;
				if (sess.inflight.delete(pid)) {
					drain(sess);
				}
				break;
			}
			case PUBREL: {
				require_flags(p, 2);
				const pid = new Reader(p.body).u16();
				conn.qos2_in.delete(pid);
				send(conn, Uint8Array.of(PUBCOMP << 4, 2, pid >> 8, pid & 255));
				break;
			}
			case PUBREC:
			case PUBCOMP:
				require_flags(p, 0);
				break;
			case SUBSCRIBE:
				on_subscribe(conn, p);
				break;
			case UNSUBSCRIBE:
				on_unsubscribe(conn, p);
				break;
			case PINGREQ:
				require_flags(p, 0);
				if (p.body.length) {
					throw new Malformed("PINGREQ with body");
				}
				send(conn, Uint8Array.of(PINGRESP << 4, 0));
				break;
			case DISCONNECT:
				require_flags(p, 0);
				if (p.body.length) {
					throw new Malformed("DISCONNECT with body");
				}
				drop(conn, true);
				break;
			default:
				throw new Malformed(`unexpected packet type ${p.type}`);
		}
	}

	function on_connect(conn, p) {
		const r = new Reader(p.body);
		if (r.str() !== "MQTT") {
			throw new Malformed("bad protocol name");
		}
		const level = r.u8();
		const flags = r.u8();
		const keep = r.u16();
		const will_flag = (flags >> 2) & 1;
		const will_qos = (flags >> 3) & 3;
		const will_retain = (flags >> 5) & 1;
		const has_pass = (flags >> 6) & 1;
		const has_user = (flags >> 7) & 1;
		const clean = !!((flags >> 1) & 1);
		if ((flags & 1) || will_qos === 3 || (!will_flag && (will_qos || will_retain)) || (has_pass && !has_user)) {
			throw new Malformed("bad connect flags");
		}
		let client_id = r.str();
		let will = null;
		if (will_flag) {
			const topic = r.str();
			if (!valid_topic(topic)) {
				throw new Malformed("bad will topic");
			}
			will = { topic, payload: r.bin().slice(), qos: will_qos, retain: !!will_retain };
		}
		const username = has_user ? r.str() : null;
		const password = has_pass ? new TextDecoder().decode(r.bin()) : null;
		if (r.left) {
			throw new Malformed("trailing bytes in CONNECT");
		}
		if (level !== 4) {
			connack(conn, 1);
			drop(conn, true);
			return;
		}
		if (client_id.length === 0) {
			if (!clean) {
				connack(conn, 2);
				drop(conn, true);
				return;
			}
			client_id = `auto-${++auto_id}`;
		} else if (client_id.length > 256) {
			connack(conn, 2);
			drop(conn, true);
			return;
		}
		conn.state = "auth";
		const finish = (ok, async_) => {
			if (conn.closed) {
				return;
			}
			if (!ok) {
				connack(conn, username === null ? 5 : 4);
				drop(conn, true);
				return;
			}
			conn.paused = false;
			conn.username = username;
			complete_connect(conn, { client_id, clean, keep, will });
			if (async_) {
				pump(conn);
			}
		};
		let res = true;
		if (authenticate) {
			try {
				res = authenticate(username, password);
			} catch (e) {
				res = false;
			}
		}
		if (res && typeof res.then === "function") {
			conn.paused = true;
			res.then((v) => finish(!!v, true), () => finish(false, true));
		} else {
			finish(!!res, false);
		}
	}

	function complete_connect(conn, { client_id, clean, keep, will }) {
		const old = sessions.get(client_id);
		if (old && old.conn) {
			drop(old.conn, false);
		}
		let sess = sessions.get(client_id) || null;
		let present = false;
		if (clean) {
			sessions.delete(client_id);
			sess = null;
		} else if (sess) {
			present = true;
		}
		if (!sess) {
			sess = new_session(client_id, clean);
			if (!clean) {
				const offline = [...sessions.values()].filter((s) => !s.conn && !s.clean);
				if (offline.length >= max_sessions) {
					sessions.delete(offline[0].id);
				}
			}
			sessions.set(client_id, sess);
		}
		sess.conn = conn;
		conn.session = sess;
		conn.state = "ready";
		conn.will = will;
		conn.keep_alive = keep;
		conn.connected_at = clock.now();
		conn.watch.reconfigure(keep > 0 ? keep * 1500 : 0);
		connack(conn, 0, present);
		event("connect", { client_id, ip: conn.remote.ip ?? null, port: conn.remote.port ?? null, clean, username: conn.username });
		if (present) {
			for (const [pid, m] of sess.inflight) {
				send_publish(conn, m.topic, m.payload, 1, m.retain, pid, true);
			}
		}
		drain(sess);
	}

	function on_publish(conn, p) {
		const qos = (p.flags >> 1) & 3;
		if (qos === 3) {
			throw new Malformed("QoS 3");
		}
		const r = new Reader(p.body);
		const topic = r.str();
		if (!valid_topic(topic)) {
			throw new Malformed("bad topic name");
		}
		let pid = 0;
		if (qos > 0) {
			pid = r.u16();
			if (!pid) {
				throw new Malformed("zero packet id");
			}
		}
		const payload = r.rest().slice();
		const retain = !!(p.flags & 1);
		const id = conn.session.id;
		if (qos === 2) {
			if (!conn.qos2_in.has(pid)) {
				if (conn.qos2_in.size >= 256) {
					conn.qos2_in.delete(conn.qos2_in.values().next().value);
				}
				conn.qos2_in.add(pid);
				route(topic, payload, 1, retain, id);
			}
			send(conn, Uint8Array.of(PUBREC << 4, 2, pid >> 8, pid & 255));
			return;
		}
		route(topic, payload, qos, retain, id);
		if (qos === 1) {
			send(conn, Uint8Array.of(PUBACK << 4, 2, pid >> 8, pid & 255));
		}
	}

	function on_subscribe(conn, p) {
		require_flags(p, 2);
		const r = new Reader(p.body);
		const pid = r.u16();
		if (!pid) {
			throw new Malformed("zero packet id");
		}
		const items = [];
		while (r.left > 0) {
			const filter = r.str();
			const q = r.u8();
			if (q > 2) {
				throw new Malformed("bad requested QoS");
			}
			items.push([filter, q]);
		}
		if (items.length === 0) {
			throw new Malformed("SUBSCRIBE without topics");
		}
		const sess = conn.session;
		const codes = [];
		const granted = [];
		for (const [filter, q] of items) {
			if (!valid_filter(filter) || (!sess.subs.has(filter) && sess.subs.size >= max_subscriptions)) {
				codes.push(0x80);
				continue;
			}
			const g = Math.min(q, 1);
			sess.subs.set(filter, g);
			codes.push(g);
			granted.push([filter, g]);
			event("subscribe", { client_id: sess.id, filter, qos: g });
		}
		send(conn, frame(SUBACK << 4, Uint8Array.of(pid >> 8, pid & 255), Uint8Array.from(codes)));
		for (const [filter, g] of granted) {
			for (const [topic, m] of retained) {
				if (topic_matches(filter, topic)) {
					deliver(sess, topic, m.payload, Math.min(m.qos, g), true);
				}
			}
		}
	}

	function on_unsubscribe(conn, p) {
		require_flags(p, 2);
		const r = new Reader(p.body);
		const pid = r.u16();
		if (!pid || r.left === 0) {
			throw new Malformed("bad UNSUBSCRIBE");
		}
		while (r.left > 0) {
			const filter = r.str();
			if (conn.session.subs.delete(filter)) {
				event("unsubscribe", { client_id: conn.session.id, filter });
			}
		}
		send(conn, Uint8Array.of(UNSUBACK << 4, 2, pid >> 8, pid & 255));
	}

	const close_listener = stack.listen_tcp(port, accept);

	return {
		stats,

		publish(topic, payload, { retain = false, qos = 0 } = {}) {
			if (!valid_topic(topic)) {
				throw new TypeError("invalid topic name");
			}
			const bytes = to_bytes(payload).slice();
			if (bytes.length + topic.length > max_packet - 16) {
				throw new RangeError("payload too large");
			}
			route(topic, bytes, Math.min(qos | 0, 1), !!retain, null);
		},

		subscribe_local(filter, fn) {
			if (!valid_filter(filter)) {
				throw new TypeError("invalid topic filter");
			}
			const rec = { filter, fn };
			locals.add(rec);
			for (const [topic, m] of retained) {
				if (topic_matches(filter, topic)) {
					safe(fn, topic, m.payload.slice(), { qos: m.qos, retain: true });
				}
			}
			return () => {
				locals.delete(rec);
			};
		},

		clients() {
			const out = [];
			for (const c of conns) {
				if (c.state !== "ready") {
					continue;
				}
				out.push({
					client_id: c.session.id,
					ip: c.remote.ip ?? null,
					port: c.remote.port ?? null,
					username: c.username,
					keep_alive: c.keep_alive,
					clean: c.session.clean,
					connected_at: c.connected_at,
					inflight: c.session.inflight.size,
					subscriptions: [...c.session.subs].map(([filter, qos]) => ({ filter, qos })),
				});
			}
			return out;
		},

		retained_messages() {
			return [...retained].map(([topic, m]) => ({ topic, payload: m.payload.slice(), qos: m.qos }));
		},

		stop() {
			if (stopped) {
				return;
			}
			stopped = true;
			safe(close_listener);
			for (const c of [...conns]) {
				c.will = null;
				drop(c, true);
			}
			sessions.clear();
			retained.clear();
			locals.clear();
		},
	};
}
