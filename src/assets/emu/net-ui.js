// Network UI of the emulator page: the "Red" card (mode, cable, rooms,
// topology, switch inspector, capture and impairments, services of the board).
//
// Everything that does not need the DOM is exported and tested in
// tests/vnet/ui.test.mjs. This module touches no global at load time, so Node
// can import it. The DOM part starts at init_net_ui(context).
//
// Security: remote data (peer names, MQTT payloads, FTP listings, board pages)
// only ever reaches the page through textContent / createTextNode, never
// through innerHTML. Room passwords live in a closure variable while a room is
// joined: never in localStorage, in a link or in the topology.
import { parse_mac, mac_to_string, ethertype, is_valid_frame } from "./vnet/frame.js";
import { parse_dhcp } from "./vnet/dhcp.js";
import { validate_topology, build_topology, NodeRegistry, parse_cidr, ip_to_int, int_to_ip } from "./vnet/topology.js";
import { BusPort } from "./vnet/bus_port.js";
import { Port } from "./vnet/port.js";

// ---- strings ----

export const STRINGS = {
	es: {
		title: "Red",
		state: "Estado",
		mode: "Modo de red",
		mode_none: "Sin red",
		mode_fetch: "Internet por fetch",
		mode_wisp: "Internet por Wisp",
		mode_room: "Red virtual (sala)",
		cors_proxy: "Proxy CORS (https, opcional)",
		relay_url: "Relé Wisp (wisp:// o wisps://)",
		cable: "Cable",
		cable_plugged: "Conectado",
		cable_unplugged: "Desconectado",
		cable_plug: "Conectar cable",
		cable_unplug: "Desconectar cable",
		board_ip: "IP de la placa",
		board_mac: "MAC de la placa",
		board_state: "Estado de la placa",
		board_off: "Apagada",
		board_on: "En marcha",
		board_waiting: "Esperando dirección",
		unknown: "—",
		counters: "Contadores",
		rx: "Recibidas",
		tx: "Enviadas",
		dropped: "Descartadas",
		invalid: "Inválidas",
		events: "Últimos eventos",
		no_events: "Sin eventos",
		stubs_notice: "Módulos de prueba en uso (no son los reales): {list}",
		room: "Sala",
		room_name: "Tu nombre",
		room_code: "Código o enlace",
		room_password: "Contraseña (opcional, no se guarda)",
		room_signaling: "Servidor de señalización (wss://)",
		room_create: "Crear sala",
		room_join: "Unirse",
		room_leave: "Salir de la sala",
		room_copy: "Copiar enlace",
		room_copied: "Enlace copiado",
		room_link: "Enlace de la sala",
		room_status_idle: "Sin sala",
		room_status_connecting: "Conectando…",
		room_status_joined: "En la sala",
		room_peers: "Participantes",
		room_no_peers: "Nadie más en la sala",
		peer_you: "tú",
		peer_state_connecting: "conectando",
		peer_state_open: "conectado",
		peer_state_closed: "cerrado",
		peer_frames: "entrada {rx} · salida {tx}",
		gateway_host: "Aloja la pasarela",
		gateway_host_you: "Tú alojas la pasarela",
		gateway_host_other: "Pasarela alojada por {name}",
		gateway_host_none: "Nadie aloja la pasarela",
		err_bad_room: "El código de sala no es válido: usa de 8 a 64 letras o cifras.",
		err_bad_password: "La contraseña no coincide con la de la sala.",
		err_room_full: "La sala está llena (máximo 8 participantes).",
		err_rate: "Demasiados mensajes por segundo: se ha cerrado la conexión.",
		err_bad_message: "El servidor rechazó un mensaje mal formado.",
		err_bad_token: "No se pudo verificar que eres una persona. Recarga la página e inténtalo otra vez.",
		err_unreachable: "No se pudo conectar con el servidor de señalización.",
		err_timeout: "El servidor tardó demasiado en contestar.",
		err_closed: "Se cerró la conexión con la sala.",
		err_no_signaling: "Falta la dirección del servidor de señalización (wss://).",
		err_unknown: "Error de la sala: {code}",
		topology: "Topología",
		topology_summary: "Resumen",
		topology_editor: "Editor JSON",
		topology_apply: "Aplicar",
		topology_valid: "Topología válida",
		topology_invalid: "Topología no válida ({n} errores)",
		topology_applied: "Topología aplicada",
		topology_failed: "No se pudo aplicar: {why}",
		topology_presets: "Ejemplos",
		preset_single: "Una placa con pasarela (fetch)",
		preset_mqtt: "Placa con broker MQTT",
		preset_two: "Dos placas en un conmutador",
		preset_room: "Sala",
		preset_load: "Cargar ejemplo",
		network_label: "Red {id} ({type}) {subnet}",
		node_label: "{id}: {type}{ip}",
		gateway_label: "Pasarela {ip} · Internet: {internet}{extra}",
		room_label: "Sala {code} por {transport}",
		switch_title: "Conmutador",
		mac_table: "Tabla de MAC",
		mac_col: "MAC",
		port_col: "Puerto",
		age_col: "Antigüedad",
		no_macs: "Tabla vacía",
		ports: "Puertos",
		link_col: "Enlace",
		link_up: "activo",
		link_down: "caído",
		link_toggle: "Cambiar el enlace de {name}",
		capture: "Captura y degradación",
		capture_start: "Iniciar captura",
		capture_stop: "Detener captura",
		capture_download: "Descargar .pcap",
		capture_status: "{frames} tramas · {bytes}",
		capture_idle: "Captura detenida",
		capture_running: "Capturando",
		impair: "Degradación por puerto",
		impair_port: "Puerto",
		impair_dir: "Sentido",
		impair_in: "Entrada al conmutador",
		impair_out: "Salida hacia el puerto",
		impair_preset: "Ejemplo",
		impair_latency: "Latencia (ms)",
		impair_jitter: "Jitter (ms)",
		impair_loss: "Pérdidas (%)",
		impair_rate: "Caudal (kbit/s, 0 = sin límite)",
		impair_apply: "Aplicar",
		impair_clear: "Quitar",
		impair_active: "Activa en {port} ({dir}): {desc}",
		impair_none: "Sin degradación",
		impair_bad: "Valor fuera de rango: {field}",
		preset_ideal: "Ideal",
		preset_wifi: "Wi-Fi",
		preset_3g: "Móvil 3G",
		preset_lossy: "Con pérdidas",
		preset_slow: "Enlace lento",
		services: "Servicios habilitados del emulador",
		services_none: "La placa aún no tiene dirección IP.",
		services_ready_stub: "Navegador virtual: {ip}",
		http_open: "Abrir página HTTP",
		http_port: "Puerto",
		http_close: "Cerrar página",
		http_tab: "Abrir en pestaña nueva",
		http_tab_blocked: "El navegador ha bloqueado la pestaña nueva: permite las ventanas emergentes de esta web.",
		http_tab_note: "La pestaña nueva necesita que esta página del emulador siga abierta. Con «permitir scripts» marcado, los scripts de la placa corren con el origen de esta web: solo para firmware tuyo.",
		http_scripts: "Ejecutar los scripts de la página (la página podría acceder al emulador)",
		http_frame_title: "Página servida por la placa",
		http_probe: "Buscar puertos abiertos",
		http_probing: "Buscando…",
		http_found: "Abiertos: {list}",
		http_none_found: "Ningún puerto conocido responde.",
		http_no_sw: "Este navegador no admite service workers: no se puede mostrar la página.",
		http_bad_port: "Puerto no válido (1 a 65535).",
		mqtt: "Consola MQTT",
		mqtt_none: "No hay broker MQTT en la topología actual.",
		mqtt_filter: "Filtro de tema (+ y # permitidos)",
		mqtt_subscribe: "Suscribirse",
		mqtt_unsubscribe: "Quitar {filter}",
		mqtt_subs: "Suscripciones",
		mqtt_messages: "Mensajes",
		mqtt_no_messages: "Sin mensajes",
		mqtt_publish: "Publicar",
		mqtt_topic: "Tema",
		mqtt_payload: "Contenido",
		mqtt_bad_topic: "Tema no válido (sin + ni #, sin caracteres de control).",
		mqtt_bad_filter: "Filtro no válido.",
		mqtt_clear: "Vaciar",
		ftp: "Explorador FTP",
		ftp_none: "No hay servidor FTP en la topología actual.",
		ftp_up: "Subir un nivel",
		ftp_path: "Carpeta",
		ftp_upload: "Subir archivo",
		ftp_download: "Descargar {name}",
		ftp_delete: "Borrar {name}",
		ftp_mkdir: "Nueva carpeta",
		ftp_mkdir_name: "Nombre de la carpeta",
		ftp_open: "Abrir {name}",
		ftp_empty: "Carpeta vacía",
		ftp_name: "Nombre",
		ftp_size: "Tamaño",
		ftp_failed: "Error de FTP: {why}",
		ftp_bad_name: "Nombre no válido.",
		close: "Cerrar",
		event_mode: "Modo: {mode}",
		event_cable: "Cable: {state}",
		event_ip: "La placa usa la dirección {ip}",
		event_mac: "MAC de la placa: {mac}",
		event_room: "Sala: {what}",
		event_built: "Red construida ({nodes} nodos)",
		event_stub: "Módulo de prueba: {name}",
	},
	en: {
		title: "Network",
		state: "Status",
		mode: "Network mode",
		mode_none: "No network",
		mode_fetch: "Internet via fetch",
		mode_wisp: "Internet via Wisp",
		mode_room: "Virtual network (room)",
		cors_proxy: "CORS proxy (https, optional)",
		relay_url: "Wisp relay (wisp:// or wisps://)",
		cable: "Cable",
		cable_plugged: "Plugged",
		cable_unplugged: "Unplugged",
		cable_plug: "Plug cable",
		cable_unplug: "Unplug cable",
		board_ip: "Board IP",
		board_mac: "Board MAC",
		board_state: "Board state",
		board_off: "Off",
		board_on: "Running",
		board_waiting: "Waiting for an address",
		unknown: "—",
		counters: "Counters",
		rx: "Received",
		tx: "Sent",
		dropped: "Dropped",
		invalid: "Invalid",
		events: "Latest events",
		no_events: "No events",
		stubs_notice: "Test modules in use (not the real ones): {list}",
		room: "Room",
		room_name: "Your name",
		room_code: "Code or link",
		room_password: "Password (optional, never stored)",
		room_signaling: "Signaling server (wss://)",
		room_create: "Create room",
		room_join: "Join",
		room_leave: "Leave room",
		room_copy: "Copy link",
		room_copied: "Link copied",
		room_link: "Room link",
		room_status_idle: "No room",
		room_status_connecting: "Connecting…",
		room_status_joined: "In the room",
		room_peers: "Participants",
		room_no_peers: "Nobody else in the room",
		peer_you: "you",
		peer_state_connecting: "connecting",
		peer_state_open: "connected",
		peer_state_closed: "closed",
		peer_frames: "in {rx} · out {tx}",
		gateway_host: "Hosts the gateway",
		gateway_host_you: "You host the gateway",
		gateway_host_other: "Gateway hosted by {name}",
		gateway_host_none: "Nobody hosts the gateway",
		err_bad_room: "The room code is not valid: use 8 to 64 letters or digits.",
		err_bad_password: "The password does not match the room's.",
		err_room_full: "The room is full (8 participants at most).",
		err_rate: "Too many messages per second: the connection was closed.",
		err_bad_message: "The server rejected a malformed message.",
		err_bad_token: "Could not verify that you are a person. Reload the page and try again.",
		err_unreachable: "Could not reach the signaling server.",
		err_timeout: "The server took too long to answer.",
		err_closed: "The connection to the room was closed.",
		err_no_signaling: "The signaling server address (wss://) is missing.",
		err_unknown: "Room error: {code}",
		topology: "Topology",
		topology_summary: "Summary",
		topology_editor: "JSON editor",
		topology_apply: "Apply",
		topology_valid: "Valid topology",
		topology_invalid: "Invalid topology ({n} errors)",
		topology_applied: "Topology applied",
		topology_failed: "Could not apply: {why}",
		topology_presets: "Examples",
		preset_single: "One board with gateway (fetch)",
		preset_mqtt: "Board with MQTT broker",
		preset_two: "Two boards on a switch",
		preset_room: "Room",
		preset_load: "Load example",
		network_label: "Network {id} ({type}) {subnet}",
		node_label: "{id}: {type}{ip}",
		gateway_label: "Gateway {ip} · Internet: {internet}{extra}",
		room_label: "Room {code} over {transport}",
		switch_title: "Switch",
		mac_table: "MAC table",
		mac_col: "MAC",
		port_col: "Port",
		age_col: "Age",
		no_macs: "Empty table",
		ports: "Ports",
		link_col: "Link",
		link_up: "up",
		link_down: "down",
		link_toggle: "Toggle the link of {name}",
		capture: "Capture and impairments",
		capture_start: "Start capture",
		capture_stop: "Stop capture",
		capture_download: "Download .pcap",
		capture_status: "{frames} frames · {bytes}",
		capture_idle: "Capture stopped",
		capture_running: "Capturing",
		impair: "Impairments per port",
		impair_port: "Port",
		impair_dir: "Direction",
		impair_in: "Into the switch",
		impair_out: "Out to the port",
		impair_preset: "Example",
		impair_latency: "Latency (ms)",
		impair_jitter: "Jitter (ms)",
		impair_loss: "Loss (%)",
		impair_rate: "Rate (kbit/s, 0 = unlimited)",
		impair_apply: "Apply",
		impair_clear: "Remove",
		impair_active: "Active on {port} ({dir}): {desc}",
		impair_none: "No impairment",
		impair_bad: "Value out of range: {field}",
		preset_ideal: "Ideal",
		preset_wifi: "Wi-Fi",
		preset_3g: "Mobile 3G",
		preset_lossy: "Lossy",
		preset_slow: "Slow link",
		services: "Board services",
		services_none: "The board has no IP address yet.",
		services_ready_stub: "Virtual browser: {ip}",
		http_open: "Open HTTP page",
		http_port: "Port",
		http_close: "Close page",
		http_tab: "Open in new tab",
		http_tab_blocked: "The browser blocked the new tab: allow pop-ups for this site.",
		http_tab_note: "The new tab needs this emulator page to stay open. With “allow scripts” on, the board's scripts run with this site's origin: only for your own firmware.",
		http_scripts: "Run the page's scripts (the page could reach the emulator)",
		http_frame_title: "Page served by the board",
		http_probe: "Look for open ports",
		http_probing: "Looking…",
		http_found: "Open: {list}",
		http_none_found: "No known port answers.",
		http_no_sw: "This browser has no service workers: the page cannot be shown.",
		http_bad_port: "Invalid port (1 to 65535).",
		mqtt: "MQTT console",
		mqtt_none: "There is no MQTT broker in the current topology.",
		mqtt_filter: "Topic filter (+ and # allowed)",
		mqtt_subscribe: "Subscribe",
		mqtt_unsubscribe: "Remove {filter}",
		mqtt_subs: "Subscriptions",
		mqtt_messages: "Messages",
		mqtt_no_messages: "No messages",
		mqtt_publish: "Publish",
		mqtt_topic: "Topic",
		mqtt_payload: "Payload",
		mqtt_bad_topic: "Invalid topic (no + or #, no control characters).",
		mqtt_bad_filter: "Invalid filter.",
		mqtt_clear: "Clear",
		ftp: "FTP browser",
		ftp_none: "There is no FTP server in the current topology.",
		ftp_up: "Up one level",
		ftp_path: "Folder",
		ftp_upload: "Upload file",
		ftp_download: "Download {name}",
		ftp_delete: "Delete {name}",
		ftp_mkdir: "New folder",
		ftp_mkdir_name: "Folder name",
		ftp_open: "Open {name}",
		ftp_empty: "Empty folder",
		ftp_name: "Name",
		ftp_size: "Size",
		ftp_failed: "FTP error: {why}",
		ftp_bad_name: "Invalid name.",
		close: "Close",
		event_mode: "Mode: {mode}",
		event_cable: "Cable: {state}",
		event_ip: "The board uses address {ip}",
		event_mac: "Board MAC: {mac}",
		event_room: "Room: {what}",
		event_built: "Network built ({nodes} nodes)",
		event_stub: "Test module: {name}",
	},
};

