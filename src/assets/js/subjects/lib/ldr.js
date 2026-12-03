// Lugar directo de las raices (LDR), sin DOM: los cuatro sistemas de la practica 5, la busqueda de la ganancia KF
// para un tiempo de establecimiento o de pico, las metricas de la respuesta y las reglas de construccion.
// Convenio: el LDR es el de 1 + K·num/den = 0 con den y num en potencias descendentes (de s o de z).
import { conv, padd, roots, simulate, simDisc } from "./matematicas.js";

const PI = Math.PI;
const re = (z) => z[0];

// Polos de lazo cerrado para la ganancia K
export const polosLazo = (num, den, K) => roots(padd(den, num.map((v) => v * K)));

// Puntos del LDR para K de 0 a Kmax (mas densos al principio, donde los polos se mueven mas deprisa)
export function rastroLDR(num, den, Kmax, N = 260) {
	const pts = [];
	for (let i = 0; i <= N; i++) {
		pts.push(...polosLazo(num, den, Math.max(1e-9, Kmax * Math.pow(i / N, 3))));
	}
	return pts;
}

// ---------- equivalentes discretos con retenedor de orden cero ----------
// G = KG/(tau s + 1)  ->  BG = KG(1−a)/(z−a),  a = e^(−T/tau)
export function zohVelocidad(KG, tau, T) {
	const a = Math.exp(-T / tau);
	return { a, b: KG * (1 - a), num: [KG * (1 - a)], den: [1, -a] };
}

// G = KG/(s(tau s + 1))  ->  BG = KG[(T − tau(1−a)) z + tau(1−a) − aT]/((z−1)(z−a))
export function zohPosicion(KG, tau, T) {
	const a = Math.exp(-T / tau);
	const n1 = KG * (T - tau * (1 - a));
	const n0 = KG * (tau * (1 - a) - a * T);
	return { a, n1, n0, c: n0 / n1, num: [n1, n0], den: conv([1, -1], [1, -a]) };
}

// ---------- los cuatro sistemas de la practica ----------
export function crearSistema(id, { KG, tau = 0.03, T = 0.005 } = {}) {
	if (id === "vc") {
		const g = KG ?? 0.3;
		return { id, dominio: "s", tipo: 0, KG: g, tau, T: 0, ganEst: g, num: [g / tau], den: [1, 1 / tau], nombre: "Velocidad continua Gᵥ(s)" };
	}
	if (id === "vd") {
		const g = KG ?? 0.3;
		const z = zohVelocidad(g, tau, T);
		return { id, dominio: "z", tipo: 0, KG: g, tau, T, ganEst: g, a: z.a, b: z.b, num: z.num, den: z.den, nombre: "Velocidad discreta B₀Gᵥ(z)" };
	}
	if (id === "pc") {
		const g = KG ?? 4;
		return { id, dominio: "s", tipo: 1, KG: g, tau, T: 0, ganEst: Infinity, num: [g / tau], den: [1, 1 / tau, 0], nombre: "Posición continua Gₚ(s)" };
	}
	const g = KG ?? 4;
	const z = zohPosicion(g, tau, T);
	return { id: "pd", dominio: "z", tipo: 1, KG: g, tau, T, ganEst: Infinity, a: z.a, c: z.c, n1: z.n1, n0: z.n0, num: z.num, den: z.den, nombre: "Posición discreta B₀Gₚ(z)" };
}

const estableLazo = (sys, K) => {
	const p = polosLazo(sys.num, sys.den, K);
	return sys.dominio === "s" ? p.every((z) => z[0] < -1e-9) : p.every((z) => Math.hypot(z[0], z[1]) < 1 - 1e-9);
};

// Ganancia maxima K para la que el lazo es estable (Infinity si lo es siempre): busqueda geometrica y biseccion
export function gananciaLimite(sys) {
	let k = 1e-3;
	while (estableLazo(sys, k) && k < 1e7) {
		k *= 1.5;
	}
	if (k >= 1e7) {
		return Infinity;
	}
	let lo = k / 1.5;
	let hi = k;
	for (let i = 0; i < 60; i++) {
		const m = (lo + hi) / 2;
		estableLazo(sys, m) ? (lo = m) : (hi = m);
	}
	return lo;
}

