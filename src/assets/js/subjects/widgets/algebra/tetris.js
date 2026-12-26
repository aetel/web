import { el, slider, select, layout, canvas } from "../../lib/core.js";

// Cada pieza son 4 cubos, dados por su casilla (x, y)
const PIEZAS = {
	I: [[0, 0], [1, 0], [2, 0], [3, 0]],
	O: [[0, 0], [1, 0], [0, 1], [1, 1]],
	T: [[0, 0], [1, 0], [2, 0], [1, 1]],
	L: [[0, 0], [1, 0], [2, 0], [2, 1]],
	J: [[0, 0], [1, 0], [2, 0], [0, 1]],
	S: [[0, 0], [1, 0], [1, 1], [2, 1]],
	Z: [[1, 0], [2, 0], [0, 1], [1, 1]]
};

function vertices(casillas) {
	const unicos = new Map();
	for (const [cx, cy] of casillas) {
		for (let i = 0; i < 8; i++) {
			const v = [cx + (i & 1), cy + ((i >> 1) & 1), (i >> 2) & 1];
			unicos.set(v.join(), v);
		}
	}
	const lista = [...unicos.values()];
	const centro = [0, 1, 2].map((k) => (Math.min(...lista.map((v) => v[k])) + Math.max(...lista.map((v) => v[k]))) / 2);
	return lista.map((v) => v.map((x, k) => x - centro[k]));
}

// Con solo los vértices: se unen los que están a distancia 1
function aristas(v) {
	const res = [];
	for (let i = 0; i < v.length; i++) {
		for (let j = i + 1; j < v.length; j++) {
			if (Math.hypot(...v[i].map((x, k) => x - v[j][k])) === 1) {
				res.push([i, j]);
			}
		}
	}
	return res;
}

const por = (A, B) => A.map((f) => B[0].map((_, j) => f.reduce((s, x, k) => s + x * B[k][j], 0)));

function rotacion([a, b, c]) {
	const Rx = [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
	const Ry = [[Math.cos(b), 0, Math.sin(b)], [0, 1, 0], [-Math.sin(b), 0, Math.cos(b)]];
	const Rz = [[Math.cos(c), -Math.sin(c), 0], [Math.sin(c), Math.cos(c), 0], [0, 0, 1]];
	return por(Rz, por(Ry, Rx));
}

export function tetris3d(root) {
	const { controls, view } = layout(root);
	let v;
	let e;
	let t = 1;
	const angulos = [0.5, 0.6, 0];
	const cargar = (nombre) => {
		v = vertices(PIEZAS[nombre]);
		e = aristas(v);
		t = 0;
	};
	const pieza = select(controls, "Pieza", Object.keys(PIEZAS).map((k) => [k, k]), "T", () => cargar(pieza.value));
	const giros = ["X", "Y", "Z"].map((eje, i) => slider(controls, `Giro en ${eje}`, -90, 90, 5, [20, 35, 0][i], () => {}));
	const proy = select(controls, "Proyección", [["per", "Perspectiva"], ["ort", "Ortográfica"]], "per", () => {});
	const paso = select(controls, "Mostrar", [["todo", "Líneas y vértices"], ["ver", "Solo vértices"]], "todo", () => {});
	const btn = el("button", "", controls, "Pausar / seguir");
	const trazar = el("button", "", controls, "Trazar de nuevo");
	let gira = !matchMedia("(prefers-reduced-motion: reduce)").matches;
	btn.addEventListener("click", () => {
		gira = !gira;
	});
	trazar.addEventListener("click", () => {
		t = 0;
	});
	const cv = canvas(view, 360);
	cv.style.width = "100%";
	cv.style.height = "360px";
	const info = el("pre", "", view);
	cargar("T");

	let antes = performance.now();
	function cuadro(ahora) {
		if (!root.isConnected) {
			return;
		}
		const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000));
		antes = ahora;
		if (gira) {
			giros.forEach((s, i) => angulos[i] += s.value * Math.PI / 180 * dt);
		}
		t = Math.min(1, t + dt / 2);
		const w = cv.clientWidth;
		const h = 360;
		const g = cv.getContext("2d");
		if (cv.width !== w || cv.height !== h) {
			cv.width = w;
			cv.height = h;
		}
		// Fondo semitransparente: deja la estela del fósforo
		g.shadowBlur = 0;
		g.fillStyle = "rgba(0, 12, 4, 0.35)";
		g.fillRect(0, 0, w, h);
		const R = rotacion(angulos);
		const esc = Math.min(w, h) / 6;
		const girados = v.map((p) => por(R, p.map((x) => [x])).map((f) => f[0]));
		const P = girados.map(([x, y, z]) => {
			const f = proy.value === "per" ? 8 / (8 - z) : 1;
			return [w / 2 + esc * f * x, h / 2 - esc * f * y];
		});
		g.strokeStyle = g.fillStyle = g.shadowColor = "#4dff88";
		g.shadowBlur = 8;
		g.lineWidth = 1.5;
		if (paso.value === "todo") {
			g.beginPath();
			for (const [i, j] of e) {
				const [ax, ay] = P[i];
				const [bx, by] = P[j];
				g.moveTo(ax, ay);
				g.lineTo(ax + t * (bx - ax), ay + t * (by - ay));
			}
			g.stroke();
		}
		for (const [x, y] of P) {
			g.fillRect(x - 2, y - 2, 4, 4);
		}
		const f2 = (x) => x.toFixed(2).padStart(6);
		info.textContent = `${v.length} vértices, ${e.length} aristas\n\nMatriz de rotación R:\n${R.map((f) => f.map(f2).join(" ")).join("\n")}\n\nPrimer vértice:  ${v[0].map(f2).join(" ")}\nGirado (R·v):    ${girados[0].map(f2).join(" ")}`;
		requestAnimationFrame(cuadro);
	}
	requestAnimationFrame(cuadro);
	return () => {};
}
