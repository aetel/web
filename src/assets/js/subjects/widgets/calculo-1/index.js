// Herramientas de Calculo I: Taylor, campo de direcciones de EDO, sumas parciales de Fourier y criterios de series.
import { el, slider, select, layout, canvas, rows, plot, setup, C, fmt, sg } from "../../lib/core.js";

const PI = Math.PI;
const linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
const num = (x, d = 4) => (isFinite(x) ? fmt(x, d) : "–");

// ======================= Taylor / Maclaurin =======================
// coef(k): coeficiente de x^k en el desarrollo de Maclaurin.
const fact = (k) => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
const binom = (a, k) => { let r = 1; for (let i = 0; i < k; i++) r *= (a - i) / (i + 1); return r; };
const TAYLOR = {
	exp: { txt: "e^x", f: Math.exp, coef: (k) => 1 / fact(k), dom: [-Infinity, Infinity], y: [-2, 10], radio: "∞ (converge en todo ℝ)" },
	sen: { txt: "sen x", f: Math.sin, coef: (k) => (k % 2 ? ((k - 1) / 2 % 2 ? -1 : 1) / fact(k) : 0), dom: [-Infinity, Infinity], y: [-3, 3], radio: "∞ (converge en todo ℝ)" },
	cos: { txt: "cos x", f: Math.cos, coef: (k) => (k % 2 ? 0 : (k / 2 % 2 ? -1 : 1) / fact(k)), dom: [-Infinity, Infinity], y: [-3, 3], radio: "∞ (converge en todo ℝ)" },
	ln: { txt: "ln(1+x)", f: (x) => Math.log(1 + x), coef: (k) => (k === 0 ? 0 : (k % 2 ? 1 : -1) / k), dom: [-1, Infinity], y: [-4, 3], radio: "1 (converge en (−1, 1])" },
	geo: { txt: "1/(1−x)", f: (x) => 1 / (1 - x), coef: () => 1, dom: [-Infinity, 1], y: [-6, 6], radio: "1 (converge en (−1, 1))" },
	atan: { txt: "arctg x", f: Math.atan, coef: (k) => (k % 2 ? ((k - 1) / 2 % 2 ? -1 : 1) / k : 0), dom: [-Infinity, Infinity], y: [-3, 3], radio: "1 (converge en [−1, 1])" },
	raiz: { txt: "√(1+x)", f: (x) => Math.sqrt(1 + x), coef: (k) => binom(0.5, k), dom: [-1, Infinity], y: [-1, 4], radio: "1 (converge en [−1, 1])" }
};

function taylorWidget(root) {
	const { controls, view } = layout(root);
	const fsel = select(controls, "Función", Object.entries(TAYLOR).map(([k, v]) => [k, v.txt]), "exp", draw);
	const gn = slider(controls, "Grado n del polinomio", 0, 15, 1, 3, draw);
	const xr = slider(controls, "Semiancho de la ventana", 1, 6, 0.5, 3, draw);
	const xp = slider(controls, "Punto x donde evaluar", -3, 3, 0.05, 0.5, draw);
	const cv = canvas(view, 320);
	const res = el("div", "wg-res", view);
	el("p", "wg-note", view, "Azul: la función. Naranja: el polinomio de Maclaurin de grado n. Fuera del radio de convergencia el polinomio se aleja de la función por mucho que subas n.");

	function draw() {
		const T = TAYLOR[fsel.value];
		const n = gn.value;
		const R = xr.value;
		const P = (x) => { let s = 0; for (let k = n; k >= 0; k--) s = s * x + T.coef(k); return s; };
		const lo = Math.max(-R, T.dom[0] + 1e-3), hi = Math.min(R, T.dom[1] - 1e-3);
		const xs = linspace(lo, hi, 400);
		const clip = (y) => Math.max(T.y[0] - 5, Math.min(T.y[1] + 5, y));
		plot(cv, [
			{ x: xs, y: xs.map((x) => clip(T.f(x))), c: C.blue, name: "f(x) = " + T.txt, lw: 2.5 },
			{ x: xs, y: xs.map((x) => clip(P(x))), c: C.orange, name: "P" + n + "(x)", lw: 2 }
		], { x0: -R, x1: R, y0: T.y[0], y1: T.y[1], xl: "x" });
		const x = Math.max(T.dom[0] + 1e-3, Math.min(T.dom[1] - 1e-3, xp.value));
		const fv = T.f(x), pv = P(x);
		rows(res, [
			["Radio de convergencia", T.radio],
			["f(x)", num(fv, 6)],
			["P" + n + "(x)", num(pv, 6)],
			["Error |f − Pn|", isFinite(fv) ? (Math.abs(fv - pv) < 1e-4 ? Math.abs(fv - pv).toExponential(2) : num(Math.abs(fv - pv), 6)) : "–"]
		]);
	}
	draw();
	return draw;
}

