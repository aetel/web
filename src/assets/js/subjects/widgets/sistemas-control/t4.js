// Tema 4: diseño directo (Truxal) y regulación PID. Toda la numérica está en lib/t4.js.
import { C, el, slider, select, casilla, canvas, layout, plot, drawPlane, rows, codeBox, roots, conv, padd, simulate, simDisc, measure, f2 } from "../../lib/core.js";
import { crearSistema } from "../../lib/ldr.js";
import { rastroLDR } from "../../lib/ldr.js";
import { truxal, ecuacionDiferencias, textoPoli, potencia, coefPID, pidContinuo, sintonia, lazoCerrado, lazoSaturado, grado, recorta } from "../../lib/t4.js";

const c4 = (x) => String(+x.toFixed(4)).replace(".", ",");
const c3 = (x) => String(+x.toFixed(3)).replace(".", ",");
const cx = (p) => (Math.abs(p[1]) < 1e-6 ? c3(p[0]) : `${c3(p[0])} ± ${c3(Math.abs(p[1]))}j`);
const polosTxt = (L) => L.filter((p) => p[1] > -1e-6).map(cx).join(" · ");
const aviso = (t) => `<b class='wg-warn'>${t}</b>`;

// ---------------------------------------------------------------- Truxal
function truxalW(root) {
	const { controls, view } = layout(root);
	const a = slider(controls, "Polo de la planta a", -0.9, 0.95, 0.01, 0.6, update);
	const b = slider(controls, "Ganancia b de la planta", 0.05, 3, 0.05, 0.5, update);
	const d = slider(controls, "Retardos extra de la planta (z⁻ᵈ)", 0, 3, 1, 2, update);
	const zc = casilla(controls, "La planta tiene un cero (z − c₀)", false, update);
	const c0 = slider(controls, "Cero c₀", -0.9, 0.9, 0.05, 0.3, update);
	const tipo = select(controls, "Dinámica deseada", [["1", "1.er orden (sobreamortiguada)"], ["2", "2.º orden (subamortiguada)"]], "2", update);
	const ks = slider(controls, "kₛ (muestras de establecimiento)", 2, 40, 1, 8, update);
	const kp = slider(controls, "kₚ (muestra del pico)", 2, 14, 1, 5, update);
	const Mp = slider(controls, "Sobreimpulso Mₚ (%)", 5, 60, 1, 25, update);
	const erp = select(controls, "Error en RP ante escalón", [["0", "0 %"], ["0.1", "10 %"], ["0.2", "20 %"], ["0.33", "33 %"]], "0.2", update);
	const H = slider(controls, "Realimentación H (constante)", 0.25, 2, 0.05, 1, update);
	const T = slider(controls, "Periodo T [s] (solo para el eje)", 0.01, 1, 0.01, 0.1, update);
	const auto = casilla(controls, "Añadir retardos al modelo automáticamente", true, update);
	const res = el("div", "wg-res", controls);
	const cr = canvas(view, 260);
	const ca = canvas(view, 200);
	const cz = canvas(view, 260);
	function update() {
		ks.el.style.display = tipo.value === "1" ? "" : "none";
		kp.el.style.display = Mp.el.style.display = tipo.value === "2" ? "" : "none";
		c0.el.style.display = zc.value ? "" : "none";
		const NG = zc.value ? [b.value, -b.value * c0.value] : [b.value];
		const DG = conv(potencia(d.value), [1, -a.value]);
		const r = truxal({ num: NG, den: DG }, { tipo: tipo.value, ks: ks.value, kp: kp.value, Mp: Mp.value / 100, erp: +erp.value, H: H.value, auto: auto.value });
		const lista = [["Orden relativo de la planta", String(r.g) + " (D_G − N_G)"], ["Retardos añadidos al modelo", String(r.r)]];
		if (zc.value && Math.abs(c0.value) >= 1) {
			lista.push(["Aviso", aviso("el cero está fuera del círculo unidad: no se puede cancelar")]);
		}
		if (Math.abs(a.value) >= 1) {
			lista.push(["Aviso", aviso("la planta es inestable: Truxal exige cancelar su polo")]);
		}
		if (r.error) {
			rows(res, [...lista, ["Resultado", aviso(r.error)]]);
			[cr, ca, cz].forEach((c) => plot(c, [], { x1: 10, y0: 0, y1: 1 }));
			return;
		}
		lista.push(
			[r.p ? (tipo.value === "1" ? "Polo del modelo p" : "|p|") : "", c4(r.p)],
			["D_M(z)", textoPoli(r.DM)],
			["M(1) · D_M(1) = K_M", c4(r.KM)],
			["F(z) = N_F/D_F", `(${textoPoli(r.NF)}) / (${textoPoli(r.DF)})`]
		);
		if (!r.causal) {
			rows(res, [...lista, ["Causalidad", aviso("grado(D_F) < grado(N_F): regulador anticausal, no realizable")]]);
			[cr, ca].forEach((c) => plot(c, [], { x1: 10, y0: 0, y1: 1 }));
			drawPlane(cz, "z", roots(r.DM), 1.3, {});
			return;
		}
		const N = 70;
		const y = simDisc(r.numC, r.cl, N);
		const u = simDisc(r.numA, r.cl, N);
		const k = y.map((_, i) => i);
		const yf = y[N - 1];
		const m = measure(k, y);
		const kpico = y.findIndex((v) => v >= Math.max(...y) - 1e-6);
		lista.push(
			["Integrador en F", r.integrador ? "sí (error nulo)" : "no"],
			["Ecuación en diferencias", ecuacionDiferencias(r.NF, r.DF)],
			["c(∞) medido", c4(yf) + (Math.abs(yf - r.M1) < 1e-3 ? "" : " ⚠")],
			["Mₚ medido", f2(m.mp * 100) + " %"],
			["k del primer máximo", String(kpico)],
			["kₛ medido (banda 5 %)", `${m.ts} muestras (${f2(m.ts * T.value)} s)`]
		);
		rows(res, lista);
		plot(cr, [{ x: k, y, c: C.main, step: true, name: "c[k]" }], { x1: N - 1, y0: 0, y1: Math.max(1.2, Math.max(...y) * 1.15), xl: "k", hlines: [{ y: yf, c: C.mut }] });
		plot(ca, [{ x: k, y: u, c: C.orange, step: true, name: "a[k] (acción de control)" }], { x1: N - 1, y0: Math.min(0, ...u) * 1.1, y1: Math.max(...u) * 1.15 + 0.01, xl: "k" });
		drawPlane(cz, "z", roots(r.DM), 1.3, { abiertos: roots(DG), ceros: zc.value ? [[c0.value, 0]] : [] });
	}
	update();
	return update;
}