// ---------- ganancia para un tiempo de establecimiento ----------
// Devuelve las ganancias K > 0 (dentro del rango estable) que dan ts con la aproximacion |ln 0,05| ≈ π.
// Cada solucion: { K, polos, tipo: "real" | "complejo" | "negativo" }.
export function gananciasTs(sys, ts) {
	const out = [];
	const poner = (K, tipo) => {
		if (K > 1e-12 && estableLazo(sys, K)) {
			out.push({ K, tipo, polos: polosLazo(sys.num, sys.den, K) });
		}
	};
	if (sys.id === "vc") {
		poner((PI / ts * sys.tau - 1) / sys.KG, "real");
	} else if (sys.id === "vd") {
		const r = Math.exp(-PI / Math.ceil(ts / sys.T - 1e-9));
		poner((sys.a - r) / sys.b, "real");
		poner((sys.a + r) / sys.b, "negativo");
	} else if (sys.id === "pc") {
		const s1 = -PI / ts;
		const K = -(sys.tau * s1 * s1 + s1) / sys.KG;
		// el polo lento solo manda antes de la ruptura (-1/(2 tau)); despues ts es constante (pi·2 tau)
		if (-s1 < 1 / (2 * sys.tau) - 1e-9) {
			poner(K, "real");
		}
	} else {
		const ks = Math.ceil(ts / sys.T - 1e-9);
		const r = Math.exp(-PI / ks);
		const { a, c, n1 } = sys;
		// polo real dominante z1 = r:  (z1−1)(z1−a) + kk(z1+c) = 0
		const kkReal = (r * (1 + a) - r * r - a) / (r + c);
		const pr = polosLazo(sys.num, sys.den, kkReal / n1);
		if (kkReal > 0 && pr.every((z) => Math.abs(z[1]) < 1e-9) && Math.abs(Math.max(...pr.map(re)) - r) < 1e-6) {
			poner(kkReal / n1, "real");
		}
		// par complejo de modulo r:  |p|² = a + kk·c
		const kkC = (r * r - a) / c;
		const pc = polosLazo(sys.num, sys.den, kkC / n1);
		if (kkC > 0 && Math.abs(pc[0][1]) > 1e-9) {
			poner(kkC / n1, "complejo");
		}
	}
	return out;
}

// ---------- ganancia para un tiempo de pico ----------
export function gananciaTp(sys, tp) {
	if (sys.id === "pc") {
		const w = PI / tp;
		const sg = 1 / (2 * sys.tau);
		return { K: sys.tau * (w * w + sg * sg) / sys.KG, w, kp: null };
	}
	if (sys.id === "pd") {
		const kp = Math.round(tp / sys.T);
		const phi = PI / kp;
		const { a, c, n1 } = sys;
		const r = -c * Math.cos(phi) + Math.sqrt(c * c * Math.cos(phi) ** 2 + a + c * (1 + a));
		return { K: (1 + a - 2 * r * Math.cos(phi)) / n1, r, phi, kp };
	}
	return null;
}

// ---------- metricas de la respuesta para una ganancia ----------
export function metricas(sys, K) {
	const polos = polosLazo(sys.num, sys.den, K);
	const disc = sys.dominio === "z";
	const modulo = polos.map((z) => Math.hypot(z[0], z[1]));
	const estable = disc ? modulo.every((m) => m < 1 - 1e-9) : polos.every((z) => z[0] < -1e-9);
	const compl = polos.some((z) => Math.abs(z[1]) > 1e-6);
	const negativo = disc && polos.some((z) => z[0] < -1e-9 && Math.abs(z[1]) < 1e-9);
	const m = { polos, estable, complejos: compl, alterna: negativo, ts: null, tp: null, Mp: null, errorRP: null };
	m.errorRP = sys.tipo === 0 ? 100 / (1 + K * sys.ganEst) : 0;
	if (!estable) {
		return m;
	}
	if (disc) {
		const r = Math.max(...modulo);
		m.ts = Math.ceil(-PI / Math.log(r) - 1e-9) * sys.T;
		if (compl) {
			const z = polos.find((q) => q[1] > 0);
			const phi = Math.atan2(z[1], z[0]);
			m.tp = PI / phi * sys.T;
			m.Mp = 100 * Math.pow(r, PI / phi);
		}
	} else {
		const sg = Math.min(...polos.map((z) => -z[0]));
		m.ts = PI / sg;
		if (compl) {
			const z = polos.find((q) => q[1] > 0);
			m.tp = PI / z[1];
			m.Mp = 100 * Math.exp(-PI * (-z[0]) / z[1]);
		}
	}
	return m;
}

