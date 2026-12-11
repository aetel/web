import { Port } from "./port.js";
import { is_valid_frame, mac_to_string, parse_mac } from "./frame.js";
import { MacTranslator } from "./mac_translate.js";
import { SignalingClient } from "./signaling_client.js";

const DOWN_MS = 20000;
const MAX_CTL = 4096;
const MAX_SDP = 12000;
const MAX_BOARD_MACS = 16;
const ROOM_RE = /^[A-Za-z0-9]{8,64}$/;

function plain_candidate(candidate) {
	const c = typeof candidate.toJSON === "function" ? candidate.toJSON() : candidate;
	return { candidate: c.candidate, sdpMid: c.sdpMid ?? null, sdpMLineIndex: c.sdpMLineIndex ?? null };
}

function connection_state(pc) {
	if (pc.connectionState) {
		return pc.connectionState;
	}
	const s = pc.iceConnectionState;
	return s === "completed" ? "connected" : s || "new";
}

function is_buffer(data) {
	return Object.prototype.toString.call(data) === "[object ArrayBuffer]";
}

// One port of a VSwitch that stands for the whole WebRTC mesh of a signaling room.
// Negotiation: the peer with the lower seq offers (data channels eth + ctl created by
// the offerer, nothing negotiated out of band); the other answers. Each offer carries
// data.gen, an id of the offerer's RTCPeerConnection: a new gen means a fresh
// connection, the same gen means renegotiation (ICE restart) on the existing one.
export class RtcPort extends Port {
	constructor(options) {
		super("room:" + options.room, "room");
		if (!ROOM_RE.test(String(options.room))) {
			throw new Error("room code must be 8 to 64 letters or digits");
		}
		this.room = String(options.room);
		this.nick = String(options.name || "anon").slice(0, 32);
		this.url = String(options.signaling_url).replace(/\/+$/, "") + "/room/" + this.room;
		this.password = options.password;
		this.token = options.token;
		this.RTCPeerConnection = options.RTCPeerConnection || globalThis.RTCPeerConnection;
		this.WebSocket = options.WebSocket || globalThis.WebSocket;
		this.log = options.log || (() => {});
		this.now = options.now || Date.now;
		this.set_timeout = options.set_timeout || ((fn, ms) => setTimeout(fn, ms));
		this.clear_timeout = options.clear_timeout || (h => clearTimeout(h));
		this.max_buffered = options.max_buffered ?? 262144;
		this.host_grace_ms = options.host_grace_ms ?? 8000;
		this.on_peers = options.on_peers || null;
		this.on_gateway_host = options.on_gateway_host || null;
		this.on_state = options.on_state || null;
		this.on_error = options.on_error || null;
		Object.assign(this.stats, { sent: 0, backpressure: 0, no_peers: 0, signal_invalid: 0, ctl_invalid: 0, rtc_errors: 0, errors: 0 });
		this.translator = new MacTranslator();
		this.state = "idle";
		this.self_id = null;
		this.seq = null;
		this.ice = { iceServers: [] };
		this.session = Math.random().toString(36).slice(2, 10);
		this.gen_counter = 0;
		this.sig = null;
		this.known = new Map();
		this.links = new Map();
		this.host = null;
		this.host_timer = null;
		this.set_link(false);
	}

	connect() {
		if (this.sig) {
			return;
		}
		if (typeof this.RTCPeerConnection !== "function") {
			throw new Error("no RTCPeerConnection implementation");
		}
		const sig = new SignalingClient({
			url: this.url, name: this.nick, password: this.password, token: this.token,
			WebSocket: this.WebSocket, log: this.log, now: this.now,
			set_timeout: this.set_timeout, clear_timeout: this.clear_timeout,
		});
		this.sig = sig;
		sig.on("state", state => this.set_state(state));
		sig.on("welcome", msg => this.guard(() => this.on_welcome(msg)));
		sig.on("peer-joined", msg => this.guard(() => this.on_peer_joined(msg)));
		sig.on("peer-left", msg => this.guard(() => this.on_peer_left(msg)));
		sig.on("signal", msg => this.guard(() => this.on_signal(msg)));
		sig.on("error", info => {
			this.last_error = info;
			this.callback(this.on_error, info);
		});
		sig.connect();
	}