// ---------------------------------------------------------------- PID continuo: efecto de P, I y D
const PLANTAS_PID = [
	{ id: "p1", txt: "Orden 1: 2/(0,5s + 1)", num: [2], den: [0.5, 1] },
	{ id: "p2", txt: "Orden 2: 3/((s + 1)(0,5s + 1))", num: [3], den: conv([1, 1], [0.5, 1]) },
	{ id: "p3", txt: "Orden 3: 2/(s + 1)³", num: [2], den: conv(conv([1, 1], [1, 1]), [1, 1]) },
	{ id: "pi", txt: "Con integrador: 1/(s(s + 1))", num: [1], den: [1, 1, 0] }
];

function pidAcciones(root) {
	const { controls, view } = layout(root);
	const sel = select(controls, "Planta G(s)", PLANTAS_PID.map((p) => [p.id, p.txt]), "p2", update);
	const Kp = slider(controls, "Kp (acción proporcional)", 0.1, 20, 0.1, 1.5, update);
	const I = casilla(controls, "Acción integral", false, update);
	const Ti = slider(controls, "Tiempo integral Tᵢ [s]", 0.1, 10, 0.1, 2, update);
	const D = casilla(controls, "Acción derivativa", false, update);
	const Td = slider(controls, "Tiempo derivativo T_d [s]", 0.05, 3, 0.05, 0.4, update);
	const pert = casilla(controls, "Perturbación constante en la entrada de la planta (a mitad de la gráfica)", false, update);
	const tend = slider(controls, "Duración [s]", 2, 40, 1, 12, update);
	const botones = el("div", "wg-row", controls);
	for (const [t, i, dd] of [["Solo P", false, false], ["PI", true, false], ["PD", false, true], ["PID", true, true]]) {
		const bt = el("button", "wg-opt", botones);
		bt.textContent = t;
		bt.addEventListener("click", () => {
			I.value = i;
			D.value = dd;
			update();
		});
	}
	const res = el("div", "wg-res", controls);
	el("p", "wg-note", controls, "El término D se filtra con un polo rápido (N = 20), como se hace en la práctica; sin filtro la derivada ideal no es realizable.");
	const cr = canvas(view, 270);
	const ca = canvas(view, 190);
	const cp = canvas(view, 240);
	function update() {
		Ti.el.style.display = I.value ? "" : "none";
		Td.el.style.display = D.value ? "" : "none";
		const pl = PLANTAS_PID.find((p) => p.id === sel.value);
		const F = pidContinuo(Kp.value, Ti.value, Td.value, I.value, D.value);
		const den = padd(conv(F.den, pl.den), conv(F.num, pl.num));
		const T = tend.value;
		const dt = T / 3000;
		const rr = simulate(conv(F.num, pl.num), den, () => 1, T, dt);
		const polos = roots(recorta(den));
		const estable = polos.every((p) => p[0] < -1e-9);
		let y = rr.y;
		if (pert.value) {
			const td = T / 2;
			const dd = simulate(conv(pl.num, F.den), den, (t) => (t >= td ? 0.3 : 0), T, dt);
			y = y.map((v, i) => v + dd.y[i]);
		}
		const au = simulate(conv(F.num, pl.den), den, () => 1, T, dt);
		const cota = estable ? null : 3;
		const clip = (v) => (cota ? Math.max(-cota, Math.min(cota, v)) : v);
		plot(cr, [{ x: rr.t, y: y.map(clip), c: estable ? C.main : C.red, name: "c(t)" }], {
			x1: T, y0: cota ? -cota : Math.min(0, ...y), y1: cota || Math.max(1.4, Math.max(...y) * 1.1), hlines: [{ y: 1, c: C.mut }, { y: 1.05, c: "rgba(192,57,43,0.4)" }, { y: 0.95, c: "rgba(192,57,43,0.4)" }],
			vlines: pert.value ? [{ x: T / 2, c: C.orange, label: "perturbación" }] : []
		});
		const aa = au.y.map((v) => Math.max(-30, Math.min(30, v)));
		plot(ca, [{ x: au.t, y: aa, c: C.orange, name: "a(t) (acción de control, al escalón)" }], { x1: T, y0: Math.min(0, ...aa) * 1.1, y1: Math.max(...aa) * 1.1 + 0.01 });
		const ext = { x: Math.max(4, ...polos.map((p) => Math.abs(p[0])) ) * 1.15, y: Math.max(2, ...polos.map((p) => Math.abs(p[1]))) * 1.3 };
		drawPlane(cp, "s", polos, ext, { ceros: roots(recorta(conv(F.num, pl.num))).length ? roots(recorta(conv(F.num, pl.num))) : [], abiertos: roots(recorta(conv(F.den, pl.den))) });
		const m = estable ? measure(rr.t, rr.y) : null;
		const lista = [["Estable", estable ? "sí" : aviso("no")], ["Polos de lazo cerrado", polosTxt(polos)]];
		if (m) {
			const yf = rr.y[rr.y.length - 1];
			lista.push(["c(∞) ante escalón unitario", f2(yf)], ["Error en RP", f2((1 - yf) * 100) + " %"], ["Mₚ", f2(m.mp * 100) + " %"], ["tₛ (5 %)", f2(m.ts) + " s"]);
		}
		rows(res, lista);
	}
	update();
	return update;
}

