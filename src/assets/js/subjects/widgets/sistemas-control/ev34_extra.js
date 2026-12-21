// Widgets didácticos de los ejercicios evaluables de los temas 3 y 4.
//   ev34-ldr-cero  efecto de un cero (PD) sobre el lugar de las raíces de un doble integrador
//   ev34-coche     suspensión trasera de un coche (muelle y amortiguador) circulando sobre baches
import { C, el, slider, canvas, layout, plot, drawPlane, rows, roots, padd, measure, f2 } from "../../lib/core.js";
import { setup } from "../../lib/dibujo.js";
import { rastroLDR } from "../../lib/ldr.js";

const c1 = (x) => String(+x.toFixed(1)).replace(".", ",");
const c3 = (x) => String(+x.toFixed(3)).replace(".", ",");
const aviso = (t) => `<b class='wg-warn'>${t}</b>`;
const bueno = (t) => `<b style='color:${C.green}'>${t}</b>`;
const cfgDe = (root) => JSON.parse(root.dataset.cfg);

function botones(parent, lista, accion) {
	const fila = el("div", "wg-row", parent);
	for (const [txt, valor] of lista) {
		const b = el("button", "wg-opt", fila);
		b.textContent = txt;
		b.addEventListener("click", () => accion(valor));
	}
	return fila;
}

// ---------------------------------------------------------------- Efecto de un cero sobre el LDR
// Planta G = g/s². Regulador PD: F = Kp (1 + Td s). Cadena abierta CA = g·Kp·(Td s + 1)/s², con el cero en s = −1/Td.
// cfg: { g, sigma (parte real exigida), zeta (amortiguamiento mínimo), Kp0, Td0, Kpmax, atajos }
function ldrCero(root) {
	const cfg = cfgDe(root);
	const g0 = cfg.g;
	const sigma = cfg.sigma;
	const zeta = cfg.zeta;
	const { controls, view } = layout(root);
	const skp = slider(controls, "Kp (ganancia del lazo: recorre el LDR)", 0.1, cfg.Kpmax, 0.05, cfg.Kp0, update);
	const std = slider(controls, "Td [s] (posición del cero: s = −1/Td)", 0, 1, 0.001, cfg.Td0, update);
	botones(controls, cfg.atajos, (v) => {
		skp.value = v.Kp;
		std.value = v.Td;
		update();
	});
	const res = el("div", "wg-res", controls);
	const cz = canvas(view, 300);
	const cr = canvas(view, 220);
	function update() {
		const Kp = skp.value;
		const Td = std.value;
		const num = [g0 * Td, g0];
		const den = cfg.den || [1, 0, 0];
		const tieneCero = Td > 0.0005;
		const rastro = rastroLDR(tieneCero ? num : [g0], den, cfg.Kpmax);
		const polos = roots(padd(den, (tieneCero ? num : [g0]).map((v) => v * Kp)));
		const ang = Math.atan(1 / zeta * Math.sqrt(1 - zeta * zeta));
		const ext = cfg.ext || { x: 14, y: 9 };
		const geo = drawPlane(cz, "s", polos, ext, {
			rastro,
			abiertos: roots(den),
			ceros: tieneCero ? [[-1 / Td, 0]] : [],
			guias: [
				{ tipo: "v", x: -sigma, c: C.green, txt: "tₛ pedido" },
				{ tipo: "rayo", ang: Math.PI - ang, c: C.green },
				{ tipo: "rayo", ang: Math.PI + ang, c: C.green }
			]
		});
		// zona de especificaciones: a la izquierda de la recta vertical y dentro del ángulo de amortiguamiento
		const g = cz.getContext("2d");
		g.fillStyle = "rgba(39,174,96,0.13)";
		g.beginPath();
		const t = Math.tan(ang);
		const ey = ext.y;
		const pts = [[-sigma, sigma * t], [-ey / t, ey], [-ext.x, ey], [-ext.x, -ey], [-ey / t, -ey], [-sigma, -sigma * t]];
		pts.forEach(([x, y], i) => (i ? g.lineTo(geo.X(x), geo.Y(y)) : g.moveTo(geo.X(x), geo.Y(y))));
		g.closePath();
		g.fill();
		// respuesta al escalón de M(s) = g Kp (Td s + 1)/(s² + g Kp Td s + g Kp)
		const a1 = den[1] + g0 * Kp * Td;
		const a0 = den[2] + g0 * Kp;
		const b1 = g0 * Kp * Td;
		const b0 = g0 * Kp;
		const tmax = cfg.tmax || 5;
		const dt = 0.0005;
		let x1 = 0, x2 = 0;
		const ts = [], ys = [];
		const m = Math.round(0.02 / dt);
		for (let i = 0; i <= tmax / dt; i++) {
			if (i % m === 0) {
				ts.push(i * dt);
				ys.push(b0 * x1 + b1 * x2);
			}
			const dx2 = -a0 * x1 - a1 * x2 + 1;
			x1 += x2 * dt;
			x2 += dx2 * dt;
		}
		const estable = polos.every((p) => p[0] < -1e-9);
		const ymax = Math.max(...ys);
		plot(cr, [{ x: ts, y: ys, c: estable ? C.main : C.red, name: "c(t)" }], {
			x1: tmax, y0: Math.min(0, ...ys), y1: Math.max(1.5, Math.min(ymax * 1.1, 3)),
			hlines: [{ y: 1, c: C.mut }, { y: 1.05, c: C.grid }, { y: 0.95, c: C.grid }],
			vlines: [{ x: cfg.tsPedido, c: C.green, label: "tₛ pedido" }], xl: "t [s]"
		});
		const sg = -Math.max(...polos.map((p) => p[0]));
		const wd = Math.abs(polos[0][1]);
		const tol = 0.02 * sigma;
		const dentro = polos.every((p) => p[0] <= -sigma + tol && Math.abs(p[1]) >= 0 && Math.atan2(Math.abs(p[1]), -p[0]) <= ang + 0.02);
		let lectura;
		if (!tieneCero) {
			lectura = aviso("sin cero, el LDR está sobre el eje imaginario: ninguna ganancia lo saca de ahí, solo cambia la frecuencia");
		} else if (dentro) {
			lectura = bueno("los polos están dentro de la zona verde: se cumplen tₛ y ζ");
		} else if (sg < sigma - tol) {
			lectura = aviso(`parte real ${c3(-sg)} > ${c3(-sigma)}: la respuesta es más lenta que la pedida`);
		} else {
			lectura = aviso("demasiado oscilatorio: el ángulo supera el permitido");
		}
		const lista = [
			["Cero del regulador", tieneCero ? `s = ${c3(-1 / Td)}` : "no hay"],
			["Polos de lazo cerrado", polos.map((p) => (Math.abs(p[1]) < 1e-6 ? c3(p[0]) : `${c3(p[0])} ${p[1] >= 0 ? "+" : "−"} ${c3(Math.abs(p[1]))}j`)).join(" ; ")],
			["Lectura", lectura]
		];
		if (estable) {
			const me = measure(ts, ys);
			lista.push(["Mₚ medido", f2(me.mp * 100) + " %"], ["tₛ medido (banda del 5 %)", f2(me.ts) + " s"]);
		}
		void wd;
		rows(res, lista);
	}
	update();
	return update;
}

