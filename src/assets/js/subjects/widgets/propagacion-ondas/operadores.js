// Tema 1: exploradores interactivos de coordenadas, gradiente y campos vectoriales (divergencia, rotacional, flujo, circulación).
import { select, slider, layout, canvas, setup, rows, C, el } from "../../lib/core.js";

const RAD = Math.PI / 180;
const num = (v) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2).replace(".", ",");

function flecha(g, x1, y1, x2, y2, color, ancho = 1.5) {
	const a = Math.atan2(y2 - y1, x2 - x1);
	const punta = Math.min(8, Math.hypot(x2 - x1, y2 - y1) * 0.45);
	g.strokeStyle = color;
	g.fillStyle = color;
	g.lineWidth = ancho;
	g.beginPath();
	g.moveTo(x1, y1);
	g.lineTo(x2, y2);
	g.stroke();
	g.beginPath();
	g.moveTo(x2, y2);
	g.lineTo(x2 - punta * Math.cos(a - 0.45), y2 - punta * Math.sin(a - 0.45));
	g.lineTo(x2 - punta * Math.cos(a + 0.45), y2 - punta * Math.sin(a + 0.45));
	g.fill();
	g.lineWidth = 1;
}

// Permite mover la sonda pulsando o arrastrando sobre el lienzo (los deslizadores sirven con teclado).
function arrastre(cv, fn) {
	const mueve = (e) => {
		const r = cv.getBoundingClientRect();
		fn(e.clientX - r.left, e.clientY - r.top, r.width, r.height);
	};
	cv.style.touchAction = "none";
	cv.style.cursor = "crosshair";
	cv.addEventListener("pointerdown", (e) => {
		cv.setPointerCapture(e.pointerId);
		mueve(e);
	});
	cv.addEventListener("pointermove", (e) => {
		if (cv.hasPointerCapture(e.pointerId)) {
			mueve(e);
		}
	});
}

const limita = (v, m) => Math.max(-m, Math.min(m, v));

// Un mismo punto visto en cartesianas, cilíndricas y esféricas.
function coordenadas(root) {
	const { controls, view } = layout(root);
	let cv, res;
	const s = {};
	function pinta() {
		const x = s.x.value, y = s.y.value, z = s.z.value;
		const rho = Math.hypot(x, y);
		const r = Math.hypot(rho, z);
		const phi = Math.atan2(y, x);
		const theta = Math.atan2(rho, z);
		const { g, w, h } = setup(cv);
		const giro = s.vista.value * RAD;
		const esc = Math.min(w, h) / 11;
		const P = (a, b, c) => {
			const u = b * Math.cos(giro) - a * Math.sin(giro);
			const prof = a * Math.cos(giro) + b * Math.sin(giro);
			return [w / 2 + u * esc * 1.2, h / 2 + (prof * 0.45 - c) * esc];
		};
		const linea = (a, b, color, trazos = []) => {
			g.strokeStyle = color;
			g.setLineDash(trazos);
			g.beginPath();
			g.moveTo(...P(...a));
			g.lineTo(...P(...b));
			g.stroke();
			g.setLineDash([]);
		};
		const O = [0, 0, 0];
		g.font = "13px sans-serif";
		for (const [eje, nombre] of [[[4, 0, 0], "X"], [[0, 4, 0], "Y"], [[0, 0, 4], "Z"]]) {
			linea(O, eje, C.mut);
			g.fillStyle = C.mut;
			g.fillText(nombre, ...P(...eje.map((v) => v * 1.12)));
		}
		linea([x, 0, 0], [x, y, 0], C.grid, [4, 3]);
		linea([0, y, 0], [x, y, 0], C.grid, [4, 3]);
		g.lineWidth = 2;
		linea(O, [x, y, 0], C.blue);
		linea([x, y, 0], [x, y, z], C.green, [5, 4]);
		linea(O, [x, y, z], C.red);
		g.strokeStyle = C.orange;
		g.beginPath();
		for (let i = 0; i <= 30; i++) {
			const a = (phi * i) / 30;
			const p = P(1.2 * Math.cos(a), 1.2 * Math.sin(a), 0);
			i ? g.lineTo(...p) : g.moveTo(...p);
		}
		g.stroke();
		g.lineWidth = 1;
		g.fillStyle = C.red;
		g.beginPath();
		g.arc(...P(x, y, z), 5, 0, 2 * Math.PI);
		g.fill();
		g.fillStyle = C.fg;
		g.fillText("Azul: ρ. Verde: z. Rojo: r. Naranja: φ.", 6, h - 8);
		rows(res, [
			["Cartesianas (x, y, z)", `(${num(x)}; ${num(y)}; ${num(z)})`],
			["Cilíndricas (ρ, φ, z)", `(${num(rho)}; ${num(phi / RAD)}°; ${num(z)})`],
			["Esféricas (r, θ, φ)", `(${num(r)}; ${num(theta / RAD)}°; ${num(phi / RAD)}°)`]
		]);
	}
	s.x = slider(controls, "x", -3, 3, 0.1, 2, pinta);
	s.y = slider(controls, "y", -3, 3, 0.1, 2, pinta);
	s.z = slider(controls, "z", -3, 3, 0.1, 2, pinta);
	s.vista = slider(controls, "Girar la vista (°)", 0, 90, 1, 30, pinta);
	cv = canvas(view, 340);
	res = el("div", "wg-res", view);
	pinta();
	return pinta;
}

