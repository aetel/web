// Propagación de Ondas: campo vectorial 2D con su divergencia y rotacional.
import { select as selectBase, layout, canvas, setup, C, el, slider as sliderBase } from "../../lib/core.js";

import { examen } from "./examen.js";

// La libreria no pasa el valor al callback: estas envolturas lo leen del control.
function slider(parent, label, min, max, step, value, fn) {
	const s = sliderBase(parent, label, min, max, step, value, () => fn(s.value));
	return s;
}

function select(parent, label, options, value, fn) {
	const s = selectBase(parent, label, options, value, () => fn(s.value));
	return s;
}

const CAMPOS = {
	fuente: { txt: "x ux + y uy", f: (x, y) => [x, y], info: "Divergencia 2, rotacional 0: sale campo, no gira." },
	giro: { txt: "−y ux + x uy", f: (x, y) => [-y, x], info: "Divergencia 0, rotacional 2 uz: gira, no sale." },
	silla: { txt: "y ux + x uy", f: (x, y) => [y, x], info: "Divergencia 0, rotacional 0: solenoidal y conservativo." },
	mezcla: { txt: "(x − y) ux + (x + y) uy", f: (x, y) => [x - y, x + y], info: "Divergencia 2, rotacional 2 uz: sale y gira." }
};

function campo(root) {
	const { controls, view } = layout(root);
	let actual = "fuente";
	let cv, nota;
	function pinta() {
		const { g, w, h } = setup(cv);
		g.strokeStyle = C.main;
		g.fillStyle = C.main;
		const paso = Math.min(w, h) / 9;
		for (let i = -4; i <= 4; i++) {
			for (let j = -4; j <= 4; j++) {
				const [u, v] = CAMPOS[actual].f(i, j);
				const x = w / 2 + i * paso, y = h / 2 - j * paso, k = paso / 7;
				const x2 = x + u * k, y2 = y - v * k;
				g.beginPath();
				g.moveTo(x, y);
				g.lineTo(x2, y2);
				g.stroke();
				g.beginPath();
				g.arc(x2, y2, 2.5, 0, 2 * Math.PI);
				g.fill();
			}
		}
		nota.textContent = CAMPOS[actual].info + " El punto marca el extremo de cada flecha.";
	}
	select(controls, "Campo", Object.entries(CAMPOS).map(([k, c]) => [k, c.txt]), actual, (v) => {
		actual = v;
		pinta();
	});
	cv = canvas(view, 340);
	nota = el("p", "", view);
	pinta();
	return pinta;
}


// Onda plana: partículas de aire (desplazamiento) y curva de presión.
function onda(root) {
	const { controls, view } = layout(root);
	let fase = 0, lambdas = 2;
	let cv;
	function pinta() {
		const { g, w } = setup(cv);
		const k = (2 * Math.PI * lambdas) / w;
		const amp = 0.6 / k;
		g.fillStyle = C.main;
		for (let x = 0; x <= w; x += 9) {
			const xi = amp * Math.sin(fase - k * x);
			for (let y = 20; y <= 90; y += 14) {
				g.beginPath();
				g.arc(x + xi, y, 2, 0, 2 * Math.PI);
				g.fill();
			}
		}
		g.strokeStyle = C.main;
		g.beginPath();
		for (let x = 0; x <= w; x++) {
			const y = 170 - 45 * Math.cos(fase - k * x);
			x ? g.lineTo(x, y) : g.moveTo(x, y);
		}
		g.stroke();
		g.fillStyle = C.fg;
		g.fillText("Arriba: partículas de aire. Abajo: presión acústica.", 4, 232);
	}
	slider(controls, "Tiempo (ωt, rad)", 0, 12.6, 0.1, fase, (v) => { fase = +v; pinta(); });
	slider(controls, "Longitudes de onda a la vista", 1, 4, 1, lambdas, (v) => { lambdas = +v; pinta(); });
	cv = canvas(view, 240);
	el("p", "", view, "Donde las partículas se juntan, la presión es máxima.");
	pinta();
	return pinta;
}


// Onda esférica: desfase, impedancia y curvas de p y v según la distancia.
function esferica(root) {
	const { controls, view } = layout(root);
	let kr = 1;
	let cv, nota;
	function pinta() {
		const { g, w } = setup(cv);
		const th = Math.atan(1 / kr);
		const curva = (desfase, amp, color) => {
			g.strokeStyle = color;
			g.beginPath();
			for (let x = 0; x <= w; x++) {
				const y = 80 - amp * Math.cos((4 * Math.PI * x) / w - desfase);
				x ? g.lineTo(x, y) : g.moveTo(x, y);
			}
			g.stroke();
		};
		curva(0, 60, C.main);
		curva(th, 45, C.mut);
		nota.textContent = `θ = ${((th * 180) / Math.PI).toFixed(1)}°, |Z| / Zm = ${Math.cos(th).toFixed(3)}. Curva de color: presión. Gris: velocidad (escala ilustrativa).`;
	}
	slider(controls, "Distancia (k·r)", 0.1, 10, 0.1, kr, (v) => { kr = +v; pinta(); });
	cv = canvas(view, 160);
	nota = el("p", "", view);
	pinta();
	return pinta;
}


