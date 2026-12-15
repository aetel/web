// Tema 4 (diseño de controladores), sin DOM: diseño directo de Truxal, coeficientes del PID discreto,
// sintonía por colocación de polos con el lugar de las raíces y un lazo discreto con saturación (windup).
import { conv, padd, roots, simDisc, simulate, measure } from "./matematicas.js";

const PI = Math.PI;

// ---------- polinomios (potencias descendentes) ----------
export const psub = (a, b) => padd(a, b.map((v) => -v));
export const pesc = (p, k) => p.map((v) => v * k);
export const grado = (p) => {
	let i = 0;
	while (i < p.length - 1 && Math.abs(p[i]) < 1e-12) {
		i++;
	}
	return p.length - 1 - i;
};
export const recorta = (p) => p.slice(p.length - 1 - grado(p));
export const pval = (p, x) => p.reduce((s, c) => s * x + c, 0);
// z^n
export const potencia = (n) => [1, ...new Array(n).fill(0)];

// 1,2346 -> "1,2346" con coma y sin ceros finales; signo menos tipografico
const num = (x, d = 4) => String(+Math.abs(x).toFixed(d)).replace(".", ",");

// "z² − 0,6694z + 0,4481"
export function textoPoli(p, v = "z", d = 4) {
	const q = recorta(p);
	const n = q.length - 1;
	const sup = ["", "", "²", "³", "⁴", "⁵", "⁶", "⁷"];
	let out = "";
	q.forEach((c, i) => {
		const e = n - i;
		if (Math.abs(c) < 1e-9) {
			return;
		}
		const cifra = num(c, d);
		const t = e === 0 ? cifra : (Math.abs(Math.abs(c) - 1) < 1e-9 ? "" : cifra) + v + (e > 1 ? sup[e] : "");
		out += out === "" ? (c < 0 ? "−" : "") + t : (c < 0 ? " − " : " + ") + t;
	});
	return out || "0";
}

// ---------- diseño directo de Truxal ----------
// planta = { num, den } (BG(z)); espec = { tipo: "1"|"2", ks, kp, Mp (0..1), erp (0..1), H (constante), auto }
// Con H(z) = h constante y e = r − v:  M(1) = (1 − erp)/h,  F = N_M·D_G / (N_G·(D_M − h·N_M)).
export function truxal(planta, espec) {
	const NG = recorta(planta.num);
	const DG = recorta(planta.den);
	const h = espec.H ?? 1;
	const g = grado(DG) - grado(NG);
	const base = espec.tipo === "2" ? 2 : 1;
	const r = espec.auto === false ? 0 : Math.max(0, g - base);
	const res = { g, r, base, NG, DG, h };
	let DM0;
	if (base === 1) {
		const ks1 = espec.ks - r;
		if (ks1 < 1) {
			return { ...res, error: `Con ${r} retardo(s) añadido(s) quedan ${ks1} muestras para el establecimiento: la especificación no es alcanzable con esta planta.` };
		}
		res.p = Math.exp(-PI / ks1);
		res.ks1 = ks1;
		DM0 = [1, -res.p];
	} else {
		const kp1 = espec.kp - r;
		if (kp1 < 2) {
			return { ...res, error: `Con ${r} retardo(s) añadido(s) el modelo necesita k′ₚ = ${kp1} < 2: el pico pedido llega demasiado pronto para esta planta.` };
		}
		res.kp1 = kp1;
		res.p = Math.pow(espec.Mp, 1 / kp1);
		res.fase = PI / kp1;
		DM0 = [1, -2 * res.p * Math.cos(res.fase), res.p * res.p];
	}
	res.DM = conv(DM0, potencia(r));
	res.M1 = (1 - espec.erp) / h;
	res.KM = res.M1 * pval(res.DM, 1);
	const NM = [res.KM];
	let NF = pesc(DG, res.KM);
	let DF = conv(NG, psub(res.DM, pesc(NM, h)));
	const lider = DF[grado(DF) === DF.length - 1 ? 0 : DF.length - 1 - grado(DF)];
	NF = recorta(NF).map((v) => v / lider);
	DF = recorta(DF).map((v) => v / lider);
	res.NF = NF;
	res.DF = DF;
	res.causal = grado(DF) >= grado(NF);
	res.integrador = Math.abs(pval(DF, 1)) < 1e-9;
	if (!res.causal) {
		return res;
	}
	// lazo cerrado: C/R = NF·NG / (DF·DG + h·NF·NG);  A/R = NF·DG / (DF·DG + h·NF·NG)
	const cl = padd(conv(DF, DG), pesc(conv(NF, NG), h));
	res.cl = cl;
	res.numC = conv(NF, NG);
	res.numA = conv(NF, DG);
	return res;
}

