// Widgets de los ejercicios evaluables de los temas 3 y 4. Cada uno se configura con data-cfg (JSON) en la página.
//   ev34-ldr        lugar de las raíces discreto con deslizador de ganancia K y respuesta al escalón
//   ev34-pi         lazo discreto con regulador PI o PID (Tustin) y sus especificaciones
//   ev34-truxal     diseño directo de Truxal con kₛ y convenio de retardo ajustables
//   ev34-comprobar  comprobación numérica de los resultados del alumno
import { C, el, slider, select, casilla, canvas, layout, plot, drawPlane, rows, roots, conv, padd, simDisc, measure, f2 } from "../../lib/core.js";
import { rastroLDR } from "../../lib/ldr.js";
import { truxal, ecuacionDiferencias, textoPoli, coefPID, recorta } from "../../lib/t4.js";

const c4 = (x) => String(+x.toFixed(4)).replace(".", ",");
const c3 = (x) => String(+x.toFixed(3)).replace(".", ",");
const cx = (p) => (Math.abs(p[1]) < 1e-6 ? c3(p[0]) : `${c3(p[0])} ± ${c3(Math.abs(p[1]))}j`);
const polosTxt = (L) => L.filter((p) => p[1] > -1e-6).map(cx).join(" · ");
const aviso = (t) => `<b class='wg-warn'>${t}</b>`;
const modulo = (p) => Math.hypot(p[0], p[1]);
const cfgDe = (root) => JSON.parse(root.dataset.cfg);

function botones(parent, lista, accion) {
	const fila = el("div", "wg-row", parent);
	for (const [txt, valor] of lista) {
		const b = el("button", "wg-opt", fila);
		b.textContent = txt;
		b.addEventListener("click", () => accion(valor));
	}
}

// Clasifica la respuesta de un lazo discreto estable a partir de sus polos.
function tipoRespuesta(polos) {
	const complejos = polos.some((p) => Math.abs(p[1]) > 1e-6);
	if (complejos) {
		return "subamortiguada";
	}
	const re = polos.map((p) => p[0]).sort((a, b) => a - b);
	const doble = re.some((v, i) => i > 0 && Math.abs(v - re[i - 1]) < 0.02);
	if (re.some((v) => v < -1e-6)) {
		return "con alternancia de signo";
	}
	return doble ? "críticamente amortiguada (raíz doble)" : "sobreamortiguada";
}

// ---------------------------------------------------------------- Lugar de las raíces con ganancia K
// cfg: { num, den (CA = K·num/den), numM (numerador de M por unidad de K), Kmax, K0, R, atajos: [[texto, K]], objetivo }
function ldrK(root) {
	const cfg = cfgDe(root);
	const { controls, view } = layout(root);
	const lo = cfg.Kmax / 4000;
	const sk = slider(controls, "Ganancia K del regulador", lo, cfg.Kmax, lo, cfg.K0 ?? 1, update);
	if (cfg.atajos) {
		botones(controls, cfg.atajos, (K) => {
			sk.value = K;
			update();
		});
	}
	const res = el("div", "wg-res", controls);
	const cz = canvas(view, 300);
	const cr = canvas(view, 220);
	const rastro = rastroLDR(cfg.num, cfg.den, cfg.Kmax);
	const abiertos = roots(cfg.den);
	const ceros = cfg.num.length > 1 ? roots(cfg.num) : [];
	function update() {
		const K = sk.value;
		const den = padd(cfg.den, cfg.num.map((v) => v * K));
		const polos = roots(recorta(den));
		const estable = polos.every((p) => modulo(p) < 1 - 1e-9);
		drawPlane(cz, "z", polos, cfg.R || 1.5, { rastro, abiertos, ceros });
		const N = cfg.N || 60;
		const y = simDisc(cfg.numM.map((v) => v * K), den, N);
		const k = y.map((_, i) => i);
		plot(cr, [{ x: k, y: y.map((v) => (estable ? v : Math.max(-3, Math.min(3, v)))), c: estable ? C.main : C.red, step: true, name: "c[k]" }], {
			x1: N - 1, y0: estable ? Math.min(0, ...y) : -3, y1: estable ? Math.max(1.3, Math.max(...y) * 1.1) : 3, xl: "k"
		});
		const lista = [
			["K", c4(K)],
			["Polos de lazo cerrado", polosTxt(polos)],
			["Módulo máximo", c4(Math.max(...polos.map(modulo)))],
			["Estabilidad", estable ? "estable" : Math.max(...polos.map(modulo)) < 1 + 1e-6 ? aviso("en el límite (algún polo con |z| = 1)") : aviso("inestable (algún polo con |z| > 1)")]
		];
		if (estable) {
			const m = measure(k, y);
			lista.push(["Tipo de respuesta", tipoRespuesta(polos)], ["Valor final c(∞)", c4(y[N - 1])], ["Mₚ medido", f2(m.mp * 100) + " %"], ["kₛ medido (banda del 5 %)", m.ts + " muestras"]);
		}
		rows(res, lista);
	}
	update();
	return update;
}

