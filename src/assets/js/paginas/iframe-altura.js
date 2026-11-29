// El formulario incrustado (Dolibarr) avisa de su altura para que el iframe no tenga barra de desplazamiento propia.
const ORIGEN = "https://erp-app.aetel.org";
const frames = document.querySelectorAll("iframe[data-form-embed]");

window.addEventListener("message", (e) => {
	if (e.origin !== ORIGEN || !e.data || !e.data.aetelFormHeight) {
		return;
	}
	frames.forEach((frame) => {
		if (e.source === frame.contentWindow) {
			frame.style.height = e.data.aetelFormHeight + "px";
		}
	});
});
