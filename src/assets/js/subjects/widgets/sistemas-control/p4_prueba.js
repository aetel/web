// Practica 4, preparacion de la prueba. Simuladores que acompañan a las preguntas tipo (2025 y 2026):
//   p4-tabla-inestable  planta continua inestable G = pq/((s−p)(s+q)) con K: la tabla de la prueba (2025)
//   p4-lugar-raices     planta de orden 3 K_G/(s(s+a)(s+b)): polos, lugar de las raices y respuesta
//   p4-umbral-pico      cuando existe el tiempo de pico con ganancia significativa distinta de 1
//   p4-tabla-disc       planta discreta inestable con un cero: la tabla de la prueba, fila a fila
//   p4-zpk-ganancia     ganancia k de zpk para conseguir ganancia estatica unitaria
//   p4-dominancia-z     polo dominante en el plano z y simplificacion de orden
import { C, f2, fmt, sg, roots, simulate, simDisc, plot, plotRespuesta, drawPlane, setup, el, slider, select, rows, canvas, layout, codeBox, panelK } from "../../lib/core.js";

const ordena = (p) => p.slice().sort((a, b) => Math.round((a[0] - b[0]) * 1e6) || a[1] - b[1]);
const matlabRaiz = (z) => (Math.abs(z[1]) < 1e-7 ? `${z[0].toFixed(4)} + 0.0000i` : `${z[0].toFixed(4)} ${z[1] < 0 ? "−" : "+"} ${Math.abs(z[1]).toFixed(4)}i`);

// Tiempo de establecimiento en muestras segun el tipo de polos (|ln 0,05| ≈ π):
// complejos o reales distintos: π/|ln|p||; polo doble: ≈ 5 constantes de tiempo (x − ln(1+x) = π ⇒ x ≈ 4,9).
const muestrasTs = (r, doble) => (doble ? 5 : Math.PI) / -Math.log(r);

// ======================================================================
// Planta continua inestable (2025): G(s) = p·q/((s−p)(s+q)) con regulador K
// ======================================================================
const PQ = [
	{ id: "p1q9", p: 1, q: 9, txt: "9/((s−1)(s+9))" },
	{ id: "p2q10", p: 2, q: 10, txt: "20/((s−2)(s+10))" },
	{ id: "p1q7", p: 1, q: 7, txt: "7/((s−1)(s+7))" },
	{ id: "p3q11", p: 3, q: 11, txt: "33/((s−3)(s+11))" }
];

function analizaPQ(p, q, K) {
	const pq = p * q;
	const den = [1, q - p, pq * (K - 1)];
	const polos = roots(den);
	const D = ((q - p) / 2) ** 2 - pq * (K - 1);
	const complejos = D < -1e-3;
	return {
		num: [pq * K], den, polos, D, complejos, doble: Math.abs(D) <= 1e-3,
		estable: polos.every((z) => z[0] < -1e-9), sg: (q - p) / 2, wd: complejos ? Math.sqrt(-D) : 0,
		final: K === 1 ? NaN : K / (K - 1)
	};
}

