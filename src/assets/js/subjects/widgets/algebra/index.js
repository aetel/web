import { el, slider, select, layout, canvas, setup, C } from "../../lib/core.js";
import { lab } from "../lab/lab.js";
import { tetris3d } from "./tetris.js";

const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const n = (v) => v.toFixed(2).replace(".", ",");

function linea(g, x1, y1, x2, y2, color, ancho = 1) {
	g.strokeStyle = color;
	g.lineWidth = ancho;
	g.beginPath();
	g.moveTo(x1, y1);
	g.lineTo(x2, y2);
	g.stroke();
}

// Ejecuta f(t) con t de 0 a 1; cancela la animación anterior
function animador() {
	let id = 0;
	return (f, ms = 1500) => {
		cancelAnimationFrame(id);
		if (quieto) {
			f(1);
			return;
		}
		const t0 = performance.now();
		const paso = (ahora) => {
			const t = Math.min(1, Math.max(0, (ahora - t0) / ms));
			f(t);
			if (t < 1) {
				id = requestAnimationFrame(paso);
			}
		};
		id = requestAnimationFrame(paso);
	};
}

function transformacion(root) {
	const { controls, view } = layout(root);
	const tipos = [["rot", "Rotación"], ["esc", "Escalado"], ["ciz", "Cizalla"], ["ref", "Simetría"], ["pro", "Proyección"], ["sim", "Simétrica (autovectores)"]];
	const tipo = select(controls, "Transformación", tipos, root.dataset.tipo || "rot", () => play());
	const p = slider(controls, "Ángulo (°) o parámetro ×45", -180, 180, 5, 60, () => pinta(1));
	const btn = el("button", "", controls, "Animar");
	const cv = canvas(view, 340);
	const info = el("p", "", view);
	const anim = animador();
	function matriz() {
		const a = p.value * Math.PI / 180;
		const k = p.value / 45;
		const c = Math.cos(a);
		const s = Math.sin(a);
		return {
			rot: [c, -s, s, c],
			esc: [k, 0, 0, 1],
			ciz: [1, k, 0, 1],
			ref: [Math.cos(2 * a), Math.sin(2 * a), Math.sin(2 * a), -Math.cos(2 * a)],
			pro: [c * c, c * s, c * s, s * s],
			sim: [2, 1, 1, 2]
		}[tipo.value];
	}
	function pinta(t) {
		const M = matriz();
		const [a, b, c, d] = M.map((v, i) => (i === 0 || i === 3 ? 1 : 0) * (1 - t) + v * t);
		const { g, w, h } = setup(cv);
		const u = 45;
		const P = (x, y) => [w / 2 + u * (a * x + b * y), h / 2 - u * (c * x + d * y)];
		linea(g, 0, h / 2, w, h / 2, C.mut);
		linea(g, w / 2, 0, w / 2, h, C.mut);
		for (let i = -5; i <= 5; i++) {
			linea(g, ...P(i, -5), ...P(i, 5), C.grid);
			linea(g, ...P(-5, i), ...P(5, i), C.grid);
		}
		linea(g, ...P(0, 0), ...P(1, 0), C.red, 4);
		linea(g, ...P(0, 0), ...P(0, 1), C.green, 4);
		linea(g, ...P(0, 0), ...P(2, 1), C.blue, 3);
		if (tipo.value === "sim") {
			linea(g, ...P(0, 0), ...P(1, 1), C.orange, 3);
			linea(g, ...P(0, 0), ...P(-1, 1), C.orange, 3);
		}
		info.textContent = `Matriz: [${n(M[0])}  ${n(M[1])} ; ${n(M[2])}  ${n(M[3])}]. Determinante: ${n(M[0] * M[3] - M[1] * M[2])}`;
	}
	const play = () => anim(pinta);
	btn.addEventListener("click", play);
	play();
	return () => pinta(1);
}

