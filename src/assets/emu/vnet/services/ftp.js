import { to_bytes, concat, make_clock, IdleWatch, safe, resolve_path, dirname, basename } from "./util.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PRE_LOGIN = new Set(["USER", "PASS", "QUIT", "NOOP", "FEAT", "SYST", "OPTS", "AUTH", "PBSZ", "PROT"]);
const WRITE_CMDS = new Set(["STOR", "APPE", "DELE", "MKD", "RMD", "RNTO"]);

function pad(n, w = 2) {
	return String(n).padStart(w, "0");
}

function list_line(e, now) {
	const d = new Date(e.mtime || 0);
	const old = Math.abs(now - d.getTime()) > 180 * 86400000;
	const when = old
		? `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2)}  ${d.getUTCFullYear()}`
		: `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
	const mode = e.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--";
	return `${mode} 1 ftp ftp ${String(e.size).padStart(8)} ${when} ${e.name}\r\n`;
}

function mdtm(ms) {
	const d = new Date(ms || 0);
	return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`;
}

function to_crlf(bytes) {
	const out = [];
	for (let i = 0; i < bytes.length; i++) {
		if (bytes[i] === 10 && (i === 0 || bytes[i - 1] !== 13)) {
			out.push(13);
		}
		out.push(bytes[i]);
	}
	return Uint8Array.from(out);
}

function from_crlf(bytes) {
	const out = [];
	for (let i = 0; i < bytes.length; i++) {
		if (bytes[i] === 13 && bytes[i + 1] === 10) {
			continue;
		}
		out.push(bytes[i]);
	}
	return Uint8Array.from(out);
}

function parse_host_port(arg) {
	const n = arg.split(",").map((x) => (/^\d{1,3}$/.test(x.trim()) ? Number(x) : NaN));
	if (n.length !== 6 || n.some((x) => !(x >= 0 && x <= 255))) {
		return null;
	}
	return { ip: n.slice(0, 4).join("."), port: n[4] * 256 + n[5] };
}

function parse_eprt(arg) {
	const sep = arg[0];
	if (!sep || sep === " ") {
		return null;
	}
	const p = arg.split(sep);
	if (p.length < 5 || p[1] !== "1" || !/^(\d{1,3}\.){3}\d{1,3}$/.test(p[2]) || !/^\d{1,5}$/.test(p[3])) {
		return null;
	}
	const port = Number(p[3]);
	if (p[2].split(".").some((x) => Number(x) > 255) || port < 1 || port > 65535) {
		return null;
	}
	return { ip: p[2], port };
}

class DataChannel {
	constructor(kind) {
		this.kind = kind;
		this.conn = null;
		this.chunks = [];
		this.size = 0;
		this.closed = false;
		this.waiters = [];
		this.release = () => {};
		this.limit = Infinity;
		this.ip = null;
		this.port = 0;
	}

	attach(conn) {
		this.conn = conn;
		conn.on_data((d) => {
			if (this.size > this.limit) {
				return;
			}
			const b = to_bytes(d).slice();
			this.chunks.push(b);
			this.size += b.length;
			if (this.size > this.limit) {
				safe(() => conn.close());
			}
			this.notify();
		});
		conn.on_close(() => {
			this.closed = true;
			this.notify();
		});
		this.notify();
	}

	notify() {
		for (const w of [...this.waiters]) {
			if (w.pred()) {
				this.waiters.splice(this.waiters.indexOf(w), 1);
				w.done(true);
			}
		}
	}

	until(pred, ms, clock) {
		if (pred()) {
			return Promise.resolve(true);
		}
		return new Promise((resolve) => {
			const w = { pred, done: null };
			const timer = clock.set_timeout(() => {
				const i = this.waiters.indexOf(w);
				if (i >= 0) {
					this.waiters.splice(i, 1);
					resolve(false);
				}
			}, ms);
			w.done = (v) => {
				clock.clear_timeout(timer);
				resolve(v);
			};
			this.waiters.push(w);
		});
	}

	abort() {
		this.release();
		if (this.conn) {
			safe(() => this.conn.close());
		}
		this.closed = true;
		for (const w of this.waiters.splice(0)) {
			w.done(false);
		}
	}
}

