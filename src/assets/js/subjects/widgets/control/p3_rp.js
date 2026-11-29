// Practica 3, regimen permanente. Simuladores:
//   p3-rp-tablas   las tablas de la practica: valor teorico (teoria de errores) frente a simulado, para K proporcional o regulador integral discreto
//   p3-superposicion  el error se descompone en el de la referencia y el de la perturbacion (principio de superposicion)
import { C, f2, fmt, simulate, simDisc, plot, el, slider, select, rows, canvas, layout } from "../../lib/core.js";
import { teoriaRP, pendienteSalida, zohPrimerOrden } from "../../lib/regimen.js";

const T = 0.05;
const KG_POS = 2;

// Cada sistema define: tipo, K0 en funcion de K, y como simular r y p.
const SISTEMAS = {
	prop0: {
		txt: "Motor G(s) = 3/(0,5s+1), regulador proporcional K (tipo 0)", etqK: "Regulador K", min: 0.1, max: 10, paso: 0.01, K: 1, tend: 10, tp: 5, tipo: 0,
		K0: (K) => 3 * K,
		lazo: (K) => ({ num: [3 * K], den: [0.5, 1 + 3 * K], numP: [0.5, 1], denP: [0.5, 1 + 3 * K] })
	},
	pos1: {
		txt: "Posición G(s) = 2/(s(0,05s+1)), regulador proporcional K (tipo 1)", etqK: "Regulador K", min: 0.1, max: 5, paso: 0.01, K: 1, tend: 10, tp: 5, tipo: 1,
		K0: (K) => KG_POS * K,
		lazo: (K) => ({ num: [KG_POS * K], den: [0.05, 1, KG_POS * K], numP: [0.05, 1, 0], denP: [0.05, 1, KG_POS * K] })
	},
	disc1: {
		txt: "Discreto: F(z) = Kᵢ/(z−1) + ZOH + 3/(0,5s+1), T = 50 ms (tipo 1)", etqK: "Ganancia del integrador Kᵢ", min: 0.005, max: 0.1, paso: 0.0005, K: 0.03333, tend: 20, tp: 10, tipo: 1, discreto: true,
		K0: (Ki) => Ki * 3 / T
	}
};

// Respuestas simuladas c(t) y e(t) = r(t) − c(t) con r y p dados (superposicion: c = Tr·r − Sp·p)
function simula(s, K, entrada, R, Sr, P, tp) {
	const tend = s.tend;
	const r = (t) => (entrada === "escalon" ? R : Sr * t);
	if (s.discreto) {
		const { a, num } = zohPrimerOrden(3, 0.5, T);
		const kk = K * num;
		const den = [1, -(1 + a), a + kk];
		const N = Math.round(tend / T);
		const cr = simDisc([kk], den, N, (k) => r(k * T));
		const cp = simDisc([1, -(1 + a), a], den, N, (k) => (k * T >= tp - 1e-9 ? P : 0));
		const t = cr.map((_, k) => k * T);
		const c = cr.map((v, k) => v - cp[k]);
		return { t, c, r: t.map(r), e: t.map((tt, k) => r(tt) - c[k]), step: true };
	}
	const l = s.lazo(K);
	const dt = tend / 4000;
	const A = simulate(l.num, l.den, r, tend, dt);
	const B = simulate(l.numP, l.denP, (t) => (t >= tp ? P : 0), tend, dt);
	const c = A.y.map((v, k) => v - B.y[k]);
	return { t: A.t, c, r: A.t.map(r), e: A.t.map((tt, k) => r(tt) - c[k]), step: false };
}

const antes = (t, x, tp) => {
	let i = 0;
	while (i + 1 < t.length && t[i + 1] < tp - 1e-9) {
		i++;
	}
	return x[i];
};