// ---------------------------------------------------------------- Suspensión trasera de un coche sobre baches
// Un cuarto de coche: masa m soportada por muelle k y amortiguador c sobre una rueda que sigue una calzada ondulada
// z(s) = A sin(2π s/λ). A la velocidad v la excitación tiene frecuencia ω = 2π v/λ.
// cfg: { m, lambda, A, v0, k0, c0 }  (k en kN/m, c en N·s/m, v en km/h)
function coche(root) {
	const cfg = cfgDe(root);
	const m = cfg.m;
	const lambda = cfg.lambda;
	const A = cfg.A;
	const { controls, view } = layout(root);
	const sv = slider(controls, "Velocidad v [km/h]", 5, 90, 1, cfg.v0, informa);
	const sk = slider(controls, "Rigidez del muelle k [kN/m]", 1, 60, 0.5, cfg.k0, informa);
	const sc = slider(controls, "Amortiguador c [N·s/m]", 100, 6000, 50, cfg.c0, informa);
	const fila = botones(controls, [["Velocidad de resonancia", "res"], ["Calcular suspensión para esta velocidad", "calc"], ["Reiniciar", "ini"]], (a) => {
		if (a === "res") {
			const wn = Math.sqrt((sk.value * 1000) / m);
			sv.value = Math.max(5, Math.min(90, ((wn * lambda) / (2 * Math.PI)) * 3.6));
			informa();
		} else if (a === "calc") {
			calcula();
		} else {
			reinicia();
		}
	});
	fila.style.flexWrap = "wrap";
	const res = el("div", "wg-res", controls);
	const cs = canvas(view, 190);
	const cr = canvas(view, 170);
	const ct = canvas(view, 170);
	let est, tr, fase, dist, visible = true, previo = performance.now(), cuenta = 0;
	function reinicia() {
		est = { x: 0, v: 0, t: 0 };
		fase = 0;
		dist = 0;
		tr = { t: [], z: [], x: [] };
	}
	// Ajuste automático: ωn = ω/3 (aislamiento) y ζ = 0,4 (frena el rebote sin transmitir demasiado)
	function calcula() {
		const w = (2 * Math.PI * (sv.value / 3.6)) / lambda;
		const wn = w / 3;
		const k = (m * wn * wn) / 1000;
		const zt = 0.4;
		sk.value = Math.max(1, Math.min(60, k));
		sc.value = Math.max(100, Math.min(6000, 2 * zt * m * wn));
		informa();
	}
	function trans(r, z) {
		const a = 2 * z * r;
		return Math.sqrt(1 + a * a) / Math.sqrt((1 - r * r) * (1 - r * r) + a * a);
	}
	function informa() {
		const k = sk.value * 1000;
		const c = sc.value;
		const w = (2 * Math.PI * (sv.value / 3.6)) / lambda;
		const wn = Math.sqrt(k / m);
		const z = c / (2 * Math.sqrt(k * m));
		const r = w / wn;
		const T = trans(r, z);
		let estado;
		if (r > 0.8 && r < 1.25) {
			estado = aviso("resonancia: la carrocería oscila más que el bache");
		} else if (r < 1.414) {
			estado = aviso("la carrocería sigue al bache (T > 1)");
		} else if (T < 0.5) {
			estado = bueno("aislamiento: la carrocería apenas se mueve");
		} else {
			estado = "aislamiento parcial (T < 1)";
		}
		rows(res, [
			["Frecuencia del bache ω = 2πv/λ", `${c3(w)} rad/s (${c3(w / (2 * Math.PI))} Hz)`],
			["Frecuencia propia ωₙ = √(k/m)", `${c3(wn)} rad/s (${c3(wn / (2 * Math.PI))} Hz)`],
			["Cociente r = ω/ωₙ · ζ = c/(2√(km))", `${c3(r)} · ${c3(z)}`],
			["Transmisibilidad T (teórica)", c3(T)],
			["Amplitud del bache · de la carrocería", `${c1(A * 1000)} mm · ${c1(T * A * 1000)} mm`],
			["Estado", estado]
		]);
		grafT(r, z, T);
	}
	function grafT(r, z) {
		const vs = [], Ts = [];
		const k = sk.value * 1000;
		const wn = Math.sqrt(k / m);
		for (let v = 5; v <= 90; v += 0.5) {
			const w = (2 * Math.PI * (v / 3.6)) / lambda;
			vs.push(v);
			Ts.push(Math.min(6, trans(w / wn, z)));
		}
		plot(ct, [{ x: vs, y: Ts, c: C.orange, name: "T(v)" }], {
			x0: 5, x1: 90, y0: 0, y1: 4, hlines: [{ y: 1, c: C.mut }], vlines: [{ x: sv.value, c: C.green, label: "v actual" }], xl: "v [km/h]"
		});
		void r;
	}
	const W = 6;
	function paso(dt) {
		const k = sk.value * 1000;
		const c = sc.value;
		const w = (2 * Math.PI * (sv.value / 3.6)) / lambda;
		const n = Math.max(1, Math.ceil(dt / 0.001));
		const h = dt / n;
		let z = 0;
		for (let i = 0; i < n; i++) {
			fase += w * h;
			dist += (sv.value / 3.6) * h;
			z = A * Math.sin(fase);
			const zd = A * w * Math.cos(fase);
			const a = (-k * (est.x - z) - c * (est.v - zd)) / m;
			est.v += a * h;
			est.x += est.v * h;
			est.t += h;
		}
		tr.t.push(est.t);
		tr.z.push(z);
		tr.x.push(est.x);
		while (tr.t.length > 1 && tr.t[0] < est.t - W) {
			tr.t.shift();
			tr.z.shift();
			tr.x.shift();
		}
	}
	function muelle(g, x1, y1, x2, y2, n, amp) {
		const L = Math.hypot(x2 - x1, y2 - y1) || 1;
		const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
		const nx = -uy, ny = ux;
		const b = Math.min(8, L * 0.15);
		g.beginPath();
		g.moveTo(x1, y1);
		g.lineTo(x1 + ux * b, y1 + uy * b);
		const t = (L - 2 * b) / n;
		for (let i = 0; i < n; i++) {
			const s = b + t * (i + 0.5);
			const sg = i % 2 ? amp : -amp;
			g.lineTo(x1 + ux * s + nx * sg, y1 + uy * s + ny * sg);
		}
		g.lineTo(x2 - ux * b, y2 - uy * b);
		g.lineTo(x2, y2);
		g.stroke();
	}
	function escena() {
		const { g, w, h } = setup(cs);
		const gy = h - 28;
		const ppm = 22; // px por metro horizontal
		const ppv = 380; // px por metro vertical (ampliado para verse)
		const xw = 120, base = 150;
		const zAt = (px) => A * Math.sin((2 * Math.PI * (dist + (px - xw) / ppm)) / lambda);
		// calzada
		g.fillStyle = "#cfd3d8";
		g.beginPath();
		g.moveTo(0, h);
		for (let px = 0; px <= w; px += 3) {
			g.lineTo(px, gy - zAt(px) * ppv);
		}
		g.lineTo(w, h);
		g.closePath();
		g.fill();
		g.strokeStyle = C.mut; g.lineWidth = 1.5;
		g.beginPath();
		for (let px = 0; px <= w; px += 3) {
			px === 0 ? g.moveTo(px, gy - zAt(px) * ppv) : g.lineTo(px, gy - zAt(px) * ppv);
		}
		g.stroke();
		const rr = 16;
		const hubY = (px) => gy - zAt(px) * ppv - rr;
		const rueda = (px) => {
			g.fillStyle = "#333"; g.beginPath(); g.arc(px, hubY(px), rr, 0, 2 * Math.PI); g.fill();
			g.fillStyle = "#bbb"; g.beginPath(); g.arc(px, hubY(px), rr * 0.45, 0, 2 * Math.PI); g.fill();
		};
		rueda(xw);
		rueda(xw + base);
		// carrocería: gira alrededor del eje delantero; el extremo trasero sube x
		const reposo = gy - rr - 52;
		const piv = [xw + base, reposo];
		const phi = Math.atan((est.x * ppv) / base);
		const anc = [piv[0] - base * Math.cos(phi), piv[1] - base * Math.sin(phi)];
		const hub = [xw, hubY(xw)];
		g.strokeStyle = C.blue; g.lineWidth = 2;
		muelle(g, hub[0] - 7, hub[1], anc[0] - 7, anc[1], 9, 7);
		// amortiguador
		const dx = anc[0] + 7 - (hub[0] + 7), dy = anc[1] - hub[1];
		const L = Math.hypot(dx, dy) || 1;
		const mx = hub[0] + 7 + dx * 0.5, my = hub[1] + dy * 0.5;
		g.strokeStyle = C.orange; g.lineWidth = 2;
		g.beginPath(); g.moveTo(hub[0] + 7, hub[1]); g.lineTo(mx, my); g.stroke();
		const ux = dx / L, uy = dy / L;
		g.lineWidth = 6; g.beginPath(); g.moveTo(mx, my); g.lineTo(anc[0] + 7 - ux * L * 0.1, anc[1] - uy * L * 0.1); g.stroke();
		g.lineWidth = 1.5; g.strokeStyle = C.fg;
		g.save();
		g.translate(piv[0], piv[1]);
		g.rotate(phi);
		g.fillStyle = C.main;
		g.beginPath();
		g.moveTo(-base - 28, 0);
		g.lineTo(-base - 28, -22);
		g.lineTo(-base + 10, -26);
		g.lineTo(-base + 42, -46);
		g.lineTo(-24, -46);
		g.lineTo(14, -24);
		g.lineTo(34, -20);
		g.lineTo(34, 0);
		g.closePath();
		g.fill(); g.stroke();
		g.fillStyle = "rgba(255,255,255,0.7)";
		g.fillRect(-base + 18, -41, 30, 15);
		g.fillRect(-18, -41, 24, 15);
		g.restore();
		g.fillStyle = C.mut; g.font = "11px sans-serif";
		g.fillText("rueda trasera: muelle y amortiguador", 10, 14);
		g.lineWidth = 1;
	}
	function trazas() {
		const lim = Math.max(80, 1.15 * 1000 * Math.max(...tr.x.map(Math.abs), ...tr.z.map(Math.abs)));
		plot(cr, [
			{ x: tr.t, y: tr.z.map((v) => v * 1000), c: C.mut, name: "bache (calzada) [mm]" },
			{ x: tr.t, y: tr.x.map((v) => v * 1000), c: C.main, name: "carrocería [mm]" }
		], { x0: Math.max(0, est.t - W), x1: Math.max(W, est.t), y0: -lim, y1: lim, hlines: [{ y: 0, c: C.grid }], xl: "t [s]" });
	}
	function bucle(ahora) {
		const dt = Math.min(0.05, (ahora - previo) / 1000);
		previo = ahora;
		if (visible && root.isConnected) {
			paso(dt);
			cuenta++;
			escena();
			if (cuenta % 3 === 0) {
				trazas();
			}
		}
		requestAnimationFrame(bucle);
	}
	if ("IntersectionObserver" in window) {
		new IntersectionObserver((es) => {
			visible = es[es.length - 1].isIntersecting;
			previo = performance.now();
		}).observe(root);
	}
	reinicia();
	informa();
	requestAnimationFrame(bucle);
	return informa;
}

export const EV34_EXTRA_WIDGETS = {
	"ev34-ldr-cero": ldrCero,
	"ev34-coche": coche
};