// ---------------------------------------------------------------- PID discreto: q0, q1, q2 y código
function pidDiscreto(root) {
	const { controls, view } = layout(root);
	const sel = select(controls, "Planta", [["vd", "Velocidad: 2/(0,3s + 1)"], ["pd", "Posición: 2/(s(0,3s + 1))"]], "vd", update);
	const T = slider(controls, "Periodo de muestreo T [s]", 0.02, 0.2, 0.01, 0.06, update);
	const Kp = slider(controls, "Kp", 0.05, 5, 0.05, 0.8, update);
	const I = casilla(controls, "Acción integral (Tustin)", true, update);
	const Ti = slider(controls, "Tᵢ [s]", 0.05, 5, 0.05, 0.4, update);
	const D = casilla(controls, "Acción derivativa", false, update);
	const Td = slider(controls, "T_d [s]", 0.01, 0.5, 0.01, 0.06, update);
	const res = el("div", "wg-res", controls);
	const code = codeBox(controls);
	const cr = canvas(view, 270);
	const ca = canvas(view, 190);
	const cz = canvas(view, 260);
	function update() {
		Ti.el.style.display = I.value ? "" : "none";
		Td.el.style.display = D.value ? "" : "none";
		const sys = crearSistema(sel.value, { KG: 2, tau: 0.3, T: T.value });
		const q = coefPID(Kp.value, Ti.value, Td.value, T.value, I.value, D.value);
		const NF = [q.q0, q.q1, q.q2];
		const DF = [1, -1, 0];
		const cl = padd(conv(DF, sys.den), conv(NF, sys.num));
		const polos = roots(recorta(cl));
		const estable = polos.every((p) => Math.hypot(p[0], p[1]) < 1 - 1e-9);
		const N = Math.round(Math.max(2, 3 / T.value));
		const y = simDisc(conv(NF, sys.num), cl, N);
		const u = simDisc(conv(NF, sys.den), cl, N);
		const t = y.map((_, k) => k * T.value);
		plot(cr, [{ x: t, y: y.map((v) => (estable ? v : Math.max(-3, Math.min(3, v)))), c: estable ? C.main : C.red, step: true, name: "c[k]" }], { x1: t[N - 1], y0: estable ? Math.min(0, ...y) : -3, y1: estable ? Math.max(1.4, Math.max(...y) * 1.1) : 3, hlines: [{ y: 1, c: C.mut }] });
		plot(ca, [{ x: t, y: u, c: C.orange, step: true, name: "a[k]" }], { x1: t[N - 1], y0: Math.min(0, ...u) * 1.1, y1: Math.max(...u) * 1.1 + 0.01 });
		const zer = q.q0 !== 0 ? roots(recorta(NF)) : [];
		drawPlane(cz, "z", polos, 1.3, { ceros: zer.filter((p) => Math.hypot(...p) < 5), abiertos: [[1, 0], [0, 0]] });
		const m = estable ? measure(t, y) : null;
		rows(res, [
			["q₀", c4(q.q0)], ["q₁", c4(q.q1)], ["q₂", c4(q.q2)],
			["Ceros de F(z)", zer.length ? polosTxt(zer) : "ninguno"],
			["Polos de F(z)", "z = 1 (integrador) y z = 0; si q₂ = 0 el de z = 0 se cancela con un cero, y en P y PD también el de z = 1"],
			["Estable", estable ? "sí" : aviso("no")],
			...(m ? [["Mₚ", f2(m.mp * 100) + " %"], ["tₛ (5 %)", f2(m.ts) + " s"]] : [])
		]);
		code.text = [
			"ak1 = 0; ek1 = 0; ek2 = 0;",
			`q0 = ${c4(q.q0)}; q1 = ${c4(q.q1)}; q2 = ${c4(q.q2)};`,
			"",
			"/* Cada T */",
			"{",
			"\trk = generar_consigna();",
			"\tvk = leer_ADC();",
			"\tek = rk - vk;",
			"\tak = ak1 + q0*ek + q1*ek1 + q2*ek2;",
			"\tescribir_DAC(ak);",
			"\tek2 = ek1; ek1 = ek; ak1 = ak;",
			"}"
		].join("\n");
	}
	update();
	return update;
}