export function translate(lang, key, vars) {
	const table = STRINGS[lang] || STRINGS.es;
	let text = table[key] ?? STRINGS.es[key] ?? key;
	if (vars) {
		text = text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
	}
	return text;
}

// ---- text and number helpers ----

// Peer names and other remote strings: no control or bidi-override characters, bounded
export function clean_text(value, max = 32) {
	const text = String(value ?? "")
		.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "")
		.trim();
	return Array.from(text).slice(0, max).join("");
}

export function format_count(n) {
	n = Number(n) || 0;
	if (n < 10000) {
		return String(n);
	}
	if (n < 1000000) {
		return (n / 1000).toFixed(1) + "k";
	}
	return (n / 1000000).toFixed(1) + "M";
}

export function format_bytes(n) {
	n = Number(n) || 0;
	if (n < 1024) {
		return n + " B";
	}
	if (n < 1024 * 1024) {
		return (n / 1024).toFixed(1) + " KiB";
	}
	return (n / 1024 / 1024).toFixed(1) + " MiB";
}

export function format_age(ms) {
	const s = Math.max(0, Math.round((Number(ms) || 0) / 1000));
	if (s < 60) {
		return s + " s";
	}
	if (s < 3600) {
		return Math.floor(s / 60) + " min " + (s % 60) + " s";
	}
	return Math.floor(s / 3600) + " h " + Math.floor(s % 3600 / 60) + " min";
}

// ---- rooms: codes, links, errors ----

const ROOM_CODE = /^[A-Za-z0-9]{8,64}$/;
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

// 10 characters; the alphabet has 31 symbols and 248 = 8 * 31, so bytes
// above 247 are rejected to keep every symbol equally likely
export function random_room_code(fill, length = 10) {
	let out = "";
	while (out.length < length) {
		const bytes = fill(new Uint8Array(length * 2));
		for (const b of bytes) {
			if (b < 248 && out.length < length) {
				out += CODE_ALPHABET[b % CODE_ALPHABET.length];
			}
		}
	}
	return out;
}

export function is_room_code(code) {
	return typeof code === "string" && ROOM_CODE.test(code);
}

// "?room=CODE" of the page's address: the code, or null
export function parse_room_param(search) {
	let code = null;
	try {
		code = new URLSearchParams(String(search || "")).get("room");
	} catch (e) {
		return null;
	}
	return is_room_code(code) ? code : null;
}

// What the person typed: a bare code or a whole link
export function parse_room_input(text) {
	const value = String(text || "").trim();
	if (is_room_code(value)) {
		return { code: value };
	}
	let url = null;
	try {
		url = new URL(value);
	} catch (e) {
		return { error: "bad-room" };
	}
	const code = parse_room_param(url.search);
	return code ? { code } : { error: "bad-room" };
}

export function room_link(href, code) {
	const url = new URL(href);
	url.search = "";
	url.hash = "";
	url.searchParams.set("room", code);
	return url.toString();
}

const SIGNALING_KEYS = {
	"bad-room": "err_bad_room",
	"bad-password": "err_bad_password",
	"room-full": "err_room_full",
	"rate": "err_rate",
	"bad-message": "err_bad_message",
	"bad-token": "err_bad_token",
	"unreachable": "err_unreachable",
	"timeout": "err_timeout",
	"closed": "err_closed",
	"no-signaling": "err_no_signaling",
};

// Never shows the server's own text: only our strings (the code is cleaned)
export function signaling_error_message(code, lang = "es") {
	const key = SIGNALING_KEYS[code];
	if (key) {
		return translate(lang, key);
	}
	return translate(lang, "err_unknown", { code: clean_text(code, 24) });
}

export function is_signaling_url(url) {
	return typeof url === "string" && /^wss:\/\/[^\s/]+(\/\S*)?$/.test(url);
}

// ---- state ----

export function initial_state() {
	return {
		mode: "none",
		cable: true,
		board: { ip: null, mac: null, running: false },
		counters: { rx: 0, tx: 0, dropped: 0, invalid: 0 },
		events: [],
		room: { status: "idle", code: null, error: null, you: null, peers: [], host_seq: null },
		capture: { on: false, frames: 0, bytes: 0 },
		impairments: {},
		stubs: [],
	};
}

const MAX_EVENTS = 100;

function with_event(state, kind, text, t) {
	const events = [{ t, kind, text }, ...state.events].slice(0, MAX_EVENTS);
	return { ...state, events };
}

function upsert_peer(peers, peer) {
	const clean = {
		id: clean_text(peer.id, 64),
		seq: Number.isFinite(peer.seq) ? peer.seq : 0,
		name: clean_text(peer.name, 32) || "?",
		state: ["connecting", "open", "closed"].includes(peer.state) ? peer.state : "connecting",
		rx: Number(peer.rx) || 0,
		tx: Number(peer.tx) || 0,
	};
	const next = peers.filter(p => p.id !== clean.id);
	next.push(clean);
	next.sort((a, b) => a.seq - b.seq);
	return next;
}

// Pure reducer: (state, action) -> state. Every action has a `type`; `t` is the time for the log
export function reduce(state, action) {
	const t = action.t ?? 0;
	switch (action.type) {
		case "mode":
			return with_event({ ...state, mode: action.mode }, "info", "event_mode:" + action.mode, t);
		case "cable":
			return with_event({ ...state, cable: !!action.up }, "info", "event_cable:" + (action.up ? "plugged" : "unplugged"), t);
		case "board": {
			let next = { ...state, board: { ...state.board, ...action.board } };
			if (action.board.ip && action.board.ip !== state.board.ip) {
				next = with_event(next, "ok", "event_ip:" + action.board.ip, t);
			}
			if (action.board.mac && action.board.mac !== state.board.mac) {
				next = with_event(next, "info", "event_mac:" + action.board.mac, t);
			}
			return next;
		}
		case "counters":
			return { ...state, counters: { ...state.counters, ...action.counters } };
		case "room-connecting":
			return with_event({ ...state, room: { ...initial_state().room, status: "connecting", code: action.code } }, "info", "event_room:connecting", t);
		case "room-welcome":
			return with_event({
				...state,
				room: {
					...state.room,
					status: "joined",
					error: null,
					you: { id: clean_text(action.you.id, 64), seq: action.you.seq, name: clean_text(action.you.name, 32) },
					peers: (action.peers || []).reduce((list, p) => upsert_peer(list, p), []),
				},
			}, "ok", "event_room:joined", t);
		case "peer-joined":
			return with_event({ ...state, room: { ...state.room, peers: upsert_peer(state.room.peers, action.peer) } },
				"info", "event_room:peer-joined:" + clean_text(action.peer.name), t);
		case "peer-state":
			return {
				...state,
				room: {
					...state.room,
					peers: state.room.peers.map(p => p.id === action.id
						? upsert_peer([], { ...p, ...action.patch, id: p.id, seq: p.seq, name: p.name })[0]
						: p),
				},
			};
		case "peer-left":
			return with_event({ ...state, room: { ...state.room, peers: state.room.peers.filter(p => p.id !== action.id) } },
				"info", "event_room:peer-left", t);
		case "gateway-host":
			return { ...state, room: { ...state.room, host_seq: action.is_self ? state.room.you?.seq ?? action.seq : action.seq } };
		case "room-error":
			return with_event({ ...state, room: { ...state.room, status: "idle", error: action.code } }, "bad", "event_room:error:" + action.code, t);
		case "room-left":
			return with_event({ ...state, room: initial_state().room }, "info", "event_room:left", t);
		case "capture":
			return { ...state, capture: { ...state.capture, ...action.capture } };
		case "impairment": {
			const impairments = { ...state.impairments };
			if (action.options) {
				impairments[action.key] = action.options;
			} else {
				delete impairments[action.key];
			}
			return { ...state, impairments };
		}
		case "stubs":
			return { ...state, stubs: action.names.slice() };
		case "event":
			return with_event(state, action.kind || "info", action.text, t);
		default:
			return state;
	}
}

// Event texts are stored as keys ("event_ip:1.2.3.4") so the log follows the language
export function event_text(lang, text) {
	const [key, ...rest] = String(text).split(":");
	const arg = rest.join(":");
	switch (key) {
		case "event_mode":
			return translate(lang, "event_mode", { mode: translate(lang, "mode_" + arg) });
		case "event_cable":
			return translate(lang, "event_cable", { state: translate(lang, "cable_" + arg) });
		case "event_ip":
			return translate(lang, "event_ip", { ip: arg });
		case "event_mac":
			return translate(lang, "event_mac", { mac: arg });
		case "event_room": {
			const [what, extra] = [arg.split(":")[0], arg.split(":").slice(1).join(":")];
			const labels = {
				connecting: translate(lang, "room_status_connecting"),
				joined: translate(lang, "room_status_joined"),
				left: translate(lang, "room_status_idle"),
				"peer-joined": translate(lang, "room_peers") + " + " + extra,
				"peer-left": translate(lang, "room_peers") + " −",
				error: signaling_error_message(extra, lang),
			};
			return translate(lang, "event_room", { what: labels[what] ?? what });
		}
		case "event_built":
			return translate(lang, "event_built", { nodes: arg });
		case "event_stub":
			return translate(lang, "event_stub", { name: arg });
		default:
			return clean_text(text, 200);
	}
}

// Host of the room's gateway: the connected peer with the lowest seq (CONTRACTS 7)
export function gateway_host(state) {
	const room = state.room;
	if (room.status !== "joined" || !room.you) {
		return null;
	}
	const candidates = [{ ...room.you, self: true }, ...room.peers.filter(p => p.state === "open").map(p => ({ ...p, self: false }))];
	candidates.sort((a, b) => a.seq - b.seq);
	return candidates[0];
}

// ---- topology: modes, presets, validation, summary ----

const SUBNET = "192.168.86.0/24";

