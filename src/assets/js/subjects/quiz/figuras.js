// Figuras de las preguntas, dibujadas en canvas a partir de datos (no son imagenes fijas).
// tipos: step2 (respuesta con marcas estilo Matlab), sistemas3 (curvas superpuestas), polos_resp (mapas de polos + respuestas),
// bloques (diagrama de lazo), script (variables de un script de Matlab), lugar (lugar de las raices), curvasRP (c(t) y e(t)), polos (plano s/z).
import { setup, stepS, roots, padd, drawPlane, C } from "../lib/core.js";

const AZUL = "#0b3fd9";
const MARCA = "#fffbd0";
const sig3 = (x) => String(+Number(x).toPrecision(3));

function pasoNice(a, b, n) {
	const raw = (b - a) / n;
	const mag = Math.pow(10, Math.floor(Math.log10(raw)));
	return [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => s >= raw);
}

function marcas(a, b, n) {
	const st = pasoNice(a, b, n);
	const out = [];
	for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + 1e-9; v += st) {
		out.push(+v.toPrecision(10));
	}
	return out;
}

// Dibuja unos ejes en el rectangulo r={x,y,w,h}; devuelve las funciones de mapeo
function ejes(g, r, x0, x1, y0, y1, o = {}) {
	const X = (v) => r.x + (v - x0) / (x1 - x0) * r.w;
	const Y = (v) => r.y + r.h - (v - y0) / (y1 - y0) * r.h;
	g.font = "11px sans-serif";
	g.lineWidth = 1;
	g.fillStyle = "#000";
	g.strokeStyle = "#bbb";
	g.setLineDash([1, 3]);
	const xt = o.xt || marcas(x0, x1, 6);
	const yt = o.yt || marcas(y0, y1, 6);
	if (o.grid !== "y") {
		for (const v of xt) {
			g.beginPath(); g.moveTo(X(v), r.y); g.lineTo(X(v), r.y + r.h); g.stroke();
		}
	}
	for (const v of yt) {
		g.beginPath(); g.moveTo(r.x, Y(v)); g.lineTo(r.x + r.w, Y(v)); g.stroke();
	}
	g.setLineDash([]);
	g.strokeStyle = "#000";
	g.strokeRect(r.x, r.y, r.w, r.h);
	g.fillStyle = "#222";
	if (o.numeros !== false) {
		g.textAlign = "center";
		for (const v of xt) {
			g.fillText(String(v), X(v), r.y + r.h + 14);
		}
		g.textAlign = "right";
		for (const v of yt) {
			g.fillText(String(v), r.x - 5, Y(v) + 4);
		}
	}
	g.textAlign = "center";
	if (o.titulo) {
		g.font = "bold 12px sans-serif";
		g.fillText(o.titulo, r.x + r.w / 2, r.y - 7);
		g.font = "11px sans-serif";
	}
	if (o.xl) {
		g.fillText(o.xl, r.x + r.w / 2, r.y + r.h + 30);
	}
	if (o.yl) {
		g.save();
		g.translate(r.x - 40, r.y + r.h / 2);
		g.rotate(-Math.PI / 2);
		g.fillText(o.yl, 0, 0);
		g.restore();
	}
	g.textAlign = "left";
	return { X, Y };
}

function traza(g, X, Y, xs, ys, color, lw = 1.6) {
	g.save();
	g.strokeStyle = color;
	g.lineWidth = lw;
	g.beginPath();
	xs.forEach((x, i) => (i ? g.lineTo(X(x), Y(ys[i])) : g.moveTo(X(x), Y(ys[i]))));
	g.stroke();
	g.restore();
}

function linea(g, x0, y0, x1, y1, color, dash) {
	g.save();
	g.strokeStyle = color;
	g.setLineDash(dash || []);
	g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
	g.restore();
}

