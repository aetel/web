// Registro de widgets: nombre usado en data-widget="..." -> funcion que lo monta (root) y devuelve su redibujado.
// Un test estatico (lista de preguntas con "correcta") y uno dinamico (plantillas) usan el mismo widget.
import { quiz } from "../quiz/quiz.js";
import { dibujaFigura } from "../quiz/figuras.js";
import { canvas } from "../lib/core.js";
import { SBM_WIDGETS } from "./sbm.js";
import { PROGRESO_WIDGETS } from "./progreso.js";
import { TEMA2_WIDGETS } from "./control/tema2.js";
import { EJERCICIOS_WIDGETS } from "./control/ejercicios.js";
import { DISCRETO_WIDGETS } from "./control/discreto.js";
import { LAZO_WIDGETS } from "./control/lazo.js";
import { P4_WIDGETS } from "./control/p4_barrido.js";
import { P3_WIDGETS } from "./control/p3_rp.js";
import { P4_PRUEBA_WIDGETS } from "./control/p4_prueba.js";
import { ANATOMIA_WIDGETS } from "./control/anatomia.js";
import { JUEGO_WIDGETS } from "./control/juego.js";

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
	...TEMA2_WIDGETS,
	...EJERCICIOS_WIDGETS,
	...DISCRETO_WIDGETS,
	...LAZO_WIDGETS,
	...P3_WIDGETS,
	...P4_WIDGETS,
	...P4_PRUEBA_WIDGETS,
	...ANATOMIA_WIDGETS,
	...JUEGO_WIDGETS
};
