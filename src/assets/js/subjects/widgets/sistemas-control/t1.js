// Tema 1: equivalente discreto (ZOH) de una planta continua y simulación por ecuación en diferencias.
import { C, el, slider, select, canvas, layout, plot, drawPlane, rows, codeBox, roots, simulate, simDisc, f2 } from "../../lib/core.js";
import { crearSistema } from "../../lib/ldr.js";
import { textoPoli, recorta } from "../../lib/t4.js";

const c4 = (x) => String(+x.toFixed(4)).replace(".", ",");

function eqdZoh(root) {
	const { controls, view } = layout(root);
	const tipo = select(controls, "Planta continua", [["vd", "1.er orden: G(s) = K/(τs + 1)"], ["pd", "Con integrador: G(s) = K/(s(τs + 1))"]], "vd", update);
	const K = slider(controls, "Ganancia K", 0.5, 5, 0.1, 2, update);
	const tau = slider(controls, "Constante de tiempo τ [s]", 0.05, 2, 0.05, 0.5, update);
	const T = slider(controls, "Periodo de muestreo T [s]", 0.01, 1.5, 0.01, 0.1, update);
	const res = el("div", "wg-res", controls);
	const code = codeBox(controls);
	const cr = canvas(view, 270);
	const cz = canvas(view, 240);
	function update() {
		const gs = crearSistema(tipo.value === "vd" ? "vc" : "pc", { KG: K.value, tau: tau.value });
		const gz = crearSistema(tipo.value, { KG: K.value, tau: tau.value, T: T.value });
		const tend = tipo.value === "vd" ? 6 * tau.value + 4 * T.value : 8 * tau.value + 1;
		const N = Math.max(3, Math.round(tend / T.value));
		const cont = simulate(gs.num, gs.den, () => 1, tend, tend / 2000);
		const yz = simDisc(gz.num, gz.den, N + 1);
		const tk = yz.map((_, k) => k * T.value);
		plot(cr, [
			{ x: cont.t, y: cont.y, c: C.mut, name: "c(t) continuo" },
			{ x: tk, y: yz, c: C.main, step: true, name: "c[k] del equivalente discreto" }
		], { x1: tend, y0: 0, y1: Math.max(...cont.y, ...yz) * 1.1 + 0.01 });
		const polos = roots(recorta(gz.den));
		drawPlane(cz, "z", polos, 1.3, { ceros: gz.num.length > 1 ? roots(recorta(gz.num)) : [] });
		const lista = [
			["Planta continua", tipo.value === "vd" ? `${f2(K.value)}/(${f2(tau.value)}s + 1)` : `${f2(K.value)}/(s(${f2(tau.value)}s + 1))`],
			["τ / T", f2(tau.value / T.value) + (tau.value / T.value < 3 ? " ⚠ muestreo lento" : "")]
		];
		if (tipo.value === "vd") {
			lista.push(["Polo a = e^(−T/τ)", c4(gz.a)], ["Ganancia b = K(1 − a)", c4(gz.b)], ["B₀G(z)", `${c4(gz.b)} / (z − ${c4(gz.a)})`], ["Ganancia estática", f2(gz.num[0] / (1 + gz.den[1]))]);
			code.text = ["// Simulador de la planta, cada T", "ck = " + c4(gz.a) + "*ck1 + " + c4(gz.b) + "*ak1;", "ck1 = ck; ak1 = ak;"].join("\n");
		} else {
			lista.push(["Polos de B₀G(z)", "z = 1 (integrador) y z = " + c4(gz.a)], ["B₀G(z)", `(${textoPoli(gz.num)}) / (${textoPoli(gz.den)})`]);
			code.text = "// B₀G(z) = (n1 z + n0) / ((z − 1)(z − a))\n// ck = (1 + a)*ck1 − a*ck2 + n1*ak1 + n0*ak2;";
		}
		rows(res, lista);
	}
	update();
	return update;
}

export const T1_WIDGETS = { "eqd-zoh": eqdZoh };
