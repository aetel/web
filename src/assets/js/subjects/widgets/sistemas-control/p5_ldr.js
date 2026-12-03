// Practica 5, lugar de raices (LDR). Simuladores:
//   p5-ldr-practica  los cuatro sistemas de la practica: LDR, rectas de ts y tp, polos, respuesta y la tabla de ganancias
//   p5-ldr-reglas    construccion del LDR: asintotas, tramos del eje real, puntos de ruptura y cruce con el eje imaginario
import { C, f2, fmt, sg, roots, plot, plotRespuesta, drawPlane, el, slider, select, casilla, rows, canvas, layout, panelK, setup } from "../../lib/core.js";
import { crearSistema, polosLazo, gananciaLimite, gananciasTs, gananciaTp, metricas, respuestaLazo, reglasLDR } from "../../lib/ldr.js";

const PI = Math.PI;
const SIS = { vc: crearSistema("vc"), vd: crearSistema("vd"), pc: crearSistema("pc"), pd: crearSistema("pd") };
const PLANTAS = [
	{ id: "vc", txt: "2.1 · Velocidad, continuo: Gᵥ(s) = 0,3/(0,03s+1)" },
	{ id: "vd", txt: "2.2 · Velocidad, discreto: B₀Gᵥ(z), T = 5 ms" },
	{ id: "pc", txt: "2.3 · Posición, continuo: Gₚ(s) = 4/(s(0,03s+1))" },
	{ id: "pd", txt: "2.4 · Posición, discreto: B₀Gₚ(z), T = 5 ms" }
];
const RANGO = { vc: { min: 0.01, max: 5, paso: 0.001 }, vd: { min: 0.01, max: 45, paso: 0.01 }, pc: { min: 0.01, max: 14, paso: 0.01 }, pd: { min: 0.01, max: 120, paso: 0.01 } };
const ESPECS = {
	vc: [["ts", 0.6], ["ts", 0.075]], vd: [["ts", 0.6], ["ts", 0.075]],
	pc: [["ts", 0.6], ["ts", 0.075], ["tp", 0.195], ["tp", 0.09]], pd: [["ts", 0.6], ["ts", 0.075], ["tp", 0.195], ["tp", 0.09]]
};
const nombreEsp = ([t, v]) => `${t === "ts" ? "tₛ" : "tₚ"} = ${v * 1000} ms`;

// Ganancias que cumplen cada especificacion: [{ esp, K, tipo }] (vacio si no existe)
function soluciones(sys) {
	return ESPECS[sys.id].map((e) => {
		if (e[0] === "ts") {
			return { esp: e, sol: gananciasTs(sys, e[1]) };
		}
		const g = gananciaTp(sys, e[1]);
		return { esp: e, sol: g ? [{ K: g.K, tipo: "complejo" }] : [] };
	});
}

// Rectas (s) o circulos y rayos (z) que marcan las especificaciones
function guiasDe(sys) {
	const gs = [];
	for (const [t, v] of ESPECS[sys.id]) {
		if (sys.dominio === "s") {
			if (t === "ts") {
				gs.push({ tipo: "v", x: -PI / v, txt: nombreEsp([t, v]) });
			} else {
				gs.push({ tipo: "h", y: PI / v, txt: nombreEsp([t, v]), c: C.blue }, { tipo: "h", y: -PI / v, c: C.blue });
			}
		} else if (t === "ts") {
			gs.push({ tipo: "c", r: Math.exp(-PI / Math.ceil(v / sys.T - 1e-9)), txt: nombreEsp([t, v]) });
		} else {
			const ang = PI / Math.round(v / sys.T);
			gs.push({ tipo: "rayo", ang, txt: nombreEsp([t, v]), c: C.blue }, { tipo: "rayo", ang: -ang, c: C.blue });
		}
	}
	return gs;
}

const extPlano = (id) => (id === "vc" ? { x: 95, y: 30 } : id === "pc" ? { x: 70, y: 48 } : 1.3);