	close() {
		if (this.sig) {
			this.sig.close();
			this.sig = null;
		}
		for (const link of [...this.links.values()]) {
			this.destroy_link(link);
		}
		this.links.clear();
		this.known.clear();
		this.host = null;
		this.clear_host_timer();
		this.seq = null;
		this.self_id = null;
		this.translator.set_seq(null);
		this.set_state("closed");
		this.set_link(false);
		super.close();
	}

	guard(fn) {
		try {
			fn();
		} catch (e) {
			this.stats.errors++;
			this.log("error", "rtc_port callback failed", String(e && e.stack || e));
		}
	}

	callback(fn, ...args) {
		if (fn) {
			this.guard(() => fn(...args));
		}
	}

	set_state(state) {
		if (state === this.state) {
			return;
		}
		this.state = state;
		this.update_link();
		this.callback(this.on_state, state);
	}

	update_link() {
		const up = this.state === "open" || [...this.links.values()].some(l => l.state === "connected");
		this.set_link(up);
	}

	register_local_mac(mac) {
		const room = this.translator.register(mac);
		if (!room && this.seq !== null) {
			return null;
		}
		for (const link of this.links.values()) {
			this.send_hello(link);
		}
		return room ? mac_to_string(room) : null;
	}

	peers() {
		return [...this.known.values()].sort((a, b) => a.seq - b.seq).map(p => {
			const link = this.links.get(p.id);
			return {
				id: p.id, seq: p.seq, name: p.name,
				state: link ? link.state : "waiting",
				frames_in: link ? link.frames_in : 0,
				frames_out: link ? link.frames_out : 0,
				dropped: link ? link.dropped : 0,
				invalid: link ? link.invalid : 0,
				board_macs: link ? link.board_macs.slice() : [],
			};
		});
	}

	gateway_host() {
		return this.host;
	}

	changed() {
		this.update_link();
		this.callback(this.on_peers, this.peers());
		this.elect();
	}

	elect() {
		if (this.seq === null) {
			return;
		}
		let seq = this.seq;
		for (const link of this.links.values()) {
			if (link.state === "connected" && link.seq < seq) {
				seq = link.seq;
			}
		}
		this.clear_host_timer();
		// first decision only: a newcomer waits (up to host_grace_ms) for lower-seq peers it
		// has not reached yet, otherwise it would briefly act as a second gateway
		if (this.host === null && this.host_grace_ms > 0) {
			const t = this.now();
			let wait = 0;
			for (const link of this.links.values()) {
				if (!link.was_connected && link.state !== "closed" && link.seq < seq) {
					wait = Math.max(wait, link.created + this.host_grace_ms - t);
				}
			}
			if (wait > 0) {
				this.host_timer = this.set_timeout(() => this.guard(() => {
					this.host_timer = null;
					this.elect();
				}), wait);
				return;
			}
		}
		if (this.host && this.host.seq === seq) {
			return;
		}
		this.host = { is_self: seq === this.seq, seq };
		this.callback(this.on_gateway_host, this.host.is_self, seq);
	}

	clear_host_timer() {
		if (this.host_timer !== null) {
			this.clear_timeout(this.host_timer);
			this.host_timer = null;
		}
	}

	on_welcome(msg) {
		const you = msg.you;
		if (!you || typeof you.id !== "string" || !Number.isInteger(you.seq) || you.seq < 1 || !Array.isArray(msg.peers)) {
			this.stats.signal_invalid++;
			return;
		}
		if (this.self_id !== null && this.self_id !== you.id) {
			for (const link of [...this.links.values()]) {
				this.destroy_link(link);
			}
			this.links.clear();
			this.known.clear();
			this.host = null;
		}
		const seq_changed = this.seq !== you.seq;
		this.self_id = you.id;
		this.seq = you.seq;
		this.translator.set_seq(you.seq);
		if (msg.ice && Array.isArray(msg.ice.iceServers)) {
			this.ice = { iceServers: msg.ice.iceServers };
		}
		const listed = new Map();
		for (const p of msg.peers) {
			const peer = this.parse_peer(p);
			if (peer && peer.id !== you.id) {
				listed.set(peer.id, peer);
			}
		}
		for (const id of [...this.known.keys()]) {
			if (!listed.has(id)) {
				this.remove_peer(id);
			}
		}
		for (const peer of listed.values()) {
			this.add_peer(peer);
		}
		if (seq_changed) {
			for (const link of this.links.values()) {
				this.send_hello(link);
			}
		}
		this.changed();
	}

