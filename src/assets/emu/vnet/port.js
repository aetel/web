export class Port {
	constructor(name, kind) {
		this.name = name;
		this.kind = kind;
		this.id = -1;
		this.switch = null;
		this.link_up = true;
		this.shaper_in = null;
		this.shaper_out = null;
		this.stats = { rx: 0, tx: 0, dropped: 0, invalid: 0 };
	}

	// device -> switch
	emit(frame) {
		if (!this.switch) {
			this.stats.dropped++;
			return;
		}
		this.switch.ingress(this, frame);
	}

	// switch -> device; frames are immutable, copy before keeping or changing
	deliver(frame) {}

	set_link(up) {
		up = !!up;
		if (up === this.link_up) {
			return;
		}
		this.link_up = up;
		if (this.switch) {
			this.switch.port_link_changed(this);
		}
		this.on_link(up);
	}

	on_link(up) {}

	on_attach() {}

	close() {
		if (this.switch) {
			this.switch.detach(this);
		}
	}
}
