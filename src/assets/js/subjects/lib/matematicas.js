// Numerica compartida: polinomios, raices, simulacion de respuestas al escalon y medidas.

export function conv(a, b) {
	const r = new Array(a.length + b.length - 1).fill(0);
	for (let i = 0; i < a.length; i++) {
		for (let j = 0; j < b.length; j++) {
			r[i + j] += a[i] * b[j];
		}
	}
	return r;
}

export function padd(a, b) {
	const n = Math.max(a.length, b.length);
	const r = new Array(n).fill(0);
	a.forEach((v, i) => { r[n - a.length + i] += v; });
	b.forEach((v, i) => { r[n - b.length + i] += v; });
	return r;
}

// Raices por Durand-Kerner. Devuelve [[re, im], ...]
export function roots(p) {
	const n = p.length - 1;
	const q = p.map((x) => x / p[0]);
	const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
	const div = (a, b) => {
		const d = b[0] * b[0] + b[1] * b[1];
		return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
	};
	let r = [];
	for (let i = 0; i < n; i++) {
		const ang = 2 * Math.PI * i / n + 0.4;
		r.push([Math.cos(ang) * 1.5, Math.sin(ang) * 1.5]);
	}
	for (let it = 0; it < 500; it++) {
		r = r.map((z, i) => {
			let h = [1, 0];
			for (let k = 1; k <= n; k++) {
				h = mul(h, z);
				h = [h[0] + q[k], h[1]];
			}
			let den = [1, 0];
			for (let j = 0; j < n; j++) {
				if (j !== i) {
					den = mul(den, [z[0] - r[j][0], z[1] - r[j][1]]);
				}
			}
			const d = div(h, den);
			return [z[0] - d[0], z[1] - d[1]];
		});
	}
	return r;
}

// ---------- simulacion ----------
// Continua: num/den en potencias descendentes de s; u(t) entrada. RK4.
export function simulate(num, den, u, T, dt) {
	const lead = den[0];
	const a = den.map((x) => x / lead).reverse();
	const b = new Array(a.length).fill(0);
	num.map((x) => x / lead).reverse().forEach((v, i) => { b[i] = v; });
	const n = a.length - 1;
	const c = [];
	for (let k = 0; k < n; k++) {
		c.push(b[k] - b[n] * a[k]);
	}
	const f = (x, t) => {
		const d = new Array(n);
		for (let i = 0; i < n - 1; i++) {
			d[i] = x[i + 1];
		}
		let s = u(t);
		for (let k = 0; k < n; k++) {
			s -= a[k] * x[k];
		}
		d[n - 1] = s;
		return d;
	};
	let x = new Array(n).fill(0);
	const ts = [];
	const ys = [];
	const steps = Math.round(T / dt);
	const every = Math.max(1, Math.floor(steps / 600));
	for (let i = 0; i <= steps; i++) {
		const t = i * dt;
		if (i % every === 0) {
			let y = b[n] * u(t);
			for (let k = 0; k < n; k++) {
				y += c[k] * x[k];
			}
			ts.push(t);
			ys.push(y);
		}
		const k1 = f(x, t);
		const k2 = f(x.map((v, j) => v + dt / 2 * k1[j]), t + dt / 2);
		const k3 = f(x.map((v, j) => v + dt / 2 * k2[j]), t + dt / 2);
		const k4 = f(x.map((v, j) => v + dt * k3[j]), t + dt);
		x = x.map((v, j) => v + dt / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
	}
	return { t: ts, y: ys };
}

// Discreta. num/den en potencias descendentes de z. u(k): entrada en la muestra k (escalon unitario por defecto).
export function simDisc(num, den, N, u = () => 1) {
	const n = den.length - 1;
	const a = den.map((x) => x / den[0]);
	const b = new Array(den.length - num.length).fill(0).concat(num.map((x) => x / den[0]));
	const y = new Array(N).fill(0);
	for (let k = 0; k < N; k++) {
		let s = 0;
		for (let i = 0; i <= n; i++) {
			if (k - i >= 0) {
				s += b[i] * u(k - i);
			}
		}
		for (let i = 1; i <= n; i++) {
			if (k - i >= 0) {
				s -= a[i] * y[k - i];
			}
		}
		y[k] = s;
	}
	return y;
}

// tiempo de establecimiento real (ultima salida de la banda del 5 %) y sobreimpulso
export function measure(t, y) {
	const yf = y[y.length - 1];
	let ts = 0;
	for (let i = y.length - 1; i >= 0; i--) {
		if (Math.abs(y[i] - yf) > 0.05 * Math.abs(yf)) {
			ts = t[Math.min(i + 1, t.length - 1)];
			break;
		}
	}
	return { ts, mp: Math.max(0, (Math.max(...y) - yf) / yf), yf };
}

// Respuesta al escalon de wn²/((s-σ)²+ω²). Con ω ≈ 0 es el polo doble (critico).
export function stepS(sg, w, t) {
	const e = Math.exp(sg * t);
	return w < 0.05 ? 1 - e * (1 - sg * t) : 1 - e * (Math.cos(w * t) - sg / w * Math.sin(w * t));
}
