import { PARTS, PROBES, pointFor, pointForFirmware, isOverGassing, netlist } from "./ups-blueprint-net.mjs";

const ENGINE_URL = "/assets/ctf-engine/ngspice-engine.mjs";
const T_STOP = 40e-6; // ventana de captura: ~7 periodos a 180kHz
const T_STEP = 8e-9;

const $ = (sel) => document.querySelector(sel);
const probeOrder = Object.keys(PROBES);
const baseline = pointFor(0);

let Simulation = null;
let sim = null;
let simCache = null; // { time, byProbe: {id: values[]}, duty }
let busy = false;
const active = new Set();

const els = {
	chans: $("#bp-chans"),
	cv: $("#bp-cv"),
	msg: $("#bp-crt-msg"),
	status: $("#bp-scope-status"),
	tdiv: $("#bp-tdiv"),
	delta: $("#bp-delta"),
	deltaVal: $("#bp-delta-val"),
	flash: $("#bp-flash"),
	flashLabel: $("#bp-flash-label"),
	loading: $("#bp-loading"),
	presets: $("#bp-presets"),
	ton: $("#bp-ton"), tonD: $("#bp-ton-d"),
	ibat: $("#bp-ibat"), ibatD: $("#bp-ibat-d"),
	vout: $("#bp-vout"), voutD: $("#bp-vout-d"),
	fwver: $("#bp-fwver"),
	origin: $("#bp-origin"),
	// --- panel OTA ---
	otaFloat: $("#bp-ota-float"),
	otaRamp: $("#bp-ota-ramp"),
	otaKey: $("#bp-ota-key"),
	otaSign: $("#bp-ota-sign"),
	otaFile: $("#bp-ota-file"),
	otaStatus: $("#bp-ota-status"),
};

const ctx = els.cv.getContext("2d");

function fmtDelta(cur, base, unit, digits) {
	const d = cur - base;
	if (Math.abs(d) < Math.pow(10, -digits) / 2) return { text: "= fábrica", cls: "flat" };
	const sign = d > 0 ? "+" : "";
	return { text: `${sign}${d.toFixed(digits)} ${unit} vs fábrica`, cls: "up" };
}

function sliderDelta() {
	return Number(els.delta.value) / 1000; // paso de 0.1 %
}

function updateDeltaLabel() {
	const pct = Number(els.delta.value) / 10;
	const sign = pct > 0 ? "+" : "";
	els.deltaVal.textContent = `${sign}${pct.toFixed(1)}\u00a0%`;
	els.flashLabel.textContent = Number(els.delta.value) === 0
		? "flashear firmware original"
		: `flashear Δ=${sign}${pct.toFixed(1)}% y resimular`;
	for (const label of els.presets.querySelectorAll(".bp-radio")) {
		const match = Math.round(Number(label.dataset.delta) * 1000) === Number(els.delta.value);
		label.classList.toggle("on", match);
		label.querySelector("input").checked = match;
	}
}

function renderReadout(p) {
	const tonUs = p.duty / PARTS.FSW * 1e6;
	const tonBaseUs = baseline.duty / PARTS.FSW * 1e6;
	els.ton.textContent = `${tonUs.toFixed(2)} µs`;
	els.ibat.textContent = `${p.iBat.toFixed(2)} A`;
	els.vout.textContent = `${p.vOut.toFixed(2)} V`;
	const dT = fmtDelta(tonUs, tonBaseUs, "µs", 2);
	const dI = fmtDelta(p.iBat, baseline.iBat, "A", 2);
	const dV = fmtDelta(p.vOut, baseline.vOut, "V", 2);
	els.tonD.textContent = dT.text; els.tonD.className = `delta ${dT.cls}`;
	els.ibatD.textContent = dI.text; els.ibatD.className = `delta ${dI.cls}`;
	els.voutD.textContent = dV.text; els.voutD.className = `delta ${dV.cls}`;
}

