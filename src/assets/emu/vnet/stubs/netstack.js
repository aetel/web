import { Port } from "../port.js";

// Two linked Duplex ends (CONTRACTS 4); data is delivered asynchronously
export function duplex_pair(ip_a, port_a, ip_b, port_b) {
	const make = remote => ({
		remote,
		peer: null,
		data_fn: null,
		close_fn: null,
		closed: false,
		backlog: [],
		send(bytes) {
			const peer = this.peer;
			if (this.closed || !peer) {
				return;
			}
			const copy = bytes.slice();
			queueMicrotask(() => peer.receive(copy));
		},
		receive(bytes) {
			if (this.data_fn) {
				this.data_fn(bytes);
			} else {
				this.backlog.push(bytes);
			}
		},
		on_data(fn) {
			this.data_fn = fn;
			for (const b of this.backlog.splice(0)) {
				fn(b);
			}
		},
		on_close(fn) {
			this.close_fn = fn;
		},
		close() {
			if (this.closed) {
				return;
			}
			this.closed = true;
			const peer = this.peer;
			queueMicrotask(() => {
				if (this.close_fn) {
					this.close_fn();
				}
				if (peer && !peer.closed) {
					peer.closed = true;
					if (peer.close_fn) {
						peer.close_fn();
					}
				}
			});
		},
	});
	const a = make({ ip: ip_b, port: port_b });
	const b = make({ ip: ip_a, port: port_a });
	a.peer = b;
	b.peer = a;
	return [a, b];
}

// STUB of vnet/netstack.js (T4): the listen/connect surface of CONTRACTS 4 over a shared
// table of listeners (`hosts`), no frames. A connection to an address nobody listens on is refused.
export function create_stub_netstack_class(hosts) {
	return class NetStack extends Port {
		constructor(options) {
			super(options.name || "host", "host");
			this.mac = options.mac;
			this.ip = options.ip === "dhcp" ? null : options.ip;
			this.netmask = options.netmask || null;
			this.gateway_ip = options.gateway_ip || null;
			this.closers = [];
		}

		listen_tcp(port, on_connection) {
			const key = this.ip + ":" + port;
			hosts.set(key, on_connection);
			const close = () => hosts.delete(key);
			this.closers.push(close);
			return close;
		}

		listen_udp() {
			return () => {};
		}

		connect_tcp(ip, port) {
			const listener = hosts.get(ip + ":" + port);
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					if (!listener) {
						reject(new Error("connection refused"));
						return;
					}
					const [mine, theirs] = duplex_pair(this.ip, 40000, ip, port);
					listener(theirs);
					resolve(mine);
				}, 20);
			});
		}

		send_udp() {}

		on_address() {}

		close() {
			for (const c of this.closers.splice(0)) {
				c();
			}
			super.close();
		}
	};
}