function tablaInestable(root) {
	const { controls, view } = layout(root);
	const pk = panelK(controls, {
		titulo: "Planta G(s) = pq/((s−p)(s+q))", plantas: PQ, rango: () => ({ min: 0, max: 7, paso: 0.01 }), inicial: () => 4.6,
		atajos: () => [0.01, 1, 2.8, 4.6].map((v) => ["K = " + v, v]), onChange: update
	});
	el("p", "wg-note", controls, "Fíjate en que tₛ = π/σ no depende de K: σ = (q−p)/2 es fijo. Lo único que cambia con K es si los polos son reales o complejos y si cruzan al semiplano derecho.");
	const res = el("div", "wg-res", controls);
	const msg = el("p", "wg-note", controls);
	const cp = canvas(view, 230);
	const cr = canvas(view, 280);

	function update() {
		const { p, q } = pk.planta();
		const K = pk.K;
		const a = analizaPQ(p, q, K);
		drawPlane(cp, "s", a.polos, { x: Math.max(12, q * 1.25), y: Math.max(4, a.wd * 1.3) });
		const pol = ordena(a.polos.map((z) => [z[0], Math.abs(z[1]) < 1e-4 ? 0 : z[1]]));
		const txtPolos = a.complejos ? `${sg(-a.sg)}+j${fmt(a.wd)} ; ${sg(-a.sg)}−j${fmt(a.wd)}` : pol.map((z) => sg(z[0])).join(" ; ");
		const tend = a.estable ? Math.min(8, Math.max(1.5, 2.4 * Math.PI / a.sg)) : 1.5;
		const { t, y } = simulate(a.num, a.den, () => 1, tend, tend / 3000);
		plotRespuesta(cr, t, y, a.estable, { final: a.final });
		const clase = a.complejos ? "Subamortiguado" : a.doble ? "Críticamente amortiguado" : "Sobreamortiguado";
		const list = [
			["Polos (de menor a mayor parte real)", txtPolos],
			["¿Estable?", a.estable ? "Sí" : (Math.abs(K - 1) < 0.005 ? "No (polo en el origen)" : "No (polo en el semiplano derecho)")],
			["Amortiguamiento", a.estable ? `<b>${clase}</b>` : "<b>No procede</b> (el sistema no es estable)"]
		];
		if (a.estable) {
			list.push(["tₛ", a.doble ? `≈ 5/σ = ${fmt(5 / a.sg)} s (polo doble)` : `π/σ = ${fmt(Math.PI / a.sg)} s`]);
			list.push(...(a.complejos ? [["tₚ = π/ω", fmt(Math.PI / a.wd) + " s"], ["Mₚ = e^(−πσ/ω)", f2(Math.exp(-Math.PI * a.sg / a.wd) * 100) + " %"]] : [["tₚ, Mₚ", "no procede (polos reales)"]]));
		} else {
			list.push(["tₛ, tₚ, Mₚ", "no proceden (sistema no estable)"]);
		}
		rows(res, list);
		msg.innerHTML = `Estable si K &gt; 1. Polo doble en K = ${fmt(1 + ((q - p) / 2) ** 2 / (p * q), 4)} (K = 1 + (q−p)²/(4pq)).`;
	}

	update();
	return update;
}

// ======================================================================
// Planta de orden 3: g(s) = K_G/(s(s+a)(s+b)) con regulador K
// ======================================================================
const P3 = [
	{ id: "v0", a: 5, b: 15, KG: 10, ks: [5, 7.889, 70, 250], txt: "10/(s(s+5)(s+15))" },
	{ id: "v1", a: 2, b: 10, KG: 5, ks: [1.1, 1.806, 9, 82], txt: "5/(s(s+2)(s+10))" },
	{ id: "v2", a: 4, b: 12, KG: 6, ks: [4, 6.732, 29, 218], txt: "6/(s(s+4)(s+12))" },
	{ id: "v3", a: 3, b: 20, KG: 8, ks: [3.1, 5.212, 30, 293], txt: "8/(s(s+3)(s+20))" }
];

function datos3(pl) {
	const S = pl.a + pl.b;
	const P = pl.a * pl.b;
	const sb = (-S + Math.sqrt(S * S - 3 * P)) / 3;
	return { S, P, KG: pl.KG, sb, Kc: -(sb ** 3 + S * sb ** 2 + P * sb) / pl.KG, Kl: S * P / pl.KG, wl: Math.sqrt(P) };
}

function regimen3(d, K) {
	const tol = 0.004 * d.Kc;
	if (K < d.Kc - tol) {
		return { n: "sobre", t: "Sobreamortiguado: tres raíces reales y distintas" };
	}
	if (K <= d.Kc + tol) {
		return { n: "crit", t: `Críticamente amortiguado: raíz doble en s = −${fmt(-d.sb, 3)}` };
	}
	if (K < d.Kl * 0.997) {
		return { n: "sub", t: "Subamortiguado: par complejo con parte real negativa" };
	}
	if (K <= d.Kl * 1.003) {
		return { n: "limite", t: `Oscilación sostenida: par en el eje imaginario (±j${fmt(d.wl, 3)})` };
	}
	return { n: "inest", t: "Inestable: parte real positiva" };
}

// Lugar de las raices de den(s) + K·KG = 0 para K de 0 a 1,9·Klim (denso hasta Kc)
function rastro3(d) {
	const Ks = [];
	for (let i = 0; i <= 70; i++) {
		Ks.push(d.Kc * i / 70);
	}
	for (let i = 1; i <= 140; i++) {
		Ks.push(d.Kc * Math.pow(d.Kl * 1.9 / d.Kc, i / 140));
	}
	const pts = Ks.flatMap((K) => roots([1, d.S, d.P, d.KG * Math.max(K, 1e-6)]));
	return { pts, imax: Math.max(...pts.map((z) => Math.abs(z[1]))) };
}