// ecuacion en diferencias de F = NF/DF (DF monico) como texto: a[k] = ...
export function ecuacionDiferencias(NF, DF) {
	const n = grado(DF);
	const nn = grado(NF);
	const dd = n - nn;
	const t = [];
	const R = recorta(DF);
	for (let i = 1; i <= n; i++) {
		const c = -R[i];
		if (Math.abs(c) > 1e-9) {
			t.push([c, `a[k${i > 0 ? "−" + i : ""}]`]);
		}
	}
	const Q = recorta(NF);
	Q.forEach((c, j) => {
		if (Math.abs(c) > 1e-9) {
			const lag = dd + j;
			t.push([c, lag === 0 ? "e[k]" : `e[k−${lag}]`]);
		}
	});
	return "a[k] = " + t.map(([c, s], i) => (i === 0 ? (c < 0 ? "−" : "") : c < 0 ? " − " : " + ") + (Math.abs(Math.abs(c) - 1) < 1e-9 ? "" : num(c, 4) + "·") + s).join("");
}

// ---------- PID discreto (Tustin en I, diferencia hacia atrás en D) ----------
// I, D: acciones activas. Devuelve q0, q1, q2 de F(z) = (q0 + q1 z⁻¹ + q2 z⁻²)/(1 − z⁻¹)
export function coefPID(Kp, Ti, Td, T, I = true, D = true) {
	const ci = I ? T / (2 * Ti) : 0;
	const cd = D ? Td / T : 0;
	return { q0: Kp * (1 + ci + cd), q1: Kp * (-1 + ci - 2 * cd), q2: Kp * cd };
}

// ---------- PID continuo con derivada filtrada ----------
// F(s) = Kp [1 + I/(Ti s) + D·Td s/(1 + (Td/N) s)]  ->  { num, den }
export function pidContinuo(Kp, Ti, Td, I = true, D = true, N = 20) {
	let n = [1];
	let d = [1];
	const suma = (n2, d2) => {
		n = padd(conv(n, d2), conv(n2, d));
		d = conv(d, d2);
	};
	if (I) {
		suma([1], [Ti, 0]);
	}
	if (D && Td > 0) {
		suma([Td, 0], [Td / N, 1]);
	}
	return { num: pesc(n, Kp), den: d };
}