	parse_peer(p) {
		if (!p || typeof p.id !== "string" || !Number.isInteger(p.seq) || p.seq < 1) {
			this.stats.signal_invalid++;
			return null;
		}
		return { id: p.id, seq: p.seq, name: typeof p.name === "string" ? p.name.slice(0, 64) : "" };
	}

	on_peer_joined(msg) {
		const peer = this.parse_peer(msg.peer);
		if (peer && peer.id !== this.self_id) {
			this.add_peer(peer);
			this.changed();
		}
	}

	on_peer_left(msg) {
		if (typeof msg.id === "string" && this.known.has(msg.id)) {
			this.remove_peer(msg.id);
			this.changed();
		}
	}

	add_peer(peer) {
		this.known.set(peer.id, peer);
		if (!this.links.has(peer.id)) {
			this.new_link(peer);
		}
	}

	remove_peer(id) {
		this.known.delete(id);
		const link = this.links.get(id);
		if (link) {
			this.destroy_link(link);
			this.links.delete(id);
		}
	}

	new_link(peer) {
		const link = {
			id: peer.id, seq: peer.seq, pc: null, gen: null, eth: null, ctl: null,
			state: "waiting", was_connected: false, down_timer: null, created: this.now(), remote_ready: false,
			pending: [], out_candidates: [], sdp_sent: false, work: Promise.resolve(),
			frames_in: 0, frames_out: 0, dropped: 0, invalid: 0, board_macs: [],
		};
		this.links.set(peer.id, link);
		if (this.seq < peer.seq) {
			this.start_offer(link);
		}
		return link;
	}

	is_offerer(link) {
		return this.seq < link.seq;
	}

	destroy_link(link) {
		if (link.down_timer !== null) {
			this.clear_timeout(link.down_timer);
			link.down_timer = null;
		}
		this.close_pc(link);
		link.state = "closed";
	}

	close_pc(link) {
		const pc = link.pc;
		link.pc = null;
		link.eth = null;
		link.ctl = null;
		link.remote_ready = false;
		link.pending = [];
		link.out_candidates = [];
		if (pc) {
			pc.onicecandidate = pc.onconnectionstatechange = pc.oniceconnectionstatechange = pc.ondatachannel = null;
			try {
				pc.close();
			} catch (e) {}
		}
	}

	create_pc(link, gen) {
		this.close_pc(link);
		const pc = new this.RTCPeerConnection({ iceServers: this.ice.iceServers });
		link.pc = pc;
		link.gen = gen;
		link.sdp_sent = false;
		pc.onicecandidate = event => {
			if (link.pc !== pc || !event || !event.candidate) {
				return;
			}
			const data = { candidate: plain_candidate(event.candidate), gen };
			if (link.sdp_sent) {
				this.send_signal(link.id, data);
			} else {
				link.out_candidates.push(data);
			}
		};
		pc.onconnectionstatechange = pc.oniceconnectionstatechange = () => this.guard(() => this.refresh(link, pc));
		pc.ondatachannel = event => this.guard(() => this.attach_channel(link, pc, event.channel));
		return pc;
	}

	send_signal(to, data) {
		if (this.sig) {
			this.sig.signal(to, data);
		}
	}

	send_sdp(link, description) {
		this.send_signal(link.id, { sdp: { type: description.type, sdp: description.sdp }, gen: link.gen });
		link.sdp_sent = true;
		const queued = link.out_candidates;
		link.out_candidates = [];
		for (const data of queued) {
			this.send_signal(link.id, data);
		}
	}

	start_offer(link) {
		this.gen_counter++;
		const gen = this.session + "." + this.gen_counter;
		try {
			const pc = this.create_pc(link, gen);
			this.attach_channel(link, pc, pc.createDataChannel("eth", { ordered: false, maxRetransmits: 0 }));
			this.attach_channel(link, pc, pc.createDataChannel("ctl"));
		} catch (e) {
			this.stats.rtc_errors++;
			this.log("error", "cannot create connection to " + link.id, String(e));
			this.close_pc(link);
			return;
		}
		this.refresh(link, link.pc);
		this.negotiate(link, false);
	}

