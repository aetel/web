// Intérprete de un subconjunto de MATLAB. Todo valor es una matriz: array de filas
const S = (x) => [[x]];
const cols = (A) => A[0]?.length || 0;
export const T = (A) => Array.from({ length: cols(A) }, (_, j) => A.map((f) => f[j]));
const fail = (m) => {
	throw new Error(m);
};

function elem(A, B, f) {
	const n = Math.max(A.length, B.length);
	const m = Math.max(cols(A), cols(B));
	const ok = (M) => (M.length === n || M.length === 1) && (cols(M) === m || cols(M) === 1);
	if (!ok(A) || !ok(B)) {
		fail("Las dimensiones no encajan.");
	}
	return Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, j) => f(A[i % A.length][j % cols(A)], B[i % B.length][j % cols(B)])));
}

export function mul(A, B) {
	if (A.length * cols(A) === 1 || B.length * cols(B) === 1) {
		return elem(A, B, (a, b) => a * b);
	}
	if (cols(A) !== B.length) {
		fail(`No se puede multiplicar ${A.length}×${cols(A)} por ${B.length}×${cols(B)}: columnas de la primera ≠ filas de la segunda.`);
	}
	return A.map((f) => T(B).map((c) => f.reduce((s, x, k) => s + x * c[k], 0)));
}

const cat = (l) => l.length ? (l.every((M) => M.length === l[0].length) ? l[0].map((_, i) => l.flatMap((M) => M[i])) : fail("Para juntar matrices, deben tener las mismas filas (o columnas).")) : [];
const reduce = (f) => (A) => A.length === 1 ? S(f(A[0])) : [T(A).map(f)];
const map = (f) => (A) => A.map((r) => r.map(f));
const suma = (v) => v.reduce((a, b) => a + b, 0);
const rect = (x) => (a, b = a) => Array.from({ length: a[0][0] }, (_, i) => Array.from({ length: b[0][0] }, (_, j) => x(i, j)));
const BASE = {
	cos: map(Math.cos), sin: map(Math.sin),
	cosd: map((x) => Math.cos(x * Math.PI / 180)), sind: map((x) => Math.sin(x * Math.PI / 180)),
	sqrt: map(Math.sqrt), abs: map(Math.abs), round: map(Math.round),
	sum: reduce(suma), mean: reduce((v) => suma(v) / v.length),
	min: reduce((v) => Math.min(...v)), max: reduce((v) => Math.max(...v)),
	zeros: rect(() => 0), ones: rect(() => 1), eye: rect((i, j) => +(i === j)),
	mod: (A, B) => elem(A, B, (a, b) => a - Math.floor(a / b) * b), numel: (A) => [[A.length * cols(A)]], size: (A) => [[A.length, cols(A)]], pi: () => S(Math.PI)
};

