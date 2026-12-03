// Piezas de interfaz compartidas por los widgets: DOM, deslizadores, selectores, resultados y cajas de codigo.

export function el(tag, cls, parent, html) {
	const e = document.createElement(tag);
	if (cls) {
		e.className = cls;
	}
	if (html !== undefined) {
		e.innerHTML = html;
	}
	if (parent) {
		parent.appendChild(e);
	}
	return e;
}

export function slider(parent, label, min, max, step, value, onInput) {
	const lab = el("label", "wg-label", parent, `${label}: <b></b>`);
	const out = lab.querySelector("b");
	const inp = el("input", "", lab);
	Object.assign(inp, { type: "range", min, max, step, value });
	const dec = Math.min(6, Math.max(0, Math.ceil(-Math.log10(step) - 1e-9)));
	const upd = () => { out.textContent = (+inp.value).toFixed(dec); };
	inp.addEventListener("input", () => { upd(); onInput(); });
	upd();
	return {
		el: lab,
		get value() { return +inp.value; },
		set value(v) { inp.value = v; upd(); }
	};
}

// Selector desplegable. Devuelve { value (lectura y escritura), el, on(fn) }.
export function select(parent, label, options, value, onInput) {
	const lab = el("label", "wg-label", parent, label);
	const sel = el("select", "", lab);
	options.forEach(([v, t]) => {
		el("option", "", sel, t).value = v;
	});
	if (value !== undefined) {
		sel.value = value;
	}
	if (onInput) {
		sel.addEventListener("change", onInput);
	}
	return {
		el: sel,
		on: (fn) => sel.addEventListener("change", fn),
		get value() { return sel.value; },
		set value(v) { sel.value = v; }
	};
}

export function rows(box, list) {
	box.innerHTML = list.map(([k, v]) => `<div><span>${k}</span><span>${v}</span></div>`).join("");
}

export function canvas(parent, height) {
	const cv = el("canvas", "wg-canvas", parent);
	cv.setAttribute("height", height);
	return cv;
}

export function layout(root) {
	root.classList.add("wg");
	const controls = el("div", "wg-controls", root);
	const view = el("div", "wg-view", root);
	return { controls, view };
}

export function number(parent, label, value, onInput, step = "any") {
	const lab = el("label", "wg-label", parent, label);
	const inp = el("input", "wg-num", lab);
	Object.assign(inp, { type: "number", value, step });
	inp.addEventListener("input", onInput);
	return {
		get value() { return parseFloat(inp.value); },
		set value(v) { inp.value = v; },
		set disabled(d) { inp.disabled = d; }
	};
}

export function codeBox(parent) {
	const wrap = el("div", "wg-code", parent);
	const btn = el("button", "wg-copy", wrap, "Copiar");
	const pre = el("pre", "", wrap);
	btn.addEventListener("click", () => {
		navigator.clipboard.writeText(pre.textContent).then(() => {
			btn.textContent = "Copiado";
			setTimeout(() => { btn.textContent = "Copiar"; }, 1200);
		});
	});
	return { set text(t) { pre.textContent = t; } };
}

// Selector de planta + deslizador de ganancia K (se reconstruye al cambiar de planta) + botones con valores de K.
// plantas: [{ id, txt }]; rango(pl) -> { min, max, paso }; inicial(pl) -> K; atajos(pl) -> [[texto, K], ...].
export function panelK(controls, { titulo, plantas, rango, inicial, atajos, etiqueta = "Ganancia K", idInicial, onChange }) {
	const sel = select(controls, titulo, plantas.map((p) => [p.id, p.txt]), idInicial || plantas[0].id, () => {
		construye();
		onChange();
	});
	const slot = el("div", "", controls);
	const botones = el("div", "wg-row", controls);
	let sk = null;
	const planta = () => plantas.find((p) => p.id === sel.value);
	function construye() {
		const pl = planta();
		const r = rango(pl);
		slot.textContent = "";
		sk = slider(slot, etiqueta, r.min, r.max, r.paso, inicial(pl), onChange);
		botones.textContent = "";
		for (const [t, v] of atajos(pl)) {
			const b = el("button", "wg-opt", botones);
			b.textContent = t;
			b.addEventListener("click", () => {
				sk.value = v;
				onChange();
			});
		}
	}
	construye();
	return { planta, get K() { return sk.value; }, set K(v) { sk.value = v; } };
}

// Casilla de verificacion con etiqueta. Devuelve { value (lectura y escritura), el }.
export function casilla(parent, label, value, onInput) {
	const lab = el("label", "wg-label", parent);
	const inp = el("input", "", lab);
	inp.type = "checkbox";
	inp.checked = !!value;
	lab.append(" " + label);
	inp.addEventListener("change", onInput);
	return {
		el: inp,
		get value() { return inp.checked; },
		set value(v) { inp.checked = !!v; }
	};
}
