import { el } from "../../lib/core.js";
import { run, depurar, T } from "./mini.js";
import { NIVELES } from "./levels.js";

function cohete() {
	const aros = [[0.5, -1.5], [0.8, -0.8], [0.8, 0.8], [0.5, 1.5]];
	const n = 12;
	const V = [];
	const L = [];
	aros.forEach(([r, z], k) => {
		for (let i = 0; i < n; i++) {
			const a = 2 * Math.PI * i / n;
			V.push([r * Math.cos(a), r * Math.sin(a), z]);
			L.push([k * n + i + 1, k * n + (i + 1) % n + 1]);
			if (k) {
				L.push([(k - 1) * n + i + 1, k * n + i + 1]);
			}
		}
	});
	V.push([0, 0, 2.5]);
	for (let i = 0; i < n; i++) {
		L.push([3 * n + i + 1, V.length]);
	}
	for (let i = 0; i < n; i += 3) {
		const a = 2 * Math.PI * i / n;
		V.push([1.7 * Math.cos(a), 1.7 * Math.sin(a), -2.1]);
		L.push([i + 1, V.length], [n + i + 1, V.length]);
	}
	return { P: T(V), E: T(L) };
}

export function lab(root) {
	let redibuja = () => {};
	fetch(new URL(`./config/${root.dataset.config || "algebra"}.json`, import.meta.url))
		.then((r) => r.json())
		.then((cfg) => redibuja = montar(root, cfg))
		.catch((e) => el("p", "", root, "No se pudo cargar el entorno: " + e.message));
	return () => redibuja();
}

const lista2m = (A) => `[${A.map((f) => f.map((x) => +x.toFixed(3)).join(" ")).join("; ")}]`;
const modeloM = (d) => `P = ${lista2m(d.P)};\nE = ${lista2m(d.E)};\nplot3d(P, E)`;

