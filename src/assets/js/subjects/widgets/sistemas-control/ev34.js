// Widgets de los ejercicios evaluables de los temas 3 y 4. Cada uno se configura con data-cfg (JSON) en la página.
//   ev34-ldr        lugar de las raíces discreto con deslizador de ganancia K y respuesta al escalón
//   ev34-pi         lazo discreto con regulador PI o PID (Tustin) y sus especificaciones
//   ev34-truxal     diseño directo de Truxal con kₛ y convenio de retardo ajustables
//   ev34-comprobar  comprobación numérica de los resultados del alumno
import { C, el, slider, select, casilla, canvas, layout, plot, drawPlane, rows, roots, conv, padd, simDisc, measure, f2 } from "../../lib/core.js";
import { setup } from "../../lib/dibujo.js";
import { rastroLDR } from "../../lib/ldr.js";
import { truxal, ecuacionDiferencias, textoPoli, coefPID, recorta } from "../../lib/t4.js";

const c4 = (x) => String(+x.toFixed(4)).replace(".", ",");
const c3 = (x) => String(+x.toFixed(3)).replace(".", ",");
const cx = (p) => (Math.abs(p[1]) < 1e-6 ? c3(p[0]) : `${c3(p[0])} ± ${c3(Math.abs(p[1]))}j`);
const polosTxt = (L) => L.filter((p) => p[1] > -1e-6).map(cx).join(" · ");
const bueno_ = (t) => `<b style='color:${C.green}'>${t}</b>`;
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