function lugarRaices(root) {
	const { controls, view } = layout(root);
	const cache = new Map();
	const pk = panelK(controls, {
		titulo: "Planta g(s) = K_G/(s(s+a)(s+b))", plantas: P3,
		rango: (pl) => ({ min: 0.01, max: Math.ceil(datos3(pl).Kl * 1.8), paso: 0.01 }), inicial: (pl) => pl.ks[2],
		atajos: (pl) => [["sobre", 0], ["crítico", 1], ["subamortiguado", 2], ["inestable", 3]].map(([n, i]) => [`K = ${pl.ks[i]} (${n})`, pl.ks[i]]),
		onChange: update
	});
	el("p", "wg-note", controls, "Cada punto gris es dónde están los polos para una K distinta: ese camino se llama <b>lugar de las raíces</b>. Los puntos verde y rojo son los dos valores de K que separan los comportamientos.");
	const res = el("div", "wg-res", controls);
	const cp = canvas(view, 300);
	const cr = canvas(view, 260);

	function update() {
		const pl = pk.planta();
		const d = datos3(pl);
		const K = pk.K;
		if (!cache.has(pl.id)) {
			cache.set(pl.id, rastro3(d));
		}
		const loc = cache.get(pl.id);
		const polos = ordena(roots([1, d.S, d.P, d.KG * K]));
		drawPlane(cp, "s", polos, { x: d.S * 1.25, y: Math.max(5, loc.imax * 1.1) }, {
			rastro: loc.pts, abiertos: [[0, 0], [-pl.a, 0], [-pl.b, 0]], polos: { c: C.orange, lw: 3 },
			marcas: [{ x: d.sb, y: 0, c: C.green, txt: `K = ${fmt(d.Kc, 2)}`, dy: 20 }, { x: 0, y: d.wl, c: C.red, txt: `K = ${fmt(d.Kl, 0)}` }, { x: 0, y: -d.wl, c: C.red }]
		});
		const reg = regimen3(d, K);
		const estable = polos.every((z) => z[0] < -1e-9);
		const sigma = Math.min(...polos.map((z) => Math.abs(z[0])));
		const tend = estable ? Math.min(30, Math.max(1.5, 3.2 * Math.PI / sigma)) : (reg.n === "limite" ? 6 : 4);
		const { t, y } = simulate([d.KG * K], [1, d.S, d.P, d.KG * K], () => 1, tend, tend / 2500);
		plotRespuesta(cr, t, y, estable, { nombre: "c(t)", final: 1 });
		rows(res, [
			["Polos (como en Matlab)", `<span style="font-family:monospace">${polos.map(matlabRaiz).join("<br>")}</span>`],
			["Comportamiento", `<b>${reg.t}</b>`],
			["K crítica (raíz doble)", fmt(d.Kc, 3)],
			["K de oscilación sostenida", `${fmt(d.Kl, 2)} = ${d.S}·${d.P}/${d.KG}`],
			["Valor final de c(t)", estable ? "1 (la planta tiene un integrador)" : "no hay (no es estable)"]
		]);
	}

	update();
	return update;
}