function montar(root, cfg) {
	const KEY = cfg.id;
	const niveles = NIVELES[cfg.levels] || [];
	const hay = (p) => cfg.panels.includes(p);
	let s = { files: {}, env: {}, nivel: 0, dib: null, abiertos: [] };
	try {
		s = { ...s, ...JSON.parse(localStorage.getItem(KEY)) };
	} catch {
		// Sin almacenamiento: se trabaja solo en memoria
	}
	s.files = { ...cfg.files, ...s.files };
	if (cfg.examples?.includes("rocket") && !s.files["rocket.m"]) {
		s.files["rocket.m"] = modeloM(cohete());
	}

	const css = el("style", "", root);
	css.textContent = `
	.ide { display:grid; grid-template-columns:190px minmax(0,3fr) minmax(0,2fr); grid-template-rows:36px 360px 280px; gap:1px; background:#3c3c3c; color:#ddd; font:13px monospace; position:relative; z-index:20; }
	.ide > div { background:#1e1e1e; display:flex; flex-direction:column; min-width:0; min-height:0; }
	.ide .bar { grid-column:1/-1; flex-direction:row; align-items:center; gap:8px; padding:0 8px; background:#333; }
	.ide .tree { grid-row:2/4; background:#252526; overflow:auto; padding:6px; }
	.ide .tree details { background:none; border:0; border-radius:0; box-shadow:none; margin:0 0 8px; padding:0; }
	.ide .tree summary { cursor:pointer; font-weight:bold; color:#fff; padding:2px 0; margin:0; }
	.ide .tree button { display:block; width:100%; text-align:left; background:none; border:0; color:#ccc; font:inherit; padding:2px 14px; cursor:pointer; }
	.ide .tree button:hover { background:#37373d; }
	.ide button.tb { background:none; border:0; border-radius:4px; color:#ccc; font:12px monospace; padding:4px 10px; margin:0; cursor:pointer; box-shadow:none; }
	.ide button.tb:hover { background:#505050; color:#fff; }
	.ide .tabs { display:flex; overflow-x:auto; background:#252526; }
	.ide .tabs button.tb { border-radius:0; padding:6px 10px; white-space:nowrap; }
	.ide .tabs button.on { background:#1e1e1e; color:#fff; border-top:1px solid #0a84ff; }
	.ide h4 { margin:0; padding:4px 8px; font:12px monospace; background:#2d2d2d; color:#ccc; }
	.ide textarea, .ide pre, .ide input { background:#1e1e1e; color:#ddd; border:0; margin:0; font:13px/1.5 monospace; padding:6px 8px; }
	.ide textarea { flex:1; resize:none; tab-size:4; white-space:pre; }
	.ide pre { flex:1; overflow:auto; white-space:pre-wrap; border-radius:0; }
	.ide input { border-top:1px solid #3c3c3c; }
	.ide canvas { flex:1; min-height:0; width:100%; touch-action:none; background:#000c04; }
	.ide:fullscreen { grid-template-rows:36px 1.3fr 1fr; }
	@media (max-width:800px) { .ide { grid-template-columns:1fr; grid-template-rows:none; grid-auto-rows:minmax(36px,auto); } .ide .tree { grid-row:auto; } .ide canvas { height:260px; flex:none; } }
	`;
	const mision = el("div", "", root);
	mision.style.cssText = "border:1px solid;padding:10px;margin-bottom:8px";
	const ide = el("div", "ide", root);
	const bar = el("div", "bar", ide);
	const lista = el("div", "tree", ide);
	const panel = (titulo, id) => {
		const d = el("div", "", ide);
		d.style.display = !id || hay(id) ? "" : "none";
		return [d, el("h4", "", d, titulo)];
	};
	const [edit, titulo] = panel("", "editor");
	titulo.className = "tabs";
	titulo.style.padding = "0";
	const editor = el("textarea", "", edit);
	editor.spellcheck = false;
	const [vista3d] = panel("Espacio 3D (arrastra para girar la vista)", "view3d");
	const cv = el("canvas", "", vista3d);
	const [term] = panel("Terminal", "terminal");
	const consola = el("pre", "", term);
	const entrada = el("input", "", term);
	entrada.placeholder = ">> escribe aquí (help)";
	const [vistaCam] = panel("Cámara (mira a lo largo del eje Y)", "camera");
	const cam = el("canvas", "", vistaCam);

	lista.style.display = hay("explorer") ? "" : "none";
	if (!hay("view3d") && !hay("camera")) {
		ide.style.gridTemplateColumns = "190px minmax(0,1fr)";
	}
	const boton = (texto, f, padre = bar) => {
		const b = el("button", "", padre, texto);
		b.type = "button";
		b.className = padre === mision ? "" : "tb";
		b.addEventListener("click", f);
		return b;
	};
	const nuevo = el("input", "", bar);
	nuevo.placeholder = "nueva_funcion";
	boton("＋ Nuevo", () => {
		if (/^[A-Za-z]\w*$/.test(nuevo.value)) {
			abrir(nuevo.value);
			nuevo.value = "";
		}
	});
	boton("💾 Guardar", () => guarda());
	boton("▶ Ejecutar", () => ejecutar(false));
	boton("⏭ Paso", () => ejecutar(true));
	boton("■ Parar", () => parar("Depuración detenida."));
	boton("⇩ Exportar", () => exportar());
	boton("⛶", () => ide.requestFullscreen?.());

	const di = (t) => {
		consola.textContent += t + "\n";
		consola.scrollTop = consola.scrollHeight;
	};
	const ver = (n, A) => di(`${n} =\n${A.map((f) => f.map((x) => String(+x.toFixed(4)).padStart(8)).join("")).join("\n") || "  []"}`);
	const plot = {
		plot3d(P, E) {
			if (P?.length !== 3 || (E && (E.length !== 2 || !E.flat().every((k) => P[0][k - 1] !== undefined)))) {
				throw new Error("Usa plot3d(P,E): P de 3 filas y E de 2 filas con números de puntos válidos.");
			}
			s.dib = { P, E: E || [[], []] };
		}
	};

	let actual = s.abiertos[0] || Object.keys(s.files)[0] || "main.m";
	const borrador = {};
	const texto = (f) => borrador[f] ?? s.files[f] ?? `function salida = ${f.slice(0, -2)}(entradas)\n\t% escribe aquí tu código\nend`;
	function pestanas() {
		titulo.textContent = "";
		s.abiertos.forEach((f) => {
			const b = boton(f + (borrador[f] !== undefined && borrador[f] !== s.files[f] ? " ●" : ""), () => abrir(f), titulo);
			b.classList.toggle("on", f === actual);
			const x = el("span", "", b, " ✕");
			x.addEventListener("click", (ev) => {
				ev.stopPropagation();
				s.abiertos = s.abiertos.filter((o) => o !== f);
				abrir(f === actual ? s.abiertos[0] : actual);
			});
		});
	}
	function abrir(f) {
		actual = f;
		if (f && !s.abiertos.includes(f)) {
			s.abiertos.push(f);
		}
		editor.value = f ? texto(f) : "";
		editor.disabled = !f;
		pestanas();
	}
	editor.addEventListener("input", () => {
		borrador[actual] = editor.value;
		pestanas();
	});

	let paso = null;
	function parar(mensaje) {
		if (paso) {
			paso = null;
			di(mensaje);
		}
	}
	function avanzar() {
		try {
			const { done, value } = paso.next();
			if (done) {
				parar("Fin del programa.");
				comprobar(false);
			} else {
				if (value.file) {
					abrir(value.file);
					const l = editor.value.split("\n");
					const desde = l.slice(0, value.line - 1).join("\n").length + (value.line > 1);
					editor.focus();
					editor.setSelectionRange(desde, desde + l[value.line - 1].length);
				}
				di(`⏸ ${value.file || "terminal"}, línea ${value.line}: ` + Object.entries(value.env).filter(([, A]) => A.length * (A[0]?.length || 0) <= 3).map(([n, A]) => `${n}=[${A}]`).join("  "));
			}
		} catch (e) {
			parar("Error: " + e.message);
		}
		fin();
	}
	function ejecutar(aPasos, codigo) {
		if (paso && aPasos && !codigo) {
			avanzar();
			return;
		}
		const esFuncion = !codigo && /^\s*(%.*\n\s*)*function/.test(texto(actual));
		if (esFuncion) {
			di("Es una función: llámala desde la terminal, o escribe debug seguido de la llamada.");
			return;
		}
		try {
			paso = depurar(codigo || texto(actual), s.env, s.files, ver, plot, codigo ? "" : actual);
		} catch (e) {
			di("Error: " + e.message);
			return;
		}
		if (aPasos) {
			avanzar();
			return;
		}
		try {
			while (!paso.next().done) {
				continue;
			}
			comprobar(false);
		} catch (e) {
			di("Error: " + e.message);
		}
		paso = null;
		fin();
	}

	let giroVista = [-0.6, 0.45];
	function dibuja(lienzo, proyecta, ejes) {
		const w = lienzo.clientWidth;
		const h = lienzo.clientHeight;
		lienzo.width = w;
		lienzo.height = h;
		const g = lienzo.getContext("2d");
		const esc = Math.min(w, h) / 8;
		const P2 = (v) => {
			const p = proyecta(v);
			return p && [w / 2 + esc * p[0], h / 2 - esc * p[1]];
		};
		const linea = (a, b, color) => {
			const p = P2(a);
			const q = P2(b);
			if (p && q) {
				g.strokeStyle = g.fillStyle = color;
				g.beginPath();
				g.moveTo(...p);
				g.lineTo(...q);
				g.stroke();
			}
		};
		if (ejes) {
			[["X", [3, 0, 0], "#f66"], ["Y", [0, 3, 0], "#6af"], ["Z", [0, 0, 3], "#fc4"]].forEach(([n, v, c]) => {
				linea([0, 0, 0], v, c);
				g.fillText(n, ...P2(v));
			});
			[[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z]) => linea([0, -4, 0], [x / 2, -3, z / 2], "#888"));
		}
		if (s.dib) {
			const V = T(s.dib.P);
			g.shadowColor = "#4dff88";
			g.shadowBlur = 6;
			T(s.dib.E).forEach(([i, j]) => linea(V[i - 1], V[j - 1], "#4dff88"));
			V.forEach((v, i) => {
				const p = P2(v);
				if (p) {
					g.fillStyle = "#4dff88";
					g.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3);
					if (V.length <= 24) {
						g.fillText(i + 1, p[0] + 4, p[1] - 4);
					}
				}
			});
		}
	}

	function pinta() {
		const [a, b] = giroVista;
		dibuja(cv, ([x, y, z]) => [Math.cos(a) * x + Math.sin(a) * y, Math.cos(b) * z + Math.sin(b) * (Math.cos(a) * y - Math.sin(a) * x)], true);
		// Cámara en (0, -8, 0): divide por la profundidad
		dibuja(cam, ([x, y, z]) => y > -7.9 ? [8 * x / (y + 8), 8 * z / (y + 8)] : null, false);
	}

	function refresca() {
		const n = niveles[s.nivel];
		mision.textContent = "";
		el("strong", "", mision, n ? n.titulo : niveles.length ? "¡Niveles superados!" : cfg.title);
		el("p", "", mision, n ? n.texto : "Crea tus propios programas.");
		if (n) {
			let k = 0;
			const p = el("div", "");
			boton("Pedir una pista", () => {
				if (k < n.pistas.length) {
					el("p", "", p, n.pistas[k++]);
				}
			}, mision);
			n.enlaces.forEach(([t, url]) => {
				const a = el("a", "", mision, t);
				a.href = url;
				a.target = "_blank";
				a.style.marginLeft = "12px";
			});
			mision.appendChild(p);
		}
		lista.textContent = "";
		const rama = (nombre, items) => {
			const d = el("details", "", lista);
			d.open = true;
			el("summary", "", d, nombre);
			items.forEach(([texto, f]) => boton(texto, f, d));
		};
		const todos = [...new Set([...(cfg.stubs || []), ...Object.keys(s.files)])];
		const es = (f) => (cfg.stubs || []).includes(f) || /function/.test(s.files[f]);
		const item = (f) => [(s.files[f] ? "● " : "○ ") + f, () => abrir(f)];
		rama("Funciones", todos.filter(es).map(item));
		rama(hay("view3d") ? "Modelos 3D y scripts" : "Scripts", todos.filter((f) => !es(f)).map(item));
		rama("Variables", Object.entries(s.env).map(([v, A]) => [`${v}  ${A.length}×${A[0]?.length || 0}`, () => ver(v, A)]));
	}

	function comprobar(explica) {
		const n = niveles[s.nivel];
		if (!n) {
			return;
		}
		let fallo;
		try {
			fallo = n.probar(s.env, s.files);
		} catch (e) {
			fallo = e.message;
		}
		if (!fallo) {
			s.nivel++;
			di(`✔ Superado: ${n.titulo}`);
			comprobar(false);
		} else if (explica) {
			di("Aún no: " + fallo);
		}
	}

	function fin() {
		try {
			localStorage.setItem(KEY, JSON.stringify(s));
		} catch {
			di("No se ha podido guardar en el navegador. Usa «Exportar».");
		}
		refresca();
		pinta();
	}

	function guarda() {
		if (!actual) {
			return;
		}
		s.files[actual] = editor.value;
		delete borrador[actual];
		pestanas();
		di(`Guardado ${actual}`);
		comprobar(true);
		fin();
	}

	function exportar() {
		const vars = Object.entries(s.env).map(([v, A]) => `${v} = [${A.map((f) => f.join(" ")).join("; ")}];`);
		const texto = [...vars, ...Object.entries(s.files).map(([f, c]) => `\n% --- ${f} ---\n${c}`)].join("\n");
		const a = document.createElement("a");
		a.href = URL.createObjectURL(new Blob([texto], { type: "text/plain" }));
		a.download = "mi_laboratorio.txt";
		a.click();
		URL.revokeObjectURL(a.href);
	}

	editor.addEventListener("keydown", (ev) => {
		if (ev.key === "Tab" && !ev.shiftKey) {
			ev.preventDefault();
			editor.setRangeText("\t", editor.selectionStart, editor.selectionEnd, "end");
		} else if (ev.key === "s" && (ev.ctrlKey || ev.metaKey)) {
			ev.preventDefault();
			guarda();
		}
	});
	const historial = [];
	let pos = 0;
	entrada.addEventListener("keydown", (ev) => {
		if (ev.key === "ArrowUp" || ev.key === "ArrowDown") {
			ev.preventDefault();
			pos = Math.max(0, Math.min(historial.length, pos + (ev.key === "ArrowUp" ? -1 : 1)));
			entrada.value = historial[pos] || "";
			return;
		}
		const cmd = entrada.value.trim();
		if (ev.key !== "Enter" || !cmd) {
			return;
		}
		pos = historial.push(cmd);
		entrada.value = "";
		di(">> " + cmd);
		const modelo = /^model\s+([A-Za-z]\w*)$/.exec(cmd);
		if (cmd === "help") {
			di("for k=1:n … end · while c … end · do … loop while c · if … else … end · debug llamada\n[1 2; 3 4]  A'  A*B  A+B  A(:,1)  cosd  sind  mean  zeros  eye  size\nplot3d(P,E) dibuja · model nombre guarda el dibujo · check revisa · clc limpia\nCon ; al final no se muestra el resultado.");
		} else if (modelo && s.dib) {
			s.files[modelo[1] + ".m"] = modeloM(s.dib);
			abrir(modelo[1] + ".m");
		} else if (cmd.startsWith("debug ")) {
			ejecutar(true, cmd.slice(6));
		} else if (cmd === "clc") {
			consola.textContent = "";
		} else if (cmd === "check") {
			comprobar(true);
		} else {
			try {
				run(cmd, s.env, s.files, ver, plot);
				comprobar(false);
			} catch (e) {
				di("Error: " + e.message);
			}
		}
		fin();
	});
	let drag = null;
	cv.addEventListener("pointerdown", (e) => {
		drag = e;
		cv.setPointerCapture(e.pointerId);
	});
	cv.addEventListener("pointerup", () => drag = null);
	cv.addEventListener("pointermove", (e) => {
		if (drag) {
			giroVista = [giroVista[0] + (e.clientX - drag.clientX) / 100, giroVista[1] + (e.clientY - drag.clientY) / 100];
			drag = e;
			pinta();
		}
	});

	// Se mide el contenedor, que no cambia al ensanchar el entorno
	function ensancha() {
		if (document.fullscreenElement) {
			Object.assign(ide.style, { marginLeft: "0", width: "100%" });
		} else {
			const ancho = document.documentElement.clientWidth;
			const w = Math.min(ancho - 16, 1600);
			ide.style.width = `${w}px`;
			ide.style.marginLeft = `${(ancho - w) / 2 - root.getBoundingClientRect().left - scrollX}px`;
		}
		pinta();
	}
	addEventListener("resize", ensancha);
	document.addEventListener("fullscreenchange", ensancha);
	new ResizeObserver(ensancha).observe(root);
	abrir(actual);
	refresca();
	return pinta;
}
