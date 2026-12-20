// Filtros de los recursos de estudio (src/subjects). Las plantillas solo pintan lo que devuelven.
const SEP_TEMA = " · ";

const grupoDe = (p) => String(p.data.tema || "").split(SEP_TEMA)[0];
const porOrden = (a, b) => (a.data.orden ?? 0) - (b.data.orden ?? 0);

export default function (eleventyConfig) {
	eleventyConfig.addFilter("porId", (lista, id) => lista.find((x) => x.id === id));

	eleventyConfig.addFilter("deAsignatura", (items, id) => items.filter((p) => p.data.asignatura === id));

	// Cuántos recursos hay de cada tipo (solo los tipos con algún recurso).
	eleventyConfig.addFilter("contarTipos", (items, tipos) =>
		tipos.map((t) => ({ ...t, n: items.filter((p) => p.data.tipo === t.id).length })).filter((t) => t.n)
	);

	// Grupos = parte de "tema" antes de " · ". Primero los simples (Bloque 1, Bloque 2...),
	// al final los combinados ("Bloque 1 y 2"). Dentro de cada grupo, por tipo y por "orden".
	eleventyConfig.addFilter("agruparTemas", (items, tipos) => {
		const ordenados = [...items].sort(porOrden);
		const nombres = [];
		for (const combinados of [false, true]) {
			for (const p of ordenados) {
				const g = grupoDe(p);
				if (g.includes(" y ") === combinados && !nombres.includes(g)) {
					nombres.push(g);
				}
			}
		}
		return nombres.map((nombre) => ({
			nombre,
			tipos: tipos
				.map((t) => ({ ...t, items: ordenados.filter((p) => grupoDe(p) === nombre && p.data.tipo === t.id) }))
				.filter((t) => t.items.length)
		}));
	});

	// Página anterior y siguiente dentro de una asignatura, en el orden del campo "orden".
	eleventyConfig.addFilter("vecinos", (items, id, url) => {
		const lista = items.filter((p) => p.data.asignatura === id).sort(porOrden);
		const i = lista.findIndex((p) => p.url === url);
		return { prev: i > 0 ? lista[i - 1] : null, next: i >= 0 && i < lista.length - 1 ? lista[i + 1] : null };
	});

	// Páginas de una asignatura que comparten grupo (parte de "tema" antes de " · "), en orden.
	eleventyConfig.addFilter("delGrupo", (items, id, grupo) =>
		items.filter((p) => p.data.asignatura === id && grupoDe(p) === grupo).sort(porOrden)
	);

	eleventyConfig.addFilter("subtema", (p) => String(p.data.tema || "").split(SEP_TEMA)[1] || "");
}