	async negotiate(link, restart) {
		const pc = link.pc;
		if (restart) {
			link.sdp_sent = false;
		}
		try {
			const offer = await pc.createOffer(restart ? { iceRestart: true } : undefined);
			if (link.pc !== pc) {
				return;
			}
			await pc.setLocalDescription(offer);
			if (link.pc !== pc) {
				return;
			}
			this.send_sdp(link, offer);
		} catch (e) {
			this.stats.rtc_errors++;
			this.log("warn", "offer to " + link.id + " failed", String(e));
		}
	}

	on_signal(msg) {
		const link = typeof msg.from === "string" ? this.links.get(msg.from) : null;
		const data = msg.data;
		if (!link || !data || typeof data !== "object") {
			this.stats.signal_invalid++;
			return;
		}
		link.work = link.work.then(() => this.handle_signal(link, data)).catch(e => {
			this.stats.rtc_errors++;
			this.log("warn", "signal from " + link.id + " failed", String(e));
		});
	}

	async handle_signal(link, data) {
		if (this.links.get(link.id) !== link) {
			return;
		}
		const gen = typeof data.gen === "string" ? data.gen : "";
		if (data.sdp) {
			const { type, sdp } = data.sdp;
			if ((type !== "offer" && type !== "answer") || typeof sdp !== "string" || sdp.length > MAX_SDP) {
				this.stats.signal_invalid++;
				return;
			}
			if (type === "offer") {
				await this.handle_offer(link, { type, sdp }, gen);
			} else {
				await this.handle_answer(link, { type, sdp }, gen);
			}
		} else if (data.candidate && typeof data.candidate === "object" && typeof data.candidate.candidate === "string") {
			await this.handle_candidate(link, data.candidate, gen);
		} else {
			this.stats.signal_invalid++;
		}
	}

	async handle_offer(link, description, gen) {
		if (this.is_offerer(link)) {
			this.stats.signal_invalid++;
			this.log("warn", "offer from " + link.id + " violates the glare rule");
			return;
		}
		let pc = link.pc;
		if (!pc || link.gen !== gen) {
			pc = this.create_pc(link, gen);
		}
		link.sdp_sent = false;
		await pc.setRemoteDescription(description);
		if (link.pc !== pc) {
			return;
		}
		await this.flush_candidates(link, pc);
		const answer = await pc.createAnswer();
		if (link.pc !== pc) {
			return;
		}
		await pc.setLocalDescription(answer);
		if (link.pc !== pc) {
			return;
		}
		this.send_sdp(link, answer);
	}

	async handle_answer(link, description, gen) {
		const pc = link.pc;
		if (!this.is_offerer(link) || !pc || link.gen !== gen) {
			this.stats.signal_invalid++;
			return;
		}
		await pc.setRemoteDescription(description);
		if (link.pc !== pc) {
			return;
		}
		await this.flush_candidates(link, pc);
	}

	async handle_candidate(link, candidate, gen) {
		const pc = link.pc;
		if (!pc || link.gen !== gen) {
			this.stats.signal_invalid++;
			return;
		}
		if (!link.remote_ready) {
			if (link.pending.length < 64) {
				link.pending.push(candidate);
			}
			return;
		}
		await this.add_candidate(pc, candidate);
	}

	async flush_candidates(link, pc) {
		link.remote_ready = true;
		const pending = link.pending;
		link.pending = [];
		for (const candidate of pending) {
			await this.add_candidate(pc, candidate);
		}
	}

	async add_candidate(pc, candidate) {
		try {
			await pc.addIceCandidate(candidate);
		} catch (e) {
			this.log("debug", "addIceCandidate failed", String(e));
		}
	}

	attach_channel(link, pc, channel) {
		if (!channel || link.pc !== pc) {
			return;
		}
		if (channel.label !== "eth" && channel.label !== "ctl") {
			this.stats.signal_invalid++;
			try {
				channel.close();
			} catch (e) {}
			return;
		}
		const eth = channel.label === "eth";
		if (eth) {
			link.eth = channel;
		} else {
			link.ctl = channel;
		}
		channel.binaryType = "arraybuffer";
		channel.onopen = () => this.guard(() => {
			if (link.pc !== pc) {
				return;
			}
			if (!eth) {
				this.send_hello(link);
			}
			this.refresh(link, pc);
		});
		channel.onclose = () => this.guard(() => {
			if (link.pc === pc) {
				this.refresh(link, pc);
			}
		});
		channel.onerror = () => this.log("debug", "data channel error", link.id + "/" + channel.label);
		channel.onmessage = event => this.guard(() => {
			if (link.pc !== pc) {
				return;
			}
			if (eth) {
				this.on_eth(link, event.data);
			} else {
				this.on_ctl(link, event.data);
			}
		});
		if (channel.readyState === "open") {
			channel.onopen();
		}
	}

