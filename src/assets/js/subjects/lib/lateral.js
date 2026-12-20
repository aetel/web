// Indice lateral de las paginas de contenido: en pantallas anchas ocupa el margen izquierdo y sigue la lectura.
import { el } from "./core.js";

const CLAVE = "asig.lat.plegado";

const quita = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function tablaContenidos(body) {
	if (!body || body.querySelector(".wg-quiz")) {
		return;
	}
	const hs = [...body.querySelectorAll("h2, h3")].filter((h) => !h.closest(".wg, table, .trap, .tip"));
	const extra = body.querySelector(".asig-lat-extra");
	if (hs.filter((h) => h.tagName === "H2").length < 3) {
		if (extra) {
			const caja = el("div", "asig-lat-caja", body);
			el("div", "asig-lat-pila", caja).append(...extra.children);
			extra.remove();
			body.prepend(caja);
		}
		return;
	}
	const nav = document.createElement("nav");
	nav.className = "asig-toc";
	nav.setAttribute("aria-label", "Contenido de la página");
	const cab = el("div", "asig-toc-cab", nav);
	el("strong", "", cab).textContent = "En esta página";
	const bPlegar = el("button", "wg-plegar", cab);
	const lista = el("ol", "asig-toc-lista", nav);
	const enlaces = new Map();
	const usados = new Set();
	for (const h of hs) {
		let id = h.id || quita(h.textContent) || "sec";
		while (usados.has(id)) {
			id += "-b";
		}
		usados.add(id);
		h.id = id;
		const li = el("li", h.tagName === "H3" ? "sub" : "", lista);
		const a = el("a", "", li);
		a.href = "#" + id;
		a.textContent = h.textContent.replace(/^\s*\d+(\.\d+)*\.?\s*/, "");
		enlaces.set(h, a);
	}
	const plegar = (v) => {
		nav.classList.toggle("plegado", v);
		bPlegar.textContent = v ? "Mostrar" : "Ocultar";
	};
	let v0 = false;
	try {
		v0 = localStorage.getItem(CLAVE) === "1";
	} catch (e) {
		v0 = false;
	}
	plegar(v0);
	bPlegar.addEventListener("click", () => {
		const v = !nav.classList.contains("plegado");
		try {
			localStorage.setItem(CLAVE, v ? "1" : "0");
		} catch (e) {
			// sin almacenamiento
		}
		plegar(v);
	});
	const caja = el("div", "asig-lat-caja", body);
	const pila = el("div", "asig-lat-pila", caja);
	pila.append(nav);
	if (extra) {
		pila.append(...extra.children);
		extra.remove();
	}
	body.prepend(caja);
	const visibles = new Set();
	const marca = () => {
		const h = hs.find((x) => visibles.has(x)) || [...enlaces.keys()].reverse().find((x) => x.getBoundingClientRect().top < 120);
		enlaces.forEach((a, x) => a.classList.toggle("act", x === h));
	};
	const io = new IntersectionObserver((es) => {
		for (const e of es) {
			if (e.isIntersecting) {
				visibles.add(e.target);
			} else {
				visibles.delete(e.target);
			}
		}
		marca();
	}, { rootMargin: "-90px 0px -65% 0px" });
	hs.forEach((h) => io.observe(h));
	marca();
}
