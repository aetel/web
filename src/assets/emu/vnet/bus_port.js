import { Port } from "./port.js";
import { parse_mac } from "./frame.js";

// A v86 NIC's side of the bus: net<id>-send is what the NIC transmits,
// net<id>-receive what it gets, net<id>-mac its address (text, when it changes)
export class BusPort extends Port {
	constructor(bus, options = {}) {
		super(options.name || "nic", options.kind || "nic");
		const id = options.id ?? 0;
		this.bus = bus;
		this.send_name = "net" + id + "-send";
		this.receive_name = "net" + id + "-receive";
		this.mac_name = "net" + id + "-mac";
		this.mac = null;
		this.on_mac = options.on_mac || null;
		this.link_hook = options.link_hook || null;
		this.send_fn = frame => this.emit(frame instanceof Uint8Array ? frame : new Uint8Array(frame));
		this.mac_fn = text => {
			this.mac = parse_mac(text);
			if (this.on_mac) {
				this.on_mac(this.mac);
			}
		};
		bus.register(this.send_name, this.send_fn, this);
		bus.register(this.mac_name, this.mac_fn, this);
	}

	deliver(frame) {
		this.bus.send(this.receive_name, frame);
	}

	on_link(up) {
		if (this.link_hook) {
			this.link_hook(up);
		}
	}

	close() {
		super.close();
		if (this.bus.unregister) {
			this.bus.unregister(this.send_name, this.send_fn);
			this.bus.unregister(this.mac_name, this.mac_fn);
		}
	}
}
