// Dos placas a la vez, unidas por su puerto serie: cada una es una página del emulador (iframe ?embed=1&bridge=1) y esta
// página lleva los bytes del USART de una a la otra, a la velocidad del puerto (10 bits por byte).
(function () {
"use strict";

const $ = id => document.getElementById(id);
const root = $("duo");
if (!root) {
	return;
}

const q = new URLSearchParams(location.search);
const frames = [$("duo-a"), $("duo-b")];
// cola[i]: bytes que salen de la placa i y esperan para entrar en la otra
const queue = [[], []];
const sent = [0, 0];
const ready = [false, false];
const QUEUE_MAX = 65536;
let credit = [0, 0];
let last = performance.now();

function base_q() {
	const pin = id => encodeURIComponent($(id).value.trim() || $(id).placeholder);
	return "embed=1&bridge=1&tx=" + pin("duo-tx") + "&rx=" + pin("duo-rx");
}
$("duo-repo").value = q.get("repo") || "";
$("duo-path-a").value = q.get("a") || "emu/master.emu.json";
$("duo-path-b").value = q.get("b") || "emu/slave.emu.json";
$("duo-baud").value = q.get("baud") || "115200";
$("duo-tx").value = q.get("tx") || "";
$("duo-rx").value = q.get("rx") || "";

function frame_url(path) {
	const u = new URL("/emuladores/", location.href);
	u.search = base_q() + "&repo=" + encodeURIComponent($("duo-repo").value.trim()) + "&path=" + encodeURIComponent(path.trim());
	return u.href;
}

function start() {
	if (!$("duo-repo").value.trim()) {
		$("duo-msg").textContent = "Indica el repositorio (usuario/repo o local:/ruta/).";
		return;
	}
	$("duo-msg").textContent = "";
	queue[0].length = queue[1].length = 0;
	sent[0] = sent[1] = 0;
	credit = [0, 0];
	ready[0] = ready[1] = false;
	frames[0].src = frame_url($("duo-path-a").value);
	frames[1].src = frame_url($("duo-path-b").value);
	const u = new URL(location.href);
	u.search = "";
	for (const [k, id] of [["repo", "duo-repo"], ["a", "duo-path-a"], ["b", "duo-path-b"], ["baud", "duo-baud"], ["tx", "duo-tx"], ["rx", "duo-rx"]]) {
		if ($(id).value.trim()) {
			u.searchParams.set(k, $(id).value.trim());
		}
	}
	history.replaceState(null, "", u.href);
}

window.addEventListener("message", e => {
	const i = frames.findIndex(f => f.contentWindow === e.source);
	const d = e.data;
	if (i < 0 || e.origin !== location.origin || !d) {
		return;
	}
	if (d.type === "emu-bridge-ready") {
		// la placa ha arrancado (o se ha reiniciado): lo que quedara en cola ya no es suyo
		ready[i] = true;
		queue[1 - i].length = 0;
		credit[1 - i] = 0;
		return;
	}
	if (d.type === "emu-pin") {
		// the line level of one board's TX goes to the other's RX at once (the edge that wakes a sleeping board)
		frames[1 - i].contentWindow.postMessage({ type: "emu-pin-in", level: !!d.level }, location.origin);
		return;
	}
	if (d.type === "emu-uart-out" && d.bytes instanceof Uint8Array) {
		const q_ = queue[i];
		for (const b of d.bytes) {
			if (q_.length < QUEUE_MAX) {
				q_.push(b);
			}
		}
	}
});

function baud() {
	const b = Number($("duo-baud").value);
	return Number.isFinite(b) && b >= 300 ? b : 115200;
}

function pump() {
	const now = performance.now();
	// si la pestaña estuvo parada, no se suelta una ráfaga que ningún puerto real daría
	const dt = Math.min(now - last, 100);
	last = now;
	for (let i = 0; i < 2; i++) {
		const target = frames[1 - i];
		credit[i] += (baud() / 10) * (dt / 1000);
		const n = Math.min(Math.floor(credit[i]), queue[i].length);
		if (n > 0 && target.contentWindow && ready[1 - i]) {
			credit[i] -= n;
			const bytes = Uint8Array.from(queue[i].splice(0, n));
			sent[i] += n;
			target.contentWindow.postMessage({ type: "emu-uart-in", uart: 2, bytes }, location.origin);
		} else if (queue[i].length === 0) {
			credit[i] = Math.min(credit[i], 1);
		}
	}
	$("duo-stats").textContent = "A→B " + sent[0] + " bytes · B→A " + sent[1] + " bytes · en cola " + queue[0].length + "/" + queue[1].length;
}

$("duo-go").addEventListener("click", start);
setInterval(pump, 10);
if (q.get("repo")) {
	start();
}
})();