	refresh(link, pc) {
		if (link.pc !== pc || this.links.get(link.id) !== link) {
			return;
		}
		const conn = connection_state(pc);
		const usable = link.eth && link.eth.readyState === "open" && (conn === "connected" || conn === "completed");
		let state;
		if (usable) {
			state = "connected";
			link.was_connected = true;
		} else if (conn === "failed" || conn === "closed") {
			state = "failed";
		} else {
			state = link.was_connected ? "reconnecting" : "connecting";
		}
		const previous = link.state;
		if (state === "connected") {
			if (link.down_timer !== null) {
				this.clear_timeout(link.down_timer);
				link.down_timer = null;
			}
		} else if (link.down_timer === null) {
			link.down_timer = this.set_timeout(() => this.guard(() => this.recycle(link, pc)), DOWN_MS);
		}
		if (state === "failed" && previous !== "failed" && this.is_offerer(link)) {
			this.negotiate(link, true);
		}
		if (state !== previous) {
			link.state = state;
			this.changed();
		}
	}

	// connection stayed down: drop it and, because the peer is still in the room, start over
	recycle(link, pc) {
		link.down_timer = null;
		if (link.pc !== pc || this.links.get(link.id) !== link) {
			return;
		}
		this.log("info", "connection to " + link.id + " down for " + DOWN_MS + " ms, retrying");
		this.close_pc(link);
		link.state = "waiting";
		link.was_connected = false;
		const peer = this.known.get(link.id);
		if (peer && this.is_offerer(link)) {
			this.start_offer(link);
		}
		this.changed();
	}

	send_hello(link) {
		const ch = link.ctl;
		if (!ch || ch.readyState !== "open" || this.seq === null) {
			return;
		}
		try {
			ch.send(JSON.stringify({ t: "hello", seq: this.seq, board_macs: this.translator.local_macs() }));
		} catch (e) {
			this.log("debug", "hello failed", String(e));
		}
	}

	on_ctl(link, data) {
		if (typeof data !== "string" || data.length > MAX_CTL) {
			this.stats.ctl_invalid++;
			return;
		}
		let msg;
		try {
			msg = JSON.parse(data);
		} catch (e) {
			this.stats.ctl_invalid++;
			return;
		}
		if (!msg || msg.t !== "hello") {
			return;
		}
		if (msg.seq !== link.seq || !Array.isArray(msg.board_macs) || msg.board_macs.length > MAX_BOARD_MACS) {
			this.stats.ctl_invalid++;
			return;
		}
		const macs = [];
		for (const text of msg.board_macs) {
			const bytes = typeof text === "string" ? parse_mac(text) : null;
			if (!bytes) {
				this.stats.ctl_invalid++;
				return;
			}
			macs.push(mac_to_string(bytes));
		}
		link.board_macs = macs;
		this.changed();
	}

	on_eth(link, data) {
		let frame = null;
		if (is_buffer(data)) {
			frame = new Uint8Array(data);
		} else if (ArrayBuffer.isView(data)) {
			frame = new Uint8Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
		}
		if (!frame || !is_valid_frame(frame)) {
			this.stats.invalid++;
			link.invalid++;
			return;
		}
		link.frames_in++;
		this.emit(this.translator.from_room(frame));
	}

	// switch -> room
	deliver(frame) {
		if (this.seq === null) {
			this.stats.dropped++;
			return;
		}
		const out = this.translator.to_room(frame);
		let open = 0;
		let sent = 0;
		for (const link of this.links.values()) {
			const ch = link.eth;
			if (!ch || ch.readyState !== "open") {
				continue;
			}
			open++;
			if (ch.bufferedAmount > this.max_buffered) {
				link.dropped++;
				this.stats.backpressure++;
				continue;
			}
			try {
				ch.send(out);
				link.frames_out++;
				sent++;
			} catch (e) {
				link.dropped++;
				this.stats.errors++;
			}
		}
		if (open === 0) {
			this.stats.no_peers++;
		} else if (sent === 0) {
			this.stats.dropped++;
		} else {
			this.stats.sent++;
		}
	}
}
