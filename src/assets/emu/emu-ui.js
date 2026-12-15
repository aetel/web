(function () {
	"use strict";
	const root = document.getElementById("emu");
	const KEY = "emu-terminal" + (new URLSearchParams(location.search).get("inst") ? ":" + new URLSearchParams(location.search).get("inst") : "");
	let show = true;
	try {
		show = localStorage.getItem(KEY) !== "0";
	} catch (e) {}

	function apply() {
		root.classList.toggle("emu-noterm", !show);
		const b = root.querySelector('[data-tb="terminal"]');
		if (b) {
			b.setAttribute("aria-pressed", String(show));
		}
	}

	window.EmuToolbar.add({
		id: "terminal",
		icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
		label: "Terminal serie",
		description: "Muestra u oculta la consola USART",
		order: 10,
		onclick() {
			show = !show;
			try {
				localStorage.setItem(KEY, show ? "1" : "0");
			} catch (e) {}
			apply();
		}
	});
	apply();
})();