function parser(src, env, files, out, extra, depth) {
	const re = /([ \t]*)(?:(%.*)|(\d+\.?\d*|\.\d+)|([A-Za-z_]\w*)|(==|~=|<=|>=|&&|\|\||\.\*|[-+*/=<>~&|()\[\],;:'\n]))/y;
	const t = [];
	const text = src.replace(/\r/g, "").trimEnd();
	while (re.lastIndex < text.length) {
		const at = re.lastIndex;
		const m = re.exec(text);
		if (!m) {
			fail(`No entiendo «${text.slice(at).trim()[0]}».`);
		}
		if (!m[2]) {
			t.push({ v: m[3] || m[4] || m[5], num: !!m[3], id: !!m[4], sp: !!m[1] });
		}
	}
	let i = 0;
	const peek = () => t[i]?.v;
	const eat = (v) => peek() === v ? t[i++] : fail(`Esperaba «${v}».`);

	const OPS = { "<": (a, b) => a < b, ">": (a, b) => a > b, "<=": (a, b) => a <= b, ">=": (a, b) => a >= b, "==": (a, b) => a === b, "~=": (a, b) => a !== b, "&": (a, b) => a && b, "|": (a, b) => a || b, "&&": (a, b) => a && b, "||": (a, b) => a || b };
	function expr(inMat) {
		let a = arit(inMat);
		while (Object.hasOwn(OPS, peek())) {
			const f = OPS[t[i++].v];
			a = elem(a, arit(inMat), (x, y) => +!!f(x, y));
		}
		return a;
	}
	function arit(inMat) {
		let a = term(inMat);
		while ((peek() === "+" || peek() === "-") && !(inMat && t[i].sp && !t[i + 1]?.sp)) {
			const f = t[i++].v === "+" ? (x, y) => x + y : (x, y) => x - y;
			a = elem(a, term(inMat), f);
		}
		return a;
	}
	function term(inMat) {
		let a = unary(inMat);
		while (["*", "/", ".*"].includes(peek())) {
			const op = t[i++].v;
			const b = unary(inMat);
			if (op === "/" && b.length * cols(b) !== 1) {
				fail("Aquí solo se puede dividir entre un número.");
			}
			a = op === "*" ? mul(a, b) : elem(a, b, op === "/" ? (x, y) => x / y : (x, y) => x * y);
		}
		return a;
	}
	function unary(inMat) {
		if (peek() === "-") {
			i++;
			return map((x) => -x)(unary(inMat));
		}
		if (peek() === "~") {
			i++;
			return map((x) => +!x)(unary(inMat));
		}
		let a = atom();
		while (peek() === "'" && !t[i].sp) {
			i++;
			a = T(a);
		}
		return a;
	}
	function args() {
		const l = [];
		eat("(");
		while (peek() !== ")") {
			if (peek() === ":" && [",", ")"].includes(t[i + 1]?.v)) {
				i++;
				l.push(null);
			} else {
				let a = expr();
				if (peek() === ":") {
					i++;
					const fin = expr()[0][0];
					a = [Array.from({ length: Math.max(0, Math.min(999, fin - a[0][0] + 1)) }, (_, k) => a[0][0] + k)];
				}
				l.push(a);
			}
			if (peek() === ",") {
				i++;
			} else {
				break;
			}
		}
		eat(")");
		return l;
	}
	function atom() {
		const k = t[i++] || fail("La orden está incompleta.");
		if (k.num) {
			return S(Number(k.v));
		}
		if (k.v === "(") {
			const a = expr();
			eat(")");
			return a;
		}
		if (k.v === "[") {
			const filas = [];
			let fila = [];
			while (peek() !== "]") {
				if (i >= t.length) {
					fail("Falta cerrar «]».");
				}
				if (peek() === ";" || peek() === "\n") {
					i++;
					if (fila.length) {
						filas.push(cat(fila));
					}
					fila = [];
				} else if (peek() === ",") {
					i++;
				} else {
					fila.push(expr(true));
				}
			}
			i++;
			if (fila.length) {
				filas.push(cat(fila));
			}
			return T(cat(filas.map(T)));
		}
		if (!k.id) {
			fail(`No esperaba «${k.v}».`);
		}
		if (Object.hasOwn(env, k.v)) {
			const A = env[k.v];
			if (peek() !== "(") {
				return A;
			}
			const [f, c, ...mas] = args();
			const idx = (l, n) => (l ? l.flat() : [...Array(n).keys()].map((x) => x + 1)).map((x) => Number.isInteger(x) && x >= 1 && x <= n ? x - 1 : fail("Índice fuera de la matriz."));
			if (mas.length || c === undefined) {
				fail("Usa A(filas, columnas), por ejemplo A(:,1).");
			}
			return idx(f, A.length).map((r) => idx(c, cols(A)).map((q) => A[r][q]));
		}
		return call(k.v, peek() === "(" ? args() : [], files, out, extra, depth);
	}

	return {
		value() {
			const v = expr();
			return i < t.length ? fail(`Sobra algo a partir de «${peek()}».`) : v;
		},
		args
	};
}

const evalua = (src, c) => parser(src, c.env, c.files, c.out, c.extra, c.depth).value();
const cierto = (v) => v?.length > 0 && v.flat().every(Boolean);

// Divide en instrucciones respetando corchetes y quitando comentarios
function split(src) {
	const res = [];
	let code = "";
	let nivel = 0;
	let line = 1;
	let inicio = 1;
	for (const ch of src.replace(/\r/g, "").replace(/%.*$/gm, "") + "\n") {
		if ("([".includes(ch)) {
			nivel++;
		} else if (")]".includes(ch)) {
			nivel--;
		}
		if (nivel <= 0 && ";,\n".includes(ch)) {
			if (code.trim()) {
				res.push({ code: code.trim(), line: inicio, quiet: ch === ";" });
			}
			code = "";
		} else {
			if (!code.trim()) {
				inicio = line;
			}
			code += ch;
		}
		if (ch === "\n") {
			line++;
		}
	}
	return res;
}

function arbol(lista) {
	let k = 0;
	function bloque(fin) {
		const res = [];
		while (k < lista.length) {
			const s = lista[k++];
			const [, kw = "", resto] = /^(for|while|if|elseif|else|end|do\b|loop\s+while)?\b\s*([\s\S]*)$/.exec(s.code) || [];
			const n = { ...s, kw: kw.startsWith("loop") ? "loop" : kw, resto };
			if (fin.includes(n.kw)) {
				return [res, n];
			}
			if (n.kw === "for" || n.kw === "while") {
				[n.body] = bloque(["end"]);
			} else if (n.kw === "do") {
				const [body, cierre] = bloque(["loop"]);
				Object.assign(n, { body, cond: cierre.resto });
			} else if (n.kw === "if") {
				n.ramas = [];
				let cond = resto;
				while (cond !== null) {
					const [body, c] = bloque(["elseif", "else", "end"]);
					n.ramas.push({ cond, body });
					cond = c.kw === "elseif" ? c.resto : c.kw === "else" ? "1" : null;
				}
			} else if (["end", "elseif", "else", "loop"].includes(n.kw)) {
				fail(`Línea ${s.line}: «${s.code}» no cierra ningún bloque.`);
			}
			res.push(n);
		}
		return fin.length ? fail(`Falta cerrar un bloque («${fin.at(-1)}»).`) : [res];
	}
	return bloque([])[0];
}

function asigna(c, name, sub, v) {
	const [f, col] = parser(sub, c.env, c.files, c.out, c.extra, c.depth).args();
	const A = (c.env[name] || []).map((r) => [...r]);
	if (!col && f === null) {
		fail("Usa A(filas, columnas) = valor.");
	}
	const todo = (n) => [...Array(n).keys()].map((x) => x + 1);
	const filas = f ? f.flat() : todo(A.length || v.length);
	const cs = col === null ? todo(cols(A) || cols(v)) : col.flat();
	if ([...filas, ...cs].some((x) => !Number.isInteger(x) || x < 1 || x > 999)) {
		fail("Índice no válido.");
	}
	if (v.length * cols(v) !== 1 && (v.length !== filas.length || cols(v) !== cs.length)) {
		fail("Lo que asignas no tiene el tamaño del hueco.");
	}
	const alto = Math.max(A.length, ...filas);
	const ancho = Math.max(cols(A), ...cs);
	const B = Array.from({ length: alto }, (_, i) => Array.from({ length: ancho }, (_, j) => A[i]?.[j] ?? 0));
	filas.forEach((i, a) => cs.forEach((j, b) => B[i - 1][j - 1] = v.length * cols(v) === 1 ? v[0][0] : v[a][b]));
	c.env[name] = B;
}

function funcion(name, files) {
	const lista = split(files[name + ".m"]);
	const m = /^function\s+(\w+)\s*=\s*(\w+)\s*\(([^)]*)\)$/.exec(lista[0]?.code);
	if (!m || m[2] !== name) {
		fail(`${name}.m debe empezar así: function salida = ${name}(entradas)`);
	}
	let cuerpo = lista.slice(1);
	const abre = cuerpo.filter((s) => /^(for|while|if)\b/.test(s.code)).length;
	if (cuerpo.filter((s) => s.code === "end").length > abre) {
		cuerpo = cuerpo.slice(0, -1);
	}
	return { salida: m[1], params: m[3].split(",").map((p) => p.trim()).filter(Boolean), body: arbol(cuerpo) };
}

// Generador: se detiene antes de cada instrucción, para ejecutar paso a paso
function* ejecuta(nodos, c) {
	for (const n of nodos) {
		if (--c.cuota.n < 0) {
			fail("Demasiados pasos: ¿hay un bucle infinito?");
		}
		yield { file: c.file, line: n.line, env: c.env };
		if (n.kw === "if") {
			const r = n.ramas.find((x) => cierto(evalua(x.cond, c)));
			if (r) {
				yield* ejecuta(r.body, c);
			}
		} else if (n.kw === "for") {
			const m = /^\(?\s*(\w+)\s*=\s*([^:]+):([^:]+?)(?::([^:]+?))?\s*\)?$/.exec(n.resto) || fail("Escribe: for k = inicio:fin");
			const num = (x) => evalua(x, c)[0][0];
			const paso = m[4] ? num(m[3]) : 1;
			const fin = num(m[4] || m[3]);
			for (let x = num(m[2]); paso && (paso > 0 ? x <= fin : x >= fin); x += paso) {
				if (--c.cuota.n < 0) {
					fail("Demasiadas vueltas.");
				}
				c.env[m[1]] = [[x]];
				yield* ejecuta(n.body, c);
			}
		} else if (n.kw === "while" || n.kw === "do") {
			const cond = n.kw === "do" ? n.cond : n.resto;
			let primera = n.kw === "do";
			while (primera || cierto(evalua(cond, c))) {
				primera = false;
				if (--c.cuota.n < 0) {
					fail("Demasiadas vueltas: ¿la condición llega a ser falsa?");
				}
				yield* ejecuta(n.body, c);
			}
		} else {
			const m = /^([A-Za-z_]\w*)\s*(\([^=]*\))?\s*=(?!=)([\s\S]*)$/.exec(n.code);
			const name = m ? m[1] : Object.hasOwn(c.env, n.code) ? n.code : "ans";
			const rhs = (m ? m[3] : n.code).trim();
			const llamada = /^(\w+)\s*(\([\s\S]*\))$/.exec(rhs);
			let v;
			if (c.entra && llamada && c.files[llamada[1] + ".m"] !== undefined && !c.env[llamada[1]]) {
				const f = funcion(llamada[1], c.files);
				const a = parser(llamada[2], c.env, c.files, c.out, c.extra, c.depth).args();
				if (a.length !== f.params.length || c.depth > 20) {
					fail(`${llamada[1]} espera ${f.params.length} entradas.`);
				}
				const dentro = { ...c, file: llamada[1] + ".m", depth: c.depth + 1, env: Object.fromEntries(f.params.map((p, k) => [p, a[k]])) };
				yield* ejecuta(f.body, dentro);
				v = dentro.env[f.salida] || fail(`${llamada[1]}.m no da valor a «${f.salida}».`);
			} else {
				v = evalua(rhs, c);
			}
			if (m?.[2]) {
				asigna(c, name, m[2], v);
			} else if (v !== undefined) {
				c.env[name] = v;
			}
			if (!n.quiet && v !== undefined) {
				c.out(name, c.env[name]);
			}
		}
	}
}

export function depurar(src, env, files, out, extra = {}, file = "") {
	return ejecuta(arbol(split(src)), { env, files, out, extra, file, depth: 0, entra: true, cuota: { n: 20000 } });
}

export function run(src, env, files, out, extra = {}, depth = 0) {
	const g = ejecuta(arbol(split(src)), { env, files, out, extra, depth, cuota: { n: 20000 } });
	while (!g.next().done) {
		continue;
	}
}

export function call(name, a, files, out = () => {}, extra = {}, depth = 0) {
	if (files[name + ".m"] !== undefined) {
		const f = funcion(name, files);
		if (f.params.length !== a.length || depth > 20) {
			fail(`${name} espera ${f.params.length} entradas.`);
		}
		const env = Object.fromEntries(f.params.map((p, k) => [p, a[k]]));
		const g = ejecuta(f.body, { env, files, out, extra, depth: depth + 1, cuota: { n: 20000 } });
		while (!g.next().done) {
			continue;
		}
		return env[f.salida] || fail(`${name}.m no da valor a «${f.salida}».`);
	}
	const f = extra[name] || (Object.hasOwn(BASE, name) && BASE[name]);
	return f ? f(...a) : fail(`No existe «${name}».`);
}
