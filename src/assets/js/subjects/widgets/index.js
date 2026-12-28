// Registro de widgets: nombre usado en data-widget="..." -> funcion que lo monta (root) y devuelve su redibujado.
// Un test estatico (lista de preguntas con "correcta") y uno dinamico (plantillas) usan el mismo widget.
import { quiz } from "../quiz/quiz.js";
import { dibujaFigura } from "../quiz/figuras.js";
import { canvas } from "../lib/core.js";
import { SBM_WIDGETS } from "./sbm/index.js";
import { PROGRESO_WIDGETS } from "./progreso.js";
import { SISTEMAS_CONTROL_WIDGETS } from "./sistemas-control/index.js";
import { CTF_WIDGETS } from "./CTF/index.js";
import { CALCULO_WIDGETS } from "./calculo-1/index.js";
import { PROPAGACION_WIDGETS } from "./propagacion-ondas/index.js";

// Figura generada por codigo en una pagina: <div data-widget="figura" data-fig='{"tipo":"lugar", ...}'></div>
function figura(root) {
	const f = JSON.parse(root.dataset.fig);
	const cv = canvas(root, f.alto || 300);
	cv.classList.add("wg-fig");
	const pinta = () => dibujaFigura(cv, f);
	pinta();
	return pinta;
}

export const REGISTRY = {
	"figura": figura,
	"quiz": quiz,
	"quiz-dinamico": quiz,
	...SBM_WIDGETS,
	...PROGRESO_WIDGETS,
	...SISTEMAS_CONTROL_WIDGETS,
	...CTF_WIDGETS,
	...CALCULO_WIDGETS,
	...PROPAGACION_WIDGETS
};