function tip(g, px, py, lineas, dx, dy, W) {
	g.fillStyle = "#000";
	g.fillRect(px - 3.5, py - 3.5, 7, 7);
	g.font = "10px sans-serif";
	const w = Math.max(...lineas.map((l) => g.measureText(l).width)) + 8;
	const h = lineas.length * 12 + 6;
	let bx = px + dx;
	const by = py + dy;
	bx = Math.max(2, Math.min(W - w - 2, bx));
	g.fillStyle = MARCA;
	g.fillRect(bx, by, w, h);
	g.strokeStyle = "#444";
	g.lineWidth = 1;
	g.strokeRect(bx, by, w, h);
	g.fillStyle = "#000";
	lineas.forEach((l, i) => g.fillText(l, bx + 4, by + 12 + i * 12));
	g.font = "11px sans-serif";
}

// ---------- step2: respuesta de segundo orden con marcas de pico, establecimiento y valor final ----------
export function datosStep2(f) {
	const K = f.K;
	const s = -Math.abs(f.sigma);
	const w = f.omega || 0;
	const y = (t) => K * stepS(s, w, t);
	const cx = w > 0.05;
	const tp = cx ? Math.PI / w : NaN;
	const pico = cx ? K * (1 + Math.exp(Math.PI * s / w)) : NaN;
	let ts = 0;
	const N = 6000;
	const T = 14 / Math.abs(s);
	for (let i = N; i >= 0; i--) {
		if (Math.abs(y(i * T / N) - K) > 0.05 * Math.abs(K)) {
			ts = (i + 1) * T / N;
			break;
		}
	}
	const tend = f.tfin || Math.max(1, Math.ceil(ts * 2.35));
	return { K, y, tp, pico, ts, yts: y(ts), tend, yfin: y(tend), cx };
}

function step2(cv, f) {
	const { g, w, h } = setup(cv);
	g.fillStyle = "#fff";
	g.fillRect(0, 0, w, h);
	const d = datosStep2(f);
	const r = { x: 58, y: 28, w: w - 78, h: h - 78 };
	const ymax = Math.max(d.K * 1.1, (isFinite(d.pico) ? d.pico : d.K) * 1.08);
	const { X, Y } = ejes(g, r, 0, d.tend, 0, ymax, { titulo: "Step Response", xl: "Time (seconds)", yl: "Amplitude" });
	if (f.banda !== false) {
		g.setLineDash([1, 3]);
		linea(g, r.x, Y(d.K * 1.05), r.x + r.w, Y(d.K * 1.05), "#d33", [1, 3]);
		linea(g, r.x, Y(d.K * 0.95), r.x + r.w, Y(d.K * 0.95), "#d33", [1, 3]);
		linea(g, r.x, Y(d.K), r.x + r.w, Y(d.K), "#000", [1, 3]);
		g.setLineDash([]);
	}
	const xs = Array.from({ length: 700 }, (_, i) => i * d.tend / 699);
	traza(g, X, Y, xs, xs.map(d.y), AZUL);
	const nom = f.nombre || "G";
	const pedidas = f.marcas || ["pico", "ts", "final"];
	if (pedidas.includes("pico") && d.cx) {
		tip(g, X(d.tp), Y(d.pico), [`System: ${nom}`, `Time (seconds): ${sig3(d.tp)}`, `Amplitude: ${sig3(d.pico)}`], -40, -4, w);
	}
	if (pedidas.includes("ts")) {
		tip(g, X(d.ts), Y(d.yts), [`System: ${nom}`, `Time (seconds): ${sig3(d.ts)}`, `Amplitude: ${sig3(d.yts)}`], 8, 10, w);
	}
	if (pedidas.includes("final")) {
		tip(g, X(d.tend), Y(d.yfin), [`System: ${nom}`, `Time (seconds): ${sig3(d.tend)}`, `Amplitude: ${sig3(d.yfin)}`], -118, -50, w);
	}
}