function setFirmwareLabel(text) {
	els.fwver.textContent = text;
	els.origin.textContent = text.includes("firmado") && !text.includes("sin firmar") ? "app/control.c" : "app/control.c (modificado)";
}

function buildChannelButtons() {
	for (const id of probeOrder) {
		const p = PROBES[id];
		const btn = document.createElement("button");
		btn.type = "button";
		btn.className = "bp-chan-btn";
		btn.dataset.probe = id;
		btn.style.setProperty("--chc", p.color);
		btn.setAttribute("aria-pressed", "false");
		btn.title = p.title;
		btn.innerHTML = `<span class="sw"></span>${p.label}`;
		btn.addEventListener("click", () => toggleProbe(id));
		els.chans.appendChild(btn);
	}
}

function syncProbeUI(id) {
	const on = active.has(id);
	const btn = els.chans.querySelector(`[data-probe="${id}"]`);
	if (btn) btn.setAttribute("aria-pressed", String(on));
	for (const g of document.querySelectorAll(`.bp-probe[data-probe="${id}"]`)) {
		g.setAttribute("aria-pressed", String(on));
	}
}

async function ensureEngine() {
	if (Simulation) return;
	els.status.textContent = "cargando motor…";
	els.loading.hidden = false;
	const mod = await import(ENGINE_URL);
	Simulation = mod.Simulation;
	sim = new Simulation();
	await sim.start();
	els.loading.hidden = true;
}

// runSimPoint: variante de bajo nivel que resimula un punto de operacion ya
// calculado (por el slider o por un firmware OTA real) sin volver a llamar a
// pointFor. Las dos rutas de "flasheo" convergen aqui.
async function runSimPoint(p) {
	await ensureEngine();
	els.status.textContent = "simulando…";
	sim.setNetList(netlist({
		duty: p.duty, vBat: p.vBat, iBat: p.iBat, iL0: p.iL0, vOut: p.vOut,
		tStop: T_STOP, tStep: T_STEP,
	}));
	const r = await sim.runSim();
	const byName = Object.fromEntries(r.data.map((x) => [x.name, x.values]));
	const byProbe = {};
	for (const id of probeOrder) byProbe[id] = byName[PROBES[id].spice] || [];
	simCache = { time: byName.time, byProbe, duty: p.duty };
	els.status.textContent = "listo";
	els.tdiv.textContent = `t/div: ${(T_STOP * 1e6 / 10).toFixed(1)} µs`;
}

function autoscale(values) {
	let mn = Infinity, mx = -Infinity;
	for (const v of values) { if (v < mn) mn = v; if (v > mx) mx = v; }
	if (!isFinite(mn) || !isFinite(mx)) return [0, 1];
	if (mx - mn < 1e-6) { mn -= 0.5; mx += 0.5; }
	const pad = (mx - mn) * 0.12;
	return [mn - pad, mx + pad];
}