function explorador(root) {
	const { controls, view } = layout(root);
	const cache = new Map();
	let geo = null;
	const pk = panelK(controls, {
		titulo: "Sistema", plantas: PLANTAS, idInicial: root.dataset.sistema || "vc", etiqueta: "Ganancia K_F",
		rango: (pl) => RANGO[pl.id], inicial: (pl) => (soluciones(SIS[pl.id]).find((s) => s.sol.length)?.sol[0].K ?? 1),
		atajos: (pl) => soluciones(SIS[pl.id]).flatMap((s) => s.sol.map((o) => [`${nombreEsp(s.esp)}${o.tipo === "negativo" ? " (polo negativo)" : ""}: K = ${fmt(o.K, 3)}`, o.K])),
		onChange: update
	});
	const zoom = casilla(controls, "Ampliar la zona cercana a z = 1 (sistemas discretos)", true, () => update());
	el("p", "wg-note", controls, "<b>Pulsa sobre el LDR</b> para colocar el polo de lazo cerrado en ese punto: se calcula la ganancia K_F que lo produce. Las rectas rojas discontinuas marcan los tiempos de establecimiento pedidos; las azules, los tiempos de pico.");
	const tabla = el("div", "wg-res", controls);
	const res = el("div", "wg-res", controls);
	const cp = canvas(view, 340);
	const cr = canvas(view, 250);

	const datos = (sys) => {
		if (!cache.has(sys.id)) {
			const Kmax = RANGO[sys.id].max;
			const ent = [];
			for (let i = 0; i <= 320; i++) {
				const K = Math.max(1e-6, Kmax * Math.pow(i / 320, 3));
				for (const z of polosLazo(sys.num, sys.den, K)) {
					ent.push({ K, z });
				}
			}
			cache.set(sys.id, { ent, pts: ent.map((o) => o.z), sol: soluciones(sys), lim: gananciaLimite(sys) });
		}
		return cache.get(sys.id);
	};

	cp.addEventListener("click", (ev) => {
		if (!geo) {
			return;
		}
		const sys = SIS[pk.planta().id];
		const r = cp.getBoundingClientRect();
		const px = ev.clientX - r.left;
		const py = ev.clientY - r.top;
		let mejor = null;
		let dm = Infinity;
		for (const o of datos(sys).ent) {
			const d = (geo.X(o.z[0]) - px) ** 2 + (geo.Y(o.z[1]) - py) ** 2;
			if (d < dm) {
				dm = d;
				mejor = o;
			}
		}
		if (mejor) {
			pk.K = Math.min(RANGO[sys.id].max, Math.max(RANGO[sys.id].min, mejor.K));
			update();
		}
	});

	function update() {
		const sys = SIS[pk.planta().id];
		const K = pk.K;
		const dt = datos(sys);
		const m = metricas(sys, K);
		const marcas = dt.sol.flatMap((s) => s.sol.flatMap((o) => polosLazo(sys.num, sys.den, o.K).filter((z) => z[1] >= -1e-9).map((z) => ({ x: z[0], y: z[1], c: C.green }))));
		geo = drawPlane(cp, sys.dominio, m.polos, extPlano(sys.id), {
			rastro: dt.pts, abiertos: roots(sys.den), ceros: sys.num.length > 1 ? roots(sys.num) : [], guias: guiasDe(sys), marcas, polos: { c: C.orange, lw: 3 },
			vista: sys.dominio === "z" && zoom.value ? { x: 0.85, y: 0, R: sys.id === "pd" ? 0.2 : 0.3 } : undefined
		});
		const K0 = K * sys.ganEst;
		const cinf = sys.tipo === 0 ? K0 / (1 + K0) : 1;
		const tend = m.estable && m.ts ? Math.min(3, Math.max(0.05, m.ts * 2.6)) : 0.1;
		const rr = respuestaLazo(sys, K, tend);
		plotRespuesta(cr, rr.t, rr.y, m.estable, { step: rr.step, nombre: "c(t)", final: cinf, banda: true, vlines: m.estable && m.ts ? [{ x: m.ts, c: C.green, label: "tₛ" }] : [] });

		const clase = !m.estable ? "No procede" : m.alterna ? "Polo negativo: respuesta que alterna de signo en cada muestra" : m.complejos ? "Subamortiguada (par complejo)" : "Sobreamortiguada o crítica (polos reales)";
		rows(res, [
			["Polos de lazo cerrado", m.polos.map((z) => (Math.abs(z[1]) < 1e-9 ? sg(z[0], 3) : `${sg(z[0], 3)} ${z[1] < 0 ? "−" : "+"} j${fmt(Math.abs(z[1]), 3)}`)).join(" ; ")],
			["¿Estable?", m.estable ? "Sí" : `No (límite K_F = ${fmt(dt.lim, 2)})`],
			["Rango de estabilidad", isFinite(dt.lim) ? `0 < K_F < ${fmt(dt.lim, 2)}` : "todo K_F > 0 (nunca se vuelve inestable)"],
			["Tipo de respuesta", clase],
			["Tiempo de establecimiento tₛ", m.ts ? `${fmt(m.ts * 1000, 1)} ms` : "No procede"],
			["Tiempo de pico tₚ", m.tp ? `${fmt(m.tp * 1000, 1)} ms` : "No existe (polos reales)"],
			["Máximo sobreimpulso Mₚ", m.Mp != null ? f2(m.Mp) + " %" : "0 % (sin oscilación)"],
			["Error en RP ante escalón", m.estable ? f2(m.errorRP) + " %" : "No procede"]
		]);
		tabla.textContent = "";
		const t = el("div", "", tabla);
		t.innerHTML = "<b>Tabla de la práctica (ganancia calculada)</b><br>" + dt.sol.map((s) => `${nombreEsp(s.esp)}: ${s.sol.length ? s.sol.map((o) => "K_F = " + fmt(o.K, 3) + (o.tipo === "negativo" ? " (polo en z negativo)" : o.tipo === "complejo" && s.esp[0] === "ts" ? " (par complejo)" : "")).join(" · ") : "<b>---</b> (no existe)"}`).join("<br>");
	}

	update();
	return update;
}