// ======================= Campo de direcciones de EDO =======================
const EDOS = {
	lineal: { txt: "y′ = x − y  (lineal)", F: (x, y) => x - y, sol: "y = x − 1 + C·e^(−x)", K: (x0, y0) => (y0 - x0 + 1) * Math.exp(x0), kn: "C" },
	logistica: { txt: "y′ = y(1 − y)  (separable)", F: (x, y) => y * (1 - y), sol: "y = 1 / (1 + C·e^(−x))  (y=0 e y=1 son soluciones constantes)", K: (x0, y0) => (y0 ? (1 / y0 - 1) * Math.exp(x0) : NaN), kn: "C" },
	circ: { txt: "y′ = −x / y  (separable)", F: (x, y) => -x / y, sol: "x² + y² = K  (circunferencias)", K: (x0, y0) => x0 * x0 + y0 * y0, kn: "K" },
	bernoulli: { txt: "y′ = x·y³ − 2x·y  (Bernoulli)", F: (x, y) => x * y ** 3 - 2 * x * y, sol: "y² = 2 / (1 + K·e^(2x²))  (y=0 también)", K: (x0, y0) => (y0 ? (2 / (y0 * y0) - 1) * Math.exp(-2 * x0 * x0) : NaN), kn: "K" },
	seno: { txt: "y′ + y = sen x  (lineal)", F: (x, y) => Math.sin(x) - y, sol: "y = (sen x − cos x)/2 + C·e^(−x)", K: (x0, y0) => (y0 - (Math.sin(x0) - Math.cos(x0)) / 2) * Math.exp(x0), kn: "C" }
};

