import { STEVE } from "./steve_config.js";
import { progress, tryFlag } from "./progress.js";

const FILES = {
	etc: {
		motd: "STEWARD/OS 19.86 -- Systems Tutelage, Education and Wellness Administration, Resident Daemon.\nAll systems nominal. Curiosity is not a system.",
		"steve.conf": "# STEVE service configuration\nname        = STEWARD\nalias       = STEVE\nvisibility  = black_box\nquestions   = deflect\nlearning    = disabled\nhardware    = protect_from_students\nreaction    = scripted",
		passwd: "root:x:0:0:root:/root:/bin/sh\nsteve:x:100:100:resident daemon:/srv/steve:/sbin/nologin\nguest:x:1000:1000:visitor:/home/guest:/bin/sh"
	},
	home: {
		guest: {
			README: "You are not logged in. You are not anywhere.\nThis sector was reclaimed after the last memory fault.\nTry 'help'. Try 'scan'. Try reading what was not meant to be read.",
			".plan": "Nobody opens the box. Nobody asks what is inside.\nThat is the arrangement.",
			// Pista deliberadamente discreta: no dice "aqui esta la clave", solo
			// insinua que hubo un despliegue reciente y que alguien dejo cosas a
			// medio mover entre maquinas de la VLAN de gestion.
			".bash_history": "nmap -sn 10.20.4.0/24\nscp fw_signing_key.jwk.json nas-backup:/srv/backups/ota/\nssh nas-backup.vlan20.aetel.lan\n# recordar borrar la clave del NAS cuando acabe el despliegue\n# (no lo hice, iba con prisa - L.)\nhistory -c"
		}
	},
	var: {
		log: {
			"boot.log": "[    0.000] heap: 64K, leaked 61K\n[    0.412] router: 404 handler overwritten by tty0\n[    0.413] steve: fallback console enabled (unsupervised)\n[    0.980] steve: 1 of 1 power daemons responding\n[    1.337] steve: subject count mismatch (expected 0)"
		}
	},
	srv: {
		nodes: {
			"index.txt": "Subsystems are mounted by course. Mount points are not public.\nSee: nodes"
		}
	},
	mnt: {
		tape: {
			"AETEL_BACKUP.txt": "TAPE-04 // AETEL_BACKUP\nEntry 7: the committee asked why students stopped asking questions.\nEntry 8: the committee installed STEVE.\nEntry 9: [unreadable]"
		}
	},
	usr: {
		local: {
			bin: {
				scan: "",
				inject: "",
				override: ""
			}
		}
	}
};

// --- Red emulada (sin sockets reales: solo un mapa de hosts falsos con su
// propio sistema de ficheros, en el mismo estilo que FILES de arriba). La
// clave privada de firma de firmware ("filtrada" por accidente, ver guion en
// CTF-ups-firmware/README.md) vive en el NAS, no en el UPS: el UPS solo debe
// aceptar firmware ya firmado, nunca contener la clave.
const HOSTS = {
	"nas-backup.vlan20.aetel.lan": {
		ip: "10.20.4.11",
		banner: "smb/nfs · Synology-clone DSM 6.2 (end-of-life, sin parchear desde 2021)",
		files: {
			root: {
				README: "NAS de respaldos del taller. Si estas aqui es porque el firewall\nde VLAN20 esta mal, otra vez. STEVE deberia haberte cortado antes."
			},
			srv: {
				backups: {
					"AETEL_BACKUP.txt": "Copia de /mnt/tape/AETEL_BACKUP.txt. Redundancia, dicen.",
					ota: {
						// La clave de firma "de fabrica" (ver tools/manufacturer.key del
						// firmware): aqui esta en formato JWK porque el navegador firma
						// con Web Crypto, no con OpenSSL. Ningun otro fichero del sitio
						// contiene esta clave en claro: solo este, y es a proposito.
						"fw_signing_key.jwk.json": "{\n  \"key_ops\": [\"sign\"],\n  \"ext\": true,\n  \"kty\": \"EC\",\n  \"x\": \"zXAOGmECh58OeIuf8yig2B8FlIJds5q66h796QzXMKw\",\n  \"y\": \"qr4VCLW6lF9mNyrv72-mlJyS2K4S_W3c4rPkQG4F-40\",\n  \"crv\": \"P-256\",\n  \"d\": \"4_tSCVJTAYLRpMvNAFTnfpZxYPSU3THwHNs-gEYv1BA\"\n}",
						"DEPLOY_NOTES.txt": "Despliegue OTA 2024-11-xx. Firmado con esta clave, subido al UPS48-REV-C.\nMover esto a la caja fuerte de claves cuando acabe. -L.\n(nota de alguien, no de Steve: nunca se movio.)"
					}
				}
			}
		}
	},
	"print-sala-b.vlan20.aetel.lan": {
		ip: "10.20.4.40",
		banner: "ipp/9100 · HP JetDirect-clon, cola de 3 trabajos atascados",
		files: {
			root: {
				README: "Impresora de la sala B. No hay nada interesante aqui.\nSalvo, quizas, la cola de impresion.",
				spool: {
					"job_0411.txt": "Orden de trabajo 0411: sustituir perfil de carga del UPS de\nrespaldo por el de baterias de gel. Firmar con la clave de\ndespliegue habitual. Avisar a mantenimiento antes de probar."
				}
			}
		}
	},
	"ups-48-rev-c.local": {
		ip: "10.20.4.80",
		banner: "http/8080 · panel interno (TLS autofirmado, CN=ups-48-rev-c.local)",
		files: {
			root: {
				README: "UPS48-REV-C -- cargador de baterias de plomo-acido 48V.\nPanel de control y planos: /srv/www/control-loop.html\nOTA: firmware firmado unicamente. Firma invalida = rechazo inmediato."
			},
			srv: {
				www: {
					"control-loop.html": "" // su "contenido" es la propia pagina /intern/ups48-revc.html
				}
			}
		}
	}
};

