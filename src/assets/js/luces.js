// Luces de Navidad: hilo con letras (como la pared de Stranger Things) y bombillas en los bordes.
// Se activan solo en temporada (_data/luces.json). ?luces=1 fuerza, ?luces=0 apaga.
import { coincide, esTemporada, letras } from "./luces-nucleo.js";

const datos = JSON.parse(document.getElementById("luces-datos").textContent);
const param = new URLSearchParams(location.search).get("luces");
const temporada = param === "1" || (param !== "0" && esTemporada(new Date(), datos.desde, datos.hasta));

if (temporada) {
	arranca();
}

function guardado() {
	try {
		return localStorage.getItem("luces");
	} catch {
		return null;
	}
}

function guarda(valor) {
	try {
		localStorage.setItem("luces", valor);
	} catch {
		// sin almacenamiento: la preferencia dura hasta recargar
	}
}

function el(etiqueta, clase, texto) {
	const e = document.createElement(etiqueta);
	e.className = clase;
	if (texto) {
		e.textContent = texto;
	}
	return e;
}

function arranca() {
	const css = document.createElement("link");
	css.rel = "stylesheet";
	css.href = "/assets/css/luces.css";
	document.head.appendChild(css);

	const boton = el("button", "luces-boton");
	boton.type = "button";
	document.body.appendChild(boton);

	let montaje = null;
	const actualiza = () => {
		const on = !!montaje;
		boton.textContent = "💡";
		boton.setAttribute("aria-pressed", String(on));
		boton.setAttribute("aria-label", on ? "Apagar las luces de Navidad" : "Encender las luces de Navidad");
		boton.title = boton.getAttribute("aria-label");
		boton.classList.toggle("apagado", !on);
	};
	boton.addEventListener("click", () => {
		if (montaje) {
			montaje();
			montaje = null;
			guarda("0");
		} else {
			montaje = enciende();
			guarda("1");
		}
		actualiza();
	});

	if (guardado() !== "0" || param === "1") {
		montaje = enciende();
	}
	actualiza();
}

// Monta las luces y devuelve la función que las desmonta.
function enciende() {
	const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
	const bombillas = new Map();
	let buffer = "";
	let hablando = false;
	let ultima = Date.now();
	let tBuffer = 0;
	let tAmbiente = 0;

	const bordes = el("div", "luces");
	bordes.setAttribute("aria-hidden", "true");
	["izq", "der", "abajo"].forEach((lado) => bordes.appendChild(el("div", "luces-borde luces-" + lado)));

	const hilo = el("ol", "luces-hilo");
	hilo.setAttribute("aria-hidden", "true");
	for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
		const li = el("li", "bombilla");
		li.append(el("span", "vidrio"), el("span", "letra", c));
		bombillas.set(c, li);
		hilo.appendChild(li);
	}

	const vivo = el("span", "luces-vivo");
	vivo.setAttribute("role", "status");

	const enciendeUna = (c, ms) => {
		const b = bombillas.get(c);
		b.classList.add("on");
		setTimeout(() => b.classList.remove("on"), ms);
	};

	async function habla(texto) {
		hablando = true;
		hilo.classList.add("hablando");
		vivo.textContent = "Las luces dicen: " + texto;
		for (const c of letras(texto)) {
			if (c === " ") {
				await pausa(900);
				continue;
			}
			bombillas.get(c).classList.add("on");
			await pausa(650);
			bombillas.get(c).classList.remove("on");
			await pausa(250);
		}
		hilo.classList.remove("hablando");
		hablando = false;
		ultima = Date.now();
	}

	function toca(c) {
		if (hablando) {
			return;
		}
		ultima = Date.now();
		enciendeUna(c, 900);
		buffer = (buffer + c).slice(-16);
		clearTimeout(tBuffer);
		tBuffer = setTimeout(() => (buffer = ""), 3500);
		const clave = coincide(buffer, Object.keys(datos.respuestas));
		if (clave) {
			buffer = "";
			habla(datos.respuestas[clave]);
		}
	}

	hilo.addEventListener("pointerover", (e) => {
		const b = e.target.closest(".bombilla");
		if (b && e.pointerType === "mouse") {
			toca(b.querySelector(".letra").textContent);
		}
	});
	hilo.addEventListener("pointerdown", (e) => {
		const b = e.target.closest(".bombilla");
		if (b && e.pointerType !== "mouse") {
			toca(b.querySelector(".letra").textContent);
		}
	});

	function ambiente() {
		const espera = datos.espera * 1000;
		tAmbiente = setTimeout(() => {
			const inactivo = Date.now() - ultima > espera;
			if (inactivo && !hablando && document.visibilityState === "visible") {
				habla(datos.mensajes[Math.floor(Math.random() * datos.mensajes.length)]);
			}
			ambiente();
		}, espera * (0.75 + Math.random() * 0.5));
	}
	if (!reducido) {
		ambiente();
	}

	document.body.classList.add("luces-activas");
	document.body.append(bordes, hilo, vivo);

	return () => {
		clearTimeout(tBuffer);
		clearTimeout(tAmbiente);
		hablando = true;
		bordes.remove();
		hilo.remove();
		vivo.remove();
		document.body.classList.remove("luces-activas");
	};
}