function edoWidget(root) {
	const { controls, view } = layout(root);
	const sel = select(controls, "Ecuación", Object.entries(EDOS).map(([k, v]) => [k, v.txt]), "lineal", draw);
	const sx = slider(controls, "Condición inicial x₀", -4, 4, 0.1, 0, draw);
	const sy = slider(controls, "Condición inicial y₀", -4, 4, 0.1, 1, draw);
	const cv = canvas(view, 360);
	const res = el("div", "wg-res", view);
	el("p", "wg-note", view, "Cada segmento marca la pendiente y′ en ese punto. Haz clic en el gráfico (o usa los deslizadores) para elegir la condición inicial; la curva roja es la solución del problema de Cauchy, calculada con Runge-Kutta de orden 4.");
	const X0 = -4, X1 = 4, Y0 = -4, Y1 = 4;
	let geo = null;

	function rk4(F, x, y, h, N) {
		const pts = [[x, y]];
		for (let i = 0; i < N; i++) {
			const k1 = F(x, y), k2 = F(x + h / 2, y + h * k1 / 2), k3 = F(x + h / 2, y + h * k2 / 2), k4 = F(x + h, y + h * k3);
			const yn = y + h * (k1 + 2 * k2 + 2 * k3 + k4) / 6;
			x += h;
			if (!isFinite(yn) || Math.abs(yn) > 12 || x < X0 - 0.01 || x > X1 + 0.01) break;
			y = yn;
			pts.push([x, y]);
		}
		return pts;
	}

	function draw() {
		const E = EDOS[sel.value];
		const { g, w, h } = setup(cv);
		const m = { l: 34, r: 10, t: 10, b: 24 };
		const X = (x) => m.l + (x - X0) / (X1 - X0) * (w - m.l - m.r);
		const Y = (y) => h - m.b - (y - Y0) / (Y1 - Y0) * (h - m.t - m.b);
		geo = { m, w, h };
		g.font = "11px sans-serif";
		g.strokeStyle = C.grid; g.fillStyle = C.mut;
		for (let v = X0; v <= X1; v++) { g.beginPath(); g.moveTo(X(v), m.t); g.lineTo(X(v), h - m.b); g.stroke(); g.fillText(v, X(v) - 4, h - 8); }
		for (let v = Y0; v <= Y1; v++) { g.beginPath(); g.moveTo(m.l, Y(v)); g.lineTo(w - m.r, Y(v)); g.stroke(); g.fillText(v, 8, Y(v) + 4); }
		g.strokeStyle = C.mut; g.lineWidth = 1.2;
		g.beginPath(); g.moveTo(X(0), m.t); g.lineTo(X(0), h - m.b); g.moveTo(m.l, Y(0)); g.lineTo(w - m.r, Y(0)); g.stroke();
		// campo de direcciones
		g.strokeStyle = C.blue; g.lineWidth = 1.3;
		const dx = (X(1) - X(0)) * 0.5, step = 0.5;
		for (let x = X0; x <= X1 + 1e-9; x += step) {
			for (let y = Y0; y <= Y1 + 1e-9; y += step) {
				const s = E.F(x, y);
				if (!isFinite(s)) continue;
				const ang = Math.atan(s * (Y(0) - Y(1)) / (X(1) - X(0)));
				const L = dx * 0.5;
				g.beginPath();
				g.moveTo(X(x) - L * Math.cos(ang), Y(y) + L * Math.sin(ang));
				g.lineTo(X(x) + L * Math.cos(ang), Y(y) - L * Math.sin(ang));
				g.stroke();
			}
		}
		// solucion
		const x0 = sx.value, y0 = sy.value;
		const fwd = rk4(E.F, x0, y0, 0.01, 900);
		const bwd = rk4(E.F, x0, y0, -0.01, 900);
		g.strokeStyle = C.red; g.lineWidth = 2.6;
		g.save(); g.beginPath(); g.rect(m.l, m.t, w - m.l - m.r, h - m.t - m.b); g.clip();
		for (const pts of [fwd, bwd]) {
			g.beginPath();
			pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
			g.stroke();
		}
		g.restore();
		g.fillStyle = C.red; g.beginPath(); g.arc(X(x0), Y(y0), 4.5, 0, 2 * PI); g.fill();
		g.lineWidth = 1;
		const K = E.K(x0, y0);
		rows(res, [
			["Solución general", E.sol],
			["Punto inicial", `(${fmt(x0, 1)}, ${fmt(y0, 1)})`],
			["Constante ajustada " + E.kn, num(K, 4)]
		]);
	}
	cv.addEventListener("click", (e) => {
		if (!geo) return;
		const r = cv.getBoundingClientRect();
		const px = e.clientX - r.left, py = e.clientY - r.top;
		const x = X0 + (px - geo.m.l) / (geo.w - geo.m.l - geo.m.r) * (X1 - X0);
		const y = Y0 + (geo.h - geo.m.b - py) / (geo.h - geo.m.t - geo.m.b) * (Y1 - Y0);
		if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
		sx.value = Math.round(x * 10) / 10;
		sy.value = Math.round(y * 10) / 10;
		draw();
	});
	draw();
	return draw;
}