function drawScope() {
	const w = els.cv.width, h = els.cv.height;
	ctx.clearRect(0, 0, w, h);
	ctx.fillStyle = "#050d18";
	ctx.fillRect(0, 0, w, h);

	// retícula vertical (tiempo)
	ctx.strokeStyle = "rgba(127,169,214,0.14)";
	ctx.lineWidth = 1;
	for (let i = 1; i < 10; i++) {
		const x = Math.round((w / 10) * i) + 0.5;
		ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
	}

	const ids = probeOrder.filter((id) => active.has(id));
	if (!ids.length || !simCache) {
		els.msg.style.display = "flex";
		return;
	}
	els.msg.style.display = "none";

	const n = simCache.time.length;
	const bandH = h / ids.length;
	ids.forEach((id, idx) => {
		const p = PROBES[id];
		const vals = simCache.byProbe[id];
		const [mn, mx] = autoscale(vals);
		const y0 = idx * bandH, cy = y0 + bandH / 2, usable = bandH * 0.78;
		const toY = (v) => cy + usable / 2 - ((v - mn) / (mx - mn)) * usable;

		ctx.strokeStyle = "rgba(127,169,214,0.18)";
		ctx.setLineDash([2, 3]);
		ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
		ctx.setLineDash([]);
		if (idx > 0) {
			ctx.strokeStyle = "rgba(127,169,214,0.25)";
			ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(w, y0); ctx.stroke();
		}

		ctx.strokeStyle = p.color;
		ctx.lineWidth = 1.4;
		ctx.beginPath();
		for (let i = 0; i < n; i++) {
			const x = (i / (n - 1)) * w;
			const y = toY(vals[i]);
			if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
		}
		ctx.stroke();

		const pp = mx - mn;
		ctx.fillStyle = p.color;
		ctx.font = "10px Consolas, monospace";
		ctx.fillText(`${p.label}`, 6, y0 + 13);
		ctx.fillStyle = "rgba(216,232,251,0.75)";
		ctx.fillText(`pp ${pp.toFixed(2)} ${p.unit}`, 6, y0 + 25);
	});
}

function toggleProbe(id) {
	if (active.has(id)) active.delete(id); else active.add(id);
	syncProbeUI(id);
	if (!simCache && active.size) {
		ensureSimForFirstView();
	} else {
		drawScope();
	}
}

async function ensureSimForFirstView() {
	if (busy) return;
	busy = true;
	try {
		await runSimPoint(pointFor(sliderDelta()));
	} finally {
		busy = false;
		drawScope();
	}
}

async function flash() {
	if (busy) return;
	busy = true;
	els.flash.disabled = true;
	els.flash.classList.add("busy");
	try {
		const delta = sliderDelta();
		const p = pointFor(delta);
		await runSimPoint(p);
		renderReadout(p);
		setFirmwareLabel(Math.abs(delta) > 1e-9 ? "perfil alterado · sin firmar" : "app/control.c · firmado");
		if (!active.size) {
			active.add("l1"); active.add("vbat");
			for (const id of active) syncProbeUI(id);
		}
		drawScope();
	} catch (err) {
		els.status.textContent = "error de simulación";
		// eslint-disable-next-line no-console
		console.error(err);
	} finally {
		busy = false;
		els.flash.disabled = false;
		els.flash.classList.remove("busy");
	}
}

function wireProbes() {
	document.querySelectorAll(".bp-probe").forEach((g) => {
		const id = g.dataset.probe;
		g.addEventListener("click", () => toggleProbe(id));
		g.addEventListener("keydown", (e) => {
			if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleProbe(id); }
		});
	});
}

function resizeCanvas() {
	const cssW = els.cv.clientWidth || 640;
	const dpr = Math.min(2, window.devicePixelRatio || 1);
	els.cv.width = Math.round(cssW * dpr);
	els.cv.height = Math.round(230 * dpr);
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	drawScope();
}

// =====================================================================
// Panel OTA: firma y verificación de firmware con Web Crypto (ECDSA P-256)
//
// Clave publica "de fabrica", la misma que app/control.c (firmware real del
// reto) verificaria si existiera en el STM32. Aqui la verificacion ocurre en
// el navegador porque este documento simula el panel OTA del UPS: no hay
// backend, pero la criptografia es real (Web Crypto, sin libreria casera).
// La clave privada correspondiente NO esta en este fichero: vive solo en el
// host "nas-backup.vlan20.aetel.lan" de la red emulada de la terminal 404
// (ver shell.js), filtrada por accidente -- ese es el reto.
const FACTORY_PUBLIC_KEY_JWK = {
	kty: "EC",
	crv: "P-256",
	x: "zXAOGmECh58OeIuf8yig2B8FlIJds5q66h796QzXMKw",
	y: "qr4VCLW6lF9mNyrv72-mlJyS2K4S_W3c4rPkQG4F-40",
	key_ops: ["verify"],
	ext: true
};

