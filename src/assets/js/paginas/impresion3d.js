// Carga el formulario de impresión 3D. Reenvía al formulario de Dolibarr solo los parámetros conocidos
// y con formato válido: origen/archivo/impresora (los pone el laminador) y ref/t (subida ya hecha por el laminador).
const frame = document.getElementById("aetel-impresion-frame");
const params = new URLSearchParams(location.search);
const src = new URL("https://erp-app.aetel.org/custom/externalaccess/public/impresion.php");

src.searchParams.set("embed", "1");
// El iframe enviará su altura solo a este origen (el servidor lo valida contra su lista).
src.searchParams.set("po", location.origin);

const reglas = {
	origen: /^[a-z0-9-]{1,20}$/,
	ref: /^[A-Z0-9-]{4,24}$/,
	t: /^[A-Za-z0-9_.-]{16,200}$/,
	archivo: /^[^\u0000-\u001f<>"\\\/]{1,120}$/,
	impresora: /^[^\u0000-\u001f<>"\\\/]{1,80}$/,
};

for (const [nombre, regla] of Object.entries(reglas)) {
	const valor = params.get(nombre) || "";
	if (regla.test(valor)) {
		src.searchParams.set(nombre, valor);
	}
}

frame.src = src.toString();
