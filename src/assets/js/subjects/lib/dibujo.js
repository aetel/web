// Dibujo en canvas compartido: colores del tema, graficas temporales y plano complejo (s y z).

const cssVar = (n, fb) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb;

export const C = {
	get main() { return cssVar("--color-primary-dark", "#007d75"); },
	get fg() { return cssVar("--color-text", "#1b1b1b"); },
	get mut() { return cssVar("--color-muted", "#5a5a5a"); },
	get grid() { return cssVar("--color-border", "#e6e6e6"); },
	blue: "#1f4e9c",
	red: "#c0392b",
	green: "#2e8b57",
	orange: "#e67e22"
};

export function setup(cv) {
	const w = cv.clientWidth;
	if (!cv.dataset.h) cv.dataset.h = cv.getAttribute("height");
	const h = +cv.dataset.h;
	const d = window.devicePixelRatio || 1;
	cv.style.height = h + "px";
	cv.width = w * d;
	cv.height = h * d;
	const g = cv.getContext("2d");
	g.setTransform(d, 0, 0, d, 0, 0);
	g.clearRect(0, 0, w, h);
	return { g, w, h };
}

function ticks(a, b, n) {
	const raw = (b - a) / n;
	const mag = Math.pow(10, Math.floor(Math.log10(raw)));
	const st = [1, 2, 5, 10].map((s) => s * mag).find((s) => s >= raw);
	const out = [];
	for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) {
		out.push(v);
	}
	return out;
}

export function plot(cv, series, opt) {
	const { g, w, h } = setup(cv);
	const m = { l: 42, r: 12, t: 14, b: 30 };
	const x0 = opt.x0 ?? 0;
	const { x1, y0, y1 } = opt;
	const X = (x) => m.l + (x - x0) / (x1 - x0) * (w - m.l - m.r);
	const Y = (y) => h - m.b - (y - y0) / (y1 - y0) * (h - m.t - m.b);
	g.font = "11px sans-serif";
	g.fillStyle = C.mut;
	g.strokeStyle = C.grid;
	for (const v of ticks(x0, x1, 8)) {
		g.beginPath(); g.moveTo(X(v), m.t); g.lineTo(X(v), h - m.b); g.stroke();
		g.fillText(+v.toPrecision(3), X(v) - 8, h - m.b + 14);
	}
	for (const v of ticks(y0, y1, 6)) {
		g.beginPath(); g.moveTo(m.l, Y(v)); g.lineTo(w - m.r, Y(v)); g.stroke();
		g.fillText(+v.toPrecision(3), 4, Y(v) + 4);
	}
	g.fillText(opt.xl || "t [s]", w - m.r - 40, h - 4);
	for (const l of opt.hlines || []) {
		g.strokeStyle = l.c; g.setLineDash([5, 4]);
		g.beginPath(); g.moveTo(m.l, Y(l.y)); g.lineTo(w - m.r, Y(l.y)); g.stroke();
	}
	for (const l of opt.vlines || []) {
		g.strokeStyle = l.c; g.setLineDash([5, 4]);
		g.beginPath(); g.moveTo(X(l.x), m.t); g.lineTo(X(l.x), h - m.b); g.stroke();
		if (l.label) {
			g.setLineDash([]);
			g.fillStyle = l.c;
			g.fillText(l.label, X(l.x) + 3, m.t + 10);
		}
	}
	g.setLineDash([]);
	g.save();
	g.beginPath(); g.rect(m.l, m.t, w - m.l - m.r, h - m.t - m.b); g.clip();
	for (const s of series) {
		g.strokeStyle = s.c; g.lineWidth = s.lw || 2; g.setLineDash(s.dash || []);
		g.beginPath();
		s.x.forEach((xv, i) => {
			if (s.step && i > 0) {
				g.lineTo(X(xv), Y(s.y[i - 1]));
			}
			i === 0 ? g.moveTo(X(xv), Y(s.y[i])) : g.lineTo(X(xv), Y(s.y[i]));
		});
		g.stroke();
	}
	g.restore();
	g.setLineDash([]); g.lineWidth = 1;
	let off = 0;
	for (const s of series) {
		if (s.name) {
			g.fillStyle = s.c;
			g.fillText("■ " + s.name, m.l + 8 + off, m.t + 12);
			off += g.measureText("■ " + s.name).width + 16;
		}
	}
}

