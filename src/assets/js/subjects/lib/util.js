// Utilidades pequenas sin dependencias: formato de numeros y aleatoriedad.

export const f2 = (x) => (isFinite(x) ? x.toFixed(2) : "–");

// Numero con coma decimal y d decimales como maximo (sin ceros finales): fmt(2.5) -> "2,5"
export const fmt = (x, d = 3) => String(+x.toFixed(d)).replace(".", ",");

// Igual que fmt, con el signo menos tipografico: sg(-2.5) -> "−2,5"
export const sg = (x, d = 3) => (x < 0 ? "−" : "") + fmt(Math.abs(x), d);

// Copia barajada de a. rnd permite pasar un generador con semilla.
export function mezcla(a, rnd = Math.random) {
	const r = a.slice();
	for (let i = r.length - 1; i > 0; i--) {
		const j = Math.floor(rnd() * (i + 1));
		[r[i], r[j]] = [r[j], r[i]];
	}
	return r;
}
