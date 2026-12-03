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
			".plan": "Nobody opens the box. Nobody asks what is inside.\nThat is the arrangement."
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

function lookup(path) {
	let node = FILES;
	for (const p of path.split("/").filter(Boolean)) {
		if (typeof node !== "object" || !(p in node)) {
			return undefined;
		}
		node = node[p];
	}
	return node;
}

export function createShell({ screen, hw, guest }) {
	let cwd = "/home/guest";

	const promptText = () => `guest@steve:${cwd === "/home/guest" ? "~" : cwd}$`;
	const out = (t, c) => screen.print(t, c);

	function status() {
		screen.setText("status-node", `[NODES ${progress.count()}/${progress.total()}]`);
	}

	const commands = {
		help() {
			out("help ls cd pwd cat clear whoami date uname\ndmesg status scan nodes tape inject boot home\nSome commands are not listed.");
		},
		ls(args) {
			const target = lookup(resolve(cwd, args[0] || "."));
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
			const p = resolve(cwd, args[0] || "/home/guest");
			const t = lookup(p);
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
			const t = lookup(p);
			if (t === undefined) {
				return out(`cat: ${args[0]}: No such file`);
			}
			if (typeof t === "object") {
				return out(`cat: ${args[0]}: Is a directory`);
			}
			if (p.startsWith("/mnt/tape") && !hw.tape) {
				return out("cat: no cartridge in tape unit", "dim");
			}
			out(t || "(binary)");
		},
		clear() {
			screen.clear();
		},
		whoami() {
			out("guest. Not an operator. Not on the list.");
		},
		date() {
			out(new Date().toUTCString());
		},
		uname() {
			out("STEWARD/OS 19.86 steve-core #1 SMP perceptron-node");
		},
		dmesg() {
			out(lookup("/var/log/boot.log"));
		},
		status() {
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
	commands.exit = commands.home;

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