// Serializacion determinista del payload a firmar: mismas claves, mismo
// orden, sin el campo "sig". Tanto firmar como verificar usan exactamente
// esta funcion, para que un JSON.stringify con claves reordenadas no rompa
// la firma de nadie que use este mismo formato.
function canonicalPayload(fw) {
	return JSON.stringify({
		float_voltage_mv: fw.float_voltage_mv,
		charge_ramp_mvps: fw.charge_ramp_mvps
	});
}

function b64ToBytes(b64) {
	const bin = atob(b64.replace(/-/g, "+").replace(/_/g, "/"));
	return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function bytesToB64(bytes) {
	let bin = "";
	for (const b of bytes) bin += String.fromCharCode(b);
	return btoa(bin);
}

async function verifyFirmware(fw) {
	if (!fw || typeof fw.float_voltage_mv !== "number" || typeof fw.charge_ramp_mvps !== "number" || typeof fw.sig !== "string") {
		return { ok: false, reason: "formato de firmware invalido (faltan campos)" };
	}
	const pub = await crypto.subtle.importKey("jwk", FACTORY_PUBLIC_KEY_JWK, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
	const data = new TextEncoder().encode(canonicalPayload(fw));
	const ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pub, b64ToBytes(fw.sig), data);
	return ok ? { ok: true } : { ok: false, reason: "firma invalida: la clave no corresponde a la de fabrica" };
}

// signFirmware: lo que haria cualquiera que tenga la clave privada filtrada
// (el jugador, con la copia del NAS). No es parte del "UPS" -- es la
// herramienta del atacante, equivalente en el navegador a
// CTF-ups-firmware/tools/sign_image.py pero para este formato JSON.
async function signFirmware(privJwkText, floatMv, rampMvps) {
	let jwk;
	try {
		jwk = JSON.parse(privJwkText);
	} catch {
		throw new Error("la clave privada no es JSON valido");
	}
	const priv = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
	const fw = { float_voltage_mv: floatMv, charge_ramp_mvps: rampMvps };
	const data = new TextEncoder().encode(canonicalPayload(fw));
	const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, priv, data);
	return { ...fw, sig: bytesToB64(new Uint8Array(sig)) };
}

// applyFirmware: aplica un firmware ya verificado al modelo y resimula. Si
// los parametros llevan el banco mas alla de lo que el cargador legitimo
// permitiria, dispara la condicion de reto superado.
async function applyFirmware(fw) {
	const p = pointForFirmware(fw.float_voltage_mv, fw.charge_ramp_mvps);
	await runSimPoint(p);
	renderReadout(p);
	setFirmwareLabel(`OTA firmado · V_float=${fw.float_voltage_mv}mV RAMP=${fw.charge_ramp_mvps}mV/s`);
	if (!active.size) {
		active.add("l1"); active.add("vbat");
		for (const id of active) syncProbeUI(id);
	}
	drawScope();

	if (isOverGassing(p)) {
		els.otaStatus.textContent = `[OTA] Firma OK. Banco a ${p.vTarget.toFixed(2)} V, por encima del corte de fabrica. Gaseo en curso.`;
		els.otaStatus.className = "bp-ota-status danger";
		await triggerWin();
	} else {
		els.otaStatus.textContent = `[OTA] Firma OK. Aplicado: banco objetivo ${p.vTarget.toFixed(2)} V (dentro de los limites, Steve no se entera todavia).`;
		els.otaStatus.className = "bp-ota-status ok";
	}
}