function lan(extra = {}, gateway = {}) {
	return {
		id: "lan0",
		type: "switch",
		subnet: SUBNET,
		gateway: { ip: "192.168.86.1", dhcp: { start: "192.168.86.100", end: "192.168.86.199" }, dns: "static", ntp: true, internet: "none", ...gateway },
		...extra,
	};
}

const BOARD = { id: "board1", type: "nucleo-f429", network: "lan0", mac: "auto", ip: "dhcp" };

export function mode_topology(mode, options = {}) {
	switch (mode) {
		case "fetch": {
			const gateway = { internet: "fetch" };
			if (options.cors_proxy) {
				gateway.cors_proxy = options.cors_proxy;
			}
			return { version: 1, networks: [lan({}, gateway)], nodes: [{ ...BOARD }] };
		}
		case "wisp":
			return { version: 1, networks: [lan({}, { internet: "wisp", relay_url: options.relay_url || "" })], nodes: [{ ...BOARD }] };
		case "room":
			return {
				version: 1,
				networks: [lan({ room: { transport: "webrtc", code: options.code || "", signaling_url: options.signaling_url || "" } })],
				nodes: [{ ...BOARD }],
			};
		default: {
			const network = lan();
			delete network.gateway;
			return { version: 1, networks: [network], nodes: [{ ...BOARD, ip: "dhcp" }] };
		}
	}
}

// The mode a topology corresponds to (for the selector after a manual edit)
export function topology_mode(topology) {
	const network = topology && topology.networks && topology.networks[0];
	if (!network) {
		return "none";
	}
	if (network.room) {
		return "room";
	}
	const internet = network.gateway && network.gateway.internet;
	return internet === "fetch" || internet === "wisp" ? internet : "none";
}

export const PRESET_IDS = ["single", "mqtt", "two", "room"];

export function build_preset(id, options = {}) {
	switch (id) {
		case "single":
			return mode_topology("fetch", options);
		case "mqtt":
			return {
				version: 1,
				networks: [lan({}, { hosts: { "broker.local": "192.168.86.10" }, vnet_local_ip: "192.168.86.10" })],
				nodes: [{ ...BOARD }, { id: "mqtt", type: "service:mqtt", network: "lan0", ip: "192.168.86.10" }],
			};
		case "two":
			return {
				version: 1,
				networks: [lan()],
				nodes: [{ ...BOARD }, { id: "board2", type: "nucleo-f429", network: "lan0", mac: "auto", ip: "dhcp" }],
			};
		case "room":
			return mode_topology("room", options);
		default:
			throw new Error("unknown preset " + id);
	}
}

function find_secret(value, path = "") {
	if (!value || typeof value !== "object") {
		return null;
	}
	for (const [k, v] of Object.entries(value)) {
		if (/pass(word|wd)?|secret|token/i.test(k)) {
			return path + k;
		}
		const found = find_secret(v, path + k + ".");
		if (found) {
			return found;
		}
	}
	return null;
}

export const MAX_TOPOLOGY_TEXT = 64 * 1024;

// The editor's text: { ok, topology, errors[] } (errors are plain strings, shown with textContent)
export function parse_topology_text(text) {
	text = String(text ?? "");
	if (text.length > MAX_TOPOLOGY_TEXT) {
		return { ok: false, topology: null, errors: ["text: too long (64 KiB at most)"] };
	}
	let topology = null;
	try {
		topology = JSON.parse(text);
	} catch (e) {
		return { ok: false, topology: null, errors: ["JSON: " + clean_text(e.message, 160)] };
	}
	const check = validate_topology(topology);
	const errors = check.errors.slice();
	const secret = find_secret(topology);
	if (secret) {
		errors.push(secret + ": secrets are not allowed in a topology (type the room password in the room panel)");
	}
	return { ok: errors.length === 0, topology, errors };
}

export function format_topology(topology) {
	return JSON.stringify(topology, null, "\t");
}

// Lines of the read-only summary: [{ kind, text }]; `lang` for the labels
export function describe_topology(topology, lang = "es") {
	const lines = [];
	for (const n of topology.networks || []) {
		lines.push({ kind: "network", text: translate(lang, "network_label", { id: n.id, type: n.type || "switch", subnet: n.subnet }) });
		if (n.gateway) {
			const extra = (n.gateway.cors_proxy ? " · CORS " + clean_text(n.gateway.cors_proxy, 80) : "") +
				(n.gateway.relay_url ? " · " + clean_text(n.gateway.relay_url, 80) : "");
			lines.push({ kind: "gateway", text: translate(lang, "gateway_label", { ip: n.gateway.ip, internet: n.gateway.internet || "none", extra }) });
		}
		if (n.room) {
			lines.push({ kind: "room", text: translate(lang, "room_label", { code: clean_text(n.room.code, 64) || "—", transport: n.room.transport }) });
		}
	}
	for (const node of topology.nodes || []) {
		lines.push({ kind: "node", text: translate(lang, "node_label", { id: node.id, type: node.type, ip: node.ip ? " " + node.ip : "" }) });
	}
	return lines;
}

// A free address of the subnet for the page's own client (the "virtual browser")
export function pick_client_ip(subnet, used = [], gateway = null) {
	const cidr = parse_cidr(subnet);
	if (!cidr) {
		return null;
	}
	const taken = new Set(used.map(ip_to_int).filter(n => n !== null));
	if (gateway) {
		const g = ip_to_int(gateway);
		if (g !== null) {
			taken.add(g);
		}
	}
	for (let ip = cidr.broadcast - 1; ip > cidr.network; ip--) {
		if (!taken.has(ip)) {
			return int_to_ip(ip);
		}
	}
	return null;
}

// ---- learning the board's addresses from its frames ----

// { mac, ip } of the sender of an Ethernet frame when the frame says so
// (ARP sender or IPv4 source other than 0.0.0.0), else null
export function learn_from_frame(frame) {
	if (!is_valid_frame(frame)) {
		return null;
	}
	const mac = mac_to_string(frame, 6);
	const type = ethertype(frame);
	let ip = null;
	if (type === 0x0806 && frame.length >= 14 + 28) {
		ip = Array.from(frame.subarray(14 + 14, 14 + 18));
	} else if (type === 0x0800 && frame.length >= 14 + 20 && frame[14] >> 4 === 4) {
		ip = Array.from(frame.subarray(14 + 12, 14 + 16));
	}
	if (!ip || ip.every(b => b === 0)) {
		return { mac, ip: null };
	}
	return { mac, ip: ip.join(".") };
}

// { mac, ip } of the client a DHCP ACK is for (the frame goes TO the board: it is the lease it was given), else null.
// The board's own frames say nothing until it sends one with its address, and a DHCP client may stay quiet for long
export function learn_from_dhcp_ack(frame) {
	if (!is_valid_frame(frame) || ethertype(frame) !== 0x0800 || frame.length < 14 + 20 + 8 || frame[14] >> 4 !== 4 || frame[14 + 9] !== 17) {
		return null;
	}
	const udp = 14 + (frame[14] & 15) * 4;
	if (frame.length < udp + 8 || ((frame[udp] << 8) | frame[udp + 1]) !== 67 || ((frame[udp + 2] << 8) | frame[udp + 3]) !== 68) {
		return null;
	}
	const msg = parse_dhcp(frame.subarray(udp + 8));
	if (!msg || msg.op !== 2 || msg.type !== 5 || !msg.yiaddr) {
		return null;
	}
	return { mac: mac_to_string(msg.chaddr, 0), ip: int_to_ip(msg.yiaddr) };
}

// ---- impairments ----

export const IMPAIR_PRESETS = {
	ideal: { latency_ms: 0, jitter_ms: 0, loss: 0, rate_kbps: 0 },
	wifi: { latency_ms: 20, jitter_ms: 10, loss: 0.005, rate_kbps: 0 },
	"3g": { latency_ms: 100, jitter_ms: 40, loss: 0.01, rate_kbps: 2000 },
	lossy: { latency_ms: 10, jitter_ms: 5, loss: 0.1, rate_kbps: 0 },
	slow: { latency_ms: 250, jitter_ms: 50, loss: 0, rate_kbps: 128 },
};

const IMPAIR_LIMITS = {
	latency_ms: [0, 10000],
	jitter_ms: [0, 10000],
	loss_percent: [0, 100],
	rate_kbps: [0, 1000000],
};

// Form values (strings or numbers, loss in percent) -> shaper options, or { error: field }
export function impairment_options(values) {
	const out = {};
	for (const [field, [min, max]] of Object.entries(IMPAIR_LIMITS)) {
		const raw = values[field];
		const n = raw === "" || raw === undefined ? 0 : Number(raw);
		if (!Number.isFinite(n) || n < min || n > max) {
			return { error: field };
		}
		out[field] = n;
	}
	return { latency_ms: out.latency_ms, jitter_ms: out.jitter_ms, loss: out.loss_percent / 100, rate_kbps: out.rate_kbps };
}

export function is_ideal(options) {
	return !options || (!options.latency_ms && !options.jitter_ms && !options.loss && !options.rate_kbps);
}

export function describe_impairment(options) {
	const parts = [];
	if (options.latency_ms) {
		parts.push(options.latency_ms + " ms ± " + (options.jitter_ms || 0));
	}
	if (options.loss) {
		parts.push((options.loss * 100).toFixed(1).replace(/\.0$/, "") + " %");
	}
	if (options.rate_kbps) {
		parts.push(options.rate_kbps + " kbit/s");
	}
	return parts.join(" · ") || "—";
}

// ---- MQTT console ----

export function valid_publish_topic(topic) {
	return typeof topic === "string" && topic.length > 0 && topic.length <= 256 && !/[+#\u0000-\u001f\u007f]/.test(topic);
}

export function valid_topic_filter(filter) {
	if (typeof filter !== "string" || !filter.length || filter.length > 256 || /[\u0000-\u001f\u007f]/.test(filter)) {
		return false;
	}
	const levels = filter.split("/");
	return levels.every((level, i) => level === "#" ? i === levels.length - 1 : level === "+" || !/[+#]/.test(level));
}

export function topic_matches(filter, topic) {
	const f = filter.split("/");
	const t = topic.split("/");
	for (let i = 0; i < f.length; i++) {
		if (f[i] === "#") {
			return true;
		}
		if (i >= t.length || (f[i] !== "+" && f[i] !== t[i])) {
			return false;
		}
	}
	return f.length === t.length;
}

// Payload as text when it is valid UTF-8 without control characters, else hex (bounded)
export function payload_text(bytes, max = 200) {
	const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(0);
	try {
		const text = new TextDecoder("utf-8", { fatal: true }).decode(data.subarray(0, max * 4));
		if (!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)) {
			return Array.from(text).slice(0, max).join("") + (data.length > max * 4 || Array.from(text).length > max ? "…" : "");
		}
	} catch (e) {
		// (not text)
	}
	const shown = Array.from(data.subarray(0, 48), b => b.toString(16).padStart(2, "0")).join(" ");
	return "0x " + shown + (data.length > 48 ? " … (" + data.length + " B)" : "");
}

export function initial_mqtt() {
	return { filters: ["#"], messages: [] };
}

const MAX_MQTT_MESSAGES = 200;

export function reduce_mqtt(state, action) {
	switch (action.type) {
		case "subscribe":
			return valid_topic_filter(action.filter) && !state.filters.includes(action.filter) && state.filters.length < 16
				? { ...state, filters: [...state.filters, action.filter] }
				: state;
		case "unsubscribe":
			return { ...state, filters: state.filters.filter(f => f !== action.filter) };
		case "message": {
			const topic = clean_text(action.topic, 256);
			if (!state.filters.some(f => topic_matches(f, topic))) {
				return state;
			}
			const entry = { t: action.t, topic, text: payload_text(action.payload), retain: !!action.retain };
			return { ...state, messages: [entry, ...state.messages].slice(0, MAX_MQTT_MESSAGES) };
		}
		case "clear":
			return { ...state, messages: [] };
		default:
			return state;
	}
}

// ---- FTP browser ----

export function valid_ftp_name(name) {
	return typeof name === "string" && name.length > 0 && name.length <= 255 && name !== "." && name !== ".." && !/[\/\\\u0000-\u001f\u007f]/.test(name);
}

// Absolute, normalised path ("/a/b") from a folder and a name or relative path; ".." never leaves "/"
export function ftp_join(cwd, name) {
	const parts = (String(name).startsWith("/") ? [] : String(cwd).split("/")).filter(Boolean);
	for (const part of String(name).split("/")) {
		if (part === "..") {
			parts.pop();
		} else if (part && part !== ".") {
			parts.push(part);
		}
	}
	return "/" + parts.join("/");
}

export function ftp_parent(path) {
	return ftp_join(path, "..");
}

export function sort_listing(entries) {
	return entries
		.filter(e => e && valid_ftp_name(String(e.name)))
		.map(e => ({ name: clean_text(e.name, 255), type: e.type === "dir" ? "dir" : "file", size: Number(e.size) || 0 }))
		.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "dir" ? -1 : 1));
}

// ---- WebSocket over a TCP duplex (pages served by the board) ----