function tablasRP(root) {
	const { controls, view } = layout(root);
	const ss = select(controls, "Sistema", Object.entries(SISTEMAS).map(([id, s]) => [id, s.txt]), "prop0", () => {
		construye();
		update();
	});
	const slotK = el("div", "", controls);
	let sK = null;
	const entrada = select(controls, "Entrada", [["escalon", "Escalón de amplitud R"], ["rampa", "Rampa de pendiente S"]], "escalon", update);
	const sR = slider(controls, "Amplitud del escalón R", 0, 10, 0.1, 4, update);
	const sS = slider(controls, "Pendiente de la rampa S", 0, 5, 0.1, 1, update);
	const sP = slider(controls, "Perturbación (escalón sustractivo) P", 0, 3, 0.05, 1, update);
	const atajos = el("div", "wg-row", controls);
	const res = el("div", "wg-res", controls);
	const nota = el("p", "wg-note", controls);
	const cs = canvas(view, 240);
	const ce = canvas(view, 220);

	function construye() {
		const s = SISTEMAS[ss.value];
		slotK.textContent = "";
		sK = slider(slotK, s.etqK, s.min, s.max, s.paso, s.K, update);
		atajos.textContent = "";
		const cas = ss.value === "prop0" ? [["K = 1", 1], ["K = 2,33", 2.33]] : ss.value === "pos1" ? [["K = 1", 1], ["K = 2", 2]] : [["Kᵢ = 0,03333", 0.03333]];
		for (const [t, v] of cas) {
			const b = el("button", "wg-opt", atajos);
			b.textContent = t;
			b.addEventListener("click", () => {
				sK.value = v;
				update();
			});
		}
	}

	function update() {
		const s = SISTEMAS[ss.value];
		const K = sK.value;
		const R = sR.value;
		const Sr = sS.value;
		const P = sP.value;
		const rampa = entrada.value === "rampa";
		sR.el && (sR.el.parentElement.hidden = rampa);
		sS.el && (sS.el.parentElement.hidden = !rampa);
		const K0 = s.K0(K);
		const th = teoriaRP({ tipo: s.tipo, K0, R, Sr, P });
		const sim = simula(s, K, entrada.value, R, Sr, P, s.tp);
		const n = sim.t.length - 1;
		const fin = (x) => x[n];

		plot(cs, [{ x: sim.t, y: sim.r, c: C.mut, name: "r(t)", step: sim.step }, { x: sim.t, y: sim.c, c: C.main, name: "c(t)", step: sim.step }], {
			x1: s.tend, y0: Math.min(0, ...sim.c), y1: Math.max(1, ...sim.r, ...sim.c) * 1.08, vlines: [{ x: s.tp, c: C.red, label: "perturbación" }]
		});
		plot(ce, [{ x: sim.t, y: sim.e, c: C.orange, name: "e(t)", step: sim.step }], {
			x1: s.tend, y0: Math.min(0, ...sim.e), y1: Math.max(0.5, ...sim.e) * 1.1, vlines: [{ x: s.tp, c: C.red }]
		});

		const tipoTxt = s.tipo === 0 ? "0 (sin integradores)" : "1 (un integrador)";
		const kTxt = s.tipo === 0 ? `K₀[CA] = Kₚ = ${fmt(K0, 3)}` : `Kᵥ = ${fmt(K0, 3)} s⁻¹`;
		const list = [["Tipo del sistema", tipoTxt], ["Ganancia de la cadena abierta", kTxt]];
		if (!rampa) {
			const eTp = th.eEscalon;
			const eInf = th.eEscalon + th.ePert;
			list.push(
				[s.tipo === 0 ? "Error por la referencia R/(1+Kₚ)" : "Error por la referencia (hay un integrador)", fmt(th.eEscalon, 3)],
				[s.tipo === 0 ? "Error por la perturbación P/(1+Kₚ)" : "Error por la perturbación (rechazada por el integrador)", fmt(th.ePert, 3)],
				[`Error t → ${s.tp} s (teórico | simulado)`, `${fmt(eTp, 3)} | ${fmt(antes(sim.t, sim.e, s.tp), 3)}`],
				["Error t → ∞ (teórico | simulado)", `${fmt(eInf, 3)} | ${fmt(fin(sim.e), 3)}`],
				[`Salida t → ${s.tp} s (teórico | simulado)`, `${fmt(R - eTp, 3)} | ${fmt(antes(sim.t, sim.c, s.tp), 3)}`],
				["Salida t → ∞ (teórico | simulado)", `${fmt(R - eInf, 3)} | ${fmt(fin(sim.c), 3)}`]
			);
			nota.textContent = s.tipo === 0 ? "Tipo 0: el error es finito y disminuye al subir K, pero no se anula. La perturbación también suma error." : "Con un integrador en la cadena abierta, el error ante escalón se anula, incluso con perturbación escalón.";
		} else {
			const pend = pendienteSalida({ tipo: s.tipo, K0, Sr });
			const sl = (fin(sim.c) - sim.c[Math.floor(n * 0.9)]) / (sim.t[n] - sim.t[Math.floor(n * 0.9)]);
			list.push(
				["Error t → ∞ (teórico | simulado a t = " + s.tend + " s)", `${isFinite(th.eRampa) ? fmt(th.eRampa, 3) : "∞"} | ${fmt(fin(sim.e), 3)}`],
				["Salida t → ∞", isFinite(th.eRampa) ? `rampa con error constante ${fmt(th.eRampa, 3)}` : "∞ (crece sin límite)"],
				["Pendiente de la salida (teórica | simulada)", `${fmt(pend, 3)} | ${fmt(sl, 3)}`]
			);
			nota.textContent = s.tipo === 0 ? "Tipo 0 ante rampa: el error crece sin límite (∞). Lo que sí es finito es la pendiente de la salida, Kₚ/(1+Kₚ)·S. El 'simulado' es solo el valor a t = fin de simulación." : "Tipo 1 ante rampa: error constante S/Kᵥ. La salida sigue a la rampa con la misma pendiente y un desfase fijo.";
		}
		rows(res, list);
	}

	construye();
	update();
	return update;
}

