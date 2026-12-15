(function () {
"use strict";

// Ayuda del emulador: un aviso la primera vez (se cierra y no vuelve) y un cajón lateral siempre disponible.
const KEY = "emu-help-seen" + (new URLSearchParams(location.search).get("inst") ? ":" + new URLSearchParams(location.search).get("inst") : "");
const $ = id => document.getElementById(id);
const drawer = $("emu-help");
const tab = $("emu-help-open");
const scrim = $("emu-help-scrim");
const first = $("emu-firstrun");
if (!drawer || !tab) {
	return;
}

let seen = false;
try {
	seen = localStorage.getItem(KEY) === "1";
} catch (e) {
	// (storage may be off: the notice shows each visit)
}

function remember() {
	try {
		localStorage.setItem(KEY, "1");
	} catch (e) {
		// (storage may be off)
	}
}

function set_open(open) {
	drawer.hidden = scrim.hidden = !open;
	tab.setAttribute("aria-expanded", String(open));
	document.documentElement.classList.toggle("emu-help-open", open);
	if (open) {
		$("emu-help-close").focus();
	} else {
		tab.focus();
	}
}

tab.addEventListener("click", () => set_open(drawer.hidden));
$("emu-help-close").addEventListener("click", () => set_open(false));
scrim.addEventListener("click", () => set_open(false));
document.addEventListener("keydown", e => {
	if (e.key === "Escape" && !drawer.hidden) {
		set_open(false);
	}
});

if (first) {
	first.hidden = seen;
	$("emu-firstrun-ok").addEventListener("click", () => {
		first.hidden = true;
		remember();
	});
	$("emu-firstrun-help").addEventListener("click", () => {
		first.hidden = true;
		remember();
		set_open(true);
	});
}
})();