// ---------------------------------------------------------------- Lazo con PI o PID discreto
// cfg: { num, den (BG), T, accion: "PI"|"PID", Kp0, Ti0, Td0, rangoKp, rangoTi, rangoTd, tend, objetivo: { ts, Mp }, zr: [re, im],
//        referencia (dibuja la respuesta de la planta sola), atajos: [[texto, { Kp, Ti, Td }]] }
function lazoPI(root) {
	const cfg = cfgDe(root);
	const pid = cfg.accion === "PID";
	const { controls, view } = layout(root);
	const kp = slider(controls, "Kp", cfg.rangoKp[0], cfg.rangoKp[1], cfg.rangoKp[2], cfg.Kp0, update);
	const ti = slider(controls, "Tᵢ [s]", cfg.rangoTi[0], cfg.rangoTi[1], cfg.rangoTi[2], cfg.Ti0, update);
	const td = pid ? slider(controls, "T_d [s]", cfg.rangoTd[0], cfg.rangoTd[1], cfg.rangoTd[2], cfg.Td0 ?? 0, update) : null;
	if (cfg.atajos) {
		botones(controls, cfg.atajos, (v) => {
			kp.value = v.Kp;
			ti.value = v.Ti;
			if (td) {
				td.value = v.Td ?? 0;
			}
			update();
		});
	}
	const res = el("div", "wg-res", controls);
	const cr = canvas(view, 260);
	const cz = canvas(view, 280);
	const T = cfg.T;
	function update() {
		const q = coefPID(kp.value, ti.value, td ? td.value : 0, T, true, pid);
		const NF = pid ? [q.q0, q.q1, q.q2] : [q.q0, q.q1];
		const DF = pid ? [1, -1, 0] : [1, -1];
		const cl = padd(conv(DF, cfg.den), conv(NF, cfg.num));
		const polos = roots(recorta(cl));
		const estable = polos.every((p) => modulo(p) < 1 - 1e-9);
		const N = Math.max(10, Math.round(cfg.tend / T));
		const y = simDisc(conv(NF, cfg.num), cl, N);
		const t = y.map((_, k) => k * T);
		const series = [{ x: t, y: y.map((v) => (estable ? v : Math.max(-3, Math.min(3, v)))), c: estable ? C.main : C.red, step: true, name: "c[k] con regulador" }];
		if (cfg.referencia) {
			series.push({ x: t, y: simDisc(cfg.num, cfg.den, N), c: C.orange, step: true, name: "planta sola" });
		}
		const ts = cfg.objetivo ? cfg.objetivo.ts : null;
		plot(cr, series, {
			x1: t[N - 1], y0: estable ? Math.min(0, ...y) : -3, y1: estable ? Math.max(1.4, Math.max(...y) * 1.1) : 3,
			hlines: [{ y: 1, c: C.mut }, ...(ts ? [{ y: 1.05, c: C.grid }, { y: 0.95, c: C.grid }] : [])],
			vlines: ts ? [{ x: ts, c: C.green, label: "tₛ pedido" }] : []
		});
		const marcas = cfg.zr ? [{ x: cfg.zr[0], y: cfg.zr[1], c: C.green, txt: "z_r" }, { x: cfg.zr[0], y: -cfg.zr[1], c: C.green }] : [];
		drawPlane(cz, "z", polos, 1.3, { abiertos: roots(cfg.den).concat([[1, 0]]), ceros: roots(recorta(NF)).filter((p) => modulo(p) < 3), marcas, vista: cfg.vista });
		const lista = [
			["q₀ · q₁" + (pid ? " · q₂" : ""), [q.q0, q.q1, ...(pid ? [q.q2] : [])].map(c4).join(" · ")],
			["Polos de lazo cerrado", polosTxt(polos)],
			["Estabilidad", estable ? "estable" : aviso("inestable")]
		];
		if (!pid) {
			lista.splice(1, 0, ["F(z) = K(z − c)/(z − 1)", `K = ${c4(q.q0)}, c = ${c4(-q.q1 / q.q0)}`]);
		}
		if (estable) {
			const m = measure(t, y);
			lista.push(["Valor final c(∞)", c4(y[N - 1])], ["Mₚ medido", f2(m.mp * 100) + " %"], ["tₛ medido (banda del 5 %)", f2(m.ts) + " s"]);
			if (cfg.objetivo) {
				const okTs = m.ts <= cfg.objetivo.ts * 1.02;
				const okMp = m.mp <= cfg.objetivo.Mp + 0.005;
				lista.push(["Pedido: tₛ ≤ " + cfg.objetivo.ts + " s, Mₚ ≤ " + Math.round(cfg.objetivo.Mp * 100) + " %", `${okTs ? "tₛ cumple" : aviso("tₛ no cumple")} · ${okMp ? "Mₚ cumple" : aviso("Mₚ no cumple")}`]);
			}
		}
		rows(res, lista);
	}
	update();
	return update;
}

