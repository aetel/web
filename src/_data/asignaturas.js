import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("../subjects/", import.meta.url));

// Rutas relativas a la carpeta de la asignatura -> URL pública (/subjects/<id>/...).
const url = (id, p) => (p && !/^(\/|https?:)/.test(p) ? `/subjects/${id}/${p}` : p);

// Catálogo: una carpeta src/subjects/<id>/ con <id>.json (clave "info") es una asignatura.
export default function () {
	const lista = [];
	for (const d of readdirSync(RAIZ, { withFileTypes: true })) {
		const fichero = join(RAIZ, d.name, d.name + ".json");
		if (!d.isDirectory() || !existsSync(fichero)) {
			continue;
		}
		const id = d.name;
		const info = JSON.parse(readFileSync(fichero, "utf8")).info || {};
		lista.push({
			...info,
			// 9 = sin curso ("Otros"), queda al final al agrupar
			curso: info.curso ?? 9,
			id,
			apuntes: (info.apuntes || []).map((a) => ({ ...a, pdf: url(id, a.pdf), tex: url(id, a.tex) })),
			descargas: (info.descargas || []).map((a) => ({ ...a, url: url(id, a.url) }))
		});
	}
	return lista.sort((a, b) => (a.orden ?? 99) - (b.orden ?? 99));
}