// Disparo de la flag: en vez de mostrar la flag en texto plano en esta
// pagina (que la dejaria en el repositorio, ver steve_config.js), marcamos
// el nodo directamente -- el mismo efecto que steve.js consigue con el
// puente OSC del Linux real cuando el invitado imprime {"t":"inject",...},
// pero aqui no hace falta conocer la flag porque ya sabemos, por construccion,
// que este es exactamente el camino que la resuelve.
async function triggerWin() {
	try {
		const mod = await import("/assets/steve/progress.js");
		const cfg = await import("/assets/steve/steve_config.js");
		const node = cfg.STEVE.nodes.find((n) => n.id === "ups_bms");
		if (!node) return;
		const already = mod.progress.has(node.id);
		mod.progress.mark(node.id);
		if (!already) {
			els.otaStatus.textContent += ` STEVE: ${node.steveReaction}`;
		}
	} catch (err) {
		// eslint-disable-next-line no-console
		console.error("no se pudo marcar el nodo ups_bms:", err);
	}
}

async function handleSign() {
	els.otaStatus.textContent = "firmando…";
	els.otaStatus.className = "bp-ota-status";
	try {
		const floatMv = Number(els.otaFloat.value);
		const rampMvps = Number(els.otaRamp.value);
		if (!els.otaKey.value.trim()) {
			throw new Error("pega primero la clave privada (JWK) encontrada en la red");
		}
		const fw = await signFirmware(els.otaKey.value, floatMv, rampMvps);
		const v = await verifyFirmware(fw);
		if (!v.ok) {
			// No deberia pasar si la clave es la correcta, pero si alguien pega
			// una clave privada distinta (o corrupta) el UPS la rechaza igual
			// que rechazaria cualquier firma que no sea de fabrica.
			els.otaStatus.textContent = `[OTA] ${v.reason}`;
			els.otaStatus.className = "bp-ota-status danger";
			return;
		}
		els.otaStatus.textContent = "[OTA] Firmware firmado y subido. Verificando en el UPS…";
		await applyFirmware(fw);
	} catch (err) {
		els.otaStatus.textContent = `[OTA] ${err.message}`;
		els.otaStatus.className = "bp-ota-status danger";
	}
}

async function handleFileUpload(ev) {
	const file = ev.target.files && ev.target.files[0];
	if (!file) return;
	els.otaStatus.textContent = "verificando firma…";
	els.otaStatus.className = "bp-ota-status";
	try {
		const text = await file.text();
		const fw = JSON.parse(text);
		const v = await verifyFirmware(fw);
		if (!v.ok) {
			els.otaStatus.textContent = `[OTA] rechazado: ${v.reason}`;
			els.otaStatus.className = "bp-ota-status danger";
			return;
		}
		els.otaStatus.textContent = "[OTA] firma verificada contra la clave de fabrica. Aplicando…";
		await applyFirmware(fw);
	} catch {
		els.otaStatus.textContent = "[OTA] rechazado: fichero no es un firmware JSON valido.";
		els.otaStatus.className = "bp-ota-status danger";
	} finally {
		ev.target.value = "";
	}
}

function init() {
	buildChannelButtons();
	wireProbes();
	renderReadout(baseline);
	updateDeltaLabel();
	els.tdiv.textContent = `t/div: ${(T_STOP * 1e6 / 10).toFixed(1)} µs`;

	els.delta.addEventListener("input", () => { updateDeltaLabel(); renderReadout(pointFor(sliderDelta())); });
	els.presets.addEventListener("click", (e) => {
		const label = e.target.closest(".bp-radio");
		if (!label) return;
		els.delta.value = Math.round(Number(label.dataset.delta) * 1000);
		updateDeltaLabel();
		renderReadout(pointFor(sliderDelta()));
	});
	els.flash.addEventListener("click", flash);

	if (els.otaSign) els.otaSign.addEventListener("click", handleSign);
	if (els.otaFile) els.otaFile.addEventListener("change", handleFileUpload);

	window.addEventListener("resize", () => {
		clearTimeout(window.__bpResizeT);
		window.__bpResizeT = setTimeout(resizeCanvas, 120);
	});
	resizeCanvas();
}

init();