// ======================================================================
// Cuando existe el tiempo de pico (dos polos reales, G(0) = g0, regulador F)
// ======================================================================
function umbralPico(root) {
	const { controls, view } = layout(root);
	const p1 = slider(controls, "Polo lento p₁ (planta con polos −p₁ y −p₂)", 1, 30, 1, 10, update);
	const p2 = slider(controls, "Polo rápido p₂", 1, 40, 1, 20, update);
	const g0 = slider(controls, "Ganancia significativa G(0)", 0.2, 5, 0.1, 2, update);
	const F = slider(controls, "Regulador F (proporcional)", 0.2, 5, 0.1, 1, update);
	const atajos = el("div", "wg-row", controls);
	[["Caso A: G(0) = 1, F = 2, polos 2 y 20", [2, 20, 1, 2]], ["Caso B: G(0) = 2, F = 1, polos 10 y 20", [10, 20, 2, 1]]].forEach(([t, v]) => {
		const b = el("button", "wg-opt", atajos);
		b.textContent = t;
		b.addEventListener("click", () => {
			p1.value = v[0]; p2.value = v[1]; g0.value = v[2]; F.value = v[3];
			update();
		});
	});
	el("p", "wg-note", controls, "La barra de arriba compara la ganancia de lazo g₀·F con el umbral (p₁−p₂)²/(4·p₁·p₂). Solo a la derecha del umbral los polos de lazo cerrado son complejos y existe tₚ.");
	const res = el("div", "wg-res", controls);
	const cu = canvas(view, 90);
	const cp = canvas(view, 220);
	const cr = canvas(view, 250);

	function barra(um, L) {
		const { g, w: W } = setup(cu);
		const m = 30;
		const max = Math.max(um * 2, L * 1.25, 1);
		const X = (v) => m + v / max * (W - 2 * m);
		g.fillStyle = "rgba(192,57,43,0.12)";
		g.fillRect(m, 22, X(um) - m, 26);
		g.fillStyle = "rgba(46,139,87,0.14)";
		g.fillRect(X(um), 22, W - m - X(um), 26);
		g.strokeStyle = C.mut;
		g.strokeRect(m, 22, W - 2 * m, 26);
		g.fillStyle = C.mut;
		g.font = "11px sans-serif";
		g.fillText("sin pico (polos reales)", m + 6, 39);
		g.fillText("con pico (polos complejos)", Math.max(X(um) + 6, m + 6), 39);
		g.strokeStyle = C.red;
		g.setLineDash([4, 3]);
		g.beginPath(); g.moveTo(X(um), 14); g.lineTo(X(um), 56); g.stroke();
		g.setLineDash([]);
		g.fillStyle = C.red;
		g.fillText(`umbral ${fmt(um, 3)}`, Math.min(X(um) + 4, W - 90), 12);
		g.fillStyle = C.blue;
		g.beginPath(); g.moveTo(X(L), 50); g.lineTo(X(L) - 5, 62); g.lineTo(X(L) + 5, 62); g.closePath(); g.fill();
		g.fillText(`g₀·F = ${fmt(L, 2)}`, Math.min(Math.max(X(L) - 30, 2), W - 90), 76);
	}

	function update() {
		const a = Math.min(p1.value, p2.value);
		const b = Math.max(p1.value, p2.value);
		const S = a + b;
		const P = a * b;
		const L = g0.value * F.value;
		const Q = P * (1 + L);
		const D = S * S - 4 * Q;
		const hay = D < 0;
		const w = Math.sqrt(Math.abs(D)) / 2;
		barra((a - b) ** 2 / (4 * a * b), L);
		drawPlane(cp, "s", hay ? [[-S / 2, w], [-S / 2, -w]] : [[(-S + Math.sqrt(D)) / 2, 0], [(-S - Math.sqrt(D)) / 2, 0]], { x: Math.max(S * 0.7, 6), y: Math.max(w * 1.4, 4) });
		const sigma = hay ? S / 2 : (S - Math.sqrt(D)) / 2;
		const tend = Math.min(10, Math.max(0.05, 4.5 / sigma));
		const { t, y } = simulate([P * L], [1, S, Q], () => 1, tend, tend / 3000);
		const fin = L / (1 + L);
		plot(cr, [{ x: t, y, c: C.main, name: "c(t)" }], {
			x1: tend, y0: 0, y1: Math.max(1.2 * fin, Math.max(...y) * 1.1),
			hlines: [{ y: fin, c: C.mut }], vlines: hay ? [{ x: Math.PI / w, c: C.red, label: "tₚ" }] : []
		});
		rows(res, [
			["Ecuación característica", `s² + ${S}s + ${fmt(Q, 2)} = 0`],
			["Discriminante D = S² − 4·Q", `<b>${fmt(D, 2)}</b>`],
			["Polos de lazo cerrado", hay ? `−${fmt(S / 2, 2)} ± j${fmt(w, 3)}` : `−${fmt((S - Math.sqrt(D)) / 2, 2)} y −${fmt((S + Math.sqrt(D)) / 2, 2)}`],
			["Tiempo de pico", hay ? `<b>${fmt(Math.PI / w, 3)} s</b> (π/ω)` : "<b>no existe</b>"],
			["Mₚ", hay ? f2(Math.exp(-Math.PI * (S / 2) / w) * 100) + " %" : "0 % (no hay pico)"]
		]);
	}

	update();
	return update;
}

