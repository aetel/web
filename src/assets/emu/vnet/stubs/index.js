import { Gateway } from "./gateway.js";
import { create_stub_netstack_class } from "./netstack.js";
import { RtcPort } from "./rtc_port.js";
import { create_uplink_fetch, create_uplink_wisp } from "./uplink.js";
import { PcapWriter } from "./pcap.js";
import { create_shaper } from "./shaper.js";
import { start_mqtt, start_ftp, start_http, start_ntp } from "./services.js";
import { create_fake_bus, FakeNucleo } from "./board.js";

export { create_fake_bus, FakeNucleo };

// One object with a stub for every REAL_MODULES entry of net-ui.js (same keys) plus `hosts`,
// the table of listeners that the stub NetStack and the fake board share.
export function create_stubs() {
	const hosts = new Map();
	return {
		hosts,
		netstack: create_stub_netstack_class(hosts),
		gateway: Gateway,
		rtc_port: RtcPort,
		uplink_fetch: create_uplink_fetch,
		uplink_wisp: create_uplink_wisp,
		pcap: PcapWriter,
		shaper: create_shaper,
		mqtt: start_mqtt,
		ftp: start_ftp,
		http: start_http,
		ntp: start_ntp,
	};
}
