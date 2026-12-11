import { VSwitch } from "./vswitch.js";
import { parse_mac } from "./frame.js";

const ID = /^[a-z][a-z0-9_-]{0,31}$/;
const ROOM_CODE = /^[A-Za-z0-9]{8,64}$/;

export function ip_to_int(text) {
	const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(text));
	if (!m) {
		return null;
	}
	const parts = m.slice(1).map(Number);
	if (parts.some(p => p > 255)) {
		return null;
	}
	return ((parts[0] * 256 + parts[1]) * 256 + parts[2]) * 256 + parts[3];
}

export function int_to_ip(n) {
	return [n / 16777216 % 256, n / 65536 % 256, n / 256 % 256, n % 256].map(Math.floor).join(".");
}

export function parse_cidr(text) {
	const m = /^([\d.]+)\/(\d{1,2})$/.exec(String(text));
	if (!m) {
		return null;
	}
	const base = ip_to_int(m[1]);
	const prefix = Number(m[2]);
	if (base === null || prefix < 8 || prefix > 30) {
		return null;
	}
	const size = 2 ** (32 - prefix);
	const network = Math.floor(base / size) * size;
	return { network, broadcast: network + size - 1, prefix, size };
}

function inside(cidr, ip) {
	return ip > cidr.network && ip < cidr.broadcast;
}

export function validate_topology(topology) {
	const errors = [];
	const err = (path, message) => errors.push(path + ": " + message);
	if (!topology || typeof topology !== "object") {
		return { ok: false, errors: ["topology: must be an object"] };
	}
	if (topology.version !== 1) {
		err("version", "must be 1");
	}
	const networks = new Map();
	if (!Array.isArray(topology.networks) || !topology.networks.length) {
		err("networks", "must be a non-empty array");
	} else {
		topology.networks.forEach((n, i) => {
			const p = "networks[" + i + "]";
			if (!n || !ID.test(n.id || "")) {
				err(p + ".id", "must match " + ID);
				return;
			}
			if (networks.has(n.id)) {
				err(p + ".id", "duplicate " + n.id);
			}
			if (n.type !== undefined && n.type !== "switch" && n.type !== "hub") {
				err(p + ".type", "must be switch or hub");
			}
			const cidr = parse_cidr(n.subnet);
			if (!cidr) {
				err(p + ".subnet", "must be CIDR with prefix 8..30");
			}
			networks.set(n.id, { spec: n, cidr, used: new Set() });
			if (n.gateway !== undefined) {
				validate_gateway(n.gateway, cidr, p + ".gateway", err);
				if (cidr && ip_to_int(n.gateway.ip) !== null) {
					networks.get(n.id).used.add(ip_to_int(n.gateway.ip));
				}
			}
			if (n.room !== undefined) {
				validate_room(n.room, p + ".room", err);
			}
		});
	}
	const seen = new Set();
	for (const [i, node] of (topology.nodes || []).entries()) {
		const p = "nodes[" + i + "]";
		if (!node || !ID.test(node.id || "")) {
			err(p + ".id", "must match " + ID);
			continue;
		}
		if (seen.has(node.id)) {
			err(p + ".id", "duplicate " + node.id);
		}
		seen.add(node.id);
		if (typeof node.type !== "string" || !node.type) {
			err(p + ".type", "required");
		}
		const net = networks.get(node.network);
		if (!net) {
			err(p + ".network", "unknown network " + node.network);
			continue;
		}
		if (node.mac !== undefined && node.mac !== "auto") {
			const mac = parse_mac(node.mac);
			if (!mac || (mac[0] & 1)) {
				err(p + ".mac", "must be auto or a unicast MAC");
			}
		}
		if (node.ip !== undefined && node.ip !== "dhcp") {
			const ip = ip_to_int(node.ip);
			if (ip === null || !net.cidr || !inside(net.cidr, ip)) {
				err(p + ".ip", "must be dhcp or an address inside " + net.spec.subnet);
			} else if (net.used.has(ip)) {
				err(p + ".ip", "address " + node.ip + " already used in " + node.network);
			} else {
				net.used.add(ip);
			}
		}
	}
	return { ok: errors.length === 0, errors };
}

function validate_gateway(g, cidr, p, err) {
	if (!g || typeof g !== "object") {
		err(p, "must be an object");
		return;
	}
	const gip = ip_to_int(g.ip);
	if (gip === null || !cidr || !inside(cidr, gip)) {
		err(p + ".ip", "must be an address inside the subnet");
	}
	if (g.dhcp !== undefined) {
		const a = ip_to_int(g.dhcp.start);
		const b = ip_to_int(g.dhcp.end);
		if (a === null || b === null || !cidr || !inside(cidr, a) || !inside(cidr, b) || a > b) {
			err(p + ".dhcp", "start/end must be ordered addresses inside the subnet");
		} else if (gip !== null && gip >= a && gip <= b) {
			err(p + ".dhcp", "range contains the gateway address");
		}
	}
	if (g.dns !== undefined && g.dns !== "static" && g.dns !== "doh") {
		err(p + ".dns", "must be static or doh");
	}
	if (g.internet !== undefined && !["none", "fetch", "wisp"].includes(g.internet)) {
		err(p + ".internet", "must be none, fetch or wisp");
	}
	if (g.internet === "wisp" && !/^wisps?:\/\//.test(g.relay_url || "")) {
		err(p + ".relay_url", "wisp:// or wisps:// URL required");
	}
	if (g.cors_proxy !== undefined && !/^https:\/\//.test(g.cors_proxy)) {
		err(p + ".cors_proxy", "must be an https URL");
	}
}

function validate_room(room, p, err) {
	if (!room || room.transport !== "webrtc") {
		err(p + ".transport", "must be webrtc");
		return;
	}
	if (!ROOM_CODE.test(room.code || "")) {
		err(p + ".code", "8 to 64 letters or digits");
	}
	if (!/^wss:\/\//.test(room.signaling_url || "")) {
		err(p + ".signaling_url", "wss:// URL required");
	}
}

export class NodeRegistry {
	constructor() {
		this.factories = new Map();
	}

	register(type, factory) {
		this.factories.set(type, factory);
		return this;
	}

	has(type) {
		return this.factories.has(type);
	}

	// factory(spec, network_spec, context) returns a Port
	create(type, spec, network, context) {
		return this.factories.get(type)(spec, network, context);
	}
}

export function build_topology(topology, registry, options = {}) {
	const check = validate_topology(topology);
	if (!check.ok) {
		throw new Error("invalid topology:\n" + check.errors.join("\n"));
	}
	const switches = new Map();
	const nodes = new Map();
	const context = { switches, nodes, now: options.now };
	const make = (type, spec, network, sw) => {
		if (!registry.has(type)) {
			if (options.skip_missing) {
				return;
			}
			throw new Error("no factory for node type " + type);
		}
		const port = registry.create(type, spec, network, context);
		sw.attach(port);
		nodes.set(spec.id, { spec, port });
	};
	for (const network of topology.networks) {
		switches.set(network.id, new VSwitch({ name: network.id, mode: network.type, now: options.now, on_error: options.on_error }));
	}
	for (const network of topology.networks) {
		if (network.gateway) {
			make("gateway", { id: "gw-" + network.id, type: "gateway", network: network.id, ...network.gateway }, network, switches.get(network.id));
		}
	}
	for (const node of topology.nodes || []) {
		const network = topology.networks.find(n => n.id === node.network);
		make(node.type, node, network, switches.get(node.network));
	}
	return {
		switches,
		nodes,
		close() {
			for (const sw of switches.values()) {
				sw.close();
			}
			nodes.clear();
		},
	};
}
