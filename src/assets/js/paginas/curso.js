// Carga el formulario del curso; ?curso=<slug>&sesion=<n> preseleccionan curso y sesión.
const frame = document.getElementById("aetel-curso-frame");
const params = new URLSearchParams(location.search);
const src = new URL("https://erp-app.aetel.org/custom/externalaccess/public/curso.php");

src.searchParams.set("embed", "1");
const curso = (params.get("curso") || "").toLowerCase();
if (/^[a-z0-9-]{1,40}$/.test(curso)) {
	src.searchParams.set("curso", curso);
}
const sesion = params.get("sesion") || "";
if (/^[0-9]{1,9}$/.test(sesion)) {
	src.searchParams.set("sesion", sesion);
}
frame.src = src.toString();