// ---------- sistemas3: varias respuestas ante un mismo escalon ----------
function sistemas3(cv, f) {
	const { g, w, h } = setup(cv);
	g.fillStyle = "#fff";
	g.fillRect(0, 0, w, h);
	const r = { x: 14, y: 10, w: w - 28, h: h - 24 };
	const t0 = 1;
	const t1 = 12;
	const y1 = 2.05;
	const { X, Y } = ejes(g, r, 0, t1, 0, y1, { numeros: false, xt: [], yt: [0, 0.5, 1, 1.5, 2], grid: "y" });
	g.strokeStyle = "#4a7fb8";
	g.lineWidth = 2.5;
	g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(t0), Y(0)); g.lineTo(X(t0), Y(1)); g.lineTo(X(t1), Y(1)); g.stroke();
	g.fillStyle = "#222";
	g.font = "11px sans-serif";
	g.fillText("Entrada", X(t0) - 50, Y(1) - 6);
	const col = { morado: "#7b4fa3", verde: "#8cb34a", rojo: "#cc4a3c" };
	for (const c of f.curvas) {
		const xs = Array.from({ length: 500 }, (_, i) => t0 + i * (t1 - t0) / 499);
		const val = (t) => (c.orden === 1 ? c.K * (1 - Math.exp(-c.sigma * (t - t0))) : c.K * stepS(-Math.abs(c.sigma), c.omega, t - t0));
		traza(g, X, Y, xs, xs.map(val), col[c.color] || c.color, 2.4);
		const tx = c.etq_t ?? t0 + 1.2;
		g.fillStyle = "#222";
		g.fillText(c.etiqueta, X(tx) + 4, Y(val(tx)) + (c.etq_dy ?? 18));
	}
}

// ---------- polos_resp: mapa de polos y respuesta de cada sistema ----------
function polosResp(cv, f) {
	const { g, w, h } = setup(cv);
	g.fillStyle = "#fff";
	g.fillRect(0, 0, w, h);
	const n = f.sistemas.length;
	const rh = (h - 12) / n;
	const xmin = f.xmin ?? -5;
	const ymax = f.ymax ?? 10;
	f.sistemas.forEach((s, i) => {
		const y0 = 24 + i * rh;
		const alto = rh - 52;
		const L = { x: 62, y: y0, w: (w - 150) / 2, h: alto };
		const R = { x: 62 + L.w + 70, y: y0, w: (w - 150) / 2, h: alto };
		const p = ejes(g, L, xmin, 0, -ymax, ymax, { titulo: s.nombre, xl: "Real Axis (seconds⁻¹)", yl: "Imag. Axis", xt: marcas(xmin, 0, 6), yt: [-ymax, -ymax / 2, 0, ymax / 2, ymax] });
		g.strokeStyle = "#1c8dd1";
		g.lineWidth = 1.4;
		for (const sg of [1, -1]) {
			const px = p.X(-Math.abs(s.sigma));
			const py = p.Y(sg * s.omega);
			g.beginPath(); g.moveTo(px - 3, py - 3); g.lineTo(px + 3, py + 3); g.moveTo(px - 3, py + 3); g.lineTo(px + 3, py - 3); g.stroke();
		}
		const t1 = f.tmax ?? 4;
		const q = ejes(g, R, 0, t1, 0, 2, { titulo: s.nombre, xl: "Time (seconds)", yl: "Amplitude", yt: [0, 0.5, 1, 1.5, 2] });
		const xs = Array.from({ length: 400 }, (_, k) => k * t1 / 399);
		traza(g, q.X, q.Y, xs, xs.map((t) => stepS(-Math.abs(s.sigma), s.omega, t)), "#4a9bd0", 1.4);
		linea(g, R.x, q.Y(1), R.x + R.w, q.Y(1), "#000", [1, 3]);
	});
}

// ---------- primitivas de diagrama de bloques ----------
const NEGRO = "#000";
const RESALTE = "#fff1dc";