function regresion(root) {
	const { controls, view } = layout(root);
	const btn = el("button", "", controls, "Borrar puntos");
	const cv = canvas(view, 300);
	cv.style.cursor = "crosshair";
	const info = el("p", "", view);
	let pts = [[1, 2], [3, 3], [5, 6], [8, 7]];
	const X = (x, w) => x * w / 10;
	const Y = (y, h) => h - y * h / 10;
	function pinta() {
		const { g, w, h } = setup(cv);
		for (let i = 1; i < 10; i++) {
			linea(g, X(i, w), 0, X(i, w), h, C.grid);
			linea(g, 0, Y(i, h), w, Y(i, h), C.grid);
		}
		let sx = 0;
		let sy = 0;
		let sxx = 0;
		let sxy = 0;
		for (const [x, y] of pts) {
			sx += x;
			sy += y;
			sxx += x * x;
			sxy += x * y;
		}
		const det = pts.length * sxx - sx * sx;
		const ok = pts.length > 1 && det > 1e-9;
		const m = ok ? (pts.length * sxy - sx * sy) / det : 0;
		const q = ok ? (sy - m * sx) / pts.length : 0;
		if (ok) {
			linea(g, 0, Y(q, h), w, Y(q + 10 * m, h), C.blue, 2);
		}
		for (const [x, y] of pts) {
			if (ok) {
				linea(g, X(x, w), Y(y, h), X(x, w), Y(m * x + q, h), C.red, 2);
			}
			g.fillStyle = C.fg;
			g.beginPath();
			g.arc(X(x, w), Y(y, h), 4, 0, 2 * Math.PI);
			g.fill();
		}
		info.textContent = ok ? `y = ${n(m)}x + ${n(q)}. Toca para añadir puntos.` : "Añade dos puntos con distinta x.";
	}
	cv.addEventListener("click", (e) => {
		pts.push([e.offsetX * 10 / cv.clientWidth, 10 - e.offsetY * 10 / cv.clientHeight]);
		pinta();
	});
	btn.addEventListener("click", () => {
		pts = [];
		pinta();
	});
	pinta();
	return pinta;
}

function muelle(root) {
	const { controls, view } = layout(root);
	const a = slider(controls, "Amortiguamiento a", 0, 8, 0.1, 0.8, () => play());
	const b = slider(controls, "Rigidez b", 1, 20, 0.5, 9, () => play());
	const btn = el("button", "", controls, "Soltar");
	const cv = canvas(view, 260);
	const info = el("p", "", view);
	const anim = animador();
	function pinta(t) {
		const { g, w, h } = setup(cv);
		const dt = 0.005;
		let y = 1;
		let v = 0;
		let x = 60;
		let yy = h / 2 - y * 100;
		linea(g, 0, h / 2, w, h / 2, C.grid);
		for (let i = 1; i <= 2000 * t; i++) {
			v -= (a.value * v + b.value * y) * dt;
			y += v * dt;
			const x2 = 60 + (w - 60) * i / 2000;
			const y2 = h / 2 - y * 100;
			linea(g, x, yy, x2, y2, C.blue, 2);
			x = x2;
			yy = y2;
		}
		linea(g, 30, 0, 30, h / 2 - y * 100, C.mut, 2);
		g.fillStyle = C.orange;
		g.fillRect(15, h / 2 - y * 100 - 12, 30, 24);
		const D = a.value ** 2 - 4 * b.value;
		info.textContent = D > 1e-9 ? "Dos raíces reales: vuelve sin oscilar." : D < -1e-9 ? `Raíces ${n(-a.value / 2)} ± ${n(Math.sqrt(-D) / 2)}j: oscila.` : "Raíz doble: amortiguamiento crítico.";
	}
	const play = () => anim(pinta, 5000);
	btn.addEventListener("click", play);
	play();
	return () => pinta(1);
}

export const ALGEBRA_WIDGETS = {
	"alg-transformacion": transformacion,
	"alg-regresion": regresion,
	"alg-muelle": muelle,
	"alg-tetris3d": tetris3d,
	"alg-lab": lab
};