// ---------------------------------------------------------------- Sintonía por colocación de polos (LDR)
const PLANTAS_SINT = {
	s1: { dom: "s", txt: "Continuo, 1.er orden: 3/(0,4s + 1)", num: [7.5], den: [1, 2.5], ctrls: ["P", "PI"], ts: 0.3, Tosc: 0.8 },
	s2: { dom: "s", txt: "Continuo, con integrador: 10/(s(s + 2))", num: [10], den: [1, 2, 0], ctrls: ["P", "PD"], ts: 1, Tosc: 1.5 },
	z1: { dom: "z", txt: "Discreto, 1.er orden: BG(z) = b/(z − a) (planta 2/(0,3s+1), T = 60 ms)", ctrls: ["P", "PI"], ts: 1.2, Tosc: 0.9, T: 0.06 },
	z2: { dom: "z", txt: "Discreto, con integrador (planta 2/(s(0,3s+1)), T = 60 ms)", ctrls: ["P", "PD"], ts: 1.2, Tosc: 0.9, T: 0.06 }
};

function pidSintonia(root) {
	const { controls, view } = layout(root);
	const sel = select(controls, "Planta", Object.entries(PLANTAS_SINT).map(([k, p]) => [k, p.txt]), "z1", cambia);
	const reg = select(controls, "Regulador", [["P", "P"], ["PI", "PI"], ["PD", "PD"]], "PI", update);
	const ts = slider(controls, "Tiempo de establecimiento tₛ [s]", 0.1, 3, 0.05, 1.2, update);
	const osc = casilla(controls, "Pedir oscilación (periodo)", true, update);
	const to = slider(controls, "Periodo de oscilación [s]", 0.2, 4, 0.05, 0.9, update);
	const man = casilla(controls, "Colocar el cero a mano", false, update);
	const cm = slider(controls, "Posición del cero", -0.9, 0.95, 0.01, 0.5, update);
	const res = el("div", "wg-res", controls);
	el("p", "wg-note", controls, "Punto rojo: polo dominante pedido. Si el LDR no pasa por él (regulador P, o cero mal colocado) las ramas se quedan lejos. Cuadrados: polos de lazo cerrado reales para la K calculada.");
	const cp = canvas(view, 320);
	const cr = canvas(view, 240);
	function planta() {
		const p = PLANTAS_SINT[sel.value];
		if (p.dom === "s") {
			return { ...p, T: 0 };
		}
		const s = crearSistema(sel.value === "z1" ? "vd" : "pd", { KG: 2, tau: 0.3, T: p.T });
		return { ...p, num: s.num, den: s.den };
	}
	function cambia() {
		const p = PLANTAS_SINT[sel.value];
		ts.value = p.ts;
		to.value = p.Tosc;
		if (!p.ctrls.includes(reg.value)) {
			reg.value = p.ctrls[1];
		}
		update();
	}
	function update() {
		const p = planta();
		[...reg.el.options].forEach((o) => { o.disabled = !p.ctrls.includes(o.value); });
		if (!p.ctrls.includes(reg.value)) {
			reg.value = p.ctrls[1];
		}
		to.el.style.display = osc.value ? "" : "none";
		cm.el.style.display = man.value && reg.value !== "P" ? "" : "none";
		const s = sintonia({ num: p.num, den: p.den }, p.dom, reg.value, { ts: ts.value, Tosc: osc.value ? to.value : 0, T: p.T, c: man.value && reg.value !== "P" ? cm.value : undefined });
		const lista = [["Polo dominante pedido", p.dom === "s" ? `${c3(s.zr[0])} ± ${c3(s.zr[1])}j` : `${c4(s.zr[0])} ± ${c4(s.zr[1])}j  (|p| = ${c4(s.mod)}, ∠ = ${c3(s.fase || 0)} rad)`]];
		if (s.error) {
			rows(res, [...lista, ["Resultado", aviso(s.error)]]);
			drawPlane(cp, p.dom, [], p.dom === "s" ? { x: 12, y: 6 } : 1.3, { marcas: [{ x: s.zr[0], y: s.zr[1], c: C.red, txt: "zr" }] });
			plot(cr, [], { x1: 1, y0: 0, y1: 1 });
			return;
		}
		if (s.fi !== undefined) {
			lista.push(["Ángulo que debe aportar el cero", f2(s.fi * 180 / Math.PI) + "°"]);
		}
		if (s.c !== undefined && s.c !== null) {
			lista.push(["Cero del regulador c", c4(s.c)]);
		}
		lista.push(["Ganancia K (condición del módulo)", c4(s.K)], ["¿El LDR pasa por zr?", s.pasa ? "sí" : aviso("no (residuo " + f2(s.residuo * 180 / Math.PI) + "°)")]);
		if (s.Kp !== undefined) {
			lista.push(["K_p", c4(s.Kp)]);
		}
		if (s.Ti !== undefined) {
			lista.push(["Tᵢ", c4(s.Ti) + " s"]);
		}
		if (s.Td !== undefined) {
			lista.push(["T_d", c4(s.Td) + " s"]);
		}
		const tend = Math.max(2 * ts.value + 0.5, 1);
		const lc = lazoCerrado({ num: p.num, den: p.den }, s.reg, p.dom, p.T, tend);
		lista.push(["Polos de lazo cerrado", polosTxt(lc.polos)], ["Estable", lc.estable ? "sí" : aviso("no")]);
		if (lc.estable) {
			const m = measure(lc.t, lc.y);
			const yf = lc.y[lc.y.length - 1];
			lista.push(["Respuesta real: c(∞)", f2(yf)], ["Mₚ medido", f2(m.mp * 100) + " %"], ["tₛ medido", f2(m.ts) + " s"]);
		}
		rows(res, lista);
		// LDR del regulador elegido: CA = K·reg·planta
		const numCA = conv(reg.value === "P" ? [1] : [1, -(s.c ?? 0)], p.num);
		const denCA = conv(reg.value === "PI" ? (p.dom === "s" ? [1, 0] : [1, -1]) : reg.value === "PD" && p.dom === "z" ? [1, 0] : [1], p.den);
		const Kmax = s.K * 6;
		const rastro = rastroLDR(numCA, denCA, Kmax, 220);
		const ext = p.dom === "s" ? { x: Math.max(6, s.sigma * 1.6), y: Math.max(4, (s.w || 1) * 1.6) } : 1.3;
		const marcas = [{ x: s.zr[0], y: s.zr[1], c: C.red, txt: "zr" }];
		const cerosPl = [].concat(roots(recorta(p.num).length > 1 ? recorta(p.num) : [1]).filter(() => recorta(p.num).length > 1));
		if (s.c !== undefined && s.c !== null) {
			cerosPl.push([s.c, 0]);
		}
		drawPlane(cp, p.dom, lc.polos, ext, { rastro, abiertos: roots(denCA), ceros: cerosPl, marcas, guias: p.dom === "z" ? [{ tipo: "c", r: s.mod, c: C.green, txt: "|p| (tₛ)" }] : [{ tipo: "v", x: -s.sigma, c: C.green, txt: "tₛ" }] });
		plot(cr, [{ x: lc.t, y: lc.y.map((v) => Math.max(-3, Math.min(3, v))), c: lc.estable ? C.main : C.red, step: p.dom === "z", name: "c" }], { x1: lc.t[lc.t.length - 1], y0: 0, y1: Math.max(1.3, Math.max(...lc.y) * 1.1), hlines: [{ y: 1, c: C.mut }, { y: 1.05, c: "rgba(192,57,43,0.4)" }, { y: 0.95, c: "rgba(192,57,43,0.4)" }], vlines: [{ x: ts.value, c: C.green, label: "tₛ pedido" }] });
	}
	cambia();
	return update;
}