// ======================================================================
// Reglas de construccion
// ======================================================================
function reglas(root) {
	const { controls, view } = layout(root);
	const p1 = slider(controls, "Polo p₁", -3, 0, 0.1, 0, update);
	const p2 = slider(controls, "Polo p₂", -12, -0.5, 0.5, -4, update);
	const c3 = casilla(controls, "Tercer polo", true, update);
	const p3 = slider(controls, "Polo p₃", -25, -1, 0.5, -12, update);
	const cz = casilla(controls, "Un cero", false, update);
	const z1 = slider(controls, "Cero z₁", -25, -0.5, 0.5, -8, update);
	const sK = slider(controls, "Ganancia K (para ver los polos)", 0.1, 1600, 0.1, 10, update);
	const atajos = el("div", "wg-row", controls);
	[["0, −5, −15 (la del tema)", [0, -5, true, -15, false]], ["Dos polos: 0 y −10", [0, -10, false, -12, false]], ["Con un cero: 0, −4, −12 y cero −8", [0, -4, true, -12, true]]].forEach(([t, v]) => {
		const b = el("button", "wg-opt", atajos);
		b.textContent = t;
		b.addEventListener("click", () => {
			p1.value = v[0]; p2.value = v[1]; c3.value = v[2]; p3.value = v[3]; cz.value = v[4];
			update();
		});
	});
	el("p", "wg-note", controls, "Las <b>asíntotas</b> (rectas discontinuas azules) parten del centroide y marcan hacia dónde se van los polos cuando K crece; el tramo grueso es la parte del eje real que pertenece al LDR; los puntos son los de ruptura (verde) y el cruce con el eje imaginario (rojo).");
	const res = el("div", "wg-res", controls);
	const cp = canvas(view, 360);

	function update() {
		p3.el.hidden = !c3.value;
		z1.el.hidden = !cz.value;
		const polos = [p1.value, p2.value].concat(c3.value ? [p3.value] : []);
		const ceros = cz.value ? [z1.value] : [];
		const r = reglasLDR(polos, ceros);
		const todos = polos.concat(ceros);
		const xmin = Math.min(...todos, r.centroide ?? 0, ...r.rupturas.map((q) => q.s)) * 1.25 - 2;
		const kMax = Math.max(...r.rupturas.map((q) => q.K), r.cruce ? r.cruce.K : 0, 20) * 1.8;
		const pts = [];
		for (let i = 0; i <= 300; i++) {
			pts.push(...polosLazo(r.num, r.den, Math.max(1e-6, kMax * Math.pow(i / 300, 3))));
		}
		const imax = Math.max(4, ...pts.map((z) => Math.abs(z[1])));
		const poloK = polosLazo(r.num, r.den, sK.value);
		const marcas = r.rupturas.map((q) => ({ x: q.s, y: 0, c: C.green, txt: `K = ${fmt(q.K, 2)}` }));
		if (r.cruce) {
			marcas.push({ x: 0, y: r.cruce.w, c: C.red, txt: `K = ${fmt(r.cruce.K, 1)}` }, { x: 0, y: -r.cruce.w, c: C.red });
		}
		const g = drawPlane(cp, "s", poloK, { x: Math.abs(xmin), y: Math.min(imax * 1.15, 60) }, { rastro: pts, abiertos: polos.map((x) => [x, 0]), ceros: ceros.map((x) => [x, 0]), marcas, polos: { c: C.orange, lw: 3 } });
		const ctx = cp.getContext("2d");
		// tramos del eje real que pertenecen al LDR
		ctx.strokeStyle = C.main;
		ctx.lineWidth = 5;
		ctx.globalAlpha = 0.5;
		for (const [lo, hi] of r.tramos) {
			ctx.beginPath();
			ctx.moveTo(Math.max(8, g.X(isFinite(lo) ? lo : -1e4)), g.Y(0));
			ctx.lineTo(g.X(hi), g.Y(0));
			ctx.stroke();
		}
		ctx.globalAlpha = 1;
		// asintotas
		if (r.nAs > 0) {
			ctx.setLineDash([6, 4]);
			ctx.strokeStyle = C.blue;
			ctx.lineWidth = 1.4;
			for (const a of r.angulos) {
				const L = 400;
				ctx.beginPath();
				ctx.moveTo(g.X(r.centroide), g.Y(0));
				ctx.lineTo(g.X(r.centroide + L * Math.cos(a * PI / 180)), g.Y(L * Math.sin(a * PI / 180)));
				ctx.stroke();
			}
			ctx.setLineDash([]);
			ctx.fillStyle = C.blue;
			ctx.beginPath();
			ctx.arc(g.X(r.centroide), g.Y(0), 4, 0, 2 * PI);
			ctx.fill();
		}
		const tr = r.tramos.map(([lo, hi]) => `[${isFinite(lo) ? fmt(lo, 1) : "−∞"}, ${fmt(hi, 1)}]`).join(" y ");
		rows(res, [
			["Polos n y ceros m", `${r.n} y ${r.m}`],
			["Ramas que van a infinito (n − m)", r.nAs > 0 ? String(r.nAs) : "ninguna"],
			["Centroide de las asíntotas", r.nAs > 0 ? `σₐ = (Σpolos − Σceros)/(n−m) = ${fmt(r.centroide, 3)}` : "—"],
			["Ángulos de las asíntotas", r.nAs > 0 ? r.angulos.map((a) => fmt(a, 0) + "°").join(", ") : "—"],
			["Tramos del eje real en el LDR", tr || "ninguno"],
			["Puntos de ruptura", r.rupturas.length ? r.rupturas.map((q) => `s = ${fmt(q.s, 3)} (K = ${fmt(q.K, 2)})`).join(" ; ") : "no hay"],
			["Cruce con el eje imaginario", r.cruce ? `K = ${fmt(r.cruce.K, 2)}, ω = ${fmt(r.cruce.w, 3)} rad/s` : "no cruza (estable para todo K > 0)"],
			["Polos para K = " + fmt(sK.value, 1), poloK.map((z) => (Math.abs(z[1]) < 1e-9 ? sg(z[0], 2) : `${sg(z[0], 2)} ± j${fmt(Math.abs(z[1]), 2)}`)).filter((_, i, a) => a.indexOf(_) === i).join(" ; ")]
		]);
	}

	update();
	return update;
}