// ---------------------------------------------------------------- Truxal con kₛ y convenio de retardo
// cfg: { num, den (BG), T, ks0, erp }
function truxalEv(root) {
	const cfg = cfgDe(root);
	const { controls, view } = layout(root);
	const ks = slider(controls, "kₛ pedido (muestras = tₛ/T)", 10, 60, 1, cfg.ks0, update);
	const conv1 = select(controls, "Convenio", [["descuenta", "Descontar el retardo añadido: k′ₛ = kₛ − r"], ["sin", "No descontarlo: k′ₛ = kₛ"]], "descuenta", update);
	const auto = casilla(controls, "Añadir al modelo los retardos necesarios", true, update);
	const res = el("div", "wg-res", controls);
	const cr = canvas(view, 260);
	const ca = canvas(view, 190);
	function update() {
		const base = truxal({ num: cfg.num, den: cfg.den }, { tipo: "1", ks: ks.value, erp: cfg.erp, H: 1, auto: auto.value });
		const r = base.r;
		const espec = { tipo: "1", ks: ks.value + (conv1.value === "sin" ? r : 0), erp: cfg.erp, H: 1, auto: auto.value };
		const s = truxal({ num: cfg.num, den: cfg.den }, espec);
		const lista = [["Retardo de la planta (grado D − grado N)", String(s.g)], ["Retardos añadidos al modelo, r", String(s.r)]];
		if (s.error) {
			rows(res, [...lista, ["Resultado", aviso(s.error)]]);
			return;
		}
		lista.push(["k′ₛ utilizado", String(s.ks1)], ["Polo del modelo p = e^(−π/k′ₛ)", c4(s.p)], ["D_M(z)", textoPoli(s.DM)], ["K_M = M(1)·D_M(1)", c4(s.KM)], ["F(z)", `(${textoPoli(s.NF)}) / (${textoPoli(s.DF)})`]);
		if (!s.causal) {
			rows(res, [...lista, ["Causalidad", aviso("grado(D_F) < grado(N_F): regulador no realizable")]]);
			[cr, ca].forEach((c) => plot(c, [], { x1: 10, y0: 0, y1: 1 }));
			return;
		}
		const N = 80;
		const y = simDisc(s.numC, s.cl, N);
		const u = simDisc(s.numA, s.cl, N);
		const k = y.map((_, i) => i);
		const m = measure(k, y);
		lista.push(["Ecuación en diferencias", ecuacionDiferencias(s.NF, s.DF)], ["c(∞) medido", c4(y[N - 1])], ["kₛ medido (banda del 5 %)", `${m.ts} muestras (${f2(m.ts * cfg.T)} s)`]);
		rows(res, lista);
		plot(cr, [{ x: k, y, c: C.main, step: true, name: "c[k]" }], { x1: N - 1, y0: 0, y1: Math.max(1.2, Math.max(...y) * 1.1), xl: "k", hlines: [{ y: 1, c: C.mut }, { y: 0.95, c: C.grid }], vlines: [{ x: ks.value, c: C.green, label: "kₛ pedido" }] });
		plot(ca, [{ x: k, y: u, c: C.orange, step: true, name: "a[k]" }], { x1: N - 1, y0: Math.min(0, ...u) * 1.1, y1: Math.max(...u) * 1.1 + 0.01, xl: "k" });
	}
	update();
	return update;
}

// ---------------------------------------------------------------- Comprobación de resultados
// cfg: { items: [{ etq, valor, tol (relativa, 0,02 por defecto), unidad }] }
function comprobar(root) {
	const cfg = cfgDe(root);
	root.classList.add("wg");
	const caja = el("div", "wg-controls", root);
	el("p", "", caja, "Introduzca sus resultados (con punto o coma decimal) y compruébelos antes de consultar la solución.");
	const campos = cfg.items.map((it) => {
		const lab = el("label", "wg-label", caja, `${it.etq}${it.unidad ? " [" + it.unidad + "]" : ""}`);
		const inp = el("input", "wg-num", lab);
		inp.type = "text";
		inp.inputMode = "decimal";
		const marca = el("span", "", lab);
		marca.style.marginLeft = "0.5rem";
		return { it, inp, marca };
	});
	const b = el("button", "wg-opt", caja);
	b.textContent = "Comprobar";
	b.style.width = "auto";
	b.addEventListener("click", () => {
		for (const { it, inp, marca } of campos) {
			const txt = inp.value.trim().replace(",", ".");
			if (txt === "") {
				marca.textContent = "";
				continue;
			}
			const x = parseFloat(txt);
			const tol = it.tol ?? 0.02;
			const ok = isFinite(x) && Math.abs(x - it.valor) <= tol * Math.max(Math.abs(it.valor), 1e-3);
			marca.textContent = ok ? "Correcto" : "No coincide: revise el planteamiento";
			marca.style.color = ok ? C.green : C.red;
		}
	});
	return () => {};
}

export const EV34_WIDGETS = {
	"ev34-ldr": ldrK,
	"ev34-pi": lazoPI,
	"ev34-truxal": truxalEv,
	"ev34-comprobar": comprobar
};