// Principio de superposicion: error por la referencia + error por la perturbacion
function superposicion(root) {
	const { controls, view } = layout(root);
	const sK = slider(controls, "Ganancia de la cadena abierta K₀ = Kₚ", 0.2, 10, 0.1, 3, update);
	const sR = slider(controls, "Referencia R (escalón)", 0, 10, 0.1, 4, update);
	const sP = slider(controls, "Perturbación P (escalón, resta a la salida)", 0, 5, 0.1, 1, update);
	el("p", "wg-note", controls, "Cada entrada se analiza por separado con la otra a cero; después se suman los resultados. En tipo 0, las dos se dividen por 1 + Kₚ.");
	const res = el("div", "wg-res", controls);
	const cv = canvas(view, 230);

	function update() {
		const K0 = sK.value;
		const R = sR.value;
		const P = sP.value;
		const th = teoriaRP({ tipo: 0, K0, R, P });
		const tot = th.eEscalon + th.ePert;
		const max = Math.max(R, 1);
		plot(cv, [], { x1: 1, y0: 0, y1: max * 1.1 });
		const g = cv.getContext("2d");
		const W = cv.clientWidth || 600;
		const barras = [["e por R", th.eEscalon, C.main], ["e por P", th.ePert, C.red], ["e total", tot, C.orange], ["c = R − e", R - tot, C.green]];
		g.font = "12px sans-serif";
		barras.forEach(([t, v, c], i) => {
			const bw = (W - 80) / 4;
			const x = 50 + i * bw;
			const h = (v / (max * 1.1)) * 170;
			g.fillStyle = c;
			g.fillRect(x + 8, 200 - h, bw - 16, Math.max(h, 1));
			g.fillStyle = C.fg;
			g.fillText(t, x + 8, 218);
			g.fillText(fmt(v, 3), x + 8, 192 - h);
		});
		rows(res, [
			["Error por la referencia R/(1+Kₚ)", fmt(th.eEscalon, 3)],
			["Error por la perturbación P/(1+Kₚ)", fmt(th.ePert, 3)],
			["Error total (superposición)", `<b>${fmt(tot, 3)}</b>`],
			["Salida en RP, c = R − e (H = 1)", `<b>${fmt(R - tot, 3)}</b>`]
		]);
	}

	update();
	return update;
}

export const P3_WIDGETS = {
	"p3-rp-tablas": tablasRP,
	"p3-superposicion": superposicion
};