// ======================================================================
// Tabla discreta: B0G(z) = K_BG (z + c)/((z − p1)(z − p2)), regulador K
// ======================================================================
const PD = [
	{ id: "d0", p1: 1.05, p2: 0.64, c: 0.88, T: 50, ks: [1, 12, 176], txt: "K_BG(z+0,88)/((z−1,05)(z−0,64)), T = 50 ms" },
	{ id: "d1", p1: 1.1, p2: 0.5, c: 0.6, T: 100, ks: [1, 6, 108], txt: "K_BG(z+0,6)/((z−1,1)(z−0,5)), T = 100 ms" },
	{ id: "d2", p1: 1.02, p2: 0.7, c: 0.5, T: 20, ks: [1, 26, 644], txt: "K_BG(z+0,5)/((z−1,02)(z−0,7)), T = 20 ms" },
	{ id: "d3", p1: 1.16, p2: 0.71, c: 0.94, T: 50, ks: [1, 12, 176], txt: "K_BG(z+0,94)/((z−1,16)(z−0,71)), T = 50 ms" }
];

function datosD(pl) {
	const a = pl.p1 + pl.p2;
	const b = pl.p1 * pl.p2;
	const kk0 = (pl.p1 - 1) * (1 - pl.p2) / (1 + pl.c);
	const kkc = (a + 2 * pl.c) - 2 * Math.sqrt(pl.c * pl.c + a * pl.c + b);
	return { a, b, kk0, Kc: kkc / kk0, Kl: (1 - b) / pl.c / kk0, c: pl.c, T: pl.T };
}

function tablaDisc(root) {
	const { controls, view } = layout(root);
	const cache = new Map();
	const pk = panelK(controls, {
		titulo: "Planta B₀G(z)", plantas: PD, etiqueta: "Ganancia K",
		rango: (pl) => ({ min: 0.05, max: Math.ceil(datosD(pl).Kl * 5), paso: 0.01 }), inicial: (pl) => pl.ks[1],
		atajos: (pl) => [["K = 1 (polo en z = 1)", pl.ks[0]], ["K ≈ K crítica", +datosD(pl).Kc.toFixed(3)], [`K = ${pl.ks[1]}`, pl.ks[1]], [`K = ${pl.ks[2]}`, pl.ks[2]]],
		onChange: update
	});
	el("p", "wg-note", controls, "K_BG se calcula como en la prueba: con K = 1 hay un polo exactamente en z = 1. Los puntos son el lugar de las raíces; la cruz naranja es el K elegido; la 'x' gris, los polos de la planta; el círculo azul, el cero.");
	const res = el("div", "wg-res", controls);
	const jury = el("div", "wg-res", controls);
	const cz = canvas(view, 300);
	const cr = canvas(view, 250);
	const polosK = (d, K) => roots([1, -(d.a - K * d.kk0), d.b + d.c * K * d.kk0]);

	function update() {
		const pl = pk.planta();
		const d = datosD(pl);
		const K = pk.K;
		const kk = K * d.kk0;
		const polos = polosK(d, K);
		if (!cache.has(pl.id)) {
			const Kmax = Math.ceil(d.Kl * 5);
			const pts = [];
			for (let i = 0; i <= 260; i++) {
				pts.push(...polosK(d, Math.max(i <= 100 ? d.Kc * 2 * i / 100 : d.Kc * 2 + (Kmax - d.Kc * 2) * ((i - 100) / 160) ** 2, 1e-4)));
			}
			cache.set(pl.id, pts);
		}
		const mod = polos.map((z) => Math.hypot(z[0], z[1]));
		const estable = mod.every((m) => m < 1 - 1e-9);
		const complejos = Math.abs(polos[0][1]) > 1e-4;
		const critico = !complejos && Math.abs(K - d.Kc) <= 0.004 * d.Kc;
		drawPlane(cz, "z", polos, Math.max(1.5, Math.max(...mod) * 1.1), {
			rastro: cache.get(pl.id), abiertos: [[pl.p1, 0], [pl.p2, 0]], ceros: [[-pl.c, 0]], polos: { c: C.orange, lw: 3 },
			etiquetas: [[pl.p1, 0, fmt(pl.p1, 2)], [-pl.c, 0, fmt(-pl.c, 2)]]
		});
		const y = simDisc([kk, kk * d.c], [1, -(d.a - kk), d.b + d.c * kk], estable ? 100 : 40);
		plotRespuesta(cr, y.map((_, k) => k * d.T / 1000), y, estable, { step: true, nombre: "c(kT)", final: kk * (1 + d.c) / (1 - (d.a - kk) + d.b + d.c * kk) });

		const r = mod[0];
		const phi = Math.abs(Math.atan2(polos[0][1], polos[0][0]));
		const kp = Math.PI / phi;
		const ks = Math.ceil(muestrasTs(Math.max(...mod), critico) - 1e-9);
		const polosTxt = complejos
			? `${fmt(polos[0][0], 2)} ± j${fmt(Math.abs(polos[0][1]), 2)} = ${fmt(r, 2)}·e^(±j${fmt(phi, 2)})`
			: polos.slice().sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1])).map((z) => fmt(z[0], 2)).join("; ");
		const clase = complejos ? "Subamortiguado" : critico ? "Críticamente amortiguado" : "Sobreamortiguado";
		rows(res, [
			["K_BG", fmt(d.kk0, 6)],
			["Polos (menor a mayor módulo)", polosTxt],
			["¿Estable?", estable ? "<b>Sí</b> (todos |p| &lt; 1)" : "<b>No</b> (algún |p| ≥ 1)"],
			["Amortiguamiento", estable ? `<b>${clase}</b>` : "<b>No procede</b> (no es estable)"],
			["tₛ", estable ? `${ks}·${d.T} = <b>${ks * d.T} ms</b>${critico ? " (polo doble: ≈ 5 constantes de tiempo)" : ""}` : "No procede"],
			["tₚ = (π/φ)·T", estable && complejos ? `${fmt(kp, 2)}·${d.T} = <b>${fmt(kp * d.T, 0)} ms</b> (pico en la muestra ${y.indexOf(Math.max(...y))})` : "No procede"],
			["Mₚ = |p|^(π/φ)", estable && complejos ? `<b>${f2(100 * Math.pow(r, kp))} %</b>` : "No procede"]
		]);
		const a1 = kk - d.a;
		const a0 = d.b + d.c * kk;
		const ok = (c) => (c ? "✅" : "❌");
		rows(jury, [
			["Polinomio", `z² ${a1 < 0 ? "−" : "+"} ${fmt(Math.abs(a1), 4)}z + ${fmt(a0, 4)}`],
			["① |a₀| &lt; 1 (|p|² del par complejo)", `${fmt(a0, 4)} ${ok(Math.abs(a0) < 1)}`],
			["② 1 + a₁ + a₀ &gt; 0 (sin polo en z = 1)", `${fmt(1 + a1 + a0, 4)} ${ok(1 + a1 + a0 > 0)}`],
			["③ 1 − a₁ + a₀ &gt; 0 (sin polo en z = −1)", `${fmt(1 - a1 + a0, 4)} ${ok(1 - a1 + a0 > 0)}`],
			["Rango de K estable", `1 &lt; K &lt; ${fmt(d.Kl, 2)}`]
		]);
	}

	update();
	return update;
}

