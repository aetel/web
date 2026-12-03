// Lógica pura de las luces de Navidad (sin DOM, para poder probarla).

const mmdd = (s) => {
	const [m, d] = s.split("-").map(Number);
	return m * 100 + d;
};

// Temporada entre "desde" y "hasta" (MM-DD); admite que cruce el fin de año.
export function esTemporada(fecha, desde, hasta) {
	const hoy = (fecha.getMonth() + 1) * 100 + fecha.getDate();
	const ini = mmdd(desde);
	const fin = mmdd(hasta);
	return ini <= fin ? hoy >= ini && hoy <= fin : hoy >= ini || hoy <= fin;
}

// Solo letras A-Z y espacios (sin tildes, Ñ -> N).
export function letras(texto) {
	return String(texto)
		.toUpperCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/[^A-Z ]/g, "");
}

// Palabra secreta con la que termina lo que se lleva deletreado, si hay alguna.
export function coincide(buffer, claves) {
	return claves.find((c) => buffer.endsWith(c)) || null;
}
