export const STEVE = {
	version: "0.1",
	storageKey: "steve.v1",
	guest: {
		manifest: "/assets/steve/os/manifest.json"
	},
	nodes: [
		{
			id: "power_daemon",
			name: "Power Daemon",
			subject: "Microcontrollers & Control",
			route: "/emuladores/",
			flagHash: "3b30a35514fde65448b93eb085fbdbf6e4947576db209c3d82ea8209ed88cc25",
			requiredForClimax: true,
			steveReaction: "Regulator loop stable. You were not supposed to touch the setpoint."
		}
	]
};
