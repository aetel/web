// Tema 7: profundidad de penetración según material y frecuencia.
import { select, slider, layout, rows, el } from "../../lib/core.js";

const MATERIALES = { cobre: [5.8e7, 1, "Cobre"], aluminio: [3.5e7, 1, "Aluminio"], mar: [4, 81, "Agua de mar"], suelo: [0.01, 10, "Suelo seco-húmedo"] };

function penetracion(root) {
	const { controls, view } = layout(root);
	let res;
	const sel = select(controls, "Material", Object.entries(MATERIALES).map(([k, m]) => [k, m[2]]), "cobre", () => pinta());
	const sf = slider(controls, "Frecuencia: 10^x Hz", 1, 10, 0.1, 6, () => pinta());
	function pinta() {
		const [sigma, er] = MATERIALES[sel.value];
		const w = 2 * Math.PI * 10 ** sf.value;
		const mu = 4e-7 * Math.PI, eps = er * 8.854e-12;
		const q = sigma / (w * eps);
		// Fórmula general; log1p evita perder precisión cuando q es pequeño.
		const raiz = q < 1e-3 ? (q * q) / 2 : Math.expm1(0.5 * Math.log1p(q * q));
		const beta = w * Math.sqrt((mu * eps * raiz) / 2);
		const e = (x) => x.toExponential(2).replace(".", ",");
		rows(res, [
			["Frecuencia (Hz)", e(w / (2 * Math.PI))],
			["σ/ωε", e(q)],
			["Profundidad δ (m)", e(1 / beta)],
			["Atenuación (dB/m)", e(8.686 * beta)],
			["Comportamiento", q >= 50 ? "buen conductor" : "dieléctrico con pérdidas"]
		]);
	}
	res = el("div", "wg-res", view);
	pinta();
	return pinta;
}

export const CONDUCTORES_WIDGETS = { "po-penetracion": penetracion };
