(() => {
	const CLAVE = "aetel-sugerencias";
	let lista = [];
	try {
		lista = JSON.parse(localStorage.getItem(CLAVE)) || [];
	} catch {}
	let marcando = false;
	let ancla = null;
	let editando = null;

	const host = document.createElement("div");
	const raiz = host.attachShadow({ mode: "open" });
	raiz.innerHTML = `
	<style>
		* { box-sizing: border-box; font: 14px/1.4 Lato, system-ui, sans-serif; }
		button, textarea { border: 1px solid #007d75; border-radius: 4px; padding: 6px 10px; background: #fff; color: #14201f; cursor: pointer; }
		textarea { width: 100%; cursor: auto; margin-top: 8px; }
		.principal { background: #007d75; color: #fff; }
		#abrir { position: fixed; right: 16px; bottom: 16px; z-index: 2147483646; width: 56px; height: 56px; padding: 12px; border-radius: 50%; }
		#abrir svg { display: block; width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
		#num { position: absolute; top: -4px; right: -4px; min-width: 20px; border-radius: 10px; background: #e8590c; color: #fff; font-size: 12px; font-weight: 700; }
		#panel { position: fixed; right: 16px; bottom: 84px; z-index: 2147483646; width: min(360px, calc(100vw - 32px)); max-height: 70vh; overflow: auto; padding: 14px; background: #fff; color: #14201f; border: 2px solid #007d75; border-radius: 6px; }
		[hidden] { display: none !important; }
		.fila { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
		li { margin-bottom: 10px; overflow-wrap: anywhere; }
		ol { padding-left: 20px; }
		#marco { position: fixed; z-index: 2147483645; pointer-events: none; outline: 3px solid #e8590c; }
	</style>
	<div id="marco" hidden></div>
	<div id="panel" role="dialog" aria-label="Report a Gremling" hidden>
		<strong>Report a Gremling, Suggest a change or add a change to improve this page</strong>
		<textarea id="texto" rows="3" aria-label="Descripción" placeholder="¿Qué falla o qué cambiarías?"></textarea>
		<div class="fila">
			<button id="marcar">Señalar en la página</button>
			<button id="guardar" class="principal">Añadir a la lista</button>
		</div>
		<div id="donde"></div>
		<ol id="items"></ol>
		<div id="envio">
			<div class="fila">
				<button id="copiar">Copiar JSON</button>
				<button id="bajar">Descargar .json</button>
				<button id="vaciar">Vaciar lista</button>
			</div>
		</div>
		<div id="aviso" role="status"></div>
	</div>
	<button id="abrir" class="principal" aria-label="Report a Gremling" title="Report a Gremling">
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0zM8 11h8M12 11v8M9.5 5.5 7 3M14.5 5.5 17 3M8 12H3M16 12h5M8 9 4 6M16 9l4-3M8 15l-4 4M16 15l4 4"/></svg>
		<span id="num" hidden></span>
	</button>`;
	document.body.append(host);
	const $ = (id) => raiz.getElementById(id);

	// Evita que emuladores y terminal capturen lo que se escribe en el panel
	for (const tipo of ["keydown", "keyup", "keypress"]) {
		host.addEventListener(tipo, (e) => e.stopPropagation());
	}

	function persistir() {
		try {
			localStorage.setItem(CLAVE, JSON.stringify(lista));
		} catch {
			$("aviso").textContent = "No se puede guardar en este navegador. Copia el JSON antes de salir.";
		}
	}

	function selector(el) {
		const partes = [];
		for (; el && el !== document.body; el = el.parentElement) {
			if (el.id) {
				partes.unshift("#" + CSS.escape(el.id));
				break;
			}
			const n = [...el.parentElement.children].indexOf(el) + 1;
			partes.unshift(`${el.localName}:nth-child(${n})`);
		}
		return partes.join(" > ");
	}

	function pintar() {
		$("num").textContent = lista.length;
		$("num").hidden = !lista.length;
		$("envio").hidden = !lista.length;
		$("donde").textContent = ancla ? `Señalado: ${ancla.texto || ancla.selector}` : "";
		$("guardar").textContent = editando === null ? "Añadir a la lista" : "Guardar cambio";
		$("items").replaceChildren(...lista.map((s, i) => {
			const li = document.createElement("li");
			li.textContent = `${s.url}: ${s.texto} `;
			const editar = document.createElement("button");
			editar.textContent = "Editar";
			editar.onclick = () => {
				editando = i;
				ancla = s.ancla;
				$("texto").value = s.texto;
				pintar();
			};
			const borrar = document.createElement("button");
			borrar.textContent = "Borrar";
			borrar.onclick = () => {
				lista.splice(i, 1);
				editando = null;
				persistir();
				pintar();
			};
			li.append(editar, " ", borrar);
			return li;
		}));
	}

	function json() {
		const datos = lista.map(({ url, fuente, ancla, texto }) => ({
			pagina: url,
			fuente,
			elemento: ancla,
			cambio: texto,
		}));
		return JSON.stringify(datos, null, "\t");
	}

	async function copiar() {
		try {
			await navigator.clipboard.writeText(json());
			$("aviso").textContent = "JSON copiado.";
		} catch {
			$("aviso").textContent = "No se pudo copiar. Usa Descargar .json.";
		}
	}

	function marcar(activo) {
		marcando = activo;
		$("panel").hidden = activo;
		$("marco").hidden = true;
		$("abrir").title = activo ? "Cancelar (Esc)" : "Report a Gremling";
		if (!activo) {
			pintar();
		}
	}

	document.addEventListener("pointerover", (e) => {
		if (!marcando || e.target === host) {
			return;
		}
		const r = e.target.getBoundingClientRect();
		Object.assign($("marco").style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
		$("marco").hidden = false;
	}, true);

	for (const tipo of ["pointerdown", "mousedown", "click"]) {
		window.addEventListener(tipo, (e) => {
			if (!marcando || e.target === host) {
				return;
			}
			e.preventDefault();
			e.stopImmediatePropagation();
			if (tipo === "click") {
				ancla = { selector: selector(e.target), texto: (e.target.innerText || e.target.alt || "").trim().slice(0, 120) };
				marcar(false);
			}
		}, true);
	}

	window.addEventListener("keydown", (e) => {
		if (marcando && e.key === "Escape") {
			marcar(false);
		}
	}, true);

	$("abrir").onclick = () => {
		if (marcando) {
			marcar(false);
		} else {
			$("panel").hidden = !$("panel").hidden;
		}
	};
	$("marcar").onclick = () => marcar(true);
	$("guardar").onclick = () => {
		const texto = $("texto").value.trim();
		if (!texto) {
			$("aviso").textContent = "Escribe la sugerencia primero.";
			return;
		}
		const nueva = {
			...(editando === null ? {
				url: location.pathname + location.hash,
				fuente: document.querySelector('meta[name="fuente"]')?.content,
			} : lista[editando]),
			texto,
			ancla,
		};
		lista.splice(editando ?? lista.length, editando === null ? 0 : 1, nueva);
		editando = ancla = null;
		$("texto").value = "";
		$("aviso").textContent = "";
		persistir();
		pintar();
	};
	$("copiar").onclick = copiar;
	$("bajar").onclick = () => {
		const a = document.createElement("a");
		a.href = URL.createObjectURL(new Blob([json()], { type: "application/json" }));
		a.download = "sugerencias-aetel.json";
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 1000);
	};
	$("vaciar").onclick = () => {
		if (confirm("¿Borrar todas las sugerencias?")) {
			lista = [];
			editando = null;
			persistir();
			pintar();
		}
	};
	pintar();
})();
