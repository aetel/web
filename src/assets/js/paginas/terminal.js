import { plantilla, resuelve, respuestaDe } from "./terminal-nucleo.js";

const datos = JSON.parse(document.getElementById("terminal-datos").textContent);
const panel = document.getElementById("terminal");
const salida = document.getElementById("terminal-salida");
const form = document.getElementById("terminal-form");
const entrada = document.getElementById("terminal-entrada");
const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const historial = [];
let pos = 0;
let ocupado = false;

const pausa = (ms) => new Promise((r) => setTimeout(r, reducido ? 0 : ms));
const variables = () => ({ ruta: location.pathname, fecha: new Date().toLocaleString("es-ES"), args: "" });

function linea(texto, clase) {
	const p = document.createElement("p");
	p.textContent = texto;
	if (clase) {
		p.className = clase;
	}
	salida.appendChild(p);
	form.scrollIntoView({ block: "nearest" });
}

async function escribe(lineas, vars) {
	for (const l of lineas) {
		linea(plantilla(l, vars));
		await pausa(120);
	}
}

async function ejecuta(texto) {
	linea(`${datos.prompt} ${texto}`, "eco");
	const r = resuelve(texto, datos);
	if (r.tipo === "vacio") {
		return;
	}
	if (r.tipo === "desconocido") {
		await escribe([datos.desconocido], { ...variables(), cmd: r.cmd });
		return;
	}
	const resp = respuestaDe(r.respuesta);
	if (resp.limpiar) {
		salida.textContent = "";
	}
	await escribe(resp.lineas, { ...variables(), args: r.args });
	if (resp.ir) {
		await pausa(800);
		location.assign(resp.ir);
	}
}

form.addEventListener("submit", async (e) => {
	e.preventDefault();
	if (ocupado) {
		return;
	}
	const texto = entrada.value.trim();
	entrada.value = "";
	if (texto) {
		historial.push(texto);
		pos = historial.length;
	}
	ocupado = true;
	await ejecuta(texto);
	ocupado = false;
});

entrada.addEventListener("keydown", (e) => {
	if (e.key !== "ArrowUp" && e.key !== "ArrowDown") {
		return;
	}
	e.preventDefault();
	pos = Math.max(0, Math.min(historial.length, pos + (e.key === "ArrowUp" ? -1 : 1)));
	entrada.value = historial[pos] || "";
});

panel.addEventListener("click", () => {
	if (!getSelection().toString()) {
		entrada.focus();
	}
});

const saludo = datos.saludos[Math.floor(Math.random() * datos.saludos.length)];
await escribe([...saludo, "Escribe 'help' para ver los comandos."], variables());
if (matchMedia("(pointer: fine)").matches) {
	entrada.focus({ preventScroll: true });
}