// ======================================================================
// De la especificacion a la region del plano
// ======================================================================
function espec(root) {
	const { controls, view } = layout(root);
	const dom = select(controls, "Plano", [["s", "Continuo: plano s"], ["z", "Discreto: plano z"]], "s", update);
	const ts = slider(controls, "Tiempo de establecimiento tₛ (s)", 0.05, 1.5, 0.005, 0.6, update);
	const tp = slider(controls, "Tiempo de pico tₚ (s)", 0.05, 1.5, 0.005, 0.3, update);
	const T = slider(controls, "Periodo de muestreo T (ms)", 5, 100, 5, 50, update);
	el("p", "wg-note", controls, "Con L(0,05) ≈ −π: en continuo, tₛ = π/σ fija una <b>recta vertical</b> y tₚ = π/ω dos <b>rectas horizontales</b>. En discreto, kₛ = tₛ/T da una <b>circunferencia</b> |z| = e<sup>−π/kₛ</sup> y kₚ = tₚ/T un <b>rayo</b> de ángulo π/kₚ (en radianes).");
	const res = el("div", "wg-res", controls);
	const cp = canvas(view, 340);

	function update() {
		const z = dom.value === "z";
		T.el.hidden = !z;
		const t = T.value / 1000;
		const guias = [];
		let filas;
		if (!z) {
			const sig = PI / ts.value;
			const w = PI / tp.value;
			guias.push({ tipo: "v", x: -sig, txt: `tₛ = ${fmt(ts.value * 1000, 0)} ms` });
			guias.push({ tipo: "h", y: w, txt: `tₚ = ${fmt(tp.value * 1000, 0)} ms`, c: C.blue }, { tipo: "h", y: -w, c: C.blue });
			filas = [["σ = π/tₛ", `${fmt(sig, 2)} s⁻¹ → polo en Re = −${fmt(sig, 2)}`], ["ω = π/tₚ", `${fmt(w, 2)} rad/s → polo en Im = ±${fmt(w, 2)}`], ["Mₚ si el par es −σ ± jω", `${fmt(100 * Math.exp(-PI * sig / w), 1)} %`]];
			drawPlane(cp, "s", [], { x: Math.max(sig * 1.6, 8), y: Math.max(w * 1.3, 6) }, { guias });
		} else {
			const ks = Math.ceil(ts.value / t - 1e-9);
			const kp = Math.round(tp.value / t);
			const r = Math.exp(-PI / ks);
			const ang = PI / kp;
			guias.push({ tipo: "c", r, txt: `|z| = ${fmt(r, 4)}` });
			guias.push({ tipo: "rayo", ang, txt: `tₚ = ${fmt(tp.value * 1000, 0)} ms`, c: C.blue }, { tipo: "rayo", ang: -ang, c: C.blue });
			filas = [["kₛ = ⌈tₛ/T⌉", `${ks} muestras`], ["|p| = e^(−π/kₛ)", fmt(r, 4)], ["kₚ = tₚ/T", `${kp} muestras`], ["Ángulo = π/kₚ", `${fmt(ang * 180 / PI, 2)}° (${fmt(ang, 4)} rad)`]];
			drawPlane(cp, "z", [], 1.3, { guias });
		}
		rows(res, filas);
	}

	update();
	return update;
}

export const P5_WIDGETS = {
	"p5-ldr-practica": explorador,
	"p5-ldr-reglas": reglas,
	"p5-espec": espec
};