const ESCALARES = {
	colina: {
		txt: "Colina: 10·exp(−(x² + y²)/6)",
		f: (x, y) => 10 * Math.exp(-(x * x + y * y) / 6),
		grad: (x, y) => [-x / 3, -y / 3].map((v) => v * 10 * Math.exp(-(x * x + y * y) / 6))
	},
	rampa: { txt: "Rampa: 2x + y", f: (x, y) => 2 * x + y, grad: () => [2, 1] },
	silla: { txt: "Silla: x² − y²", f: (x, y) => x * x - y * y, grad: (x, y) => [2 * x, -2 * y] }
};

// Campo escalar como mapa de color y gradiente en el punto elegido.
function gradiente(root) {
	const { controls, view } = layout(root);
	const L = 4;
	let cv, res;
	const sel = select(controls, "Campo escalar f(x, y)", Object.entries(ESCALARES).map(([k, c]) => [k, c.txt]), "colina", () => pinta());
	const sx = slider(controls, "Sonda x", -L, L, 0.1, 1.5, () => pinta());
	const sy = slider(controls, "Sonda y", -L, L, 0.1, 1, () => pinta());
	const sa = slider(controls, "Dirección en la que caminas (°)", 0, 360, 5, 0, () => pinta());
	function pinta() {
		const { f, grad } = ESCALARES[sel.value];
		const { g, w, h } = setup(cv);
		const e = Math.min(w, h) / (2 * L);
		const lado = 2 * L * e;
		const x0 = (w - lado) / 2;
		const X = (x) => w / 2 + x * e, Y = (y) => h / 2 - y * e;
		const n = 40, paso = (2 * L) / n;
		const vals = [];
		for (let i = 0; i < n; i++) {
			for (let j = 0; j < n; j++) {
				vals.push(f(-L + (i + 0.5) * paso, -L + (j + 0.5) * paso));
			}
		}
		const min = Math.min(...vals), max = Math.max(...vals);
		vals.forEach((v, k) => {
			const i = Math.floor(k / n), j = k % n;
			const t = (v - min) / (max - min);
			g.fillStyle = `hsl(${220 - 200 * t} 70% 72%)`;
			g.fillRect(x0 + i * paso * e, lado - (j + 1) * paso * e, paso * e + 1, paso * e + 1);
		});
		const x = sx.value, y = sy.value;
		const [gx, gy] = grad(x, y);
		const mod = Math.hypot(gx, gy);
		const a = sa.value * RAD;
		const largo = mod > 0.01 ? Math.min(2.2, 0.4 + mod * 0.4) / mod : 0;
		flecha(g, X(x), Y(y), X(x + Math.cos(a) * 1.3), Y(y + Math.sin(a) * 1.3), "#5a5a5a", 2);
		flecha(g, X(x), Y(y), X(x + gx * largo), Y(y + gy * largo), "#1b1b1b", 3);
		g.fillStyle = "#1b1b1b";
		g.beginPath();
		g.arc(X(x), Y(y), 4, 0, 2 * Math.PI);
		g.fill();
		g.font = "13px sans-serif";
		g.fillText("Azul: valor bajo. Rojo: valor alto.", x0 + 6, 16);
		rows(res, [
			["Valor f en la sonda", num(f(x, y))],
			["Gradiente (flecha negra)", `(${num(gx)}; ${num(gy)})`],
			["Pendiente máxima |∇f|", num(mod)],
			["Pendiente al caminar (flecha gris)", num(gx * Math.cos(a) + gy * Math.sin(a))]
		]);
	}
	cv = canvas(view, 360);
	res = el("div", "wg-res", view);
	arrastre(cv, (px, py, w, h) => {
		const e = Math.min(w, h) / (2 * L);
		sx.value = limita((px - w / 2) / e, L);
		sy.value = limita((h / 2 - py) / e, L);
		pinta();
	});
	pinta();
	return pinta;
}