// Respuesta al escalon unitario del lazo cerrado (K regulador proporcional, realimentacion unitaria)
export function respuestaLazo(sys, K, tend) {
	const den = padd(sys.den, sys.num.map((v) => v * K));
	const num = sys.num.map((v) => v * K);
	if (sys.dominio === "z") {
		const N = Math.max(2, Math.round(tend / sys.T));
		const y = simDisc(num, den, N);
		return { t: y.map((_, k) => k * sys.T), y, step: true };
	}
	const { t, y } = simulate(num, den, () => 1, tend, tend / 3000);
	return { t, y, step: false };
}

// ---------- reglas de construccion del LDR continuo ----------
const polyder = (p) => p.slice(0, -1).map((c, i) => c * (p.length - 1 - i));
const polyEval = (p, x) => p.reduce((s, c) => s * x + c, 0);

// polos y ceros en forma de listas de numeros reales (los complejos no se admiten aqui)
export function reglasLDR(polosR, cerosR) {
	const n = polosR.length;
	const m = cerosR.length;
	const den = polosR.reduce((p, a) => conv(p, [1, -a]), [1]);
	const num = cerosR.reduce((p, b) => conv(p, [1, -b]), [1]);
	const nAs = n - m;
	const centroide = nAs > 0 ? (polosR.reduce((s, x) => s + x, 0) - cerosR.reduce((s, x) => s + x, 0)) / nAs : null;
	const angulos = nAs > 0 ? Array.from({ length: nAs }, (_, q) => (2 * q + 1) * 180 / nAs) : [];
	// tramos del eje real: pertenecen al LDR si dejan a su derecha un numero impar de polos + ceros
	const crit = polosR.concat(cerosR).sort((x, y) => y - x);
	const tramos = [];
	const cuenta = (x) => polosR.concat(cerosR).filter((q) => q > x + 1e-12).length;
	const bordes = [Infinity, ...crit, -Infinity];
	for (let i = 0; i < bordes.length - 1; i++) {
		const hi = bordes[i];
		const lo = bordes[i + 1];
		if (hi - lo < 1e-9) {
			continue;
		}
		const x = isFinite(hi) && isFinite(lo) ? (hi + lo) / 2 : isFinite(hi) ? hi - 1 : lo + 1;
		if (cuenta(x) % 2 === 1) {
			tramos.push([lo, hi]);
		}
	}
	// puntos de ruptura: N'D − N D' = 0 con K = −D/N > 0
	const dN = polyder(num.length ? num : [1]);
	const dD = polyder(den);
	const eq = padd(conv(dN, den), conv(num, dD).map((v) => -v));
	const rupturas = [];
	if (eq.length > 1) {
		for (const z of roots(eq)) {
			if (Math.abs(z[1]) < 1e-7) {
				const K = -polyEval(den, z[0]) / polyEval(num, z[0]);
				if (isFinite(K) && K > 1e-9) {
					rupturas.push({ s: z[0], K });
				}
			}
		}
	}
	// cruce con el eje imaginario (primer K con algun polo en el semiplano derecho)
	let cruce = null;
	const sys = { dominio: "s", num, den };
	if (n - m >= 2 && !estableLazo(sys, 1e9)) {
		let k = 1e-4;
		while (estableLazo(sys, k) && k < 1e9) {
			k *= 1.2;
		}
		let lo = k / 1.2;
		let hi = k;
		for (let i = 0; i < 70; i++) {
			const mid = (lo + hi) / 2;
			estableLazo(sys, mid) ? (lo = mid) : (hi = mid);
		}
		const w = Math.max(...polosLazo(num, den, lo).map((z) => Math.abs(z[1])));
		cruce = { K: lo, w };
	}
	return { n, m, num, den, nAs, centroide, angulos, tramos, rupturas, cruce };
}