// ---------------------------------------------------------------- Masa, muelle y amortiguador (planta 4/s² con regulador P, D o PD)
// Planta G = 4/s² = 1/(m s²) con m = 1/4. P: muelle k = Kp. D: amortiguador c = Kd. PD: muelle k = Kp y amortiguador c = Kp·Td.
// cfg: { modo0: "P"|"D"|"PD", Kp0, Td0, Kd0 }
function masaMuelle(root) {
	const cfg = cfgDe(root);
	const M = 0.25;
	const { controls, view } = layout(root);
	const modo = select(controls, "Regulador", [["P", "P: solo muelle"], ["D", "D: solo amortiguador"], ["PD", "PD: muelle y amortiguador"]], cfg.modo0 || "P", () => {
		reinicia();
		muestra();
	});
	const skp = slider(controls, "Kp (rigidez del muelle k = Kp)", 0.2, 10, 0.05, cfg.Kp0 ?? 2.25, cambio);
	const std = slider(controls, "Td [s] (amortiguamiento c = Kp·Td)", 0, 1, 0.01, cfg.Td0 ?? 0.33, cambio);
	const skd = slider(controls, "Kd (amortiguamiento c = Kd)", 0.1, 3, 0.05, cfg.Kd0 ?? 1.5, cambio);
	const fila = el("div", "wg-row", controls);
	const bR = el("button", "wg-opt", fila);
	bR.textContent = "Reiniciar (nuevo escalón de referencia)";
	const bP = el("button", "wg-opt", fila);
	bP.textContent = "Pausa";
	const res = el("div", "wg-res", controls);
	const cs = canvas(view, 150);
	const cr = canvas(view, 210);
	const cz = canvas(view, 230);
	const W = 12;
	let est, tr, pausa = false, visible = true, cuenta = 0, reposo = false, quieto = 0;
	function reinicia() {
		est = { t: 0, x: 0, v: 0 };
		tr = { t: [0], x: [0] };
		reposo = false;
		quieto = 0;
	}
	function cambio() {
		reposo = false;
		quieto = 0;
		informa();
	}
	function parametros() {
		const m = modo.value;
		return {
			m,
			k: m === "D" ? 0 : skp.value,
			c: m === "P" ? 0 : m === "D" ? skd.value : skp.value * std.value
		};
	}
	function muestra() {
		skp.el.style.display = modo.value === "D" ? "none" : "";
		std.el.style.display = modo.value === "PD" ? "" : "none";
		skd.el.style.display = modo.value === "D" ? "" : "none";
		informa();
	}
	function polos() {
		const { k, c } = parametros();
		const a = c / M, b = k / M;
		const d = a * a - 4 * b;
		if (d < 0) {
			return [[-a / 2, Math.sqrt(-d) / 2], [-a / 2, -Math.sqrt(-d) / 2]];
		}
		return [[(-a + Math.sqrt(d)) / 2, 0], [(-a - Math.sqrt(d)) / 2, 0]];
	}
	function informa() {
		const { m, k, c } = parametros();
		const p = polos();
		const lista = [["Masa equivalente (G = 4/s²)", "m = 0,25"], ["Muelle k · amortiguador c", `${c3(k)} · ${c3(c)}`]];
		if (m === "D") {
			lista.push(["Polos de lazo cerrado", `0 (sin cancelar) · ${c3(p[1][0])}`], ["Comportamiento", aviso("frena la masa, pero no la lleva a la referencia")]);
		} else {
			const wn = Math.sqrt(k / M);
			const z = c === 0 ? 0 : c / (2 * Math.sqrt(k * M));
			lista.push(["Polos de lazo cerrado", polosTxt(p)], ["ωₙ = 2√Kp [rad/s]", c3(wn)], ["Amortiguamiento ζ", c3(z)]);
			let txt;
			if (c === 0) {
				txt = aviso("oscilación permanente: polos sobre el eje imaginario");
			} else if (z < 0.999) {
				txt = `subamortiguado; tₛ ≈ 3/${c3(-p[0][0])} = ${c3(3 / -p[0][0])} s`;
			} else if (z <= 1.001) {
				txt = `críticamente amortiguado; tₛ ≈ ${c3(4.74 / wn)} s`;
			} else {
				txt = `sobreamortiguado; tₛ ≈ ${c3(3 / -p[0][0])} s (polo lento ${c3(p[0][0])})`;
			}
			lista.push(["Comportamiento", txt]);
		}
		if (reposo) {
			lista.push(["Estado", bueno_(m === "D" ? `en reposo en x = ${c3(est.x)} (no llega a la referencia)` : `en reposo en x = ${c3(est.x)} (animación detenida)`)]);
		}
		rows(res, lista);
		dibuja();
	}
	function paso(dt) {
		const { m, k, c } = parametros();
		const n = Math.max(1, Math.ceil(dt / (1 / 600)));
		const h = dt / n;
		for (let i = 0; i < n; i++) {
			const F = (m === "D" ? 0 : k * (1 - est.x)) - c * est.v;
			est.v += (F / M) * h;
			est.x += est.v * h;
			est.t += h;
		}
		if (est.t > W) {
			tr = { t: [], x: [] };
			est.t = 0;
		}
		tr.t.push(est.t);
		tr.x.push(est.x);
		const { m: modoAct } = parametros();
		if (Math.abs(est.v) < 0.004 && (modoAct === "D" || Math.abs(1 - est.x) < 0.004)) {
			quieto += dt;
			if (quieto > 0.6) {
				reposo = true;
				informa();
			}
		} else {
			quieto = 0;
		}
	}
	function escena() {
		const { g, w, h } = setup(cs);
		const { m, k, c } = parametros();
		const ux = (w - 140) / 2.6;
		const px = (x) => 70 + ux * (x + 0.2);
		const suelo = h - 30, pared = 22, mw = 46, mh = 50;
		g.strokeStyle = C.mut; g.fillStyle = C.mut; g.lineWidth = 2;
		g.beginPath(); g.moveTo(10, suelo); g.lineTo(w - 10, suelo); g.stroke();
		g.fillStyle = C.grid; g.fillRect(8, suelo - 74, 14, 74);
		g.strokeStyle = C.mut; g.strokeRect(8, suelo - 74, 14, 74);
		// referencia (posición de equilibrio) y origen
		g.setLineDash([5, 4]); g.strokeStyle = C.green; g.lineWidth = 1.5;
		g.beginPath(); g.moveTo(px(1), suelo - 92); g.lineTo(px(1), suelo); g.stroke(); g.setLineDash([]);
		g.fillStyle = C.green; g.font = "11px sans-serif"; g.fillText("referencia r = 1", px(1) - 38, suelo - 96);
		g.fillStyle = C.mut; g.fillText("x = 0", px(0) - 12, suelo + 16);
		const xm = px(est.x), izq = xm - mw / 2;
		// muelle (si hay acción P)
		const yS = suelo - mh / 2 - 8;
		if (m !== "D") {
			g.strokeStyle = C.blue; g.lineWidth = 1.5 + Math.min(3, k * 0.25);
			g.beginPath(); g.moveTo(pared, yS);
			const L = izq - pared, a = Math.min(10, L / 6), n = 12, base = 10;
			g.lineTo(pared + base, yS);
			const tramo = Math.max(1, L - 2 * base) / n;
			for (let i = 0; i < n; i++) {
				g.lineTo(pared + base + tramo * (i + 0.5), yS + (i % 2 ? a : -a));
			}
			g.lineTo(izq - base, yS); g.lineTo(izq, yS); g.stroke();
		}
		// amortiguador (si hay acción D)
		if (c > 0) {
			const yA = suelo - mh / 2 + 14;
			const grosor = 5 + Math.min(14, c * 5);
			g.strokeStyle = C.orange; g.fillStyle = "rgba(230,126,34,0.25)"; g.lineWidth = 2;
			const cil = pared + (izq - pared) * 0.5;
			g.fillRect(pared, yA - grosor / 2, cil - pared, grosor);
			g.strokeRect(pared, yA - grosor / 2, cil - pared, grosor);
			g.beginPath(); g.moveTo(cil, yA); g.lineTo(izq, yA); g.stroke();
			g.beginPath(); g.moveTo(cil - 3, yA - grosor / 2 + 2); g.lineTo(cil - 3, yA + grosor / 2 - 2); g.stroke();
		}
		// masa
		g.fillStyle = C.main; g.strokeStyle = C.fg; g.lineWidth = 1.5;
		g.fillRect(izq, suelo - mh, mw, mh); g.strokeRect(izq, suelo - mh, mw, mh);
		g.fillStyle = "#fff"; g.font = "bold 12px sans-serif"; g.fillText("m", xm - 4, suelo - mh / 2 + 4);
		g.lineWidth = 1;
	}
	function grafica() {
		plot(cr, [{ x: tr.t, y: tr.x, c: C.main, name: "posición x(t)" }], { x1: W, y0: -0.5, y1: 2.5, hlines: [{ y: 1, c: C.green }] });
	}
	function plano() {
		const p = parametros().m === "D" ? [[0, 0], [-4 * skd.value, 0]] : polos();
		drawPlane(cz, "s", p, { x: 14, y: 8 }, {});
	}
	function dibuja() {
		escena();
		grafica();
		plano();
	}
	let previo = performance.now();
	function bucle(ahora) {
		const dt = Math.min(0.05, (ahora - previo) / 1000);
		previo = ahora;
		if (visible && !pausa && !reposo && root.isConnected) {
			paso(dt);
			cuenta++;
			escena();
			if (cuenta % 3 === 0) {
				grafica();
			}
		}
		requestAnimationFrame(bucle);
	}
	bR.addEventListener("click", () => {
		reinicia();
		dibuja();
	});
	bP.addEventListener("click", () => {
		pausa = !pausa;
		bP.textContent = pausa ? "Continuar" : "Pausa";
	});
	if ("IntersectionObserver" in window) {
		new IntersectionObserver((es) => {
			visible = es[es.length - 1].isIntersecting;
			previo = performance.now();
		}).observe(root);
	}
	reinicia();
	muestra();
	requestAnimationFrame(bucle);
	return dibuja;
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
	"ev34-comprobar": comprobar,
	"ev34-masa": masaMuelle
};
