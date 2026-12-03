import { PARTS, PROBES, pointFor, netlist } from "./ups-blueprint-net.mjs";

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

function renderReadout(delta) {
	const p = pointFor(delta);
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
	return p;
}

function setFirmwareLabel(delta) {
	const altered = Math.abs(delta) > 1e-9;
	els.fwver.textContent = altered ? "perfil alterado · sin firmar" : "app/control.c · firmado";
	els.origin.textContent = altered ? "app/control.c (modificado)" : "app/control.c";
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

async function runSim(delta) {
	await ensureEngine();
	els.status.textContent = "simulando…";
	const p = pointFor(delta);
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
	return p;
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
		await runSim(sliderDelta() === 0 ? 0 : sliderDelta());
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
		await runSim(delta);
		renderReadout(delta);
		setFirmwareLabel(delta);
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

function init() {
	buildChannelButtons();
	wireProbes();
	renderReadout(0);
	updateDeltaLabel();
	els.tdiv.textContent = `t/div: ${(T_STOP * 1e6 / 10).toFixed(1)} µs`;

	els.delta.addEventListener("input", () => { updateDeltaLabel(); renderReadout(sliderDelta()); });
	els.presets.addEventListener("click", (e) => {
		const label = e.target.closest(".bp-radio");
		if (!label) return;
		els.delta.value = Math.round(Number(label.dataset.delta) * 1000);
		updateDeltaLabel();
		renderReadout(sliderDelta());
	});
	els.flash.addEventListener("click", flash);

	window.addEventListener("resize", () => {
		clearTimeout(window.__bpResizeT);
		window.__bpResizeT = setTimeout(resizeCanvas, 120);
	});
	resizeCanvas();
}

init();