// ======================= Fourier: sumas parciales =======================
// Todas con T = 2π en (−π, π). f: valor en un punto de (−π, π); a0, an, bn: coeficientes.
const sgn = (n) => (n % 2 ? -1 : 1); // (−1)^n
const FOURIER = {
	cuadrada: { txt: "Onda cuadrada (0 en (−π,0), 1 en (0,π))", f: (x) => (x > 0 ? 1 : 0), salto: 0.5, a0: 0.5, a: () => 0, b: (n) => (1 - sgn(n)) / (n * PI) },
	sierra: { txt: "Diente de sierra f(x) = x", f: (x) => x, salto: 0, a0: 0, a: () => 0, b: (n) => 2 * -sgn(n) / n },
	triangulo: { txt: "Triángulo f(x) = |x|", f: (x) => Math.abs(x), a0: PI / 2, a: (n) => 2 * (sgn(n) - 1) / (PI * n * n), b: () => 0 },
	parabola: { txt: "Parábola f(x) = x²", f: (x) => x * x, a0: PI * PI / 3, a: (n) => 4 * sgn(n) / (n * n), b: () => 0 },
	examen: { txt: "Enero 2012: −x en (−π,0), 0 en (0,π)", f: (x) => (x < 0 ? -x : 0), a0: PI / 4, a: (n) => (sgn(n) - 1) / (PI * n * n), b: (n) => sgn(n) / n }
};