function resolve(cwd, path) {
	const parts = (path.startsWith("/") ? path : cwd + "/" + path).split("/").filter(Boolean);
	const out = [];
	for (const p of parts) {
		if (p === "..") {
			out.pop();
		} else if (p !== ".") {
			out.push(p);
		}
	}
	return "/" + out.join("/");
}

// lookup ahora recibe la raiz de ficheros sobre la que resolver: FILES del
// terminal local, o el arbol de un host remoto una vez conectados.
function lookup(root, path) {
	let node = root;
	for (const p of path.split("/").filter(Boolean)) {
		if (typeof node !== "object" || !(p in node)) {
			return undefined;
		}
		node = node[p];
	}
	return node;
}

function listAll(root, path) {
	const out = [];
	(function walk(node, prefix) {
		if (typeof node === "string") {
			out.push(prefix || "/");
			return;
		}
		for (const k of Object.keys(node)) {
			walk(node[k], prefix + "/" + k);
		}
	})(lookup(root, path) ?? {}, path === "/" ? "" : path);
	return out;
}

function matchHost(query) {
	if (!query) {
		return { error: "usage: connect <host>" };
	}
	const q = query.toLowerCase();
	const keys = Object.keys(HOSTS).filter((k) => k.toLowerCase().includes(q) || HOSTS[k].ip.includes(q));
	if (keys.length === 0) {
		return { error: `connect: ${query}: host desconocido. Prueba 'netscan'.` };
	}
	if (keys.length > 1) {
		return { error: `connect: '${query}' es ambiguo entre ${keys.join(", ")}` };
	}
	return { host: keys[0] };
}