export function cruz(g, x, y, r, color, lw) {
	g.strokeStyle = color;
	g.lineWidth = lw;
	g.beginPath();
	g.moveTo(x - r, y - r); g.lineTo(x + r, y + r);
	g.moveTo(x - r, y + r); g.lineTo(x + r, y - r);
	g.stroke();
	g.lineWidth = 1;
}

export function punto(g, x, y, r, color) {
	g.fillStyle = color;
	g.beginPath();
	g.arc(x, y, r, 0, 2 * Math.PI);
	g.fill();
}

// Plano complejo. kind "s" (ext = { x, y }: alcance en unidades) o "z" (ext = radio visible, 1,3 por defecto).
// poles: polos a marcar. opt (todo opcional):
//   rastro: [[re, im]] puntos tenues (lugar de las raices) · abiertos: polos de lazo abierto (cruz gris)
//   ceros: [[re, im]] (circulo azul) · marcas: [{ x, y, c, txt, dy }] puntos de color con etiqueta (dy: desplazamiento vertical)
//   etiquetas: [[re, im, txt]] · polos: { c, lw } estilo de los polos
//   vista: { x, y, R } (solo z) centra la vista en x + jy con semiancho R: sirve para ampliar una zona
//   guias: [{ tipo: "v"|"h"|"c"|"rayo", x|y|r|ang, txt, c }] lineas discontinuas de diseno
// Devuelve la geometria { cx, cy, sx, sy, X, Y } (para clics y para dibujar encima).
export function drawPlane(cv, kind, poles, ext, opt = {}) {
	const { g, w, h } = setup(cv);
	const vis = kind === "z" ? opt.vista : null;
	const R = vis ? vis.R : typeof ext === "number" ? ext : 1.3;
	const sx = kind === "s" ? (w * 0.7 - 20) / ext.x : Math.min(w, h) / 2 / R;
	const cx = kind === "s" ? w * 0.7 : w / 2 - (vis ? vis.x * sx : 0);
	const cy = h / 2 + (vis ? vis.y * sx : 0);
	const sy = kind === "s" ? (h / 2 - 14) / ext.y : sx;
	const X = (v) => cx + v * sx;
	const Y = (v) => cy - v * sy;
	g.strokeStyle = C.mut; g.fillStyle = C.mut; g.font = "11px sans-serif";
	g.beginPath(); g.moveTo(8, cy); g.lineTo(w - 8, cy); g.moveTo(cx, 8); g.lineTo(cx, h - 8); g.stroke();
	g.fillText("Re", w - 22, cy - 5);
	g.fillText("Im", cx + 5, 16);
	if (kind === "s") {
		g.fillStyle = "rgba(192,57,43,0.08)";
		g.fillRect(cx, 0, w - cx, h);
		g.fillStyle = C.red;
		g.fillText("inestable", cx + 6, h - 8);
	} else {
		g.strokeStyle = C.fg;
		g.beginPath(); g.arc(cx, cy, sx, 0, 2 * Math.PI); g.stroke();
		g.fillStyle = C.mut;
		g.fillText("1", cx + sx + 3, cy + 12);
		g.fillText("−1", cx - sx - 16, cy + 12);
	}
	g.fillStyle = "rgba(0,125,117,0.32)";
	for (const p of opt.rastro || []) {
		g.beginPath(); g.arc(X(p[0]), Y(p[1]), 1.7, 0, 2 * Math.PI); g.fill();
	}
	for (const p of opt.abiertos || []) {
		cruz(g, X(p[0]), Y(p[1]), 4.5, C.mut, 1.4);
	}
	g.strokeStyle = C.blue;
	for (const p of opt.ceros || []) {
		g.beginPath(); g.arc(X(p[0]), Y(p[1]), 5, 0, 2 * Math.PI); g.stroke();
	}
	g.font = "11px sans-serif";
	for (const m of opt.marcas || []) {
		punto(g, X(m.x), Y(m.y), 5, m.c);
		if (m.txt) {
			g.fillStyle = m.c;
			g.fillText(m.txt, X(m.x) + 8, Y(m.y) + 4 + (m.dy || 0));
		}
	}
	// guias de diseno (ts: recta vertical en s / circulo en z; tp: recta horizontal en s / rayo en z)
	g.setLineDash([5, 4]);
	g.lineWidth = 1.4;
	for (const gu of opt.guias || []) {
		g.strokeStyle = gu.c || C.red;
		g.fillStyle = gu.c || C.red;
		g.beginPath();
		let lx = 0;
		let ly = 0;
		if (gu.tipo === "v") {
			g.moveTo(X(gu.x), 6); g.lineTo(X(gu.x), h - 6);
			lx = X(gu.x) + 4; ly = 28;
		} else if (gu.tipo === "h") {
			g.moveTo(6, Y(gu.y)); g.lineTo(w - 6, Y(gu.y));
			lx = w - 90; ly = Y(gu.y) - 5;
		} else if (gu.tipo === "c") {
			g.arc(cx, cy, gu.r * sx, 0, 2 * Math.PI);
			lx = cx + gu.r * sx * 0.7 + 4; ly = cy - gu.r * sx * 0.7;
		} else if (gu.tipo === "rayo") {
			g.moveTo(cx, cy); g.lineTo(cx + Math.cos(gu.ang) * 3 * sx, cy - Math.sin(gu.ang) * 3 * sx);
			lx = cx + Math.cos(gu.ang) * R * sx * 0.75 + 4; ly = cy - Math.sin(gu.ang) * R * sx * 0.75 - 6;
		}
		g.stroke();
		if (gu.txt) {
			g.setLineDash([]);
			g.fillText(gu.txt, lx, ly);
			g.setLineDash([5, 4]);
		}
	}
	g.setLineDash([]);
	g.lineWidth = 1;
	const est = opt.polos || {};
	for (const p of poles) {
		cruz(g, X(p[0]), Y(p[1]), est.c ? 6 : 5, est.c || C.main, est.lw || 2);
	}
	g.fillStyle = C.fg;
	for (const [x, y, t] of opt.etiquetas || []) {
		g.fillText(t, X(x) + 7, Y(y) - 7);
	}
	g.lineWidth = 1;
	return { cx, cy, sx, sy, X, Y };
}

// Respuesta temporal de un lazo: si el sistema no es estable se recorta a ±3 para ver solo el arranque.
// extra: { step, nombre, final (valor final: linea de referencia), banda (lineas del ±5 %), vlines }
export function plotRespuesta(cv, t, y, estable, extra = {}) {
	const cota = estable ? null : 3;
	plot(cv, [{ x: t, y: cota ? y.map((v) => Math.max(-cota, Math.min(cota, v))) : y, c: estable ? C.main : C.red, step: extra.step, name: extra.nombre || "c" }], {
		x1: t[t.length - 1], y0: cota ? -cota : Math.min(0, ...y), y1: cota || Math.max(extra.final !== undefined && isFinite(extra.final) ? extra.final * 1.3 : 1.3, Math.max(...y) * 1.1),
		hlines: extra.final !== undefined && isFinite(extra.final) && estable ? [{ y: extra.final, c: C.mut }, ...(extra.banda ? [{ y: extra.final * 1.05, c: "rgba(192,57,43,0.55)" }, { y: extra.final * 0.95, c: "rgba(192,57,43,0.55)" }] : [])] : [], vlines: extra.vlines || []
	});
}