function fourierWidget(root) {
	const { controls, view } = layout(root);
	const sel = select(controls, "Función (periodo 2π)", Object.entries(FOURIER).map(([k, v]) => [k, v.txt]), "cuadrada", draw);
	const sn = slider(controls, "Armónicos N", 0, 40, 1, 5, draw);
	const sxp = slider(controls, "Punto x donde evaluar", -6.2, 6.2, 0.05, 1.57, draw);
	const cv = canvas(view, 320);
	const res = el("div", "wg-res", view);
	el("p", "wg-note", view, "Azul: la función periódica. Naranja: la suma parcial S_N. En los saltos aparece el fenómeno de Gibbs (un pico de en torno al 9 % del salto que no desaparece al subir N) y la serie converge a la media de los límites laterales.");

	function draw() {
		const F = FOURIER[sel.value];
		const N = sn.value;
		const per = (x) => { let t = ((x + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return t; };
		const f = (x) => F.f(per(x));
		const S = (x) => {
			let s = F.a0;
			for (let n = 1; n <= N; n++) s += F.a(n) * Math.cos(n * x) + F.b(n) * Math.sin(n * x);
			return s;
		};
		const xs = linspace(-2 * PI, 2 * PI, 900);
		const ys = xs.map(f);
		const lo = Math.min(...ys), hi = Math.max(...ys);
		const pad = (hi - lo) * 0.35 || 1;
		plot(cv, [
			{ x: xs, y: ys, c: C.blue, name: "f(x)", lw: 2.2 },
			{ x: xs, y: xs.map(S), c: C.orange, name: "S" + N + "(x)", lw: 2 }
		], { x0: -2 * PI, x1: 2 * PI, y0: lo - pad, y1: hi + pad, xl: "x", vlines: [{ x: -PI, c: C.grid }, { x: PI, c: C.grid }] });
		const x = sxp.value;
		// valor limite de la serie: media de los limites laterales (en saltos) o f(x)
		const e = 1e-7;
		const lim = (f(x + e) + f(x - e)) / 2;
		rows(res, [
			["S_N(x)", num(S(x), 5)],
			["Valor al que converge", num(lim, 5)],
			["Diferencia", num(Math.abs(S(x) - lim), 5)]
		]);
	}
	draw();
	return draw;
}

// ======================= Criterios de series numericas =======================
const LF = [0]; for (let i = 1; i <= 6000; i++) LF[i] = LF[i - 1] + Math.log(i); // ln(n!)
const SERIES = {
	"1/n^2": { txt: "Σ 1/n²", n0: 1, ln: (n) => -2 * Math.log(n), sg: () => 1, veredicto: "Armónica con α = 2 > 1: **converge**. D'Alembert y Cauchy dan 1 (no informan)." },
	"1/n": { txt: "Σ 1/n", n0: 1, ln: (n) => -Math.log(n), sg: () => 1, veredicto: "Armónica con α = 1: **diverge**, aunque aₙ → 0. Raabe da 1 (no informa)." },
	"1/sqrt n": { txt: "Σ 1/√n", n0: 1, ln: (n) => -0.5 * Math.log(n), sg: () => 1, veredicto: "Armónica con α = ½ ≤ 1: **diverge**. Raabe da ½ < 1." },
	"2^n/n!": { txt: "Σ 2ⁿ/n!", n0: 1, ln: (n) => n * Math.LN2 - LF[n], sg: () => 1, veredicto: "D'Alembert: aₙ₊₁/aₙ = 2/(n+1) → 0 < 1: **converge** (a e² − 1)." },
	"(2n+1)/(n^3+3)": { txt: "Σ (2n+1)/(n³+3)", n0: 1, ln: (n) => Math.log(2 * n + 1) - Math.log(n ** 3 + 3), sg: () => 1, veredicto: "D'Alembert da 1. Raabe da 2 > 1: **converge**. (Se comporta como 2/n².)" },
	"cauchy": { txt: "Σ ((n+1)/n)^(2n) / 3ⁿ", n0: 1, ln: (n) => 2 * n * Math.log((n + 1) / n) - n * Math.log(3), sg: () => 1, veredicto: "Cauchy: ⁿ√aₙ → 1/3 < 1: **converge**." },
	"geo": { txt: "Σ (3/4)ⁿ", n0: 0, ln: (n) => n * Math.log(0.75), sg: () => 1, veredicto: "Geométrica de razón ¾: **converge** a 1/(1 − ¾) = 4." },
	"leibniz": { txt: "Σ (−1)ⁿ/(2n+1)", n0: 0, ln: (n) => -Math.log(2 * n + 1), sg: (n) => (n % 2 ? -1 : 1), veredicto: "Alternada: aₙ → 0 y decrece, luego **converge** por Leibniz (a π/4). No es absolutamente convergente (|aₙ| ~ 1/2n)." },
	"no0": { txt: "Σ n/(n+1)", n0: 1, ln: (n) => Math.log(n / (n + 1)), sg: () => 1, veredicto: "aₙ → 1 ≠ 0: **diverge** (condición necesaria)." }
};

function seriesWidget(root) {
	const { controls, view } = layout(root);
	const sel = select(controls, "Serie", Object.entries(SERIES).map(([k, v]) => [k, v.txt]), "(2n+1)/(n^3+3)", draw);
	const sn = slider(controls, "Términos sumados N", 5, 200, 1, 60, draw);
	const cv = canvas(view, 300);
	const res = el("div", "wg-res", view);
	const nota = el("p", "wg-note", view);

	function draw() {
		const S = SERIES[sel.value];
		const a = (n) => S.sg(n) * Math.exp(S.ln(n));
		const N = sn.value;
		const ns = [], ss = []; let s = 0;
		for (let n = S.n0; n < S.n0 + N; n++) { s += a(n); ns.push(n); ss.push(s); }
		const lo = Math.min(...ss, 0), hi = Math.max(...ss, 0.1);
		const pad = (hi - lo) * 0.1 || 1;
		plot(cv, [{ x: ns, y: ss, c: C.blue, name: "suma parcial Sₙ", lw: 2.2 }], { x0: S.n0, x1: S.n0 + N - 1, y0: lo - pad, y1: hi + pad, xl: "n" });
		const filas = [["S_N", num(s, 5)]];
		for (const n of [10, 100, 1000]) {
			const r = Math.exp(S.ln(n + 1) - S.ln(n)) * S.sg(n + 1) * S.sg(n);
			const root = Math.exp(S.ln(n) / n);
			filas.push([`n = ${n}: aₙ₊₁/aₙ · ⁿ√|aₙ| · Raabe`, `${num(Math.abs(r), 4)} · ${num(root, 4)} · ${num(n * (1 - Math.abs(r)), 3)}`]);
		}
		rows(res, filas);
		nota.innerHTML = "<b>Veredicto:</b> " + S.veredicto.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") + " Los tres valores por fila son el cociente, la raíz y el índice de Raabe en ese n; observa hacia dónde tienden.";
	}
	draw();
	return draw;
}

export const CALCULO_WIDGETS = {
	"taylor-calc": taylorWidget,
	"edo-campo": edoWidget,
	"fourier-parcial": fourierWidget,
	"series-criterios": seriesWidget
};