function pincel(g) {
	g.lineWidth = 1.6;
	g.strokeStyle = NEGRO;
	g.fillStyle = NEGRO;
	g.font = "14px sans-serif";
	return {
		flecha(x0, y0, x1, y1) {
			g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
			const a = Math.atan2(y1 - y0, x1 - x0);
			g.beginPath(); g.moveTo(x1, y1);
			g.lineTo(x1 - 9 * Math.cos(a - 0.4), y1 - 9 * Math.sin(a - 0.4));
			g.lineTo(x1 - 9 * Math.cos(a + 0.4), y1 - 9 * Math.sin(a + 0.4));
			g.closePath(); g.fill();
		},
		linea(pts) {
			g.beginPath();
			pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
			g.stroke();
		},
		// Caja con texto (varias lineas con \n). resalta: relleno de color.
		caja(cx, cy, bw, bh, txt, resalta) {
			if (resalta) {
				g.fillStyle = RESALTE;
				g.fillRect(cx - bw / 2, cy - bh / 2, bw, bh);
				g.fillStyle = C.orange;
				g.lineWidth = 2.6;
				g.strokeStyle = C.orange;
			}
			g.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh);
			g.lineWidth = 1.6;
			g.strokeStyle = NEGRO;
			g.fillStyle = NEGRO;
			g.textAlign = "center";
			const ls = String(txt).split("\n");
			ls.forEach((l, i) => g.fillText(l, cx, cy + 5 + (i - (ls.length - 1) / 2) * 17));
			g.textAlign = "left";
		},
		suma(cx, cy) {
			g.beginPath(); g.arc(cx, cy, 12, 0, 2 * Math.PI); g.stroke();
		},
		texto(t, x, y, centrado = true) {
			g.textAlign = centrado ? "center" : "left";
			g.fillText(t, x, y);
			g.textAlign = "left";
		},
		icono(cx, cy, tipo) {
			g.strokeRect(cx - 18, cy - 18, 36, 36);
			g.beginPath();
			if (tipo === "rampa") {
				g.moveTo(cx - 12, cy + 10); g.lineTo(cx - 3, cy + 10); g.lineTo(cx + 12, cy - 10);
			} else {
				g.moveTo(cx - 12, cy + 10); g.lineTo(cx, cy + 10); g.lineTo(cx, cy - 10); g.lineTo(cx + 12, cy - 10);
			}
			g.stroke();
		}
	};
}

// Lienzo de diseno W x H escalado para llenar el canvas (sin deformar).
function lienzo(cv, W, H) {
	const { g, w, h } = setup(cv);
	g.fillStyle = "#fff";
	g.fillRect(0, 0, w, h);
	const k = Math.min(w / W, h / H);
	g.save();
	g.translate((w - W * k) / 2, (h - H * k) / 2);
	g.scale(k, k);
	return { g, restaura: () => g.restore() };
}