// Frontera entre dos medios: rayos, ángulo transmitido y reparto de energía.
function frontera(root) {
	const { controls, view } = layout(root);
	let ang = 30, v = 1.5, z = 2;
	let cv, nota;
	function pinta() {
		const { g, w, h } = setup(cv);
		const ti = (ang * Math.PI) / 180, st = v * Math.sin(ti);
		const cx = w / 2, cy = h / 2, L = h / 2 - 10;
		const rayo = (x, y, color) => {
			g.strokeStyle = color;
			g.beginPath();
			g.moveTo(cx, cy);
			g.lineTo(cx + L * x, cy + L * y);
			g.stroke();
		};
		g.lineWidth = 1;
		g.strokeStyle = C.grid;
		g.strokeRect(0, cy, w, 0);
		g.strokeRect(cx, 0, 0, h);
		g.lineWidth = 2.5;
		rayo(-Math.sin(ti), -Math.cos(ti), C.fg);
		rayo(Math.sin(ti), -Math.cos(ti), C.mut);
		if (st >= 1) {
			nota.textContent = "Reflexión total: R = 1, T = 0.";
			return;
		}
		const tt = Math.asin(st);
		rayo(Math.sin(tt), Math.cos(tt), C.main);
		const a = z * Math.cos(ti), b = Math.cos(tt);
		const R = ((a - b) / (a + b)) ** 2;
		nota.textContent = `θt = ${((tt * 180) / Math.PI).toFixed(1)}°, R = ${R.toFixed(3)}, T = ${(1 - R).toFixed(3)}`;
	}
	slider(controls, "Ángulo de incidencia (°)", 0, 89, 1, ang, (x) => { ang = +x; pinta(); });
	slider(controls, "v2 / v1", 0.5, 3, 0.1, v, (x) => { v = +x; pinta(); });
	slider(controls, "Z2 / Z1", 0.2, 5, 0.1, z, (x) => { z = +x; pinta(); });
	cv = canvas(view, 240);
	nota = el("p", "", view);
	pinta();
	return pinta;
}


// Polarización: curva que traza la punta de E.
function polarizacion(root) {
	const { controls, view } = layout(root);
	let ex = 1, ey = 1, d = 90;
	let cv;
	function pinta() {
		const { g, w, h } = setup(cv);
		const R = h / 2 - 10;
		g.strokeStyle = C.grid;
		g.strokeRect(w / 2, 0, 0, h);
		g.strokeRect(0, h / 2, w, 0);
		g.strokeStyle = C.main;
		g.lineWidth = 2;
		g.beginPath();
		for (let t = 0; t <= 6.3; t += 0.05) {
			const x = w / 2 + R * ex * Math.cos(t);
			const y = h / 2 - R * ey * Math.cos(t + (d * Math.PI) / 180);
			t ? g.lineTo(x, y) : g.moveTo(x, y);
		}
		g.stroke();
	}
	slider(controls, "Amplitud Ex", 0, 1, 0.1, ex, (v) => { ex = +v; pinta(); });
	slider(controls, "Amplitud Ey", 0, 1, 0.1, ey, (v) => { ey = +v; pinta(); });
	slider(controls, "Desfase δ (°)", -180, 180, 15, d, (v) => { d = +v; pinta(); });
	cv = canvas(view, 240);
	pinta();
	return pinta;
}


// Fresnel: reflectancia de cada componente según el ángulo.
function fresnel(root) {
	const { controls, view } = layout(root);
	let n = 1.5;
	let cv, nota;
	function pinta() {
		const { g, w, h } = setup(cv);
		const curva = (par, color) => {
			g.strokeStyle = color;
			g.beginPath();
			for (let a = 0; a <= 90; a += 0.25) {
				const ci = Math.cos((a * Math.PI) / 180);
				const st = Math.sin((a * Math.PI) / 180) / n;
				let R = 1;
				if (st < 1) {
					const ct = Math.sqrt(1 - st * st);
					const u = par ? ct : ci, v = n * (par ? ci : ct);
					R = ((u - v) / (u + v)) ** 2;
				}
				const x = (a / 90) * w, y = h - 5 - R * (h - 10);
				a ? g.lineTo(x, y) : g.moveTo(x, y);
			}
			g.stroke();
		};
		g.lineWidth = 2;
		curva(true, C.main);
		curva(false, C.mut);
		nota.textContent = `R de 0 a 1 frente al ángulo (0° a 90°). Color: paralela. Gris: perpendicular. Brewster: ${((Math.atan(n) * 180) / Math.PI).toFixed(1)}°`;
	}
	slider(controls, "n2 / n1", 0.4, 3, 0.1, n, (v) => { n = +v; pinta(); });
	cv = canvas(view, 220);
	nota = el("p", "", view);
	pinta();
	return pinta;
}


// Guía de placas en vacío: modos que se propagan.
function guia(root) {
	const { controls, view } = layout(root);
	let d = 5, f = 10;
	const nota = el("p", "", view);
	function pinta() {
		const fc1 = 15 / d; // GHz, con d en cm
		const n = Math.max(0, Math.ceil(f / fc1 - 1e-9) - 1);
		nota.textContent = n
			? `Corte del primer modo: ${fc1.toFixed(2)} GHz. Se propagan ${n} modos (n = 1 a ${n}).`
			: `Corte del primer modo: ${fc1.toFixed(2)} GHz. No se propaga ningún modo.`;
	}
	slider(controls, "Separación d (cm)", 0.5, 10, 0.5, d, (v) => { d = +v; pinta(); });
	slider(controls, "Frecuencia (GHz)", 1, 30, 0.5, f, (v) => { f = +v; pinta(); });
	pinta();
	return pinta;
}

export const PROPAGACION_WIDGETS = { "po-campo": campo, "po-onda": onda, "po-esferica": esferica, "po-frontera": frontera, "po-polarizacion": polarizacion, "po-fresnel": fresnel, "po-guia": guia, "po-examen": examen };
