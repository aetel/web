// Lógica pura del terminal de la 404 (sin DOM, para poder probarla).

export function normaliza(texto) {
	return String(texto)
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/['\u2019,!?¿¡;]/g, "")
		.replace(/\.+$/, "")
		.replace(/\s+/g, " ")
		.trim();
}

export function plantilla(texto, vars) {
	return texto.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

// Una respuesta es una lista de líneas o { lineas, ir, limpiar }.
export function respuestaDe(r) {
	return Array.isArray(r) ? { lineas: r } : { lineas: [], ...r };
}

// Busca primero la entrada completa y después solo la primera palabra ("cat foo" -> "cat").
export function resuelve(entrada, datos) {
	const n = normaliza(entrada);
	if (!n) {
		return { tipo: "vacio" };
	}
	const alias = datos.alias || {};
	const nombreDe = (k) => (k in datos.comandos ? k : alias[k] in datos.comandos ? alias[k] : null);
	const [primera, ...resto] = n.split(" ");
	const completo = nombreDe(n);
	const nombre = completo || nombreDe(primera);
	if (!nombre) {
		return { tipo: "desconocido", cmd: String(entrada).trim().split(/\s+/)[0] };
	}
	return { tipo: "comando", nombre, args: completo ? "" : resto.join(" "), respuesta: datos.comandos[nombre] };
}