// ---------------------------------------------------------------- Saturación y windup
function pidWindup(root) {
	const { controls, view } = layout(root);
	const modo = select(controls, "Estrategia", [["nada", "Sin antiwindup"], ["limitaI", "Limitar el término integral"], ["condicional", "Integración condicional (parar I si hay saturación)"]], "nada", update);
	const Kp = slider(controls, "Kp", 0.2, 5, 0.1, 1.2, update);
	const Ti = slider(controls, "Tᵢ [s]", 0.2, 5, 0.1, 1, update);
	const um = slider(controls, "Límite del actuador ±U [V]", 1, 10, 0.5, 5, update);
	const R1 = slider(controls, "Consigna inicial r₁ [V]", 1, 15, 0.5, 8, update);
	const R2 = slider(controls, "Consigna final r₂ [V]", 0, 15, 0.5, 2, update);
	const res = el("div", "wg-res", controls);
	el("p", "wg-note", controls, "Planta de 1.er orden con ganancia estática 1: para mantener r necesita una acción a = r. Con r₁ > U el actuador no llega y el error se mantiene: la integral crece sin control.");
	const cr = canvas(view, 250);
	const ca = canvas(view, 220);
	function update() {
		const T = 0.1;
		const N = 400;
		const aa = 0.95;
		const s = lazoSaturado({ a: aa, b: 1 - aa, Kp: Kp.value, Ti: Ti.value, T, umax: um.value, modo: modo.value, ref: (k) => (k < 150 ? R1.value : R2.value), N });
		const t = s.y.map((_, k) => k * T);
		const top = Math.max(R1.value, R2.value, ...s.y) * 1.15;
		plot(cr, [{ x: t, y: s.r, c: C.mut, name: "consigna r", step: true }, { x: t, y: s.y, c: C.main, name: "salida c" }], { x1: t[N - 1], y0: 0, y1: top });
		const cota = Math.max(um.value * 1.6, ...s.I.map(Math.abs).map((v) => Math.min(v, 60)));
		plot(ca, [
			{ x: t, y: s.u, c: C.orange, name: "acción aplicada (saturada)", step: true },
			{ x: t, y: s.I.map((v) => Math.max(-cota, Math.min(cota, v))), c: C.red, name: "término integral" }
		], { x1: t[N - 1], y0: Math.min(0, ...s.I) * 1.1 - 0.5, y1: cota * 1.05, hlines: [{ y: um.value, c: C.mut }, { y: -um.value, c: C.mut }], vlines: [{ x: 15, c: C.green, label: "cambio de consigna" }] });
		const alcanzo = s.y.findIndex((v, k) => k >= 150 && Math.abs(v - R2.value) < 0.05 * Math.max(R2.value, 1));
		rows(res, [
			["Máximo del término integral", f2(Math.max(...s.I)) + " V"],
			["Sale de la saturación tras el cambio", alcanzo < 0 ? aviso("no llega a r₂ en la gráfica") : f2((alcanzo - 150) * T) + " s"],
			["Exceso máximo sobre r₂ tras el cambio", f2(Math.max(0, Math.max(...s.y.slice(150)) - R2.value)) + " V"]
		]);
	}
	update();
	return update;
}

export const T4_WIDGETS = {
	"truxal": truxalW,
	"pid-acciones": pidAcciones,
	"pid-discreto": pidDiscreto,
	"pid-sintonia": pidSintonia,
	"pid-windup": pidWindup
};