// ---------- bloques: lazo con regulador F opcional, planta G, sensor H, perturbacion y version discreta ----------
// f: { F, G, H, entrada, salida, tipoEntrada: "escalon"|"rampa", pert, tipoPert, pertSigno,
//      senales (e, a, v), discreto (ZOH y muestreador), capF, capG, capH, tituloEntrada, tituloSalida, displayError }
function bloques(cv, f) {
	const { g, restaura } = lienzo(cv, 760, 280);
	const d = pincel(g);
	const y = 104;
	const yf = 212;
	const xs = 128;
	const xb = 644;
	const xp = 556;
	const chico = (t, x, yy) => { g.font = "11px sans-serif"; d.texto(t, x, yy); g.font = "14px sans-serif"; };
	const multi = (t, x, yy) => String(t).split("\n").forEach((l, i) => chico(l, x, yy + i * 13));
	// entrada
	if (f.tituloEntrada) {
		multi(f.tituloEntrada, 70, y - 58);
	}
	d.icono(44, y, f.tipoEntrada || "escalon");
	d.texto(f.entrada || "r(t)", 84, y - 8);
	d.flecha(62, y, xs - 12, y);
	d.suma(xs, y);
	d.texto("+", xs - 22, y - 8);
	d.texto("−", xs + 12, y + 30);
	// cadena directa
	const cajas = [];
	if (f.F) {
		cajas.push({ t: f.F, w: f.discreto ? 100 : 112, cap: f.capF, n: "a" });
	}
	if (f.discreto) {
		cajas.push({ t: "ZOH", w: 58, cap: "Zero-Order\nHold" });
	}
	cajas.push({ t: f.G, w: f.discreto ? 132 : 158, cap: f.capG });
	const x0 = xs + 28;
	const x1 = (f.pert ? xp : xb) - 36;
	const gap = (x1 - x0 - cajas.reduce((s, c) => s + c.w, 0)) / (cajas.length + 1);
	const ly = gap < 30 ? y - 40 : y - 8;
	let x = xs + 12;
	let xx = x0 + gap;
	cajas.forEach((c, i) => {
		d.flecha(x, y, xx, y);
		if (f.senales && i === 0) {
			d.texto(f.discreto ? "e[k]" : "e(t)", (x + xx) / 2 + 4, ly);
		}
		if (f.senales && c.n === "a") {
			c.etiqueta = true;
		}
		d.caja(xx + c.w / 2, y, c.w, 52, c.t);
		if (c.cap) {
			multi(c.cap, xx + c.w / 2, y + 44);
		}
		x = xx + c.w;
		xx = x + gap;
		c.xr = x;
	});
	if (f.senales) {
		const ia = cajas.findIndex((c) => c.etiqueta);
		if (ia >= 0) {
			d.texto(f.discreto ? "a[k]" : "a(t)", cajas[ia].xr + gap / 2, ly);
		}
	}
	// perturbacion y salida
	let xe = x;
	if (f.pert) {
		d.flecha(xe, y, xp - 12, y);
		d.suma(xp, y);
		d.texto("+", xp - 20, y - 8);
		d.texto(f.pertSigno || "−", xp + 12, y + 30);
		d.icono(xp, 164, f.tipoPert || "escalon");
		g.font = "11px sans-serif";
		d.texto(f.pert, xp + 38, 168, false);
		g.font = "14px sans-serif";
		d.flecha(xp, 146, xp, y + 12);
		xe = xp + 12;
	}
	d.linea([[xe, y], [xb, y]]);
	d.flecha(xb, y, xb + 52, y);
	g.beginPath(); g.arc(xb, y, 3.5, 0, 2 * Math.PI); g.fill();
	d.texto(f.salida || "c(t)", xb + 20, y - 8);
	d.icono(xb + 70, y, "escalon");
	if (f.tituloSalida) {
		multi(f.tituloSalida, xb + 62, y - 58);
	}
	// error mostrado en un display
	if (f.displayError) {
		const xt = xs + 24;
		d.linea([[xt, y], [xt, 36]]);
		d.flecha(xt, 36, xt + 52, 36);
		d.caja(xt + 100, 36, 96, 28, "");
		chico("Display", xt + 100, 40);
		g.beginPath(); g.arc(xt, y, 3, 0, 2 * Math.PI); g.fill();
	}
	// realimentacion: sensor H (y muestreador en discreto)
	const xh = f.discreto ? 470 : (xs + xb) / 2;
	d.linea([[xb, y], [xb, yf], [xh + 56, yf]]);
	d.caja(xh, yf, 112, 42, f.H || "1");
	multi(f.capH || "Sensor", xh, yf + 38);
	let xl = xh - 56;
	if (f.discreto) {
		d.flecha(xl, yf, 330 + 36, yf);
		d.caja(330, yf, 72, 42, "T");
		multi("Muestreador", 330, yf + 38);
		xl = 330 - 36;
	}
	d.linea([[xl, yf], [xs, yf]]);
	d.flecha(xs, yf, xs, y + 12);
	if (f.senales) {
		d.texto(f.discreto ? "v[k]" : "v(t)", xs - 22, y + 56);
	}
	restaura();
}

// ---------- curvasRP: curvas c(t) y e(t) de un lazo de primer orden con realimentacion unitaria ----------
// f: { K0 (ganancia de cadena abierta), tau (de la planta), R (escalon), curvas: [{ que: "c"|"e", nombre }], tmax }
function curvasRP(cv, f) {
	const { g, w, h } = setup(cv);
	g.fillStyle = "#fff";
	g.fillRect(0, 0, w, h);
	const K0 = f.K0;
	const a = (1 + K0) / f.tau;
	const c = (t) => f.R * K0 / (1 + K0) * (1 - Math.exp(-a * t));
	const tmax = f.tmax || 8;
	const n = f.curvas.length;
	const pw = (w - 40 - (n - 1) * 36) / n;
	const hh = h - 64;
	f.curvas.forEach((cu, i) => {
		const r = { x: 30 + i * (pw + 36) + 20, y: 12, w: pw - 20, h: hh };
		const val = cu.que === "c" ? c : (t) => f.R - c(t);
		const ymax = Math.max(f.R, 0.001) * 1.05;
		const { X, Y } = ejes(g, r, 0, tmax, 0, +ymax.toPrecision(3), { xt: marcas(0, tmax, 8), yt: marcas(0, ymax, 8) });
		const xs = Array.from({ length: 300 }, (_, k) => k * tmax / 299);
		traza(g, X, Y, xs, xs.map(val), "#000", 2.2);
		g.fillStyle = "#000";
		g.font = "15px sans-serif";
		g.textAlign = "center";
		g.fillText(cu.nombre, r.x + r.w / 2, r.y + r.h + 40);
	});
}

