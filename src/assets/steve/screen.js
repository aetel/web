const NS = "http://www.w3.org/2000/svg";
const COLS = 56;
const ROWS = 9;
const MAX_BUFFER = 600;
const INPUT_COLS = 30;

export function createScreen(svg) {
	const group = svg.querySelector("#terminal-lines-group");
	const prompt = svg.querySelector("#terminal-prompt");
	const inputSpan = svg.querySelector("#terminal-input-text");
	const buffer = [];
	let scroll = 0;
	let partial = "";

	function render() {
		group.textContent = "";
		const end = buffer.length - scroll;
		const visible = buffer.slice(Math.max(0, end - ROWS), end);
		visible.forEach((line, i) => {
			const el = document.createElementNS(NS, "text");
			el.setAttribute("x", "58");
			el.setAttribute("y", String(78 + i * 11.5));
			el.setAttribute("font-size", "6.4");
			el.setAttribute("class", line.cls === "bright" ? "amber-bright" : line.cls === "dim" ? "amber-dim" : "amber-text");
			el.textContent = line.text;
			group.appendChild(el);
		});
	}

	function push(text, cls) {
		buffer.push({ text, cls });
		if (buffer.length > MAX_BUFFER) {
			buffer.shift();
		}
	}

	function print(text, cls) {
		for (const raw of String(text).split("\n")) {
			let rest = raw.replace(/\t/g, "  ");
			if (!rest) {
				push("", cls);
			}
			while (rest) {
				push(rest.slice(0, COLS), cls);
				rest = rest.slice(COLS);
			}
		}
		scroll = 0;
		render();
	}

	function showPartial() {
		const last = buffer[buffer.length - 1];
		if (partial) {
			if (last && last.live) {
				last.text = partial;
			} else {
				buffer.push({ text: partial, live: true });
			}
		} else if (last && last.live) {
			buffer.pop();
		}
		scroll = 0;
		render();
	}

	function commit() {
		const last = buffer[buffer.length - 1];
		if (last && last.live) {
			buffer.pop();
		}
		print(partial);
		partial = "";
	}

	function write(chunk) {
		for (const ch of chunk) {
			if (ch === "\n") {
				commit();
			} else if (ch === "\b") {
				partial = partial.slice(0, -1);
			} else if (ch === "\t") {
				partial += "  ";
			} else if (ch >= " ") {
				partial += ch;
			}
			if (partial.length >= COLS) {
				commit();
			}
		}
		showPartial();
	}

	return {
		print,
		write,
		clear() {
			buffer.length = 0;
			partial = "";
			scroll = 0;
			render();
		},
		scrollBy(n) {
			scroll = Math.max(0, Math.min(Math.max(0, buffer.length - ROWS), scroll + n));
			render();
		},
		setPrompt(text) {
			prompt.firstChild.nodeValue = text + " ";
		},
		setInput(text) {
			inputSpan.textContent = text.length > INPUT_COLS ? text.slice(-INPUT_COLS) : text;
		},
		setText(id, text) {
			const el = svg.querySelector("#" + id);
			if (el) {
				el.textContent = text;
			}
		}
	};
}