const VECTORIALES = {
	fuente: { txt: "Fuente: (x, y)", f: (x, y) => [x, y], info: "Las flechas salen de todos los puntos: hay divergencia positiva en todo el plano y ningún giro." },
	sumidero: { txt: "Sumidero: (−x, −y)", f: (x, y) => [-x, -y], info: "Las flechas convergen: divergencia negativa en todo el plano." },
	giro: { txt: "Giro rígido: (−y, x)", f: (x, y) => [-y, x], info: "Gira como un disco: rotacional constante y divergencia nula." },
	cizalla: { txt: "Cizalla: (y, 0)", f: (x, y) => [y, 0], info: "Las líneas son rectas, pero la rueda gira porque el campo empuja distinto por arriba y por abajo." },
	remolino: { txt: "Remolino ideal: (−y, x)/ρ²", f: (x, y) => { const r2 = x * x + y * y || 1; return [-y / r2, x / r2]; }, info: "Fuera del eje el rotacional es cero. Si el círculo rodea el eje, la circulación vale 2π: el eje es un agujero del dominio y ahí Stokes no se puede aplicar." },
	silla: { txt: "Silla: (y, x)", f: (x, y) => [y, x], info: "Ni fuentes ni giro: solenoidal y conservativo a la vez." },
	mezcla: { txt: "Mezcla: (x − y, x + y)", f: (x, y) => [x - y, x + y], info: "Sale campo y además gira." }
};

