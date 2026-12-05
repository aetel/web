// Practica 5, ejercicio interactivo: colocar sobre el LDR los puntos de cada tipo de respuesta.
// Se arrastra una ficha al plano (o se pulsa la ficha y luego el plano). El punto se ajusta al LDR mas cercano.
import { C, drawPlane, el, select, canvas, layout, roots, fmt } from "../../lib/core.js";
import { polosLazo, reglasLDR } from "../../lib/ldr.js";

const PI = Math.PI;
const TIPOS = {
	sobre: { t: "Sobreamortiguado", corto: "sobre", ayuda: "polos reales y distintos: el LDR todavía está sobre el eje real" },
	crit: { t: "Amortiguamiento crítico", corto: "crítico", ayuda: "polo real doble: el punto de ruptura" },
	sub: { t: "Subamortiguado", corto: "sub", ayuda: "par de polos complejos conjugados, todavía estable" },
	osc: { t: "Oscilación permanente", corto: "osc.", ayuda: "polos sobre el límite de estabilidad (eje imaginario en s, círculo unidad en z)" }
};
const PLANTAS = {
	c2: { dom: "s", txt: "Continuo de orden 2: G(s) = 1/(s(s+10))", num: [1], den: [1, 10, 0], ext: { x: 14, y: 9 }, Kmax: 400, tipos: ["sobre", "crit", "sub"] },
	c3: { dom: "s", txt: "Continuo de orden 3: G(s) = 1/(s(s+4)(s+10))", num: [1], den: [1, 14, 40, 0], ext: { x: 15, y: 10 }, Kmax: 1400, tipos: ["sobre", "crit", "sub", "osc"] },
	d2: { dom: "z", txt: "Discreto (con zoom): 0,0012(z+0,9835)/((z−1)(z−0,9512)), T = 10 ms", num: [0.0012, 0.0012 * 0.9835], den: [1, -1.9512, 0.9512], T: 0.01, vista: { x: 0.95, y: 0, R: 0.4 }, Kmax: 80, tipos: ["sobre", "crit", "sub", "osc"] }
};
const cache = {};

function modelo(id) {
	if (cache[id]) {
		return cache[id];
	}
	const p = PLANTAS[id];
	const z = p.dom === "z";
	const medida = (K) => {
		const q = polosLazo(p.num, p.den, K);
		return z ? Math.max(...q.map((u) => Math.hypot(u[0], u[1]))) : Math.max(...q.map((u) => u[0]));
	};
	const limite = z ? 1 : 0;
	const rup = reglasLDR(roots(p.den).map((r) => r[0]), p.num.length > 1 ? roots(p.num).map((r) => r[0]) : []).rupturas.sort((a, b) => b.s - a.s)[0];
	const Kb = rup.K / p.num[0];
	let Kc = Infinity;
	let a = Kb;
	for (let K = Kb; K < p.Kmax; K *= 1.01) {
		if (medida(K) >= limite - 1e-12) {
			let lo = a;
			let hi = K;
			for (let i = 0; i < 60; i++) {
				const mid = (lo + hi) / 2;
				medida(mid) >= limite ? (hi = mid) : (lo = mid);
			}
			Kc = (lo + hi) / 2;
			break;
		}
		a = K;
	}
	const ks = [];
	const kTop = Math.min(p.Kmax, Kc * 1.12);
	const r = Math.pow(kTop / 1e-4, 1 / 900);
	for (let K = 1e-4; K < kTop; K *= r) {
		ks.push(K);
	}
	ks.push(Kb);
	const pts = [];
	for (const K of ks) {
		for (const u of polosLazo(p.num, p.den, K)) {
			pts.push({ x: u[0], y: u[1], K });
		}
	}
	const especiales = [{ x: rup.s, y: 0, K: Kb, tipo: "crit" }];
	if (isFinite(Kc) && p.tipos.includes("osc")) {
		for (const u of polosLazo(p.num, p.den, Kc)) {
			if (Math.abs(u[1]) > 1e-6) {
				especiales.push({ x: u[0], y: u[1], K: Kc, tipo: "osc" });
			}
		}
	}
	cache[id] = { p, z, Kb, Kc, pts, especiales };
	return cache[id];
}