// ======================================================================
// zpk con ganancia estatica unitaria
// ======================================================================
function zpkGanancia(root) {
	const { controls, view } = layout(root);
	const p1 = slider(controls, "Polo p₁", 0.05, 0.98, 0.01, 0.9, update);
	const p2 = slider(controls, "Polo p₂", 0.02, 0.95, 0.01, 0.1, update);
	const z0 = slider(controls, "Cero z₀", -1.5, 0.9, 0.05, -0.5, update);
	const T = select(controls, "Periodo de muestreo", [[20, "20 ms"], [40, "40 ms"], [50, "50 ms"], [100, "100 ms"], [200, "200 ms"]], 100, update);
	const modo = select(controls, "Ganancia k que se pasa a zpk", [
		["ok", "k = (1−p₁)(1−p₂)/(1−z₀)  (ganancia estática 1)"],
		["cebo", "k = (1−p₁)(1−p₂)  (se olvida el cero)"],
		["uno", "k = 1"],
		["man", "k manual"]
	], "ok", update);
	const km = slider(controls, "k manual", 0.01, 1.5, 0.01, 0.5, update);
	const code = codeBox(controls);
	const res = el("div", "wg-res", controls);
	el("p", "wg-note", controls, "La ganancia estática es lo que vale G(z) en z = 1 (equivale a s = 0): es el valor final de la respuesta al escalón. 'k' de zpk es solo el factor que multiplica a la forma factorizada.");
	const cr = canvas(view, 280);
	const n = (v, d = 4) => String(+v.toFixed(d));

	function update() {
		const a = p1.value;
		const b = p2.value;
		const z = z0.value;
		const kOk = (1 - a) * (1 - b) / (1 - z);
		const k = { ok: kOk, cebo: (1 - a) * (1 - b), uno: 1, man: km.value }[modo.value];
		const G1 = k * (1 - z) / ((1 - a) * (1 - b));
		const Ts = (+T.value) / 1000;
		const y = simDisc([k, -k * z], [1, -(a + b), a * b], Math.min(160, Math.max(30, Math.ceil(-Math.PI / Math.log(a)) * 2 + 10)));
		const x = y.map((_, i) => i * Ts);
		plot(cr, [{ x, y, c: Math.abs(G1 - 1) < 0.005 ? C.green : C.red, step: true, name: "salida ante escalón" }], {
			x1: x[x.length - 1], y0: 0, y1: Math.max(1.25, G1 * 1.15), hlines: [{ y: 1, c: C.mut }]
		});
		code.text = `bg=zpk(${n(z, 2)},[${n(b, 2)} ${n(a, 2)}],${n(k)},${n(Ts)})\n% equivalente con coeficientes:\nbg=tf(${n(k)}*[1 ${n(-z, 2)}],[1 ${n(-(a + b), 3)} ${n(a * b, 4)}],${n(Ts)})`;
		rows(res, [
			["G(1) = k(1−z₀)/((1−p₁)(1−p₂))", `<b>${fmt(G1, 4)}</b>`],
			["Valor final de la salida", fmt(y[y.length - 1], 4)],
			["¿Ganancia estática 1?", Math.abs(G1 - 1) < 0.005 ? "✅ Sí" : "❌ No"],
			["k correcta para G(1) = 1", fmt(kOk, 4)]
		]);
	}

	update();
	return update;
}

