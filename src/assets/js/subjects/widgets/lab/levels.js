import { call, mul, T } from "./mini.js";

const DOC = "https://www.mathworks.com/help/matlab/";
const P0 = [[0, 2, 1, -1, 3], [1, 0, 2, 3, -2], [2, 1, 0, 1, 1]];
const cerca = (A, B) => A?.length === B.length && A.every((f, i) => f.length === B[i].length && f.every((x, j) => Math.abs(x - B[i][j]) < 1e-6));

function giro(eje, a, rad) {
	const r = rad ? a : a * Math.PI / 180;
	const [p, q] = [[1, 2], [2, 0], [0, 1]][eje];
	const R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => +(i === j)));
	R[p][p] = R[q][q] = Math.cos(r);
	R[q][p] = Math.sin(r);
	R[p][q] = -Math.sin(r);
	return R;
}

function probarGiro(files, nombre, eje) {
	for (const a of [30, 90, -45, 137]) {
		const R = call(nombre, [[[a]]], files);
		if (cerca(R, giro(eje, a))) {
			continue;
		}
		if (R.length !== 3 || R[0].length !== 3) {
			return "debe devolver una matriz 3×3.";
		}
		if (cerca(R, T(giro(eje, a)))) {
			return "gira, pero en sentido contrario. Mira adónde va cada vector de la base.";
		}
		if (cerca(R, giro(eje, a, true))) {
			return "el ángulo llega en grados. ¿Qué funciones trigonométricas trabajan en grados?";
		}
		if (!cerca(mul(T(R), R), giro(eje, 0))) {
			return `con a = ${a}, las columnas no son perpendiculares y de longitud 1: la pieza se deforma.`;
		}
		return `con a = ${a} no es el giro pedido. Comprueba qué eje debe quedarse quieto.`;
	}
	return "";
}

const ALGEBRA = [
	{
		titulo: "Nivel 1: construye un cubo",
		texto: "Crea la matriz P (3×8) con las ocho esquinas del cubo de lado 1, una por columna, usando coordenadas 0 y 1. Crea E (2×12): cada columna son los números de dos puntos unidos. Dibújalo con plot3d(P,E).",
		pistas: ["Cada columna es un punto [x; y; z]. En una matriz, el punto y coma separa filas.", "Dos esquinas forman arista si solo cambia una de sus tres coordenadas."],
		enlaces: [["Crear matrices", DOC + "math/creating-and-concatenating-matrices.html"]],
		probar(env) {
			const { P, E } = env;
			if (P?.length !== 3 || P[0].length !== 8 || !P.flat().every((x) => x === 0 || x === 1) || new Set(T(P).map(String)).size !== 8) {
				return "P debe tener las 8 esquinas distintas, en 3 filas y 8 columnas.";
			}
			if (E?.length !== 2 || E[0].length !== 12) {
				return "E debe tener 2 filas y 12 columnas.";
			}
			const ok = T(E).every(([a, b]) => P[0][a - 1] !== undefined && P[0][b - 1] !== undefined && P.reduce((s, f) => s + Math.abs(f[a - 1] - f[b - 1]), 0) === 1);
			return ok && new Set(T(E).map((c) => String([...c].sort()))).size === 12 ? "" : "Alguna columna de E no es una arista del cubo, o está repetida.";
		}
	},
	{
		titulo: "Nivel 2: desplazar",
		texto: "Crea el fichero translate.m con la función Q = translate(P, t), que mueve todos los puntos de P según el vector columna t.",
		pistas: ["Mueve primero un solo punto en papel. ¿Qué operación haces con sus coordenadas?", "MATLAB puede operar una matriz 3×N con un vector 3×1: repite el vector en cada columna."],
		enlaces: [["Operaciones compatibles", DOC + "matlab_prog/compatible-array-sizes-for-basic-operations.html"]],
		probar(env, files) {
			const t = [[2], [-1], [3]];
			return cerca(call("translate", [P0, t], files), P0.map((f, i) => f.map((x) => x + t[i][0]))) ? "" : "Algún punto no acaba donde debe.";
		}
	},
	{
		titulo: "Nivel 3: la matriz de rotación",
		texto: "Escribe rotz.m, rotx.m y roty.m. Cada función R = rotz(a) recibe un ángulo en grados y devuelve una matriz 3×3. El giro positivo va en sentido antihorario mirando desde la punta del eje.",
		pistas: ["Empieza por rotz. Las columnas de R son las imágenes de [1;0;0], [0;1;0] y [0;0;1].", "Dibuja un círculo de radio 1. Tras girar un ángulo a, ¿qué coordenadas tiene el punto que estaba en (1,0)? ¿Y el que estaba en (0,1)?", "El eje de giro no se mueve. Para rotx y roty, respeta el orden cíclico x → y → z → x."],
		enlaces: [["Transformaciones lineales", "/subjects/algebra/alg-transformaciones/"], ["cosd", DOC + "ref/cosd.html"]],
		probar(env, files) {
			for (const [eje, n] of [[2, "rotz"], [0, "rotx"], [1, "roty"]]) {
				const fallo = probarGiro(files, n, eje);
				if (fallo) {
					return `${n}: ${fallo}`;
				}
			}
			return "";
		}
	},
	{
		titulo: "Nivel 4: girar sobre sí misma",
		texto: "Crea spin.m con Q = spin(P, a): gira la pieza a grados alrededor de un eje paralelo a Z que pasa por su centro (la media de sus puntos). Usa tus funciones.",
		pistas: ["La matriz de rotación solo gira alrededor del origen. ¿Dónde tendría que estar el centro de la pieza al girar?", "Son tres pasos, y el último deshace el primero. mean(P')' te da el centro como columna."],
		enlaces: [["mean", DOC + "ref/mean.html"]],
		probar(env, files) {
			const c = P0.map((f) => [f.reduce((s, x) => s + x, 0) / f.length]);
			const Q = call("spin", [P0, [[50]]], files);
			if (cerca(Q, mul(giro(2, 50), P0))) {
				return "La pieza gira alrededor del origen, no de su centro.";
			}
			const B = mul(giro(2, 50), P0.map((f, i) => f.map((x) => x - c[i][0])));
			return cerca(Q, B.map((f, i) => f.map((x) => x + c[i][0]))) ? "" : "Todavía no. El centro de la pieza no debe moverse.";
		}
	}
];

export const NIVELES = { algebra: ALGEBRA };