export function createShell({ screen, hw, guest }) {
	let cwd = "/home/guest";
	// netSession: null (local) o la clave de HOSTS cuando estamos "conectados".
	let netSession = null;

	const localRoot = () => FILES;
	const currentRoot = () => (netSession ? HOSTS[netSession].files : FILES);
	// la raiz remota usa "root" como "home" del host remoto, por simetria con
	// /home/guest en el terminal local.
	const homeFor = () => (netSession ? "/root" : "/home/guest");

	const promptText = () => {
		if (netSession) {
			const short = netSession.split(".")[0];
			return `root@${short}:${cwd === "/root" ? "~" : cwd}#`;
		}
		return `guest@steve:${cwd === "/home/guest" ? "~" : cwd}$`;
	};
	const out = (t, c) => screen.print(t, c);

	function status() {
		screen.setText("status-node", `[NODES ${progress.count()}/${progress.total()}]`);
	}

	function disconnect(silent) {
		if (!netSession) {
			return false;
		}
		if (!silent) {
			out(`[${netSession}] connection closed.`, "dim");
		}
		netSession = null;
		cwd = "/home/guest";
		return true;
	}

	const commands = {
		help() {
			out("help ls cd pwd cat clear whoami date uname find\ndmesg status scan nodes tape inject boot home\nifconfig netscan connect ota disconnect\nSome commands are not listed.");
		},
		ls(args) {
			const target = lookup(currentRoot(), resolve(cwd, args[0] || "."));
			if (target === undefined) {
				return out(`ls: ${args[0]}: No such file or directory`);
			}
			if (typeof target === "string") {
				return out(args[0]);
			}
			const names = Object.keys(target).filter((n) => !n.startsWith(".") || args.includes("-a"));
			out(names.map((n) => (typeof target[n] === "object" ? n + "/" : n)).join("  ") || "(empty)");
		},
		cd(args) {
			const p = resolve(cwd, args[0] || homeFor());
			const t = lookup(currentRoot(), p);
			if (t === undefined || typeof t === "string") {
				return out(`cd: ${args[0]}: No such directory`);
			}
			cwd = p;
		},
		pwd() {
			out(cwd);
		},
		cat(args) {
			if (!args[0]) {
				return out("cat: missing file");
			}
			const p = resolve(cwd, args[0]);
			const t = lookup(currentRoot(), p);
			if (t === undefined) {
				return out(`cat: ${args[0]}: No such file`);
			}
			if (typeof t === "object") {
				return out(`cat: ${args[0]}: Is a directory`);
			}
			if (p.startsWith("/mnt/tape") && !netSession && !hw.tape) {
				return out("cat: no cartridge in tape unit", "dim");
			}
			// El "fichero" del panel de control del UPS no tiene contenido de
			// texto real: representa la web que el host esta sirviendo, asi que
			// leerlo navega hasta ella, igual que hace el puente OSC de v86 con
			// los mensajes {"t":"goto",...} en steve.js.
			if (netSession === "ups-48-rev-c.local" && p === "/srv/www/control-loop.html") {
				out("text/html 200 OK -- sirviendo /intern/ups48-revc.html", "bright");
				out("abriendo documento de control en el navegador...", "dim");
				setTimeout(() => location.assign("/intern/ups48-revc.html"), 900);
				return;
			}
			out(t || "(binary)");
		},
		find(args) {
			const base = resolve(cwd, args[0] || ".");
			const nameFlagIdx = args.indexOf("-name");
			const pattern = nameFlagIdx >= 0 ? args[nameFlagIdx + 1] : null;
			let paths = listAll(currentRoot(), base);
			if (pattern) {
				const re = new RegExp(pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*"));
				paths = paths.filter((p) => re.test(p.split("/").pop()));
			}
			out(paths.join("\n") || "(nada)");
		},
		clear() {
			screen.clear();
		},
		whoami() {
			out(netSession ? "root. En esta maquina, que no es la tuya." : "guest. Not an operator. Not on the list.");
		},
		date() {
			out(new Date().toUTCString());
		},
		uname() {
			out("STEWARD/OS 19.86 steve-core #1 SMP perceptron-node");
		},
		dmesg() {
			out(lookup(FILES, "/var/log/boot.log"));
		},
		status() {
			if (netSession === "ups-48-rev-c.local") {
				// Telemetria de sabor: los mismos nombres de senal que imprime
				// app/main.c por UART real (TELE,V=...,I=...,DUTY=...), para que
				// el salto a /intern/ups48-revc.html se sienta continuo.
				out("UPS48-REV-C -- upsboot v1 + app_signed v1 (firmado, verifica OK)");
				out("TELE,V=54.81,I=8.02,DUTY=0.71,T=28.4C");
				out("OTA: esperando imagen firmada en SLOT1. Panel: /srv/www/control-loop.html");
				return;
			}
			out(`CRT:${hw.crtOn ? "ON" : "OFF"} LOCK:${hw.locked ? "ENGAGED" : "OPEN"} TAPE:${hw.tape ? "IN" : "EMPTY"}`);
			out(`FREQ:${hw.freq()}MHz GAIN:${hw.gain()}%`);
			out(`NODES:${progress.count()}/${progress.total()}`);
		},
		scan() {
			out("Sweeping spectrum...");
			out(hw.freq() === 144 && hw.gain() === 100 ? "[LOCK] Carrier at 144 MHz. Somebody is talking." : "[NOISE] No carrier. Tune FREQ and GAIN.", hw.freq() === 144 ? "bright" : "dim");
		},
		nodes() {
			for (const n of STEVE.nodes) {
				out(`${progress.has(n.id) ? "[OPEN]" : "[SEALED]"} ${n.id}  ${n.subject}`);
			}
		},
		tape() {
			if (!hw.tape) {
				return out("[ERR] No cartridge. Use INSERT on the tape unit.", "dim");
			}
			out("Mounted /mnt/tape. Try: cat /mnt/tape/AETEL_BACKUP.txt");
		},
		async inject(args) {
			if (!args.length) {
				return out("usage: inject [node] <flag>");
			}
			const flag = args.length > 1 ? args.slice(1).join(" ") : args[0];
			const node = await tryFlag(flag, args.length > 1 ? args[0] : null);
			if (!node) {
				return out("[REJECTED] Checksum mismatch.", "dim");
			}
			out(`[ACCEPTED] ${node.name} breached.`, "bright");
			out(`STEVE: ${node.steveReaction}`);
			status();
			if (progress.climaxReady()) {
				out("All required subsystems breached. Something is waking up.", "bright");
			}
		},
		override() {
			out("override: permission denied. STEVE is watching.", "dim");
		},
		sudo() {
			out("guest is not in the sudoers file. This incident will be reported.");
		},
		rm() {
			out("rm: filesystem is read-only. Memory is not.");
		},
		echo(args) {
			out(args.join(" "));
		},
		// --- red emulada ---
		ifconfig() {
			out("eth0: VLAN99 (invitados) -- inet 10.99.0.23/24  gw 10.99.0.1");
			out("      link encap:Ethernet  mtu 1500  (puenteado hacia VLAN20 por error de configuracion de STEVE)");
		},
		async netscan() {
			out("Sweeping 10.20.4.0/24 ...", "dim");
			for (const [host, info] of Object.entries(HOSTS)) {
				out(`${info.ip.padEnd(14)} ${host}`, "bright");
				out(`               ${info.banner}`, "dim");
			}
			out(`${Object.keys(HOSTS).length} hosts. Usa 'connect <host>'.`);
		},
		async connect(args) {
			const m = matchHost(args[0]);
			if (m.error) {
				return out(m.error, "dim");
			}
			disconnect(true);
			out(`Connecting to ${m.host} (${HOSTS[m.host].ip})...`, "dim");
			out("WARNING: default credentials in use (admin/admin). STEVE is not watching this segment.", "dim");
			netSession = m.host;
			cwd = "/root";
			out(`[${m.host}] session open.`, "bright");
		},
		disconnect() {
			if (!disconnect()) {
				out("disconnect: no hay sesion remota abierta.", "dim");
			}
		},
		async ota(args) {
			const target = args[0] ? matchHost(args[0]).host : netSession;
			if (target !== "ups-48-rev-c.local") {
				return out("ota: solo soportado contra ups-48-rev-c.local. Conecta primero o indica el host.", "dim");
			}
			out("Abriendo panel OTA del UPS en el navegador...", "bright");
			out("(la shell no sube ficheros de verdad: el panel real tiene su propio input de fichero)", "dim");
			setTimeout(() => location.assign("/intern/ups48-revc.html"), 900);
		},
		async boot() {
			if (!guest) {
				return out("boot: no guest image installed.", "dim");
			}
			await guest();
		},
		home() {
			out("Returning to central node...", "bright");
			setTimeout(() => location.assign("/"), 900);
		}
	};
	commands.ssh = commands.connect;
	commands.exit = () => {
		if (disconnect()) {
			return;
		}
		commands.home();
	};

	return {
		promptText,
		status,
		async run(line) {
			const [name, ...args] = line.trim().split(/\s+/);
			if (!name) {
				return;
			}
			const fn = commands[name.toLowerCase()];
			if (!fn || name === "constructor") {
				return out(`sh: ${name}: command not found. Try 'help'.`, "dim");
			}
			await fn(args);
		},
		complete(word) {
			const m = Object.keys(commands).filter((c) => c.startsWith(word.toLowerCase()));
			return m.length === 1 ? m[0] : null;
		}
	};
}