// ---------- polos: plano s o z con polos (y circulo unidad en z) ----------
function polos(cv, f) {
	const { g, w, h } = setup(cv);
	g.fillStyle = "#fff";
	g.fillRect(0, 0, w, h);
	drawPlane(cv, f.dominio || "z", f.polos, f.dominio === "s" ? { x: f.xmax || 10, y: f.ymax || 6 } : f.R || 1.3, { etiquetas: f.etiquetas || [], polos: { c: "#1c4fd9", lw: 2 } });
	if (f.titulo) {
		const g2 = cv.getContext("2d");
		g2.fillStyle = "#000";
		g2.font = "bold 12px sans-serif";
		g2.fillText(f.titulo, 10, 16);
	}
}

// ---------- captura: respuesta de un motor con ruido de medida (identificacion y validacion de modelos) ----------
// f: { K (valor final), tau [s], tmax [s], ruido (desv. de la medida), semilla, ultimo (fuerza la ultima muestra),
//      retardo [s] (desfase de la captura), modelo (dibuja ademas la curva limpia del modelo), puntos: [t…] (marcas con su valor), unidad, titulo }
function mulberry32(a) {
	return () => {
		a |= 0; a = (a + 0x6D2B79F5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function captura(cv, f) {
	const { g, w, h } = setup(cv);
	g.fillStyle = "#fff";
	g.fillRect(0, 0, w, h);
	const r = { x: 62, y: 28, w: w - 82, h: h - 78 };
	const rnd = mulberry32(f.semilla || 1);
	const ret = f.retardo || 0;
	const y = (t) => (t <= ret ? 0 : f.K * (1 - Math.exp(-(t - ret) / f.tau)));
	const N = f.muestras || 140;
	const xs = Array.from({ length: N }, (_, i) => i * f.tmax / (N - 1));
	const ys = xs.map((t) => y(t) + (rnd() + rnd() + rnd() - 1.5) * 2 * (f.ruido || 0));
	if (f.ultimo !== undefined) {
		ys[N - 1] = f.ultimo;
	}
	const ymax = Math.max(f.K * 1.15, ...ys) * 1.02;
	const { X, Y } = ejes(g, r, 0, f.tmax, 0, +ymax.toPrecision(3), { titulo: f.titulo || "Captura", xl: "Tiempo [s]", yl: f.unidad || "rpm" });
	if (f.modelo) {
		traza(g, X, Y, xs, xs.map((t) => (f.modeloTau ? f.K * (1 - Math.exp(-t / f.modeloTau)) : f.K * (1 - Math.exp(-t / f.tau)))), AZUL, 2);
	}
	traza(g, X, Y, xs, ys, f.modelo ? "#d33" : "#000", 1.2);
	for (const t of f.puntos || []) {
		const yy = y(t);
		g.fillStyle = "#000";
		g.beginPath(); g.arc(X(t), Y(yy), 4, 0, 2 * Math.PI); g.fill();
		tip(g, X(t), Y(yy), [`Time: ${sig3(t)} s`, `Value: ${sig3(yy)}`], 8, t === 0 ? -34 : 12, w);
	}
}

// ---------- script: que es cada variable de un script de Matlab (G, BG, F, CA, c) ----------
// f.resalta: "G" | "BG" | "F" | "CA" | "c" marca el sistema por el que se pregunta.
function script(cv, f) {
	const { g, restaura } = lienzo(cv, 760, 290);
	const d = pincel(g);
	const r = f.resalta;
	const y = 130;
	const yG = 36;
	const xF = 250;
	const xB = 470;
	// planta continua G y su discretizacion
	d.caja(xB, yG, 190, 40, "G = tf(NUMG,DENG)\nplanta continua", r === "G");
	d.flecha(xB, yG + 21, xB, y - 29);
	d.texto("c2d(G,T)", xB + 8, yG + 49, false);
	// lazo
	d.texto("r", 34, y - 14);
	d.flecha(44, y, 98, y);
	d.suma(110, y);
	d.texto("−", 124, y + 30, false);
	d.flecha(122, y, xF - 62, y);
	d.caja(xF, y, 124, 54, "F = tf(NUMF,\n[1 -1],T)", r === "F" || r === "CA");
	d.flecha(xF + 62, y, xB - 82, y);
	d.caja(xB, y, 164, 54, "BG = c2d(G,T)\nequiv. discreto", r === "BG" || r === "CA");
	d.flecha(xB + 82, y, 690, y);
	d.texto("c", 704, y + 5, false);
	g.beginPath(); g.arc(620, y, 3.5, 0, 2 * Math.PI); g.fill();
	d.linea([[620, y], [620, 214], [110, 214]]);
	d.flecha(110, 214, 110, y + 12);
	// llaves: CA = series(F,BG) y c = feedback(CA,1)
	const llave = (x0, x1, yy, txt, on) => {
		g.strokeStyle = on ? C.orange : "#666";
		g.fillStyle = on ? C.orange : "#444";
		g.lineWidth = on ? 3 : 1.6;
		g.beginPath(); g.moveTo(x0, yy - 8); g.lineTo(x0, yy); g.lineTo(x1, yy); g.lineTo(x1, yy - 8); g.stroke();
		g.textAlign = "center";
		g.fillText(txt, (x0 + x1) / 2, yy + 17);
		g.textAlign = "left";
		g.strokeStyle = NEGRO;
		g.fillStyle = NEGRO;
		g.lineWidth = 1.6;
	};
	llave(xF - 62, xB + 82, 176, "CA = series(F,BG)   (cadena abierta)", r === "CA");
	llave(86, 650, 254, "c = feedback(CA,1)   (lazo cerrado)", r === "c");
	restaura();
}

// ---------- lugar: lugar de las raices de den(s) + K·num(s) = 0, en s o en z ----------
// f: { dominio: "s"|"z", num, den, Kmax, marcas: [{ K, txt, c }], titulo }
function lugar(cv, f) {
	const dom = f.dominio || "s";
	const pts = [];
	const N = 260;
	for (let i = 0; i <= N; i++) {
		const K = Math.max(1e-6, f.Kmax * Math.pow(i / N, 3));
		pts.push(...roots(padd(f.den, f.num.map((v) => v * K))));
	}
	const marcas = [];
	(f.marcas || []).forEach((m, i) => {
		const rs = roots(padd(f.den, f.num.map((v) => v * m.K)));
		const etq = rs.find((z) => z[1] > 1e-6) || rs.reduce((p, z) => (z[0] > p[0] ? z : p));
		for (const z of rs) {
			marcas.push({ x: z[0], y: z[1], c: m.c, txt: z === etq ? m.txt : undefined, dy: etq[1] > 1e-6 ? 0 : (i % 2 ? 20 : -12) });
		}
	});
	const todos = pts.concat(marcas.map((m) => [m.x, m.y]));
	const ext = dom === "s"
		? { x: f.xmax || Math.max(...todos.map((z) => Math.abs(Math.min(z[0], 0)))) * 1.15, y: f.ymax || Math.max(3, Math.max(...todos.map((z) => Math.abs(z[1])))) * 1.15 }
		: f.R || Math.max(1.5, Math.max(...todos.map((z) => Math.hypot(z[0], z[1]))) * 1.08);
	const geo = drawPlane(cv, dom, [], ext, {
		rastro: pts, abiertos: roots(f.den), ceros: f.num.length > 1 ? roots(f.num) : [], marcas, guias: f.guias, vista: f.vista
	});
	const g = cv.getContext("2d");
	if (f.titulo) {
		g.fillStyle = C.fg;
		g.font = "bold 12px sans-serif";
		g.fillText(f.titulo, 10, 16);
	}
	return geo;
}

export function dibujaFigura(cv, f) {
	({ step2, sistemas3, polos_resp: polosResp, bloques, script, lugar, curvasRP, polos, captura })[f.tipo](cv, f);
}
