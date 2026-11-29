// Widget "Mi progreso": rango, logros e historial de tests y juego (los datos viven en lib/progreso.js).
import { el, rows } from "../lib/core.js";
import { RANGOS, LOGROS, rango, leer, guardar, exportar, importar, reiniciar } from "../lib/progreso.js";

const VUELOS_IDS = [["dron", "🚁 Dron"], ["rover", "🚗 Rover"], ["crucero", "🚙 Crucero"], ["avion", "✈️ Avión"], ["cohete", "🚀 Cohete"], ["latencia", "🛰️ Latencia"]];

function panel(root) {
	root.classList.add("wg", "wg-progreso");
	const cuerpo = el("div", "wg-body", root);
	function pinta() {
		const g = leer();
		const r = rango(g.xp);
		cuerpo.textContent = "";
		el("div", "wg-rank", cuerpo).textContent = r.nombre;
		el("div", "wg-xp", cuerpo).appendChild(el("div", "wg-xp-bar")).style.width = r.pct + "%";
		el("div", "wg-note", cuerpo).textContent = r.next ? `${g.xp} XP · faltan ${r.next - g.xp} para «${r.sig}»` : `${g.xp} XP · rango máximo`;

		el("h3", "wg-bloque", cuerpo).textContent = "Logros";
		const lg = el("div", "wg-logros", cuerpo);
		for (const [id, [ico, nombre, desc]] of Object.entries(LOGROS)) {
			const t = el("div", "wg-logro" + (g.logros.includes(id) ? " on" : ""), lg);
			el("span", "wg-badge on", t).textContent = ico;
			el("span", "", t).textContent = ` ${nombre} · ${desc}`;
		}

		el("h3", "wg-bloque", cuerpo).textContent = "Juego";
		const j = g.juego;
		rows(el("div", "wg-res", cuerpo), [
			["Misiones superadas (plano s / plano z)", `${j.ms} / ${j.mz}`], ["Mejor racha en el duelo", j.mejor],
			["Jefes de concepto acertados", j.conc], ["Días seguidos", j.dias],
			...VUELOS_IDS.map(([id, t]) => [t, "★".repeat(j.vuelo[id] || 0) + "☆".repeat(3 - (j.vuelo[id] || 0))])
		]);

		el("h3", "wg-bloque", cuerpo).textContent = "Tests";
		const ids = Object.keys(g.tests);
		if (!ids.length) {
			el("p", "wg-note", cuerpo).textContent = "Todavía no has hecho ningún test.";
		}
		rows(el("div", "wg-res", cuerpo), ids.map((id) => {
			const t = g.tests[id];
			const dom = Object.values(t.preguntas || {}).filter((p) => p.ok).length;
			return [id, `${dom} de ${t.total || "?"} acertadas la última vez · mejor resultado ${t.mejor ?? "–"}/${t.total || "?"}`];
		}));

		el("h3", "wg-bloque", cuerpo).textContent = "Copia de seguridad";
		el("p", "wg-note", cuerpo).textContent = "El progreso se guarda en este navegador. Para llevarlo a otro dispositivo, expórtalo y vuelve a importarlo allí.";
		const fila = el("div", "wg-row", cuerpo);
		const bE = el("button", "wg-opt", fila);
		bE.textContent = "Exportar progreso";
		bE.addEventListener("click", () => {
			const a = el("a", "", document.body);
			a.href = URL.createObjectURL(new Blob([exportar()], { type: "application/json" }));
			a.download = "progreso-sistemas-control.json";
			a.click();
			a.remove();
		});
		const bI = el("button", "wg-opt", fila);
		bI.textContent = "Importar progreso";
		const fi = el("input", "", fila);
		fi.type = "file";
		fi.accept = "application/json";
		fi.hidden = true;
		bI.addEventListener("click", () => fi.click());
		fi.addEventListener("change", () => {
			const f = fi.files[0];
			if (f) {
				f.text().then((t) => {
					try {
						importar(t);
					} catch (e) {
						el("p", "wg-note", cuerpo).textContent = "El archivo no es un progreso válido.";
					}
				});
			}
		});
		const bR = el("button", "wg-opt", fila);
		bR.textContent = "Borrar todo";
		bR.addEventListener("click", () => {
			if (confirm("¿Borrar XP, logros, juego y resultados de los tests?")) {
				reiniciar();
			}
		});
	}
	window.addEventListener("progreso", pinta);
	pinta();
	return pinta;
}

export const PROGRESO_WIDGETS = { "progreso": panel };