// ---------- sintonía por colocación de polos (P, PI, PD) con el LDR ----------
// planta: { num, den } (G(s) o BG(z)). dominio "s" | "z". espec: { ts, Tosc (0 = sin oscilación), T, c (cero manual, opcional) }.
export function sintonia(planta, dominio, ctrl, espec) {
	const T = espec.T || 0;
	const osc = espec.Tosc > 0;
	const out = { dominio, ctrl, osc };
	let zr;
	if (dominio === "s") {
		out.sigma = PI / espec.ts;
		out.w = osc ? 2 * PI / espec.Tosc : 0;
		zr = [-out.sigma, out.w];
	} else {
		out.ks = Math.ceil(espec.ts / T - 1e-9);
		out.mod = Math.exp(-PI / out.ks);
		out.kd = osc ? espec.Tosc / T : Infinity;
		out.fase = osc ? 2 * PI / out.kd : 0;
		zr = [out.mod * Math.cos(out.fase), out.mod * Math.sin(out.fase)];
	}
	out.zr = zr;
	const ang = (p) => Math.atan2(zr[1] - p[1], zr[0] - p[0]);
	const dist = (p) => Math.hypot(zr[0] - p[0], zr[1] - p[1]);
	const numR = recorta(planta.num);
	const ceros = numR.length > 1 ? roots(numR) : [];
	const polos = roots(recorta(planta.den));
	const g = numR[0];
	const polosC = ctrl === "PI" ? [dominio === "s" ? [0, 0] : [1, 0]] : ctrl === "PD" && dominio === "z" ? [[0, 0]] : [];
	const todosPolos = polos.concat(polosC);
	const suma = (L) => L.reduce((s, p) => s + ang(p), 0);
	const mod2 = (x) => ((x % (2 * PI)) + 2 * PI) % (2 * PI);
	out.ceros = ceros;
	out.polos = polos;
	let c = null;
	if (ctrl !== "P") {
		if (espec.c !== undefined && espec.c !== null) {
			c = espec.c;
		} else {
			// angulo que debe aportar el cero:  Σφ_ceros − Σφ_polos = π (mod 2π)
			const fi = mod2(PI - suma(ceros) + suma(todosPolos));
			out.fi = fi;
			if (!osc) {
				out.error = "Con un polo real el ángulo no fija el cero: coloca el cero a mano (por ejemplo sobre un polo de la planta).";
				return out;
			}
			if (fi <= 1e-6 || Math.abs(fi - PI) <= 1e-6) {
				out.error = "El cero tendría que estar en el infinito: no hay solución con esta estructura.";
				return out;
			}
			if (fi > PI) {
				out.error = "La condición angular exige un ángulo mayor que π: no se puede con un cero real en esta estructura.";
				return out;
			}
			c = zr[0] - zr[1] / Math.tan(fi);
		}
		out.c = c;
	}
	const cerosT = c === null ? ceros : ceros.concat([[c, 0]]);
	const e = mod2(suma(cerosT) - suma(todosPolos) - PI);
	out.residuo = Math.min(e, 2 * PI - e);
	out.pasa = out.residuo < 0.02;
	out.K = todosPolos.reduce((s, p) => s * dist(p), 1) / (Math.abs(g) * cerosT.reduce((s, p) => s * dist(p), 1));
	if (ctrl === "P") {
		out.Kp = out.K;
		out.reg = { num: [out.K], den: [1] };
	} else if (dominio === "s" && ctrl === "PI") {
		out.Kp = out.K;
		out.Ti = -1 / c;
		out.reg = { num: [out.K, -out.K * c], den: [1, 0] };
	} else if (dominio === "s") {
		out.Kp = -out.K * c;
		out.Td = -1 / c;
		out.reg = { num: [out.K, -out.K * c], den: [1] };
	} else if (ctrl === "PI") {
		out.Ti = T * (1 + c) / (2 * (1 - c));
		out.Kp = out.K * 2 * out.Ti / (2 * out.Ti + T);
		out.reg = { num: [out.K, -out.K * c], den: [1, -1] };
	} else {
		out.Td = c * T / (1 - c);
		out.Kp = out.K * T / (out.Td + T);
		out.reg = { num: [out.K, -out.K * c], den: [1, 0] };
	}
	return out;
}

// Lazo cerrado con regulador { num, den } y planta { num, den }: polos, ecuacion y respuesta al escalon
export function lazoCerrado(planta, reg, dominio, T, tend) {
	const numL = conv(reg.num, planta.num);
	const den = padd(conv(reg.den, planta.den), numL);
	const polos = roots(recorta(den));
	const estable = dominio === "s" ? polos.every((p) => p[0] < -1e-9) : polos.every((p) => Math.hypot(p[0], p[1]) < 1 - 1e-9);
	let t;
	let y;
	if (dominio === "s") {
		({ t, y } = simulate(numL, den, () => 1, tend, tend / 3000));
	} else {
		const N = Math.max(2, Math.round(tend / T));
		y = simDisc(numL, den, N);
		t = y.map((_, k) => k * T);
	}
	return { polos, estable, t, y, den, numL };
}

// ---------- lazo discreto con saturacion del actuador (windup) ----------
// planta BG(z) = b/(z − a). modo: "nada" | "limitaI" | "condicional".
export function lazoSaturado({ a, b, Kp, Ti, Td = 0, T, umax, modo, ref, N }) {
	const y = new Array(N).fill(0);
	const u = new Array(N).fill(0);
	const ua = new Array(N).fill(0);
	const Iv = new Array(N).fill(0);
	const r = new Array(N).fill(0);
	let I = 0;
	let e1 = 0;
	let yk = 0;
	const ki = Kp * T / (2 * Ti);
	for (let k = 0; k < N; k++) {
		const rk = ref(k);
		const e = rk - yk;
		const P = Kp * e;
		const D = Kp * (Td / T) * (e - e1);
		const dI = ki * (e + e1);
		const bruto = P + I + dI + D;
		const sat = Math.max(-umax, Math.min(umax, bruto));
		if (modo === "condicional") {
			// sin integrar mientras el actuador esta saturado y el error empuja mas hacia el limite
			if (!(bruto !== sat && Math.sign(e) === Math.sign(bruto))) {
				I += dI;
			}
		} else {
			I += dI;
			if (modo === "limitaI") {
				I = Math.max(-umax, Math.min(umax, I));
			}
		}
		r[k] = rk;
		y[k] = yk;
		u[k] = sat;
		ua[k] = bruto;
		Iv[k] = I;
		e1 = e;
		yk = a * yk + b * sat;
	}
	return { y, u, ua, I: Iv, r };
}

export { measure };
