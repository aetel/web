// Reto UPS (CTF): mismo lenguaje visual que sistemas-control/lazo.js (caja
// .wg-box, flechas .wg-arrow, plot() con hlines para los umbrales) aplicado
// al lazo de carga del cargador de baterías de plomo que los jugadores
// intentan saltarse. Vive en su propia carpeta widgets/CTF/ para no mezclar
// contenido de reto con el material de la asignatura.
//
// Modelo de planta deliberadamente simple (1.er orden, igual que G tipo "o1"
// en lazo.js) porque lo que importa aquí no es la precisión electroquímica
// sino que el jugador VEA el efecto de tocar FLOAT_VOLTAGE_MV y
// CHARGE_RAMP_MVPS -- los mismos nombres que app/charge_profile.h del
// firmware real -- sobre Vbatt(t) frente a los umbrales fijos de Steve.
import { el, layout, slider, canvas, plot, rows, C } from "../../lib/core.js";

const TAU = 6; // s, inercia combinada bateria+PI a efectos de la demo
const V_MIN = 11000, V_MAX = 16500;
const GASS_MV = 14700, HARD_MV = 15200, RATE_TRIP_MVPS = 150;

function upsCtfWidget(root) {
	const { controls, view } = layout(root);

	// ---- diagrama de bloques ----
	const bd = el("div", "wg-bd", view);
	const fila = el("div", "wg-bd-row", bd);
	const nodo = (t) => el("span", "wg-node", fila, t);
	const flecha = () => el("span", "wg-arrow", fila, "→");
	const caja = (t, sub) => {
		const b = el("div", "wg-box", fila);
		el("div", "wg-box-t", b, t);
		if (sub) {
			el("div", "wg-par", b, sub);
		}
		return b;
	};
	nodo("Setpoint");
	flecha();
	caja("Regulador PI", "app/control.c");
	flecha();
	caja("TIM1 PWM", "duty → CCR1");
	flecha();
	caja("Buck-boost", "potencia");
	flecha();
	nodo("Baterías");
	const fb = el("div", "wg-bd-row wg-bd-fb", bd);
	el("span", "wg-arrow", fb, "←");
	el("span", "wg-node", fb, "ADC1 (Vbatt sense)");

	// ---- lo que el jugador "recompila y firma" ----
	const floatV = slider(controls, "FLOAT_VOLTAGE_MV (objetivo)", 12000, 16000, 50, 13700, () => {});
	const ramp = slider(controls, "CHARGE_RAMP_MVPS (rampa)", 5, 400, 5, 40, () => {});
	el("p", "wg-note", controls,
		`Umbrales de fábrica, no tocables desde el firmware del cargador: ` +
		`GASSING_THRESHOLD_MV = ${GASS_MV} · STEVE_HARD_TRIP_MV = ${HARD_MV} · ` +
		`STEVE_RATE_TRIP_MVPS = ${RATE_TRIP_MVPS}.`);
	const btn = el("button", "wg-opt", controls, "Reiniciar simulación");
	const res = el("div", "wg-res", controls);
	const cv = canvas(view, 240);

	let vMv, setMv, gas, rateAvg, overT, running, times, vs, t, last;

	function estado(txt, color) {
		rows(res, [
			["Steve", `<b style="color:${color}">${txt}</b>`],
			["Vbatt", (vMv / 1000).toFixed(2) + " V"],
			["Setpoint", (setMv / 1000).toFixed(2) + " V"],
			["Gas acumulado", Math.min(100, Math.round(gas / 4)) + " %"],
		]);
	}

	function reset() {
		vMv = 13200;
		setMv = floatV.value;
		gas = 0;
		rateAvg = 0;
		overT = 0;
		running = true;
		times = [0];
		vs = [vMv];
		t = 0;
		last = performance.now();
		estado("vigilando", C.main);
		render();
	}

	function step(dt) {
		if (!running) {
			return;
		}
		t += dt;
		const maxStep = ramp.value * dt;
		const diff = floatV.value - setMv;
		setMv += Math.sign(diff) * Math.min(Math.abs(diff), maxStep);
		const prev = vMv;
		vMv += (setMv - vMv) * (dt / TAU);
		const dv = (vMv - prev) / dt;
		rateAvg += (Math.abs(dv) - rateAvg) * Math.min(1, dt / 2);
		if (vMv > GASS_MV) {
			gas += (vMv - GASS_MV) * dt * 0.02;
		}
		times.push(t);
		vs.push(vMv);
		while (times.length > 1 && t - times[0] > 25) {
			times.shift();
			vs.shift();
		}

		if (vMv >= HARD_MV) {
			running = false;
			estado("corte duro — te expulsa a la 404", C.red);
			return;
		}
		if (rateAvg >= RATE_TRIP_MVPS) {
			overT += dt;
			if (overT > 2) {
				running = false;
				estado("ritmo sospechoso — te expulsa a la 404", C.red);
				return;
			}
		} else {
			overT = Math.max(0, overT - dt);
		}
		if (gas > 400) {
			running = false;
			estado("sistema corrompido — parámetros desbloqueados", C.orange);
			return;
		}
		estado("vigilando", C.main);
	}

	function render() {
		plot(cv, [{ x: times, y: vs, c: C.blue, name: "Vbatt" }], {
			x0: Math.max(0, t - 20), x1: Math.max(20, t), y0: V_MIN, y1: V_MAX, xl: "t [s]",
			hlines: [
				{ y: GASS_MV, c: C.orange, label: "gasificación" },
				{ y: HARD_MV, c: C.red, label: "corte Steve" },
			],
		});
	}

	function loop() {
		const now = performance.now();
		const dt = Math.min(0.25, (now - last) / 1000) * 6; // x6 para que se vea en minutos de reloj, no de pared
		last = now;
		step(dt);
		render();
		requestAnimationFrame(loop);
	}

	btn.addEventListener("click", reset);
	reset();
	requestAnimationFrame(loop);
	return render; // redibuja al cambiar de ancho (ver loader.js); la simulación sigue por su cuenta
}

export const UPS_CTF_WIDGETS = { "ups-ctf-lazo": upsCtfWidget };
