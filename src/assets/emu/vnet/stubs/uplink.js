// STUBS of vnet/uplink_fetch.js and vnet/uplink_wisp.js (T5): CONTRACTS 5 shape, no network.
export function create_uplink_fetch(options = {}) {
	return {
		name: "fetch",
		capabilities: { http: true, tcp: false, udp: false },
		options,
		http: async () => ({ status: 503, headers: [], body: new Uint8Array(0) }),
		resolve: async () => [],
		close() {},
	};
}

export function create_uplink_wisp(options = {}) {
	return {
		name: "wisp",
		capabilities: { http: false, tcp: true, udp: true },
		options,
		tcp_open: async () => {
			throw new Error("stub uplink");
		},
		udp_open: async () => {
			throw new Error("stub uplink");
		},
		resolve: async () => [],
		close() {},
	};
}
