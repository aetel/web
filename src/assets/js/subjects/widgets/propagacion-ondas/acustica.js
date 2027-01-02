// Temas 2 y 3: calculadora de niveles sonoros y mapa de interferencia de dos focos.
import { slider, layout, canvas, setup, rows, el } from "../../lib/core.js";

const Z = 415;

function decibelios(root) {
	const { controls, view } = layout(root);
	let res;
	const s = {};
	function pinta() {
		const db = +s.db.value, f = +s.f.value;
		const I = 1e-12 * 10 ** (db / 10);
		const p = Math.sqrt(2 * Z * I);
		const v = p / Z;
		const e = (x) => x.toExponential(2).replace(".", ",");
		rows(res, [
			["Intensidad (W/m²)", e(I)],
			["Amplitud de presión (Pa)", e(p)],
			["Velocidad de partícula (m/s)", e(v)],
			["Desplazamiento (m)", e(v / (2 * Math.PI * f))],
			["Longitud de onda (m)", e(343 / f)]
		]);
	}
	s.db = slider(controls, "Nivel (dB)", 0, 130, 1, 60, pinta);
	s.f = slider(controls, "Frecuencia (Hz)", 20, 10000, 10, 1000, pinta);
	res = el("div", "wg-res", view);
	pinta();
	return pinta;
}

function interferencia(root) {
	const { controls, view } = layout(root);
	let cv;
	const s = {};
	function pinta() {
		const d = +s.d.value, k = (2 * Math.PI) / +s.l.value, fi = (+s.fi.value * Math.PI) / 180;
		const { g, w, h } = setup(cv);
		const paso = 5, esc = w / 10;
		for (let i = 0; i < w; i += paso) {
			for (let j = 0; j < h; j += paso) {
				const x = (i - w / 2) / esc, y = (j - h / 2) / esc;
				const r1 = Math.max(0.3, Math.hypot(x + d / 2, y));
				const r2 = Math.max(0.3, Math.hypot(x - d / 2, y));
				const delta = k * (r1 - r2) + fi;
				// Amplitud relativa a la suma en fase, para ver las franjas también lejos.
				const a = Math.sqrt(1 / (r1 * r1) + 1 / (r2 * r2) + (2 * Math.cos(delta)) / (r1 * r2)) / (1 / r1 + 1 / r2);
				g.fillStyle = `hsl(185 70% ${15 + 75 * a}%)`;
				g.fillRect(i, j, paso, paso);
			}
		}
		g.fillStyle = "#c0392b";
		for (const x of [-d / 2, d / 2]) {
			g.beginPath();
			g.arc(w / 2 + x * esc, h / 2, 5, 0, 2 * Math.PI);
			g.fill();
		}
	}
	s.d = slider(controls, "Separación entre focos (m)", 0.2, 5, 0.1, 2, pinta);
	s.l = slider(controls, "Longitud de onda (m)", 0.3, 3, 0.1, 1, pinta);
	s.fi = slider(controls, "Desfase entre focos (°)", 0, 360, 5, 0, pinta);
	cv = canvas(view, 320);
	el("p", "wg-note", view, "Claro: los focos se refuerzan. Oscuro: se cancelan.");
	pinta();
	return pinta;
}

export const ACUSTICA_WIDGETS = { "po-decibelios": decibelios, "po-interferencia": interferencia };
