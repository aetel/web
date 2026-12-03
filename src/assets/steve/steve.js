import { STEVE } from "./steve_config.js";
import { createScreen } from "./screen.js";
import { createHardware } from "./hardware.js";
import { createShell } from "./shell.js";
import { probeGuest, bootGuest } from "./os-v86.js";
import { progress, tryFlag } from "./progress.js";
import { splash } from "./splash.js";

const container = document.getElementById("svg-container");
const input = document.getElementById("hidden-cli-input");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));

async function main() {
	let markup;
	try {
		const r = await fetch("/assets/steve/terminal.svg");
		if (!r.ok) {
			throw new Error(r.status);
		}
		markup = await r.text();
	} catch {
		container.innerHTML = '<p class="steve-fail">Terminal offline. <a href="/">Volver al inicio</a></p>';
		return;
	}
	container.innerHTML = markup;
	const svg = container.querySelector("svg");
	const screen = createScreen(svg);
	let session = null;
	let busy = false;
	const history = [];
	let hpos = 0;

	const hw = createHardware(svg, screen, (kind) => {
		if (kind === "keypad" && hw.keypad === "1986") {
			screen.print("[KEYPAD] Sequence accepted. Nothing happens. Yet.", "bright");
		}
	});

	const magic = async (msg) => {
		if (msg.t === "inject") {
			const node = await tryFlag(String(msg.flag || ""), msg.node);
			if (node) {
				screen.print(`[STEVE] ${node.steveReaction}`, "bright");
				shell.status();
			}
		} else if (msg.t === "goto" && typeof msg.path === "string" && msg.path.startsWith("/") && !msg.path.startsWith("//")) {
			await wait(800);
			location.assign(msg.path);
		}
	};

	const guest = async ({ target = screen, quiet = false } = {}) => {
		const manifest = await probeGuest(STEVE.guest.manifest);
		if (!manifest) {
			if (!quiet) {
				screen.print("boot: no guest image in /assets/steve/os/", "dim");
				screen.print("Using AETEL-OS virtual shell.", "dim");
			}
			return false;
		}
		if (!quiet) {
			screen.print(`Booting real ${manifest.arch} Linux. ~10-30s. Ctrl+] detaches.`, "bright");
		}
		try {
			session = await bootGuest(manifest, { screen: target, onMagic: magic });
			screen.setPrompt(">");
			return true;
		} catch (e) {
			if (!quiet) {
				screen.print("boot failed: " + e.message, "dim");
			}
			return false;
		}
	};

	const shell = createShell({ screen, hw, guest });
	const resetPrompt = () => {
		screen.setPrompt(shell.promptText().toUpperCase());
		screen.setInput(input.value);
	};

	function detach() {
		if (session) {
			session.destroy();
			session = null;
			screen.print("\n[guest detached]", "dim");
			resetPrompt();
		}
	}

	async function submit() {
		const line = input.value;
		input.value = "";
		screen.setInput("");
		if (session) {
			if (session.isReady()) {
				session.send(line + "\n");
			}
			return;
		}
		if (line.trim()) {
			history.push(line);
			hpos = history.length;
		}
		screen.print(`${shell.promptText()} ${line}`, "bright");
		busy = true;
		try {
			await shell.run(line);
		} finally {
			busy = false;
			resetPrompt();
		}
	}

	input.addEventListener("input", () => screen.setInput(input.value));
	document.addEventListener("keydown", (e) => {
		if (!hw.crtOn || e.metaKey || e.altKey) {
			return;
		}
		if (e.target !== input && !e.target.closest("[role=button]") && e.key.length === 1) {
			input.focus({ preventScroll: true });
		}
		if (e.ctrlKey && e.key === "]") {
			e.preventDefault();
			detach();
		} else if (e.ctrlKey && e.key === "c" && session) {
			e.preventDefault();
			session.send("\x03");
		} else if (e.key === "Enter" && e.target === input && !busy) {
			e.preventDefault();
			submit();
		} else if (e.key === "ArrowUp" && !session) {
			e.preventDefault();
			hpos = Math.max(0, hpos - 1);
			input.value = history[hpos] || "";
			screen.setInput(input.value);
		} else if (e.key === "ArrowDown" && !session) {
			e.preventDefault();
			hpos = Math.min(history.length, hpos + 1);
			input.value = history[hpos] || "";
			screen.setInput(input.value);
		} else if (e.key === "Tab" && !session) {
			e.preventDefault();
			const done = shell.complete(input.value.trim());
			if (done && !input.value.includes(" ")) {
				input.value = done + " ";
				screen.setInput(input.value);
			}
		} else if (e.key === "PageUp") {
			screen.scrollBy(4);
		} else if (e.key === "PageDown") {
			screen.scrollBy(-4);
		}
	});
	svg.querySelector("#layer-crt-screen").addEventListener("click", () => input.focus({ preventScroll: true }));
	svg.addEventListener("wheel", (e) => screen.scrollBy(e.deltaY < 0 ? 2 : -2), { passive: true });

	const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
	const disp = svg.querySelector("#terminal-display");
	const waitLines = [
		["route " + location.pathname + " -> NULL", "dim"],
		["primary node unreachable", ""],
		["falling back to aux service node", "bright"],
		["loading kernel image", ""],
		["mounting memory filesystem", ""],
		["starting services", ""]
	];

	async function fallback() {
		if (session) {
			session.destroy();
			session = null;
		}
		resetPrompt();
		screen.print("aux node offline. local console only.", "dim");
		screen.print("type 'help'", "dim");
	}

	async function autoBoot() {
		let hold = true;
		let queued = "";
		let pendingClear = false;
		const gate = {
			write(chunk) {
				if (hold) {
					queued += chunk;
				} else {
					screen.write(chunk);
				}
			},
			clear() {
				if (hold) {
					queued = "";
					pendingClear = true;
				} else {
					screen.clear();
				}
			}
		};
		let failed = false;
		guest({ target: gate, quiet: true }).then((ok) => {
			failed = !ok;
		});
		await splash(screen, disp, reduced);
		hold = false;
		if (pendingClear) {
			screen.clear();
		} else if (queued) {
			screen.write(queued);
		}
		const t0 = performance.now();
		let i = 0;
		let last = 0;
		while (!failed && !(session && session.isReady()) && performance.now() - t0 < 90000) {
			if (i < waitLines.length && performance.now() - last > 1600) {
				screen.print(...waitLines[i++]);
				last = performance.now();
			}
			await sleep(200);
		}
		if (failed || !(session && session.isReady())) {
			await fallback();
		}
	}

	shell.status();
	resetPrompt();
	busy = true;
	await autoBoot();
	busy = false;
	if (matchMedia("(pointer: fine)").matches) {
		input.focus({ preventScroll: true });
	}
}

main();