export function start_ftp(stack, options = {}) {
	const {
		port = 21,
		fs,
		users = null,
		passive_ports = [49152, 49407],
		max_clients = 8,
		max_file_size = 4 * 1024 * 1024,
		idle_ms = 300000,
		data_timeout_ms = 10000,
		transfer_timeout_ms = 60000,
		banner = "vnet FTP server ready.",
		readonly = false,
		anonymous_write = true,
		ascii_conversion = false,
		log = null,
	} = options;
	if (!fs) {
		throw new TypeError("start_ftp: fs is required");
	}
	const user_count = users instanceof Map ? users.size : users ? Object.keys(users).length : 0;
	const anonymous = options.anonymous ?? user_count === 0;
	const clock = make_clock(options.clock);
	const stats = { connections: 0, rejected: 0, commands: 0, logins: 0, failed_logins: 0, transfers: 0, bytes_in: 0, bytes_out: 0, errors: 0 };
	const sessions = new Set();
	const used_ports = new Set();
	const [pasv_lo, pasv_hi] = passive_ports;
	let cursor = 0;
	let stopped = false;

	function lookup_password(name) {
		if (users instanceof Map) {
			return users.get(name);
		}
		return users && Object.hasOwn(users, name) ? users[name] : undefined;
	}

	function reply(s, code, text) {
		if (s.closed) {
			return;
		}
		const lines = Array.isArray(text) ? text : [text];
		let out = "";
		for (let i = 0; i < lines.length; i++) {
			const last = i === lines.length - 1;
			out += i === 0 || last ? `${code}${last ? " " : "-"}${lines[i]}\r\n` : `${lines[i]}\r\n`;
		}
		safe(() => s.ctrl.send(to_bytes(out)));
	}

	function close_session(s) {
		if (s.closed) {
			return;
		}
		s.closed = true;
		s.watch.stop();
		sessions.delete(s);
		close_data(s);
		safe(() => s.ctrl.close());
	}

	function close_data(s) {
		if (s.data) {
			s.data.abort();
			s.data = null;
		}
	}

	async function stat_of(path) {
		try {
			return (await fs.stat(path)) || null;
		} catch (e) {
			return null;
		}
	}

	function accept(ctrl) {
		if (stopped) {
			safe(() => ctrl.close());
			return;
		}
		const s = {
			ctrl, buf: new Uint8Array(0), queue: [], busy: false, closed: false, user: null,
			authed: false, anon: false, cwd: "/", type: "I", data: null, rnfr: null, fails: 0,
			remote_ip: ctrl.remote?.ip ?? null,
		};
		stats.connections++;
		if (sessions.size >= max_clients) {
			stats.rejected++;
			reply(s, 421, "Too many users.");
			safe(() => ctrl.close());
			return;
		}
		s.watch = new IdleWatch(clock, idle_ms, () => {
			reply(s, 421, "Timeout.");
			close_session(s);
		});
		sessions.add(s);
		s.watch.start();
		ctrl.on_data((d) => on_data(s, d));
		ctrl.on_close(() => close_session(s));
		reply(s, 220, banner);
	}

	function on_data(s, data) {
		if (s.closed) {
			return;
		}
		try {
			s.watch.touch();
			const chunk = to_bytes(data);
			s.buf = s.buf.length ? concat([s.buf, chunk]) : chunk.slice();
			let nl;
			while (!s.closed && (nl = s.buf.indexOf(10)) >= 0) {
				const line = s.buf.subarray(0, nl);
				s.buf = s.buf.subarray(nl + 1);
				if (s.queue.length >= 64) {
					reply(s, 421, "Too many pipelined commands.");
					close_session(s);
					return;
				}
				s.queue.push(decode_line(line));
			}
			if (s.buf.length > 2048) {
				reply(s, 500, "Line too long.");
				close_session(s);
				return;
			}
			run(s);
		} catch (e) {
			stats.errors++;
			close_session(s);
		}
	}

	function decode_line(bytes) {
		const keep = [];
		for (let i = 0; i < bytes.length; i++) {
			if (bytes[i] === 0xff) {
				const next = bytes[i + 1];
				i += next >= 0xfb && next <= 0xfe ? 2 : 1;
			} else {
				keep.push(bytes[i]);
			}
		}
		let end = keep.length;
		while (end > 0 && keep[end - 1] === 13) {
			end--;
		}
		return new TextDecoder().decode(Uint8Array.from(keep.slice(0, end)));
	}

	async function run(s) {
		if (s.busy) {
			return;
		}
		s.busy = true;
		try {
			while (s.queue.length > 0 && !s.closed) {
				const line = s.queue.shift();
				try {
					await execute(s, line);
				} catch (e) {
					stats.errors++;
					if (log) {
						safe(log, "error", `ftp command failed: ${e && e.message}`, { line });
					}
					reply(s, 451, "Local error in processing.");
				}
			}
		} finally {
			s.busy = false;
		}
	}

	async function execute(s, line) {
		if (line.trim() === "") {
			return;
		}
		stats.commands++;
		const sp = line.indexOf(" ");
		const cmd = (sp < 0 ? line : line.slice(0, sp)).toUpperCase();
		const arg = sp < 0 ? "" : line.slice(sp + 1);
		const rnfr = s.rnfr;
		s.rnfr = null;
		if (!s.authed && !PRE_LOGIN.has(cmd)) {
			reply(s, 530, "Please login with USER and PASS.");
			return;
		}
		if (WRITE_CMDS.has(cmd) && (readonly || (s.anon && !anonymous_write))) {
			reply(s, 550, "Permission denied.");
			return;
		}
		switch (cmd) {
			case "USER":
				s.user = arg;
				s.authed = false;
				reply(s, 331, anonymous && (arg === "anonymous" || arg === "ftp") ? "Guest login ok, send your e-mail as password." : "Password required.");
				break;
			case "PASS": {
				if (s.user === null) {
					reply(s, 503, "Login with USER first.");
					break;
				}
				const anon = anonymous && (s.user === "anonymous" || s.user === "ftp");
				const expected = lookup_password(s.user);
				if (anon || (expected !== undefined && expected === arg)) {
					s.authed = true;
					s.anon = anon;
					stats.logins++;
					reply(s, 230, "Login successful.");
				} else {
					stats.failed_logins++;
					reply(s, 530, "Login incorrect.");
					if (++s.fails >= 3) {
						close_session(s);
					}
				}
				break;
			}
			case "QUIT":
				reply(s, 221, "Goodbye.");
				close_session(s);
				break;
			case "NOOP":
				reply(s, 200, "NOOP ok.");
				break;
			case "SYST":
				reply(s, 215, "UNIX Type: L8");
				break;
			case "FEAT":
				reply(s, 211, ["Features:", " EPSV", " MDTM", " SIZE", " UTF8", "End"]);
				break;
			case "OPTS":
				if (/^UTF-?8( ON)?$/i.test(arg.trim())) {
					reply(s, 200, "UTF8 is on.");
				} else {
					reply(s, 501, "Option not understood.");
				}
				break;
			case "PWD":
			case "XPWD":
				reply(s, 257, `"${s.cwd.replaceAll('"', '""')}" is the current directory.`);
				break;
			case "CWD":
			case "XCWD":
			case "CDUP": {
				const target = cmd === "CDUP" ? resolve_path(s.cwd, "..") : resolve_path(s.cwd, arg);
				const st = await stat_of(target);
				if (st && st.type === "dir") {
					s.cwd = target;
					reply(s, 250, "Directory successfully changed.");
				} else {
					reply(s, 550, "Failed to change directory.");
				}
				break;
			}
			case "TYPE": {
				const t = arg.trim().toUpperCase();
				if (t === "A" || t === "A N") {
					s.type = "A";
					reply(s, 200, "Switching to ASCII mode.");
				} else if (t === "I" || t === "L 8") {
					s.type = "I";
					reply(s, 200, "Switching to Binary mode.");
				} else {
					reply(s, 504, "Type not supported.");
				}
				break;
			}
			case "MODE":
				reply(s, arg.trim().toUpperCase() === "S" ? 200 : 504, arg.trim().toUpperCase() === "S" ? "Mode set to S." : "Only stream mode.");
				break;
			case "STRU":
				reply(s, arg.trim().toUpperCase() === "F" ? 200 : 504, arg.trim().toUpperCase() === "F" ? "Structure set to F." : "Only file structure.");
				break;
			case "ALLO":
				reply(s, 202, "No storage allocation necessary.");
				break;
			case "PASV":
			case "EPSV":
				await on_passive(s, cmd, arg);
				break;
			case "PORT":
			case "EPRT": {
				const hp = cmd === "PORT" ? parse_host_port(arg) : parse_eprt(arg);
				if (!hp || hp.port < 1024) {
					reply(s, 501, "Illegal address.");
					break;
				}
				if (s.remote_ip && hp.ip !== s.remote_ip) {
					reply(s, 504, "Address must match the control connection.");
					break;
				}
				close_data(s);
				s.data = new DataChannel("active");
				s.data.ip = hp.ip;
				s.data.port = hp.port;
				reply(s, 200, `${cmd} command successful.`);
				break;
			}
			case "LIST":
			case "NLST":
				await on_list(s, cmd, arg);
				break;
			case "RETR":
				await on_retr(s, arg);
				break;
			case "STOR":
			case "APPE":
				await on_store(s, cmd, arg);
				break;
			case "DELE":
			case "RMD":
			case "XRMD": {
				const path = resolve_path(s.cwd, arg);
				const st = await stat_of(path);
				const want_dir = cmd !== "DELE";
				if (!st || (st.type === "dir") !== want_dir || path === "/") {
					reply(s, 550, want_dir ? "Remove directory failed." : "Delete operation failed.");
					break;
				}
				try {
					await fs.remove(path);
					reply(s, 250, want_dir ? "Remove directory operation successful." : "Delete operation successful.");
				} catch (e) {
					reply(s, 550, want_dir ? "Remove directory failed." : "Delete operation failed.");
				}
				break;
			}
			case "MKD":
			case "XMKD": {
				const path = resolve_path(s.cwd, arg);
				try {
					await fs.mkdir(path);
					reply(s, 257, `"${path.replaceAll('"', '""')}" directory created.`);
				} catch (e) {
					reply(s, 550, "Create directory operation failed.");
				}
				break;
			}
			case "RNFR": {
				const path = resolve_path(s.cwd, arg);
				if (await stat_of(path)) {
					s.rnfr = path;
					reply(s, 350, "Ready for RNTO.");
				} else {
					reply(s, 550, "RNFR command failed.");
				}
				break;
			}
			case "RNTO": {
				if (!rnfr) {
					reply(s, 503, "RNFR required first.");
					break;
				}
				try {
					await fs.rename(rnfr, resolve_path(s.cwd, arg));
					reply(s, 250, "Rename successful.");
				} catch (e) {
					reply(s, 550, "Rename failed.");
				}
				break;
			}
			case "SIZE": {
				const st = await stat_of(resolve_path(s.cwd, arg));
				if (st && st.type === "file") {
					reply(s, 213, String(st.size));
				} else {
					reply(s, 550, "Could not get file size.");
				}
				break;
			}
			case "MDTM": {
				const st = await stat_of(resolve_path(s.cwd, arg));
				if (st && st.type === "file") {
					reply(s, 213, mdtm(st.mtime));
				} else {
					reply(s, 550, "Could not get file modification time.");
				}
				break;
			}
			case "ABOR":
				close_data(s);
				reply(s, 226, "No transfer to abort.");
				break;
			case "HELP":
				reply(s, 214, "Commands are standard RFC 959.");
				break;
			default:
				reply(s, 502, "Command not implemented.");
		}
	}

	function open_passive_listener(s, d) {
		const span = pasv_hi - pasv_lo + 1;
		for (let i = 0; i < span; i++) {
			const p = pasv_lo + (cursor++ % span);
			if (used_ports.has(p)) {
				continue;
			}
			let close;
			try {
				close = stack.listen_tcp(p, (conn) => {
					if (d.conn || d.closed || (s.remote_ip && conn.remote?.ip && conn.remote.ip !== s.remote_ip)) {
						safe(() => conn.close());
						return;
					}
					d.limit = max_file_size;
					d.attach(conn);
					d.release();
				});
			} catch (e) {
				continue;
			}
			used_ports.add(p);
			let released = false;
			d.release = () => {
				if (!released) {
					released = true;
					used_ports.delete(p);
					safe(close);
				}
			};
			return p;
		}
		return 0;
	}

	async function on_passive(s, cmd, arg) {
		if (cmd === "EPSV" && arg.trim()) {
			const a = arg.trim().toUpperCase();
			if (a === "ALL") {
				reply(s, 200, "EPSV ALL ok.");
				return;
			}
			if (a !== "1") {
				reply(s, 522, "Network protocol not supported, use (1).");
				return;
			}
		}
		const ip = stack.ip;
		if (!ip) {
			reply(s, 425, "No local address.");
			return;
		}
		close_data(s);
		const d = new DataChannel("passive");
		const p = open_passive_listener(s, d);
		if (!p) {
			reply(s, 425, "Can't open passive connection.");
			return;
		}
		s.data = d;
		if (cmd === "EPSV") {
			reply(s, 229, `Entering Extended Passive Mode (|||${p}|)`);
		} else {
			reply(s, 227, `Entering Passive Mode (${ip.split(".").join(",")},${p >> 8},${p & 255}).`);
		}
	}

	async function open_data(s, label) {
		const d = s.data;
		s.data = null;
		if (!d) {
			reply(s, 425, "Use PORT or PASV first.");
			return null;
		}
		const mode = s.type === "A" ? "ASCII" : "BINARY";
		d.limit = max_file_size;
		if (d.kind === "active") {
			let conn;
			try {
				conn = await stack.connect_tcp(d.ip, d.port);
			} catch (e) {
				reply(s, 425, "Can't open data connection.");
				return null;
			}
			d.attach(conn);
			reply(s, 150, `Opening ${mode} mode data connection for ${label}.`);
			return d;
		}
		s.data = d;
		reply(s, 150, `Opening ${mode} mode data connection for ${label}.`);
		const ok = await d.until(() => d.conn !== null, data_timeout_ms, clock);
		s.data = null;
		d.release();
		if (!ok) {
			d.abort();
			reply(s, 425, "Can't open data connection.");
			return null;
		}
		return d;
	}

	function send_all(d, bytes) {
		for (let off = 0; off < bytes.length; off += 8192) {
			d.conn.send(bytes.subarray(off, Math.min(off + 8192, bytes.length)));
		}
		stats.bytes_out += bytes.length;
	}

	function finish_send(s, d) {
		safe(() => d.conn.close());
		stats.transfers++;
		reply(s, 226, "Transfer complete.");
	}

	async function on_list(s, cmd, arg) {
		const words = arg.split(" ").filter((w) => w !== "" && !w.startsWith("-"));
		const path = resolve_path(s.cwd, words.join(" "));
		const st = await stat_of(path);
		if (!st) {
			reply(s, 550, "No such file or directory.");
			return;
		}
		const entries = st.type === "dir" ? await fs.list(path) : [st];
		const now = clock.now();
		const text = entries.map((e) => (cmd === "LIST" ? list_line(e, now) : `${e.name}\r\n`)).join("");
		const d = await open_data(s, cmd === "LIST" ? "file list" : "name list");
		if (!d) {
			return;
		}
		try {
			send_all(d, to_bytes(text));
			finish_send(s, d);
		} catch (e) {
			d.abort();
			reply(s, 426, "Data connection closed; transfer aborted.");
		}
	}

	async function on_retr(s, arg) {
		const path = resolve_path(s.cwd, arg);
		const st = await stat_of(path);
		if (!st || st.type !== "file") {
			reply(s, 550, "Failed to open file.");
			return;
		}
		let bytes;
		try {
			bytes = to_bytes(await fs.read(path));
		} catch (e) {
			reply(s, 550, "Failed to open file.");
			return;
		}
		if (ascii_conversion && s.type === "A") {
			bytes = to_crlf(bytes);
		}
		const d = await open_data(s, basename(path));
		if (!d) {
			return;
		}
		try {
			send_all(d, bytes);
			finish_send(s, d);
		} catch (e) {
			d.abort();
			reply(s, 426, "Data connection closed; transfer aborted.");
		}
	}

	async function on_store(s, cmd, arg) {
		if (!arg.trim()) {
			reply(s, 501, "Missing file name.");
			return;
		}
		const path = resolve_path(s.cwd, arg);
		const parent = await stat_of(dirname(path));
		const existing = await stat_of(path);
		if (!parent || parent.type !== "dir" || (existing && existing.type === "dir") || path === "/") {
			reply(s, 553, "Could not create file.");
			return;
		}
		const d = await open_data(s, basename(path));
		if (!d) {
			return;
		}
		const ok = await d.until(() => d.closed || d.size > max_file_size, transfer_timeout_ms, clock);
		if (!ok || d.size > max_file_size) {
			d.abort();
			reply(s, ok ? 552 : 426, ok ? "Exceeded storage allocation." : "Transfer timed out.");
			return;
		}
		let bytes = concat(d.chunks);
		if (ascii_conversion && s.type === "A") {
			bytes = from_crlf(bytes);
		}
		try {
			if (cmd === "APPE" && existing) {
				bytes = concat([to_bytes(await fs.read(path)), bytes]);
			}
			await fs.write(path, bytes);
		} catch (e) {
			reply(s, e && e.code === "ENOSPC" ? 552 : 550, "Could not write file.");
			return;
		}
		stats.bytes_in += bytes.length;
		stats.transfers++;
		reply(s, 226, "Transfer complete.");
	}

	const close_listener = stack.listen_tcp(port, accept);

	return {
		stats,

		sessions() {
			return [...sessions].map((s) => ({ user: s.user, authed: s.authed, cwd: s.cwd, ip: s.remote_ip }));
		},

		stop() {
			if (stopped) {
				return;
			}
			stopped = true;
			safe(close_listener);
			for (const s of [...sessions]) {
				close_session(s);
			}
		},
	};
}
