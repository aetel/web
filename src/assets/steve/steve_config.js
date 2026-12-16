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
		},
		{
			id: "ups_bms",
			name: "UPS48-REV-C",
			subject: "Power Electronics / Battery Management",
			route: "/intern/ups48-revc.html",
			// SHA-256 de la flag definitiva. La flag en texto plano no vive en
			// ningun fichero del repositorio: el propio panel OTA de
			// /intern/ups48-revc.html marca este nodo directamente via
			// progress.mark() en cuanto el firmware firmado lleva el banco por
			// encima de BANK.HARD_TRIP_V (ver ups-blueprint.js), asi que esta
			// flagHash nunca llega a compararse en el camino previsto -- queda
			// aqui solo por coherencia con el resto de nodos y como via manual
			// de respaldo si alguien prefiere escribir 'inject' a mano.
			flagHash: "5afcd8ac4b22b08a785a3b54c4ef635b4b14aed6d52c4e4446fe65bc3d997a41",
			requiredForClimax: true,
			steveReaction: "Telemetry said float was nominal. Telemetry was lying. By the time the rate trip fired, the plates were already gassing."
		}
	]
};