// Campo vectorial con una sonda: divergencia y rotacional puntuales, flujo y circulación por un círculo.
function campo(root) {
	const { controls, view } = layout(root);
	const L = 4;
	let cv, res, nota;
	let angulo = 0, ultimo = 0, rz = 0, visible = false, animando = false;
	const sel = select(controls, "Campo vectorial", Object.entries(VECTORIALES).map(([k, c]) => [k, c.txt]), "fuente", () => pinta());
	const sx = slider(controls, "Sonda x", -3, 3, 0.1, 1.5, () => pinta());
	const sy = slider(controls, "Sonda y", -3, 3, 0.1, 1, () => pinta());
	const sr = slider(controls, "Radio del círculo", 0.3, 2.5, 0.1, 1, () => pinta());
	const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	function pinta() {
		const { f, info } = VECTORIALES[sel.value];
		const { g, w, h } = setup(cv);
		const e = Math.min(w, h) / (2 * L + 2);
		const X = (x) => w / 2 + x * e, Y = (y) => h / 2 - y * e;
		for (let i = -L; i <= L; i++) {
			for (let j = -L; j <= L; j++) {
				const [u, v] = f(i, j);
				const mod = Math.hypot(u, v);
				if (mod > 0) {
					const k = Math.min(0.8, 0.25 + mod * 0.12) / mod;
					flecha(g, X(i), Y(j), X(i + u * k), Y(j + v * k), C.main);
				}
			}
		}
		const x = sx.value, y = sy.value, R = sr.value, d = 1e-4;
		const div = (f(x + d, y)[0] - f(x - d, y)[0] + f(x, y + d)[1] - f(x, y - d)[1]) / (2 * d);
		rz = (f(x + d, y)[1] - f(x - d, y)[1] - f(x, y + d)[0] + f(x, y - d)[0]) / (2 * d);
		let flujo = 0, circ = 0;
		const N = 720;
		for (let i = 0; i < N; i++) {
			const t = (2 * Math.PI * (i + 0.5)) / N;
			const [u, v] = f(x + R * Math.cos(t), y + R * Math.sin(t));
			const dl = (2 * Math.PI * R) / N;
			flujo += (u * Math.cos(t) + v * Math.sin(t)) * dl;
			circ += (v * Math.cos(t) - u * Math.sin(t)) * dl;
		}
		// Integrales en el disco, para comparar con Gauss y Stokes. El remolino es nulo en ambas fuera del eje.
		let intDiv = 0, intRot = 0;
		const M = sel.value === "remolino" ? 0 : 24;
		for (let i = 0; i < M; i++) {
			const q = (R * (i + 0.5)) / M;
			for (let j = 0; j < M; j++) {
				const t = (2 * Math.PI * (j + 0.5)) / M;
				const a = x + q * Math.cos(t), b = y + q * Math.sin(t);
				const dA = (q * R * 2 * Math.PI) / (M * M);
				intDiv += ((f(a + d, b)[0] - f(a - d, b)[0] + f(a, b + d)[1] - f(a, b - d)[1]) / (2 * d)) * dA;
				intRot += ((f(a + d, b)[1] - f(a - d, b)[1] - f(a, b + d)[0] + f(a, b - d)[0]) / (2 * d)) * dA;
			}
		}
		g.strokeStyle = C.orange;
		g.lineWidth = 2;
		g.beginPath();
		g.arc(X(x), Y(y), R * e, 0, 2 * Math.PI);
		g.stroke();
		g.strokeStyle = C.red;
		g.lineWidth = 3;
		for (let k = 0; k < 4; k++) {
			const a = angulo + (k * Math.PI) / 2;
			g.beginPath();
			g.moveTo(X(x), Y(y));
			g.lineTo(X(x) + 16 * Math.cos(a), Y(y) - 16 * Math.sin(a));
			g.stroke();
		}
		g.lineWidth = 1;
		const singular = sel.value === "remolino" && Math.hypot(x, y) < 0.05;
		rows(res, [
			["Divergencia en la sonda", singular ? "no definida" : num(div)],
			["Rotacional en la sonda (componente z)", singular ? "no definido" : num(rz)],
			["Flujo que sale del círculo", num(flujo)],
			["Gauss: integral de la divergencia dentro", num(intDiv)],
			["Circulación por el círculo", num(circ)],
			["Stokes: integral del rotacional dentro", num(intRot)]
		]);
		if (singular) {
			rz = 0;
		}
		nota.textContent = info;
		anima();
	}
	function cuadro(t) {
		if (!visible || Math.abs(rz) < 0.01) {
			animando = false;
			return;
		}
		// La rueda gira a la mitad del rotacional (velocidad angular local).
		angulo += (rz / 2) * Math.min(0.05, (t - ultimo) / 1000);
		ultimo = t;
		pinta();
		requestAnimationFrame(cuadro);
	}
	function anima() {
		if (!animando && visible && !quieto && Math.abs(rz) >= 0.01) {
			animando = true;
			ultimo = performance.now();
			requestAnimationFrame(cuadro);
		}
	}
	cv = canvas(view, 380);
	res = el("div", "wg-res", view);
	nota = el("p", "wg-note", view);
	arrastre(cv, (px, py, w, h) => {
		const e = Math.min(w, h) / (2 * L + 2);
		sx.value = limita((px - w / 2) / e, 3);
		sy.value = limita((h / 2 - py) / e, 3);
		pinta();
	});
	new IntersectionObserver(([en]) => {
		visible = en.isIntersecting;
		anima();
	}).observe(cv);
	pinta();
	return pinta;
}

export const OPERADORES_WIDGETS = { "po-coords": coordenadas, "po-gradiente": gradiente, "po-campo": campo };
