import { Port } from "./port.js";
import { mac_to_string } from "./frame.js";

// The page's current network stack (FetchNetworkAdapter: ARP, DHCP, DNS, NTP,
// ICMP, HTTP through fetch) as one port of a switch. It serves one guest at a
// time: the last source MAC it saw. Replaced by the gateway of vnet/gateway.js.
export class LegacyGatewayPort extends Port {
	constructor(adapter_factory, config = {}) {
		super(config.name || "gateway", "gateway");
		this.handlers = {};
		const bus = {
			pair: { send() {} },
			register: (name, fn, ctx) => {
				this.handlers[name] = fn.bind(ctx);
			},
			send: (name, data) => {
				if (name === "net0-receive") {
					this.emit(data instanceof Uint8Array ? data : new Uint8Array(data));
				}
			},
		};
		this.adapter = adapter_factory(bus, config.net_device || {});
		this.guest_mac = null;
	}

	deliver(frame) {
		const mac = mac_to_string(frame, 6);
		if (mac !== this.guest_mac) {
			this.guest_mac = mac;
			this.handlers["net0-mac"](mac);
		}
		this.handlers["net0-send"](frame);
	}

	// the adapter, for connect(port) towards the guest (board-web.js)
	connect(port) {
		return this.adapter.connect(port);
	}
}