// ======================================================================
// Dominancia de polos en z
// ======================================================================
function dominanciaZ(root) {
	const { controls, view } = layout(root);
	const modo = select(controls, "Caso", [["reales", "Dos polos reales"], ["doble", "Polo real doble"], ["complejo", "Par complejo conjugado"]], "reales", () => {
		slotR.hidden = modo.value !== "reales";
		slotD.hidden = modo.value !== "doble";
		slotC.hidden = modo.value !== "complejo";
		update();
	});
	const slotR = el("div", "", controls);
	const slotD = el("div", "", controls);
	const slotC = el("div", "", controls);
	slotD.hidden = true;
	slotC.hidden = true;
	const p1 = slider(slotR, "Polo p₁", -0.99, 0.99, 0.01, 0.9, update);
	const p2 = slider(slotR, "Polo p₂", -0.99, 0.99, 0.01, 0.3, update);
	const pd = slider(slotD, "Polo doble p", -0.99, 0.99, 0.01, 0.8, update);
	const rr = slider(slotC, "Módulo r", 0.1, 0.99, 0.01, 0.8, update);
	const ph = slider(slotC, "Fase φ [rad]", 0.1, 3, 0.01, 0.8, update);
	const atajos = el("div", "wg-row", controls);
	[["0,9 y 0,3: domina", 0.9, 0.3], ["0,9 y 0,7: no domina", 0.9, 0.7], ["−0,95 y 0,9: manda el módulo", -0.95, 0.9]].forEach(([t, a, b]) => {
		const bt = el("button", "wg-opt", atajos);
		bt.textContent = t;
		bt.addEventListener("click", () => {
			modo.value = "reales";
			slotR.hidden = false; slotD.hidden = true; slotC.hidden = true;
			p1.value = a;
			p2.value = b;
			update();
		});
	});
	el("p", "wg-note", controls, "Se compara el sistema completo (azul) con el de primer orden que conserva solo el polo dominante y la misma ganancia estática M(1) (naranja).");
	const res = el("div", "wg-res", controls);
	const cz = canvas(view, 240);
	const cr = canvas(view, 270);
	const muestras = (p) => (p === 0 ? 0 : -Math.PI / Math.log(Math.abs(p)));
	const N = (k) => Math.min(150, Math.max(30, Math.ceil(k * 3) + 5));
	const opciones = { xl: "k [muestras]", hlines: [{ y: 1, c: C.mut }] };

	function pinta(series, kmax, cerrados) {
		drawPlane(cz, "z", cerrados, 1.3);
		const all = series.flatMap((s) => s.y);
		plot(cr, series, { ...opciones, x1: kmax - 1, y0: Math.min(0, ...all), y1: Math.max(1.2, ...all) * 1.03 });
	}

	function update() {
		if (modo.value === "reales") {
			const a = p1.value;
			const b = p2.value;
			const empate = Math.abs(Math.abs(a) - Math.abs(b)) < 1e-9;
			const dom = Math.abs(a) >= Math.abs(b) ? a : b;
			const rap = dom === a ? b : a;
			const kd = muestras(dom);
			const kr = muestras(rap);
			const ratio = kr === 0 ? Infinity : kd / kr;
			const n = N(kd);
			const yC = simDisc([(1 - a) * (1 - b)], [1, -(a + b), a * b], n);
			const yA = simDisc([1 - dom], [1, -dom], n);
			const x = yC.map((_, i) => i);
			pinta([{ x, y: yC, c: C.blue, step: true, name: "sistema completo" }, { x, y: yA, c: C.orange, step: true, dash: [6, 4], name: `orden 1, polo en ${fmt(dom, 2)}` }], n, [[a, 0], [b, 0]]);
			const veredicto = empate ? "<b>Ninguno domina</b> (mismo módulo)" : ratio >= 10 ? "<b>Sí, sin duda</b> (≥ 10 veces)" : ratio >= 5 ? "<b>Sí, aceptable</b> (entre 5 y 10 veces)" : "<b>No</b> (menos de 5 veces)";
			rows(res, [
				["|p₁|, |p₂|", `${fmt(Math.abs(a), 2)}, ${fmt(Math.abs(b), 2)}`],
				["Muestras para el 5 % (−π/ln|p|)", `${fmt(muestras(a), 1)} y ${fmt(muestras(b), 1)}`],
				["Polo dominante", empate ? "ninguno" : `z = ${fmt(dom, 2)}`],
				["Cociente de velocidades", empate ? "1" : isFinite(ratio) ? fmt(ratio, 1) : "∞ (polo en z = 0: se apaga en 1 muestra)"],
				["¿Se puede reducir a orden 1?", veredicto],
				["Error máximo entre las dos curvas", fmt(Math.max(...yC.map((v, i) => Math.abs(v - yA[i]))), 3)]
			]);
		} else if (modo.value === "doble") {
			const p = pd.value;
			const n = N(muestras(p) * 1.6);
			const yC = simDisc([(1 - p) ** 2], [1, -2 * p, p * p], n);
			const yA = simDisc([1 - p], [1, -p], n);
			const x = yC.map((_, i) => i);
			pinta([{ x, y: yC, c: C.blue, step: true, name: "polo doble (orden 2)" }, { x, y: yA, c: C.orange, step: true, dash: [6, 4], name: "orden 1, mismo polo" }], n, [[p, 0], [p, 0]]);
			rows(res, [
				["Polos", `z = ${fmt(p, 2)} (doble)`],
				["Cociente de velocidades", "1 (son el mismo polo)"],
				["¿Hay polo dominante?", "<b>No</b>: los dos tienen el mismo módulo"],
				["Respuesta", "<b>Críticamente amortiguada</b> (sin oscilación ni sobreimpulso)"],
				["Error máximo con orden 1", fmt(Math.max(...yC.map((v, i) => Math.abs(v - yA[i]))), 3)]
			]);
		} else {
			const r = rr.value;
			const f = ph.value;
			const re = r * Math.cos(f);
			const n = N(-Math.PI / Math.log(r));
			const yC = simDisc([1 - 2 * re + r * r], [1, -2 * re, r * r], n);
			const x = yC.map((_, i) => i);
			pinta([{ x, y: yC, c: C.blue, step: true, name: "sistema completo" }, { x, y: x.map((k) => 1 + r ** k), c: C.mut, dash: [4, 4], name: "1 ± r^k" }, { x, y: x.map((k) => 1 - r ** k), c: C.mut, dash: [4, 4] }], n, [[re, r * Math.sin(f)], [re, -r * Math.sin(f)]]);
			rows(res, [
				["Módulo de los dos polos", fmt(r, 2)],
				["Muestras para el 5 % de cada uno", fmt(-Math.PI / Math.log(r), 1)],
				["Cociente de velocidades", "1 (son iguales)"],
				["¿Hay polo dominante?", "<b>No</b>: un par conjugado tiene el mismo módulo"],
				["Mₚ = r^(π/φ)", f2(100 * Math.pow(r, Math.PI / f)) + " %"]
			]);
		}
	}

	update();
	return update;
}

export const P4_PRUEBA_WIDGETS = {
	"p4-tabla-inestable": tablaInestable,
	"p4-lugar-raices": lugarRaices,
	"p4-umbral-pico": umbralPico,
	"p4-tabla-disc": tablaDisc,
	"p4-zpk-ganancia": zpkGanancia,
	"p4-dominancia-z": dominanciaZ
};