function clasifica(m, K) {
	if (isFinite(m.Kc) && K > m.Kc * 1.0005) {
		return "inestable";
	}
	return K < m.Kb * 0.9995 ? "sobre" : "sub";
}

function tiempo(m, K) {
	const q = polosLazo(m.p.num, m.p.den, K);
	if (!m.z) {
		const s = -Math.max(...q.map((u) => u[0]));
		return s > 1e-9 ? PI / s : Infinity;
	}
	const r = Math.max(...q.map((u) => Math.hypot(u[0], u[1])));
	return r < 1 - 1e-9 ? Math.ceil(-PI / Math.log(r) - 1e-9) * m.p.T : Infinity;
}

const kTxt = (K) => String(+K.toPrecision(3)).replace(".", ",");
const tiempoTxt = (t) => (isFinite(t) ? `${fmt(t, 3)} s` : "∞");

function colocar(root) {
	const { controls, view } = layout(root);
	const sel = select(controls, "Sistema", Object.entries(PLANTAS).map(([k, v]) => [k, v.txt]), "c2", reinicia);
	el("p", "wg-note", controls, "Arrastra cada ficha al punto del LDR que le corresponde (o pulsa la ficha y luego el plano). El punto se ajusta al LDR más cercano y se muestra su ganancia, sus polos y su tₛ.");
	const fichas = el("div", "wg-fichas", controls);
	const barra = el("div", "wg-row", controls);
	const bComprobar = el("button", "wg-opt", barra);
	bComprobar.textContent = "Comprobar";
	const bSol = el("button", "wg-opt", barra);
	bSol.textContent = "Ver solución";
	const bBorrar = el("button", "wg-opt", barra);
	bBorrar.textContent = "Empezar de nuevo";
	const cp = canvas(view, 380);
	const info = el("div", "wg-res", view);
	let m = null;
	let geo = null;
	let puestas = {};
	let elegida = null;
	let revisado = false;
	const botones = {};

	function pintaFichas() {
		for (const [id, b] of Object.entries(botones)) {
			b.classList.toggle("sel", elegida === id);
			b.classList.toggle("puesta", !!puestas[id]);
		}
	}

	function pinta() {
		const marcas = Object.entries(puestas).map(([id, q]) => ({
			x: q.x, y: q.y, txt: TIPOS[id].corto,
			c: revisado ? (q.tipo === id ? "#2e8b57" : "#c0392b") : C.blue
		}));
		geo = drawPlane(cp, m.p.dom, [], m.z ? 1.3 : m.p.ext, { rastro: m.pts.map((q) => [q.x, q.y]), marcas, vista: m.p.vista });
		info.textContent = "";
		for (const id of m.p.tipos) {
			const q = puestas[id];
			const fila = el("div", "wg-fila-col", info);
			const t = el("b", "", fila, TIPOS[id].t + ": ");
			if (!q) {
				el("span", "", fila, "sin colocar");
				continue;
			}
			const polos = polosLazo(m.p.num, m.p.den, q.K).filter((u) => u[1] >= -1e-9).map((u) => (Math.abs(u[1]) < 1e-9 ? fmt(u[0], 3) : `${fmt(u[0], 3)} ± j${fmt(Math.abs(u[1]), 3)}`));
			let txt = `K = ${kTxt(q.K)} · polos ${polos.join("; ")} · tₛ = ${tiempoTxt(tiempo(m, q.K))}`;
			if (revisado) {
				txt += q.tipo === id ? "  ✓" : `  ✗ (ese punto es ${TIPOS[q.tipo] ? TIPOS[q.tipo].t.toLowerCase() : "inestable"}: ${TIPOS[q.tipo] ? TIPOS[q.tipo].ayuda : "polos fuera del límite de estabilidad"})`;
				fila.classList.add(q.tipo === id ? "ok" : "ko");
				t.style.color = q.tipo === id ? "#2e8b57" : "#c0392b";
			}
			el("span", "", fila, txt);
		}
		if (revisado) {
			const bien = m.p.tipos.filter((id) => puestas[id] && puestas[id].tipo === id).length;
			el("div", "wg-note", info, `Aciertos: ${bien} de ${m.p.tipos.length}`);
		}
		pintaFichas();
	}

	function ajusta(px, py) {
		let mejor = null;
		let dm = Infinity;
		for (const q of m.especiales) {
			const d = Math.hypot(geo.X(q.x) - px, geo.Y(q.y) - py);
			if (d < 16 && d < dm) {
				dm = d;
				mejor = q;
			}
		}
		if (mejor) {
			return mejor;
		}
		dm = Infinity;
		for (const q of m.pts) {
			const d = Math.hypot(geo.X(q.x) - px, geo.Y(q.y) - py);
			if (d < dm) {
				dm = d;
				mejor = q;
			}
		}
		return dm < 45 ? { ...mejor, tipo: clasifica(m, mejor.K) } : null;
	}

	function pon(id, px, py) {
		const q = ajusta(px, py);
		if (!q) {
			return;
		}
		puestas[id] = q;
		revisado = false;
		elegida = null;
		pinta();
	}

	function reinicia() {
		m = modelo(sel.value);
		puestas = {};
		elegida = null;
		revisado = false;
		fichas.textContent = "";
		for (const k of Object.keys(botones)) {
			delete botones[k];
		}
		for (const id of m.p.tipos) {
			const b = el("button", "wg-ficha", fichas, TIPOS[id].t);
			botones[id] = b;
			b.title = TIPOS[id].ayuda;
			b.addEventListener("pointerdown", (ev) => {
				ev.preventDefault();
				const x0 = ev.clientX;
				const y0 = ev.clientY;
				let movido = false;
				const fantasma = el("div", "wg-fantasma", document.body, TIPOS[id].t);
				fantasma.hidden = true;
				b.setPointerCapture(ev.pointerId);
				const mueve = (e) => {
					if (Math.hypot(e.clientX - x0, e.clientY - y0) > 5) {
						movido = true;
					}
					if (movido) {
						fantasma.hidden = false;
						fantasma.style.left = e.clientX + "px";
						fantasma.style.top = e.clientY + "px";
					}
				};
				const suelta = (e) => {
					b.removeEventListener("pointermove", mueve);
					b.removeEventListener("pointerup", suelta);
					fantasma.remove();
					if (!movido) {
						elegida = elegida === id ? null : id;
						pintaFichas();
						return;
					}
					const r = cp.getBoundingClientRect();
					if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
						pon(id, e.clientX - r.left, e.clientY - r.top);
					}
				};
				b.addEventListener("pointermove", mueve);
				b.addEventListener("pointerup", suelta);
			});
		}
		pinta();
	}

	function solucion() {
		const quedan = {};
		const alto = (cond) => m.pts.filter((q) => cond(q) && q.y >= -1e-9).sort((a, b) => b.x - a.x)[0];
		quedan.sobre = { ...alto((q) => q.K > m.Kb * 0.6 && q.K < m.Kb * 0.85), tipo: "sobre" };
		quedan.crit = m.especiales.find((q) => q.tipo === "crit");
		const Kmed = isFinite(m.Kc) ? (m.Kb + m.Kc) / 2 : m.Kb * 4;
		quedan.sub = { ...m.pts.filter((q) => q.y > 1e-6 && Math.abs(q.K - Kmed) / Kmed < 0.02).sort((a, b) => b.y - a.y)[0], tipo: "sub" };
		const o = m.especiales.filter((q) => q.tipo === "osc").sort((a, b) => b.y - a.y)[0];
		if (o) {
			quedan.osc = o;
		}
		puestas = {};
		for (const id of m.p.tipos) {
			puestas[id] = quedan[id];
		}
		revisado = true;
		pinta();
	}

	cp.addEventListener("click", (ev) => {
		if (elegida) {
			const r = cp.getBoundingClientRect();
			pon(elegida, ev.clientX - r.left, ev.clientY - r.top);
		}
	});
	bComprobar.addEventListener("click", () => {
		revisado = true;
		pinta();
	});
	bSol.addEventListener("click", solucion);
	bBorrar.addEventListener("click", reinicia);
	reinicia();
	return pinta;
}

export const P5_COLOCAR_WIDGETS = { "p5-colocar": colocar };