export function ws_handshake(host, path, key, protocols = []) {
	const lines = [
		"GET " + path + " HTTP/1.1",
		"Host: " + host,
		"Upgrade: websocket",
		"Connection: Upgrade",
		"Sec-WebSocket-Key: " + key,
		"Sec-WebSocket-Version: 13",
	];
	if (protocols.length) {
		lines.push("Sec-WebSocket-Protocol: " + protocols.join(", "));
	}
	return new TextEncoder().encode(lines.join("\r\n") + "\r\n\r\n");
}

export async function ws_accept_key(key) {
	const data = new TextEncoder().encode(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11");
	const digest = new Uint8Array(await globalThis.crypto.subtle.digest("SHA-1", data));
	return btoa(String.fromCharCode(...digest));
}

// A client frame (always masked, RFC 6455 5.3); mask is 4 bytes
export function ws_encode(opcode, payload, mask) {
	const n = payload.length;
	const head = n < 126 ? 2 : n < 65536 ? 4 : 10;
	const out = new Uint8Array(head + 4 + n);
	out[0] = 0x80 | opcode;
	if (n < 126) {
		out[1] = 0x80 | n;
	} else if (n < 65536) {
		out[1] = 0x80 | 126;
		out[2] = n >> 8;
		out[3] = n & 255;
	} else {
		out[1] = 0x80 | 127;
		new DataView(out.buffer).setUint32(6, n);
	}
	out.set(mask, head);
	for (let i = 0; i < n; i++) {
		out[head + 4 + i] = payload[i] ^ mask[i & 3];
	}
	return out;
}

// Incremental server-frame parser: push(bytes) returns [{ opcode, payload }] and
// throws on a protocol error (the caller closes). Fragments are joined; the
// message size is bounded.
export function ws_decoder(max_message = 1 << 20) {
	let buffer = new Uint8Array(0);
	let fragments = [];
	let fragment_op = 0;
	let fragment_size = 0;
	return {
		push(bytes) {
			const joined = new Uint8Array(buffer.length + bytes.length);
			joined.set(buffer);
			joined.set(bytes, buffer.length);
			buffer = joined;
			const messages = [];
			for (;;) {
				if (buffer.length < 2) {
					break;
				}
				const fin = (buffer[0] & 0x80) !== 0;
				const opcode = buffer[0] & 15;
				if (buffer[0] & 0x70 || buffer[1] & 0x80) {
					throw new Error("bad frame");
				}
				let n = buffer[1] & 127;
				let head = 2;
				if (n === 126) {
					if (buffer.length < 4) {
						break;
					}
					n = (buffer[2] << 8) | buffer[3];
					head = 4;
				} else if (n === 127) {
					if (buffer.length < 10) {
						break;
					}
					const view = new DataView(buffer.buffer, buffer.byteOffset);
					if (view.getUint32(2) !== 0) {
						throw new Error("frame too large");
					}
					n = view.getUint32(6);
					head = 10;
				}
				if (n > max_message) {
					throw new Error("frame too large");
				}
				if (buffer.length < head + n) {
					break;
				}
				const payload = buffer.slice(head, head + n);
				buffer = buffer.slice(head + n);
				if (opcode >= 8) {
					if (!fin || n > 125) {
						throw new Error("bad control frame");
					}
					messages.push({ opcode, payload });
					continue;
				}
				if (opcode === 0 ? !fragments.length : fragments.length) {
					throw new Error("bad fragment");
				}
				if (opcode !== 0) {
					fragment_op = opcode;
				}
				fragment_size += n;
				if (fragment_size > max_message) {
					throw new Error("message too large");
				}
				fragments.push(payload);
				if (fin) {
					const whole = new Uint8Array(fragment_size);
					let at = 0;
					for (const f of fragments) {
						whole.set(f, at);
						at += f.length;
					}
					messages.push({ opcode: fragment_op, payload: whole });
					fragments = [];
					fragment_size = 0;
				}
			}
			return messages;
		},
	};
}

// "HTTP/1.1 101 ..." head of the upgrade answer: { ok, protocol, rest } or null while incomplete
export function ws_parse_upgrade(bytes) {
	for (let i = 0; i + 3 < bytes.length; i++) {
		if (bytes[i] === 13 && bytes[i + 1] === 10 && bytes[i + 2] === 13 && bytes[i + 3] === 10) {
			const lines = new TextDecoder().decode(bytes.subarray(0, i)).split("\r\n");
			const headers = {};
			for (const line of lines.slice(1)) {
				const colon = line.indexOf(":");
				if (colon > 0) {
					headers[line.slice(0, colon).trim().toLowerCase()] = line.slice(colon + 1).trim();
				}
			}
			return { status: lines[0], headers, rest: bytes.slice(i + 4) };
		}
	}
	return bytes.length > 8192 ? { status: "", headers: {}, rest: new Uint8Array(0) } : null;
}

// ---- port numbers and the board's service shortcuts ----

export function parse_port(text) {
	const n = Number(String(text).trim());
	return Number.isInteger(n) && n >= 1 && n <= 65535 ? n : null;
}

export const KNOWN_PORTS = [
	{ port: 80, label: "HTTP" },
	{ port: 8080, label: "HTTP" },
	{ port: 443, label: "HTTPS" },
	{ port: 21, label: "FTP" },
	{ port: 1883, label: "MQTT" },
	{ port: 23, label: "Telnet" },
];

// Path of the board's pages in the service worker's scope: <base>board/<port>/
export function board_url(base, port) {
	return base + "board/" + port + "/";
}

// What an iframe may do: scripts only when the person agrees (a page with scripts
// and allow-same-origin could remove its own sandbox)
export function iframe_sandbox(scripts) {
	return scripts ? "allow-same-origin allow-scripts allow-forms" : "allow-same-origin allow-forms";
}

// ---- backend: the real vnet modules, with stubs where they are missing ----

// The one place that says which module and which export replaces each stub.
// kind "class": new X(options); "fn": called as X(...)
export const REAL_MODULES = {
	netstack: { file: "vnet/netstack.js", export: "NetStack" },
	gateway: { file: "vnet/gateway.js", export: "Gateway" },
	rtc_port: { file: "vnet/adapters.js", export: "RoomPort" },
	uplink_fetch: { file: "vnet/adapters.js", export: "create_uplink_fetch" },
	uplink_wisp: { file: "vnet/adapters.js", export: "create_uplink_wisp" },
	pcap: { file: "vnet/adapters.js", export: "PcapWriter" },
	shaper: { file: "vnet/adapters.js", export: "create_shaper" },
	mqtt: { file: "vnet/adapters.js", export: "start_mqtt" },
	ftp: { file: "vnet/adapters.js", export: "start_ftp" },
	http: { file: "vnet/services/http.js", export: "start_http" },
	ntp: { file: "vnet/services/ntp.js", export: "start_ntp" },
};

// Backend modules a topology needs (names of REAL_MODULES): the page's own client always needs netstack
export function required_modules(topology) {
	const need = new Set(["netstack"]);
	for (const n of topology.networks || []) {
		if (n.gateway) {
			need.add("gateway");
			if (n.gateway.internet === "fetch") {
				need.add("uplink_fetch");
			} else if (n.gateway.internet === "wisp") {
				need.add("uplink_wisp");
			}
		}
		if (n.room) {
			need.add("rtc_port");
		}
	}
	for (const node of topology.nodes || []) {
		const m = /^service:(\w+)$/.exec(node.type);
		if (m) {
			need.add(m[1]);
		}
	}
	return [...need];
}

export function missing_modules(backend, topology) {
	return required_modules(topology).filter(name => typeof backend[name] !== "function");
}

// loader(url) -> Promise<module>; stubs: object with the same keys
export async function load_backend(base, stubs, loader = url => import(url)) {
	const backend = { stubs: [] };
	for (const [name, spec] of Object.entries(REAL_MODULES)) {
		try {
			const module = await loader(base + spec.file);
			if (typeof module[spec.export] !== "function") {
				throw new Error("missing export " + spec.export);
			}
			backend[name] = module[spec.export];
		} catch (e) {
			if (stubs[name]) {
				backend[name] = stubs[name];
				backend.stubs.push(name);
			}
		}
	}
	return backend;
}

// ---- NodeRegistry for the page ----

// Hooks: { get_bus, backend, now, random, log, on_board_mac, on_phy_link, make_board }
// Services and the gateway of a room's network only work on the host: the page
// switches their link with set_host_only_links().
export function create_registry(hooks) {
	const registry = new NodeRegistry();
	const { backend } = hooks;
	let boards = 0;

	const uplink_for = spec => {
		if (spec.internet === "fetch") {
			return backend.uplink_fetch({ cors_proxy: spec.cors_proxy || null });
		}
		if (spec.internet === "wisp") {
			return backend.uplink_wisp({ relay_url: spec.relay_url });
		}
		return null;
	};

	registry.register("gateway", (spec, network) => {
		const port = new backend.gateway({
			...spec,
			name: spec.id,
			subnet: network.subnet,
			uplink: uplink_for(spec),
			now: hooks.now,
			random: hooks.random,
			log: hooks.log,
		});
		port.host_only = true;
		return port;
	});

	registry.register("nucleo-f429", spec => {
		const index = boards++;
		const bus = index === 0 && hooks.get_bus ? hooks.get_bus() : null;
		let port;
		if (bus) {
			port = new BusPort(bus, {
				name: spec.id,
				kind: "board",
				id: 0,
				on_mac: mac => hooks.on_board_mac && hooks.on_board_mac(spec.id, mac),
				link_hook: up => hooks.on_phy_link && hooks.on_phy_link(up),
			});
			port.running = true;
		} else if (index === 0) {
			port = new Port(spec.id, "board");
			port.running = false;
		} else {
			port = hooks.make_board ? hooks.make_board(spec, index) : new Port(spec.id, "board");
			port.running = !!(hooks.make_board);
		}
		port.board_index = index;
		return port;
	});

	for (const name of ["mqtt", "ftp", "http", "ntp"]) {
		registry.register("service:" + name, (spec, network) => {
			const stack = new backend.netstack({
				name: spec.id,
				mac: spec.mac || "auto",
				ip: spec.ip,
				netmask: network.subnet ? netmask_of(network.subnet) : undefined,
				gateway_ip: network.gateway ? network.gateway.ip : undefined,
				now: hooks.now,
				random: hooks.random,
			});
			stack.service = backend[name](stack, { ...(spec.options || {}), log: hooks.log });
			stack.service_kind = name;
			stack.host_only = true;
			return stack;
		});
	}
	return registry;
}

export function netmask_of(subnet) {
	const cidr = parse_cidr(subnet);
	return cidr ? int_to_ip((2 ** 32 - cidr.size) >>> 0) : undefined;
}

// ---- the board as seen from the page: a Duplex <-> the legacy connection of board-web.js ----

// BoardWeb talks to the board with a small event API (conn.on("connect"|"data"|"shutdown"|"close"),
// write, close). This wraps a NetStack: connect(port) -> that API.
export function connector_from_stack(stack, ip_of) {
	return {
		connect(port) {
			const handlers = {};
			const emit = (name, arg) => handlers[name] && handlers[name](arg);
			let duplex = null;
			let closed = false;
			const conn = {
				on(name, fn) {
					handlers[name] = fn;
				},
				write(data) {
					if (duplex) {
						duplex.send(data instanceof Uint8Array ? data : new Uint8Array(data));
					}
				},
				close() {
					closed = true;
					if (duplex) {
						duplex.close();
					}
				},
			};
			const ip = ip_of();
			if (!ip) {
				queueMicrotask(() => emit("close"));
				return conn;
			}
			stack.connect_tcp(ip, port).then(d => {
				if (closed) {
					d.close();
					return;
				}
				duplex = d;
				d.on_data(chunk => emit("data", chunk));
				d.on_close(() => {
					emit("shutdown");
					emit("close");
				});
				emit("connect");
			}, () => emit("close"));
			return conn;
		},
	};
}

// ---- DOM helpers ----

function make_h(doc) {
	return function h(tag, attrs = {}, ...kids) {
		const e = doc.createElement(tag);
		for (const [k, v] of Object.entries(attrs)) {
			if (v === false || v === null || v === undefined) {
				continue;
			}
			if (k === "class") {
				e.className = v;
			} else if (/^on/i.test(k) || k === "srcdoc") {
				throw new Error("attribute not allowed: " + k);
			} else if (k === "href" && !/^(blob:|#)/.test(String(v))) {
				throw new Error("href not allowed");
			} else {
				e.setAttribute(k, v === true ? "" : String(v));
			}
		}
		e.append(...kids.filter(k => k !== null && k !== undefined && k !== false));
		return e;
	};
}

// Keeps the elements of a keyed list (and so their focus): create(item) once, update(el, item) always
function sync_list(container, items, key, create, update) {
	const existing = new Map();
	for (const child of Array.from(container.children)) {
		existing.set(child.dataset.key, child);
	}
	let previous = null;
	const used = new Set();
	for (const item of items) {
		const k = String(key(item));
		let node = existing.get(k);
		if (!node) {
			node = create(item);
			node.dataset.key = k;
		}
		update(node, item);
		used.add(k);
		const wanted = previous ? previous.nextSibling : container.firstChild;
		if (wanted !== node) {
			container.insertBefore(node, wanted);
		}
		previous = node;
	}
	for (const [k, node] of existing) {
		if (!used.has(k)) {
			node.remove();
		}
	}
}

const PREFS_KEY = "emu-net-ui" + (globalThis.location && new URLSearchParams(location.search).get("inst") || "");

function load_prefs(storage) {
	try {
		const p = JSON.parse(storage.getItem(PREFS_KEY));
		return p && typeof p === "object" ? { name: clean_text(p.name, 32), lang: p.lang } : {};
	} catch (e) {
		return {};
	}
}

function save_prefs(storage, prefs) {
	try {
		storage.setItem(PREFS_KEY, JSON.stringify({ name: prefs.name, lang: prefs.lang }));
	} catch (e) {
		// (storage may be off)
	}
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// ---- the card ----

// context: {
//   root            element that receives the card (appended)
//   base            site base path of board-sw.js and vnet/ ("./")
//   backend         optional: already loaded backend (demo); else load_backend(base, stubs)
//   stubs           object with a stub per REAL_MODULES key, used where a module is missing
//   get_bus         () => v86 bus of the running emulator or null
//   make_board      (spec, index) => Port for boards after the first
//   on_phy_link     (up) => void, tells the emulated PHY about the cable
//   signaling_url   default wss:// server for rooms
//   lang, document, window, storage, now, fill (crypto.getRandomValues), log(message, kind)
// }
// Returns a controller { get_state, set_mode, apply_topology_text, create_room, join_room, leave_room, ... }
export async function init_net_ui(context) {
	const win = context.window || globalThis.window;
	const doc = context.document || win.document;
	const storage = context.storage || (() => {
		try {
			return win.localStorage;
		} catch (e) {
			return { getItem: () => null, setItem() {} };
		}
	})();
	const now = context.now || (() => Date.now());
	const fill = context.fill || (a => win.crypto.getRandomValues(a));
	const h = make_h(doc);
	const prefs = load_prefs(storage);
	let lang = context.lang || prefs.lang || (doc.documentElement.lang || "es").slice(0, 2);
	if (!STRINGS[lang]) {
		lang = "es";
	}
	const t = (key, vars) => translate(lang, key, vars);
	const backend = context.backend || await load_backend(context.base || "./", context.stubs || {});
	const base = context.base || "./";

	let state = initial_state();
	let net = null;
	let room_secret = null;
	let room_name = prefs.name || "";
	let previous_mode = "none";
	let mode_options = { cors_proxy: "", relay_url: "", signaling_url: context.signaling_url || "" };
	let ui = null;
	let timer = null;
	let render_pending = false;
	let topology_text = "";
	let capture = null;
	let last_pcap = null;
	let mqtt = initial_mqtt();
	let last_board_mac = null; // the room translates only the MACs registered here
	let ftp = { path: "/", entries: [], error: null };
	let http_port = 80;
	let http_scripts = false;
	let destroyed = false;

	const log = (message, kind) => context.log && context.log("Red: " + message, kind);

	function dispatch(action) {
		state = reduce(state, { t: now(), ...action });
		schedule();
	}

	function schedule() {
		if (render_pending || destroyed) {
			return;
		}
		render_pending = true;
		setTimeout(() => {
			render_pending = false;
			if (ui && !destroyed) {
				render();
			}
		}, 30);
	}

	// ---- the network ----

	function set_host_only_links(is_host) {
		if (!net) {
			return;
		}
		for (const { port } of net.built.nodes.values()) {
			if (port.host_only) {
				port.set_link(is_host);
			}
		}
	}

	function stop_capture() {
		if (capture) {
			capture.off();
			last_pcap = capture.writer;
			capture = null;
		}
		dispatch({ type: "capture", capture: { on: false } });
	}

	function teardown() {
		stop_capture();
		if (net) {
			for (const off of net.offs) {
				off();
			}
			if (net.rtc) {
				net.rtc.leave();
				net.rtc.close();
			}
			for (const { port } of net.built.nodes.values()) {
				if (port.service && port.service.stop) {
					port.service.stop();
				}
			}
			net.client.close();
			net.built.close();
			net = null;
		}
		for (const key of Object.keys(state.impairments)) {
			dispatch({ type: "impairment", key });
		}
		mqtt = initial_mqtt();
		ftp = { path: "/", entries: [], error: null };
		dispatch({ type: "board", board: { ip: null, mac: null, running: false } });
		close_http();
	}

	function build(topology) {
		teardown();
		if (ui) {
			delete ui.editor.dataset.dirty;
		}
		const missing = missing_modules(backend, topology);
		if (missing.length) {
			dispatch({ type: "event", kind: "bad", text: "missing modules: " + missing.join(", ") });
			render_all_now();
			return false;
		}
		const hooks = {
			backend,
			now,
			random: Math.random,
			log: () => {},
			get_bus: context.get_bus,
			make_board: context.make_board,
			on_phy_link: context.on_phy_link,
			on_board_mac: (id, mac) => {
				last_board_mac = mac ? mac_to_string(mac) : null;
				if (last_board_mac && net && net.rtc) {
					net.rtc.register_local_mac(last_board_mac);
				}
				dispatch({ type: "board", board: { mac: last_board_mac } });
			},
		};
		const registry = create_registry(hooks);
		const built = build_topology(topology, registry, {
			now,
			on_error: e => dispatch({ type: "event", kind: "bad", text: clean_text(e && e.message || e, 160) }),
		});
		const network = topology.networks[0];
		const sw = built.switches.get(network.id);
		const board = [...built.nodes.values()].find(n => n.spec.type === "nucleo-f429");
		const board_port = board ? board.port : null;
		const used = [...built.nodes.values()].map(n => n.spec.ip).filter(ip => ip && ip !== "dhcp");
		const client_ip = pick_client_ip(network.subnet, used, network.gateway && network.gateway.ip);
		const client = new backend.netstack({
			name: "navegador",
			mac: "auto",
			ip: client_ip || "dhcp",
			netmask: netmask_of(network.subnet),
			gateway_ip: network.gateway ? network.gateway.ip : undefined,
			now,
			random: Math.random,
		});
		sw.attach(client);
		net = { topology, built, sw, board_port, client, rtc: null, offs: [], network, lease_ip: null };
		net.offs.push(sw.add_tap(({ port, frame }) => {
			if (port !== net.board_port) {
				// the gateway's DHCP ACK to the board: its address, whatever it sends (or not) afterwards
				const lease = learn_from_dhcp_ack(frame);
				if (lease && lease.mac === state.board.mac) {
					net.lease_ip = lease.ip;
					if (lease.ip !== state.board.ip) {
						dispatch({ type: "board", board: { ip: lease.ip } });
					}
				}
				return;
			}
			const seen = learn_from_frame(frame);
			if (seen) {
				const patch = { mac: seen.mac };
				if (seen.ip) {
					// while the gateway's lease stands, another source address in the board's frames (a probe, a stale
					// static address) does not replace it
					if (!net.lease_ip || seen.ip === net.lease_ip) {
						patch.ip = seen.ip;
					}
				} else if (ethertype(frame) === 0x0800) {
					// an IPv4 frame from 0.0.0.0 is a DHCP client starting again: the old lease is no longer the board's
					net.lease_ip = null;
				}
				if (patch.ip !== state.board.ip || seen.mac !== state.board.mac) {
					dispatch({ type: "board", board: patch });
				}
			}
		}));
		for (const { port } of built.nodes.values()) {
			const broker = port.service && port.service.broker;
			if (broker) {
				net.offs.push(broker.on_message(m => dispatch_mqtt({ type: "message", topic: m.topic, payload: m.payload, retain: m.retain, t: now() })));
			}
		}
		if (network.room) {
			start_rtc(network);
		}
		if (board_port) {
			board_port.set_link(state.cable);
			dispatch({ type: "board", board: { running: !!board_port.running } });
		}
		if (context.board_web) {
			context.board_web.use(connector_from_stack(client, () => state.board.ip));
		}
		dispatch({ type: "event", kind: "info", text: "event_built:" + built.nodes.size });
		render_all_now();
		return true;
	}

	function start_rtc(network) {
		const rtc = new backend.rtc_port({
			code: network.room.code,
			signaling_url: network.room.signaling_url,
			name: room_name || "anon",
			password: room_secret || undefined,
			random: Math.random,
			now,
		});
		net.rtc = rtc;
		net.sw.attach(rtc);
		if (last_board_mac) {
			rtc.register_local_mac(last_board_mac);
		}
		set_host_only_links(false);
		rtc.on_gateway_host = (is_self, seq) => {
			dispatch({ type: "gateway-host", is_self, seq });
			set_host_only_links(!!is_self);
		};
		rtc.on_event = e => {
			if (!e || typeof e !== "object") {
				return;
			}
			if (e.type === "welcome" && e.you) {
				dispatch({ type: "room-welcome", you: e.you, peers: Array.isArray(e.peers) ? e.peers.slice(0, 16) : [] });
			} else if (e.type === "peer-joined" && e.peer) {
				dispatch({ type: "peer-joined", peer: e.peer });
			} else if (e.type === "peer-state") {
				dispatch({ type: "peer-state", id: clean_text(e.id, 64), patch: e.patch || {} });
			} else if (e.type === "peer-left") {
				dispatch({ type: "peer-left", id: clean_text(e.id, 64) });
			} else if (e.type === "error") {
				room_failed(clean_text(e.code, 24) || "closed");
			} else if (e.type === "closed" && state.room.status !== "idle") {
				room_failed("closed");
			}
		};
		Promise.resolve(rtc.join()).catch(() => room_failed("unreachable"));
		setTimeout(() => {
			if (net && net.rtc === rtc && state.room.status === "connecting") {
				room_failed("timeout");
			}
		}, 15000);
	}

	function room_failed(code) {
		dispatch({ type: "room-error", code });
		room_secret = null;
		const mode = previous_mode === "room" ? "none" : previous_mode;
		set_mode(mode, { keep_room_error: true });
	}

	function set_mode(mode, options = {}) {
		if (!["none", "fetch", "wisp", "room"].includes(mode)) {
			return false;
		}
		if (mode === "room") {
			return false;
		}
		const topology = mode_topology(mode, mode_options);
		const check = validate_topology(topology);
		if (!check.ok) {
			dispatch({ type: "event", kind: "bad", text: clean_text(check.errors[0], 160) });
			return false;
		}
		if (state.room.status !== "idle" && !options.keep_room_error) {
			dispatch({ type: "room-left" });
			room_secret = null;
		}
		previous_mode = mode;
		dispatch({ type: "mode", mode });
		topology_text = format_topology(topology);
		build(topology);
		return true;
	}

	function apply_topology_text(text) {
		const parsed = parse_topology_text(text);
		if (!parsed.ok) {
			set_topology_feedback("bad", t("topology_invalid", { n: parsed.errors.length }), parsed.errors);
			return false;
		}
		try {
			if (state.room.status !== "idle") {
				dispatch({ type: "room-left" });
				room_secret = null;
			}
			topology_text = format_topology(parsed.topology);
			dispatch({ type: "mode", mode: topology_mode(parsed.topology) });
			build(parsed.topology);
			set_topology_feedback("ok", t("topology_applied"), []);
			return true;
		} catch (e) {
			set_topology_feedback("bad", t("topology_failed", { why: clean_text(e.message, 160) }), []);
			return false;
		}
	}

	function join_room(code, options = {}) {
		if (!is_room_code(code)) {
			room_error_ui("bad-room");
			return false;
		}
		const signaling_url = options.signaling_url || mode_options.signaling_url;
		if (!is_signaling_url(signaling_url)) {
			room_error_ui("no-signaling");
			return false;
		}
		mode_options.signaling_url = signaling_url;
		room_secret = options.password || null;
		room_name = clean_text(options.name, 32) || room_name || "anon";
		save_prefs(storage, { name: room_name, lang });
		if (state.room.status !== "idle") {
			leave_room();
		}
		const topology = mode_topology("room", { code, signaling_url });
		dispatch({ type: "room-connecting", code });
		dispatch({ type: "mode", mode: "room" });
		topology_text = format_topology(topology);
		build(topology);
		return true;
	}

	function create_room(options = {}) {
		const code = random_room_code(fill);
		return join_room(code, options) ? code : null;
	}

	function leave_room() {
		room_secret = null;
		dispatch({ type: "room-left" });
		set_mode(previous_mode === "room" ? "none" : previous_mode, { keep_room_error: true });
	}

	function set_cable(up) {
		dispatch({ type: "cable", up });
		if (net && net.board_port) {
			net.board_port.set_link(up);
		}
	}

	// ---- impairments and capture ----

	function apply_impairment(port_name, direction, options) {
		if (!net) {
			return false;
		}
		const port = [...net.sw.ports.values()].find(p => p.name === port_name);
		if (!port || !["in", "out"].includes(direction)) {
			return false;
		}
		const key = port.name + ":" + direction;
		if (is_ideal(options)) {
			net.sw.set_shaper(port, direction, null);
			dispatch({ type: "impairment", key });
			return true;
		}
		net.sw.set_shaper(port, direction, backend.shaper(options, { now, random: Math.random }));
		dispatch({ type: "impairment", key, options: { port: port.name, direction, ...options } });
		return true;
	}

	function start_capture() {
		if (!net || capture) {
			return false;
		}
		const writer = new backend.pcap({});
		const off = net.sw.add_tap(({ t: at, frame }) => {
			writer.add(frame, at ?? now());
		});
		capture = { writer, off };
		last_pcap = null;
		dispatch({ type: "capture", capture: { on: true, frames: 0, bytes: 0 } });
		return true;
	}

	function download_pcap() {
		const writer = capture ? capture.writer : last_pcap;
		if (!writer) {
			return false;
		}
		const blob = new win.Blob([writer.to_bytes()], { type: "application/vnd.tcpdump.pcap" });
		const url = win.URL.createObjectURL(blob);
		const stamp = new Date(now()).toISOString().replace(/[-:]/g, "").replace(/\..*/, "").replace("T", "-");
		const a = h("a", { href: url, download: "vnet-" + stamp + ".pcap", hidden: true });
		doc.body.append(a);
		a.click();
		a.remove();
		setTimeout(() => win.URL.revokeObjectURL(url), 10000);
		return true;
	}

	// ---- services of the board ----

	function find_service(kind) {
		if (!net) {
			return null;
		}
		return [...net.built.nodes.values()].map(n => n.port).find(p => p.service_kind === kind) || null;
	}

	function dispatch_mqtt(action) {
		mqtt = reduce_mqtt(mqtt, action);
		schedule();
	}

	async function probe_ports() {
		const ip = state.board.ip;
		if (!net || !ip) {
			return [];
		}
		const open = [];
		await Promise.all(KNOWN_PORTS.map(async ({ port, label }) => {
			try {
				const duplex = await Promise.race([net.client.connect_tcp(ip, port), wait(3000).then(() => { throw new Error("timeout"); })]);
				duplex.close();
				open.push({ port, label });
			} catch (e) {
				// (closed or filtered)
			}
		}));
		return open.sort((a, b) => a.port - b.port);
	}

	function close_http() {
		if (ui && ui.http_frame) {
			ui.http_frame.removeAttribute("src");
			ui.http_frame.hidden = true;
			ui.http_close.hidden = true;
		}
	}

	async function open_http(port, in_tab = false, scripts = null) {
		if (scripts !== null) {
			http_scripts = ui.http_scripts.checked = !!scripts;
		}
		const bw = context.board_web;
		if (!bw || !win.navigator || !("serviceWorker" in win.navigator)) {
			ui.http_message.textContent = t("http_no_sw");
			return false;
		}
		if (!net || !state.board.ip) {
			ui.http_message.textContent = t("services_none");
			return false;
		}
		http_port = port;
		if (!in_tab && ui.card) {
			ui.card.open = ui.services_section.open = true;
			ui.http_frame.scrollIntoView({ block: "nearest" });
		}
		try {
			await bw.register(base);
		} catch (e) {
			ui.http_message.textContent = clean_text(e.message, 160);
			return false;
		}
		bw.use(connector_from_stack(net.client, () => state.board.ip));
		ui.http_message.textContent = "";
		if (in_tab) {
			bw.set_tab_scripts(http_scripts);
			// la pestaña propia: sin scripts por CSP del service worker salvo que se permitan; sin opener (se quita tras abrir, para detectar el bloqueo)
			const tab = win.open(bw.url(port), "_blank");
			if (!tab) {
				ui.http_message.textContent = t("http_tab_blocked");
				return false;
			}
			tab.opener = null;
			return true;
		}
		ui.http_frame.setAttribute("sandbox", iframe_sandbox(http_scripts));
		ui.http_frame.setAttribute("src", bw.url(port));
		ui.http_frame.hidden = false;
		ui.http_close.hidden = false;
		return true;
	}

	// A WebSocket that a page of the board asks for (through the shim of board-web.js)
	function open_board_ws(port, path, protocols) {
		const handlers = {};
		const emit = (name, ...args) => handlers[name] && handlers[name](...args);
		let duplex = null;
		let open = false;
		let finished = false;
		const decoder = ws_decoder();
		let head = new Uint8Array(0);
		const key = btoa(String.fromCharCode(...fill(new Uint8Array(16))));
		const finish = (code, reason) => {
			if (!finished) {
				finished = true;
				emit("close", code, reason);
			}
			if (duplex) {
				duplex.close();
			}
		};
		const fail = () => {
			emit("error");
			finish(1006, "");
		};
		const handle_messages = messages => {
			for (const m of messages) {
				if (m.opcode === 1) {
					emit("message", new TextDecoder().decode(m.payload));
				} else if (m.opcode === 2) {
					emit("message", m.payload);
				} else if (m.opcode === 8) {
					duplex.send(ws_encode(8, m.payload.slice(0, 2), fill(new Uint8Array(4))));
					finish(m.payload.length >= 2 ? (m.payload[0] << 8) | m.payload[1] : 1005, "");
				} else if (m.opcode === 9) {
					duplex.send(ws_encode(10, m.payload, fill(new Uint8Array(4))));
				}
			}
		};
		const ip = state.board.ip;
		if (!net || !ip || !(port >= 1 && port <= 65535)) {
			queueMicrotask(fail);
		} else {
			net.client.connect_tcp(ip, port).then(async d => {
				duplex = d;
				d.on_close(() => finish(1006, ""));
				d.on_data(async chunk => {
					try {
						if (!open) {
							const joined = new Uint8Array(head.length + chunk.length);
							joined.set(head);
							joined.set(chunk, head.length);
							const reply = ws_parse_upgrade(joined);
							if (!reply) {
								head = joined;
								return;
							}
							const accept = await ws_accept_key(key);
							if (!/ 101\b/.test(reply.status) || reply.headers["sec-websocket-accept"] !== accept) {
								fail();
								return;
							}
							open = true;
							emit("open", reply.headers["sec-websocket-protocol"] || "");
							chunk = reply.rest;
						}
						if (chunk.length) {
							handle_messages(decoder.push(chunk));
						}
					} catch (e) {
						fail();
					}
				});
				d.send(ws_handshake(ip + ":" + port, path, key, protocols));
			}, fail);
		}
		return {
			on(name, fn) {
				handlers[name] = fn;
			},
			send(data) {
				if (!open || !duplex) {
					return;
				}
				const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
				duplex.send(ws_encode(typeof data === "string" ? 1 : 2, bytes, fill(new Uint8Array(4))));
			},
			close(code = 1000) {
				if (open && duplex && !finished) {
					duplex.send(ws_encode(8, new Uint8Array([code >> 8, code & 255]), fill(new Uint8Array(4))));
				}
				finish(code, "");
			},
		};
	}

	async function ftp_refresh(path = ftp.path) {
		const node = find_service("ftp");
		if (!node) {
			return;
		}
		try {
			ftp = { path, entries: sort_listing(await node.service.fs.list(path)), error: null };
		} catch (e) {
			ftp = { ...ftp, error: clean_text(e.message, 160) };
		}
		schedule();
	}

	async function ftp_run(action) {
		try {
			await action();
		} catch (e) {
			ftp = { ...ftp, error: clean_text(e.message, 160) };
		}
		await ftp_refresh();
	}

	function download_bytes(name, bytes) {
		const url = win.URL.createObjectURL(new win.Blob([bytes], { type: "application/octet-stream" }));
		const a = h("a", { href: url, download: clean_text(name, 100) || "archivo", hidden: true });
		doc.body.append(a);
		a.click();
		a.remove();
		setTimeout(() => win.URL.revokeObjectURL(url), 10000);
	}

	// ---- DOM ----

	let uid = 0;
	const next_id = name => "net-" + name + "-" + (++uid);

	function field(label, input, hint) {
		if (!input.id) {
			input.id = next_id("f");
		}
		return h("div", { class: "net-field" }, h("label", { for: input.id }, label), input, hint);
	}

	function button(label, on_click, attrs = {}) {
		const b = h("button", { type: "button", class: "btn btn-outline net-btn", ...attrs }, label);
		b.addEventListener("click", on_click);
		return b;
	}

	function section(title, open, ...body) {
		return h("details", { class: "net-sec", open }, h("summary", {}, title), ...body);
	}

	function row(label, value_el) {
		return h("div", { class: "emu-row" }, h("span", {}, label), value_el);
	}

	let topology_feedback = { kind: "", message: "", errors: [] };

	function set_topology_feedback(kind, message, errors) {
		topology_feedback = { kind, message, errors };
		schedule();
	}

	let room_error = null;

	function room_error_ui(code) {
		room_error = code;
		schedule();
	}

	function mount() {
		ui = {};
		const mode_select = h("select", { id: next_id("mode") },
			...["none", "fetch", "wisp", "room"].map(m => h("option", { value: m }, t("mode_" + m))));
		mode_select.addEventListener("change", () => {
			if (mode_select.value === "room") {
				ui.room_section.open = true;
				ui.room_code.focus();
				mode_select.value = state.mode;
				return;
			}
			set_mode(mode_select.value);
		});
		ui.mode = mode_select;
		ui.cors = h("input", { type: "url", inputmode: "url", autocomplete: "off", placeholder: "https://" });
		ui.relay = h("input", { type: "text", autocomplete: "off", placeholder: "wisps://" });
		ui.cors.addEventListener("change", () => {
			mode_options.cors_proxy = ui.cors.value.trim();
			if (state.mode === "fetch") {
				set_mode("fetch");
			}
		});
		ui.relay.addEventListener("change", () => {
			mode_options.relay_url = ui.relay.value.trim();
			if (state.mode === "wisp") {
				set_mode("wisp");
			}
		});
		ui.cors_field = field(t("cors_proxy"), ui.cors);
		ui.relay_field = field(t("relay_url"), ui.relay);
		ui.cable = button("", () => set_cable(!state.cable), { "aria-pressed": "true" });
		ui.stubs = h("p", { class: "emu-info net-stubs", hidden: true });
		ui.ip = h("b", {});
		ui.mac = h("b", {});
		ui.board_state = h("b", {});
		ui.counters = h("b", {});
		ui.events = h("ul", { class: "net-events", role: "log", "aria-label": t("events") });

		const status = section(t("state"), true,
			ui.stubs,
			field(t("mode"), mode_select), ui.cors_field, ui.relay_field,
			h("div", { class: "net-actions" }, ui.cable),
			row(t("board_ip"), ui.ip), row(t("board_mac"), ui.mac), row(t("board_state"), ui.board_state),
			row(t("counters"), ui.counters),
			h("h4", {}, t("events")), ui.events);

		ui.room_name = h("input", { type: "text", maxlength: "32", autocomplete: "nickname", value: room_name });
		ui.room_code = h("input", { type: "text", autocomplete: "off", spellcheck: "false", maxlength: "300" });
		ui.room_password = h("input", { type: "password", autocomplete: "off", maxlength: "128" });
		ui.room_signaling = h("input", { type: "url", inputmode: "url", autocomplete: "off", placeholder: "wss://", value: mode_options.signaling_url });
		ui.room_status = h("p", { class: "net-status", role: "status" });
		ui.room_error = h("p", { class: "net-error", role: "alert", hidden: true });
		ui.room_link = h("output", { class: "net-link" });
		ui.room_create = button(t("room_create"), () => {
			room_error = null;
			create_room({ name: ui.room_name.value, password: ui.room_password.value, signaling_url: ui.room_signaling.value.trim() });
			ui.room_password.value = "";
		});
		ui.room_join = button(t("room_join"), () => {
			const parsed = parse_room_input(ui.room_code.value);
			if (parsed.error) {
				room_error_ui(parsed.error);
				return;
			}
			room_error = null;
			join_room(parsed.code, { name: ui.room_name.value, password: ui.room_password.value, signaling_url: ui.room_signaling.value.trim() });
			ui.room_password.value = "";
		});
		ui.room_leave = button(t("room_leave"), () => leave_room());
		ui.room_copy = button(t("room_copy"), async () => {
			const link = ui.room_link.textContent;
			try {
				await win.navigator.clipboard.writeText(link);
				ui.room_status.textContent = t("room_copied");
			} catch (e) {
				const range = doc.createRange();
				range.selectNodeContents(ui.room_link);
				win.getSelection().removeAllRanges();
				win.getSelection().addRange(range);
			}
		});
		ui.host = h("p", { class: "net-host", role: "status" });
		ui.peers = h("ul", { class: "net-peers", "aria-label": t("room_peers") });
		ui.room_section = section(t("room"), false,
			field(t("room_name"), ui.room_name), field(t("room_code"), ui.room_code),
			field(t("room_password"), ui.room_password), field(t("room_signaling"), ui.room_signaling),
			h("div", { class: "net-actions" }, ui.room_create, ui.room_join, ui.room_leave),
			ui.room_status, ui.room_error,
			h("div", { class: "net-linkrow" }, h("span", {}, t("room_link") + ": "), ui.room_link, ui.room_copy),
			ui.host, h("h4", {}, t("room_peers")), ui.peers);
		const initial_code = context.room_param || null;
		if (initial_code) {
			ui.room_code.value = initial_code;
		}

		ui.preset = h("select", { id: next_id("preset") },
			...PRESET_IDS.map(id => h("option", { value: id }, t("preset_" + (id === "single" ? "single" : id)))));
		ui.summary = h("ul", { class: "net-summary" });
		ui.editor = h("textarea", { class: "net-json", rows: "14", spellcheck: "false", autocomplete: "off", "aria-label": t("topology_editor") });
		ui.feedback = h("p", { class: "net-status", role: "status" });
		ui.feedback_list = h("ul", { class: "net-errors" });
		ui.apply = button(t("topology_apply"), () => apply_topology_text(ui.editor.value), { disabled: true });
		let validate_timer = null;
		ui.editor.addEventListener("input", () => {
			ui.editor.dataset.dirty = "1";
			clearTimeout(validate_timer);
			validate_timer = setTimeout(() => {
				const parsed = parse_topology_text(ui.editor.value);
				topology_feedback = parsed.ok
					? { kind: "ok", message: t("topology_valid"), errors: [] }
					: { kind: "bad", message: t("topology_invalid", { n: parsed.errors.length }), errors: parsed.errors };
				ui.apply.disabled = !parsed.ok;
				ui.editor.setAttribute("aria-invalid", parsed.ok ? "false" : "true");
				schedule();
			}, 150);
		});
		ui.load_preset = button(t("preset_load"), () => {
			const topology = build_preset(ui.preset.value, { code: random_room_code(fill), signaling_url: mode_options.signaling_url, cors_proxy: mode_options.cors_proxy });
			ui.editor.value = format_topology(topology);
			ui.editor.dispatchEvent(new win.Event("input"));
		});
		const topology_section = section(t("topology"), false,
			h("h4", {}, t("topology_summary")), ui.summary,
			h("div", { class: "net-actions" }, field(t("topology_presets"), ui.preset), ui.load_preset),
			h("h4", {}, t("topology_editor")), ui.editor,
			ui.feedback, ui.feedback_list, h("div", { class: "net-actions" }, ui.apply));

		ui.macs = h("tbody", {});
		ui.ports = h("tbody", {});
		const table = (caption, head, body) => h("div", { class: "net-scroll" },
			h("table", { class: "net-table" }, h("caption", {}, caption),
				h("thead", {}, h("tr", {}, ...head.map(c => h("th", { scope: "col" }, c)))), body));
		ui.switch_section = section(t("switch_title"), false,
			table(t("mac_table"), [t("mac_col"), t("port_col"), t("age_col")], ui.macs),
			table(t("ports"), [t("port_col"), t("link_col"), "rx", "tx", t("dropped"), t("invalid")], ui.ports));

		ui.cap_toggle = button("", () => (capture ? stop_capture() : start_capture()), { "aria-pressed": "false" });
		ui.cap_download = button(t("capture_download"), () => download_pcap(), { disabled: true });
		ui.cap_status = h("p", { class: "net-status", role: "status" });
		ui.imp_port = h("select", {});
		ui.imp_dir = h("select", {}, h("option", { value: "in" }, t("impair_in")), h("option", { value: "out" }, t("impair_out")));
		ui.imp_preset = h("select", {}, ...Object.keys(IMPAIR_PRESETS).map(k => h("option", { value: k }, t("preset_" + (k === "3g" ? "3g" : k)))));
		const num = (min, max, step) => h("input", { type: "number", inputmode: "decimal", min, max, step, value: "0" });
		ui.imp_in = { latency_ms: num(0, 10000, 1), jitter_ms: num(0, 10000, 1), loss_percent: num(0, 100, 0.1), rate_kbps: num(0, 1000000, 1) };
		const fill_form = o => {
			ui.imp_in.latency_ms.value = o.latency_ms;
			ui.imp_in.jitter_ms.value = o.jitter_ms;
			ui.imp_in.loss_percent.value = +(o.loss * 100).toFixed(2);
			ui.imp_in.rate_kbps.value = o.rate_kbps;
		};
		ui.imp_preset.addEventListener("change", () => fill_form(IMPAIR_PRESETS[ui.imp_preset.value]));
		ui.imp_message = h("p", { class: "net-error", role: "alert", hidden: true });
		ui.imp_apply = button(t("impair_apply"), () => {
			const values = Object.fromEntries(Object.entries(ui.imp_in).map(([k, el]) => [k, el.value]));
			const options = impairment_options(values);
			if (options.error) {
				ui.imp_message.hidden = false;
				ui.imp_message.textContent = t("impair_bad", { field: t({ latency_ms: "impair_latency", jitter_ms: "impair_jitter", loss_percent: "impair_loss", rate_kbps: "impair_rate" }[options.error]) });
				return;
			}
			ui.imp_message.hidden = true;
			apply_impairment(ui.imp_port.value, ui.imp_dir.value, options);
		});
		ui.imp_list = h("ul", { class: "net-impairs" });
		ui.capture_section = section(t("capture"), false,
			h("div", { class: "net-actions" }, ui.cap_toggle, ui.cap_download), ui.cap_status,
			h("h4", {}, t("impair")),
			field(t("impair_port"), ui.imp_port), field(t("impair_dir"), ui.imp_dir), field(t("impair_preset"), ui.imp_preset),
			field(t("impair_latency"), ui.imp_in.latency_ms), field(t("impair_jitter"), ui.imp_in.jitter_ms),
			field(t("impair_loss"), ui.imp_in.loss_percent), field(t("impair_rate"), ui.imp_in.rate_kbps),
			ui.imp_message, h("div", { class: "net-actions" }, ui.imp_apply), ui.imp_list);

		ui.svc_ip = h("p", { class: "net-status", role: "status" });
		ui.http_port = h("input", { type: "number", min: "1", max: "65535", step: "1", value: "80" });
		ui.http_scripts = h("input", { type: "checkbox" });
		ui.http_scripts.addEventListener("change", () => {
			http_scripts = ui.http_scripts.checked;
			if (!ui.http_frame.hidden) {
				open_http(http_port);
			}
		});
		ui.http_message = h("p", { class: "net-error", role: "alert" });
		ui.http_found = h("p", { class: "net-status", role: "status" });
		ui.http_open = button(t("http_open"), () => {
			const port = parse_port(ui.http_port.value);
			if (!port) {
				ui.http_message.textContent = t("http_bad_port");
				return;
			}
			open_http(port);
		});
		ui.http_tab = button(t("http_tab"), () => {
			const port = parse_port(ui.http_port.value);
			if (!port) {
				ui.http_message.textContent = t("http_bad_port");
				return;
			}
			open_http(port, true);
		});
		ui.http_probe = button(t("http_probe"), async () => {
			ui.http_found.textContent = t("http_probing");
			const open = await probe_ports();
			ui.http_found.textContent = open.length ? t("http_found", { list: open.map(p => p.port + " " + p.label).join(", ") }) : t("http_none_found");
			if (open.length) {
				ui.http_port.value = open[0].port;
			}
		});
		ui.http_close = button(t("http_close"), () => close_http(), { hidden: true });
		ui.http_frame = h("iframe", { class: "net-frame", title: t("http_frame_title"), sandbox: iframe_sandbox(false), referrerpolicy: "no-referrer", hidden: true });

		ui.mqtt_box = h("div", {});
		ui.ftp_box = h("div", {});
		ui.services_section = section(t("services"), false,
			ui.svc_ip,
			// the emulator page brings its own port, target and scripts controls
			...(context.board_services ? [context.board_services, h("div", { class: "net-actions" }, ui.http_probe, ui.http_close)] :
				[field(t("http_port"), ui.http_port),
					h("label", { class: "net-check" }, ui.http_scripts, " " + t("http_scripts")),
					h("div", { class: "net-actions" }, ui.http_open, ui.http_tab, ui.http_probe, ui.http_close)]),
			h("p", { class: "emu-muted" }, t("http_tab_note")),
			ui.http_found, ui.http_message, ui.http_frame,
			h("h4", {}, t("mqtt")), ui.mqtt_box, h("h4", {}, t("ftp")), ui.ftp_box);

		ui.card = h("details", { class: "card emu-card emu-panel net-ui", "data-panel": "net" },
			h("summary", {}, t("title")), status, ui.room_section, topology_section, ui.switch_section, ui.capture_section, ui.services_section);
		context.root.append(ui.card);
		if (context.css !== false && !doc.querySelector("link[data-net-ui]")) {
			doc.head.append(h("link", { rel: "stylesheet", href: "#", "data-net-ui": "" }));
			doc.querySelector("link[data-net-ui]").setAttribute("href", context.css_href || new URL("net-ui.css", import.meta.url).href);
		}
		build_mqtt_box();
		build_ftp_box();
	}

	function build_mqtt_box() {
		ui.mqtt_none = h("p", { class: "emu-info" }, t("mqtt_none"));
		ui.mqtt_filter = h("input", { type: "text", autocomplete: "off", spellcheck: "false", value: "#" });
		ui.mqtt_message = h("p", { class: "net-error", role: "alert", hidden: true });
		ui.mqtt_subs = h("ul", { class: "net-chips", "aria-label": t("mqtt_subs") });
		ui.mqtt_list = h("ol", { class: "net-mqtt", "aria-label": t("mqtt_messages") });
		ui.mqtt_topic = h("input", { type: "text", autocomplete: "off", maxlength: "256", value: "board/cmd" });
		ui.mqtt_payload = h("input", { type: "text", autocomplete: "off", maxlength: "1024" });
		const subscribe = button(t("mqtt_subscribe"), () => {
			const filter = ui.mqtt_filter.value.trim();
			if (!valid_topic_filter(filter)) {
				ui.mqtt_message.hidden = false;
				ui.mqtt_message.textContent = t("mqtt_bad_filter");
				return;
			}
			ui.mqtt_message.hidden = true;
			dispatch_mqtt({ type: "subscribe", filter });
		});
		const publish = button(t("mqtt_publish"), () => {
			const topic = ui.mqtt_topic.value.trim();
			const node = find_service("mqtt");
			if (!valid_publish_topic(topic) || !node) {
				ui.mqtt_message.hidden = false;
				ui.mqtt_message.textContent = t("mqtt_bad_topic");
				return;
			}
			ui.mqtt_message.hidden = true;
			node.service.broker.publish(topic, new TextEncoder().encode(ui.mqtt_payload.value));
		});
		ui.mqtt_body = h("div", {},
			field(t("mqtt_filter"), ui.mqtt_filter), h("div", { class: "net-actions" }, subscribe, button(t("mqtt_clear"), () => dispatch_mqtt({ type: "clear" }))),
			ui.mqtt_subs, ui.mqtt_message, ui.mqtt_list,
			field(t("mqtt_topic"), ui.mqtt_topic), field(t("mqtt_payload"), ui.mqtt_payload), h("div", { class: "net-actions" }, publish));
		ui.mqtt_box.append(ui.mqtt_none, ui.mqtt_body);
	}

	function build_ftp_box() {
		ui.ftp_none = h("p", { class: "emu-info" }, t("ftp_none"));
		ui.ftp_path = h("p", { class: "net-status" });
		ui.ftp_error = h("p", { class: "net-error", role: "alert", hidden: true });
		ui.ftp_list = h("tbody", {});
		ui.ftp_name = h("input", { type: "text", autocomplete: "off", maxlength: "255" });
		const upload = h("input", { type: "file", hidden: true });
		upload.addEventListener("change", async () => {
			const file = upload.files[0];
			upload.value = "";
			const node = find_service("ftp");
			if (!file || !node || !valid_ftp_name(file.name) || file.size > 8 * 1024 * 1024) {
				ftp = { ...ftp, error: t("ftp_bad_name") };
				schedule();
				return;
			}
			const data = new Uint8Array(await file.arrayBuffer());
			ftp_run(() => node.service.fs.write(ftp_join(ftp.path, file.name), data));
		});
		const up = button(t("ftp_up"), () => ftp_refresh(ftp_parent(ftp.path)));
		const mkdir = button(t("ftp_mkdir"), () => {
			const name = ui.ftp_name.value.trim();
			const node = find_service("ftp");
			if (!valid_ftp_name(name) || !node) {
				ftp = { ...ftp, error: t("ftp_bad_name") };
				schedule();
				return;
			}
			ui.ftp_name.value = "";
			ftp_run(() => node.service.fs.mkdir(ftp_join(ftp.path, name)));
		});
		ui.ftp_body = h("div", {},
			ui.ftp_path, ui.ftp_error,
			h("div", { class: "net-actions" }, up, button(t("ftp_upload"), () => upload.click()), upload),
			h("div", { class: "net-scroll" }, h("table", { class: "net-table" }, h("caption", {}, t("ftp")),
				h("thead", {}, h("tr", {}, h("th", { scope: "col" }, t("ftp_name")), h("th", { scope: "col" }, t("ftp_size")), h("th", { scope: "col" }, ""))), ui.ftp_list)),
			field(t("ftp_mkdir_name"), ui.ftp_name), h("div", { class: "net-actions" }, mkdir));
		ui.ftp_box.append(ui.ftp_none, ui.ftp_body);
	}

	// ---- render ----

	function peer_node(peer) {
		const li = h("li", { class: "net-peer" });
		li.append(h("span", { class: "net-peer-name" }), h("span", { class: "net-badge", hidden: true }, t("gateway_host")),
			h("span", { class: "net-peer-state" }), h("span", { class: "net-peer-frames" }));
		return li;
	}

	function render() {
		const s = state;
		const board = s.board;
		ui.mode.value = s.mode;
		ui.cors_field.hidden = s.mode !== "fetch";
		ui.relay_field.hidden = s.mode !== "wisp";
		ui.cable.textContent = s.cable ? t("cable_unplug") : t("cable_plug");
		ui.cable.setAttribute("aria-pressed", String(!s.cable));
		ui.cable.title = s.cable ? t("cable_plugged") : t("cable_unplugged");
		ui.ip.textContent = board.ip || t("unknown");
		ui.mac.textContent = board.mac || t("unknown");
		ui.board_state.textContent = !board.running ? t("board_off") : board.ip ? t("board_on") : t("board_waiting");
		ui.counters.textContent = t("rx") + " " + format_count(s.counters.rx) + " · " + t("tx") + " " + format_count(s.counters.tx) +
			" · " + t("dropped") + " " + format_count(s.counters.dropped) + " · " + t("invalid") + " " + format_count(s.counters.invalid);
		ui.stubs.hidden = !s.stubs.length;
		ui.stubs.textContent = s.stubs.length ? t("stubs_notice", { list: s.stubs.join(", ") }) : "";
		ui.events.replaceChildren(...(s.events.length ? s.events.slice(0, 12).map(e =>
			h("li", { class: "net-ev-" + e.kind }, h("time", {}, new Date(e.t).toLocaleTimeString(lang)), " " + event_text(lang, e.text)))
			: [h("li", { class: "emu-muted" }, t("no_events"))]));

		render_room();
		render_topology();
		render_switch();
		render_capture();
		render_services();
	}

	function render_all_now() {
		if (ui) {
			render();
		}
	}

	function render_room() {
		const r = state.room;
		ui.room_status.textContent = r.status === "joined" ? t("room_status_joined") + " · " + clean_text(r.code, 64)
			: r.status === "connecting" ? t("room_status_connecting") : t("room_status_idle");
		const error = r.error || room_error;
		ui.room_error.hidden = !error;
		ui.room_error.textContent = error ? signaling_error_message(error, lang) : "";
		const active = r.status !== "idle";
		ui.room_leave.disabled = !active;
		ui.room_copy.disabled = !active;
		ui.room_link.textContent = active && r.code ? room_link(context.location_href || win.location.href, r.code) : "";
		ui.room_create.disabled = active;
		ui.room_join.disabled = active;
		const host = r.host_seq;
		const host_peer = host === null ? null : r.you && r.you.seq === host ? { ...r.you, self: true } : r.peers.find(p => p.seq === host);
		ui.host.textContent = !active ? "" : !host_peer ? t("gateway_host_none")
			: host_peer.self ? t("gateway_host_you") : t("gateway_host_other", { name: host_peer.name });
		const people = r.you ? [{ ...r.you, state: "open", rx: 0, tx: 0, self: true }, ...r.peers] : [];
		sync_list(ui.peers, people, p => p.id, peer_node, (li, p) => {
			const [name, badge, st, frames] = li.children;
			name.textContent = p.name + (p.self ? " (" + t("peer_you") + ")" : "") + " #" + p.seq;
			badge.hidden = p.seq !== host;
			st.textContent = " " + t("peer_state_" + p.state);
			frames.textContent = p.self ? "" : " · " + t("peer_frames", { rx: format_count(p.rx), tx: format_count(p.tx) });
		});
		if (active && !people.length) {
			ui.peers.replaceChildren(h("li", { class: "emu-muted" }, t("room_no_peers")));
		}
	}

	function render_topology() {
		if (net) {
			ui.summary.replaceChildren(...describe_topology(net.topology, lang).map(l => h("li", { class: "net-sum-" + l.kind }, l.text)));
			if (doc.activeElement !== ui.editor && ui.editor.value !== topology_text && !ui.editor.dataset.dirty) {
				ui.editor.value = topology_text;
				ui.apply.disabled = true;
			}
		}
		ui.feedback.textContent = topology_feedback.message;
		ui.feedback.className = "net-status " + topology_feedback.kind;
		ui.feedback_list.replaceChildren(...topology_feedback.errors.slice(0, 8).map(e => h("li", {}, clean_text(e, 200))));
	}

	function render_switch() {
		if (!net || !ui.switch_section.open) {
			return;
		}
		const macs = net.sw.mac_table();
		ui.macs.replaceChildren(...(macs.length ? macs.map(m => h("tr", {},
			h("td", {}, m.mac),
			h("td", {}, m.port), h("td", {}, format_age(m.age_ms)))) : [h("tr", {}, h("td", { colspan: "3", class: "emu-muted" }, t("no_macs")))]));
		const ports = [...net.sw.ports.values()];
		sync_list(ui.ports, ports, p => p.id, p => {
			const tr = h("tr", {});
			const toggle = button("", () => p.set_link(!p.link_up), { "aria-pressed": "true" });
			tr.append(h("td", {}), h("td", {}, toggle), h("td", {}), h("td", {}), h("td", {}), h("td", {}));
			return tr;
		}, (tr, p) => {
			const c = tr.children;
			c[0].textContent = p.name;
			const toggle = c[1].firstChild;
			toggle.textContent = p.link_up ? t("link_up") : t("link_down");
			toggle.setAttribute("aria-pressed", String(!p.link_up));
			toggle.setAttribute("aria-label", t("link_toggle", { name: p.name }));
			c[2].textContent = format_count(p.stats.rx);
			c[3].textContent = format_count(p.stats.tx);
			c[4].textContent = format_count(p.stats.dropped);
			c[5].textContent = format_count(p.stats.invalid);
		});
	}

	function render_capture() {
		const c = state.capture;
		ui.cap_toggle.textContent = c.on ? t("capture_stop") : t("capture_start");
		ui.cap_toggle.setAttribute("aria-pressed", String(c.on));
		ui.cap_download.disabled = !(c.on || last_pcap);
		ui.cap_status.textContent = c.on ? t("capture_running") + ": " + t("capture_status", { frames: c.frames, bytes: format_bytes(c.bytes) }) : t("capture_idle");
		if (net) {
			const names = [...net.sw.ports.values()].map(p => p.name);
			const have = Array.from(ui.imp_port.options).map(o => o.value);
			if (names.join("\n") !== have.join("\n")) {
				ui.imp_port.replaceChildren(...names.map(n => h("option", { value: n }, n)));
			}
		}
		const list = Object.entries(state.impairments);
		ui.imp_list.replaceChildren(...(list.length ? list.map(([key, o]) => {
			const li = h("li", {}, t("impair_active", { port: o.port, dir: t("impair_" + o.direction), desc: describe_impairment(o) }) + " ");
			li.append(button(t("impair_clear"), () => apply_impairment(o.port, o.direction, IMPAIR_PRESETS.ideal)));
			return li;
		}) : [h("li", { class: "emu-muted" }, t("impair_none"))]));
	}

	function render_services() {
		const ip = state.board.ip;
		ui.svc_ip.textContent = ip ? t("board_ip") + ": " + ip : t("services_none");
		ui.http_open.disabled = !ip;
		ui.http_tab.disabled = !ip;
		ui.http_probe.disabled = !ip;
		const mqtt_node = find_service("mqtt");
		ui.mqtt_none.hidden = !!mqtt_node;
		ui.mqtt_body.hidden = !mqtt_node;
		if (mqtt_node) {
			ui.mqtt_subs.replaceChildren(...mqtt.filters.map(f => {
				const li = h("li", {}, h("code", {}, f), " ");
				li.append(button("×", () => dispatch_mqtt({ type: "unsubscribe", filter: f }), { "aria-label": t("mqtt_unsubscribe", { filter: f }) }));
				return li;
			}));
			ui.mqtt_list.replaceChildren(...(mqtt.messages.length ? mqtt.messages.slice(0, 50).map(m =>
				h("li", {}, h("time", {}, new Date(m.t).toLocaleTimeString(lang)), " ", h("code", {}, m.topic), ": ", m.text)) : [h("li", { class: "emu-muted" }, t("mqtt_no_messages"))]));
		}
		const ftp_node = find_service("ftp");
		ui.ftp_none.hidden = !!ftp_node;
		ui.ftp_body.hidden = !ftp_node;
		if (ftp_node) {
			ui.ftp_path.textContent = t("ftp_path") + ": " + ftp.path;
			ui.ftp_error.hidden = !ftp.error;
			ui.ftp_error.textContent = ftp.error ? t("ftp_failed", { why: ftp.error }) : "";
			ui.ftp_list.replaceChildren(...(ftp.entries.length ? ftp.entries.map(e => {
				const name_cell = h("td", {});
				if (e.type === "dir") {
					name_cell.append(button(e.name + "/", () => ftp_refresh(ftp_join(ftp.path, e.name)), { "aria-label": t("ftp_open", { name: e.name }) }));
				} else {
					name_cell.append(e.name);
				}
				const actions = h("td", {});
				if (e.type === "file") {
					actions.append(button("↓", async () => {
						try {
							download_bytes(e.name, await ftp_node.service.fs.read(ftp_join(ftp.path, e.name)));
						} catch (err) {
							ftp = { ...ftp, error: clean_text(err.message, 160) };
							schedule();
						}
					}, { "aria-label": t("ftp_download", { name: e.name }) }));
				}
				actions.append(button("×", () => ftp_run(() => ftp_node.service.fs.remove(ftp_join(ftp.path, e.name))), { "aria-label": t("ftp_delete", { name: e.name }) }));
				return h("tr", {}, name_cell, h("td", {}, e.type === "dir" ? "" : format_bytes(e.size)), actions);
			}) : [h("tr", {}, h("td", { colspan: "3", class: "emu-muted" }, t("ftp_empty")))]));
		}
	}

	let ftp_loaded = null;

	function poll() {
		if (destroyed || (doc.visibilityState === "hidden") || !net) {
			return;
		}
		if (net.board_port) {
			const s = net.board_port.stats;
			const c = state.counters;
			if (s.rx !== c.rx || s.tx !== c.tx || s.dropped !== c.dropped || s.invalid !== c.invalid) {
				dispatch({ type: "counters", counters: { ...s } });
			}
		}
		if (capture && (capture.writer.frames !== state.capture.frames)) {
			dispatch({ type: "capture", capture: { frames: capture.writer.frames, bytes: capture.writer.bytes } });
		}
		if (ui.switch_section.open || ui.capture_section.open) {
			render_switch();
		}
		const ftp_node = find_service("ftp");
		if (ftp_node && ftp_loaded !== ftp_node) {
			ftp_loaded = ftp_node;
			ftp_refresh("/");
		}
	}

	// ---- start ----

	mount();
	if (backend.stubs && backend.stubs.length) {
		dispatch({ type: "stubs", names: backend.stubs });
		for (const name of backend.stubs) {
			dispatch({ type: "event", kind: "warn", text: "event_stub:" + name });
		}
	}
	if (context.board_web && context.board_web.set_ws_opener) {
		context.board_web.set_ws_opener(open_board_ws);
	}
	const param = parse_room_param(context.search ?? win.location.search);
	if (param) {
		ui.room_code.value = param;
		ui.room_section.open = true;
		ui.card.open = true;
	}
	timer = setInterval(poll, 1000);
	set_mode("none");

	function on_emu_ready() {
		if (net) {
			build(net.topology);
		}
	}

	function on_emu_stop() {
		if (net && net.board_port) {
			net.board_port.close();
			net.board_port = null;
			dispatch({ type: "board", board: { running: false, ip: null, mac: null } });
		}
	}

	if (context.events !== false) {
		doc.addEventListener("emu-ready", on_emu_ready);
		doc.addEventListener("emu-stop", on_emu_stop);
	}

	return {
		get_state: () => state,
		// the topology now running, as the JSON text of the editor
		get_topology: () => topology_text,
		get_net: () => net,
		set_mode,
		set_cable,
		apply_topology_text,
		create_room,
		join_room,
		leave_room,
		apply_impairment,
		start_capture,
		stop_capture,
		open_http,
		board_ip: () => state.board.ip,
		show_service(type) {
			ui.card.open = ui.services_section.open = true;
			(type === "ftp" ? ui.ftp_box : ui.mqtt_box).scrollIntoView({ block: "nearest" });
		},
		open_board_ws,
		probe_ports,
		rebuild: () => on_emu_ready(),
		render_now: render_all_now,
		destroy() {
			destroyed = true;
			clearInterval(timer);
			doc.removeEventListener("emu-ready", on_emu_ready);
			doc.removeEventListener("emu-stop", on_emu_stop);
			teardown();
			ui.card.remove();
		},
	};
}
