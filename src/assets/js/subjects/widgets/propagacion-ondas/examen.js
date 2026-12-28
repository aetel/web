// Ejercicios con datos aleatorios: enunciado, comprobación de resultados y resolución razonada.
import { el } from "../../lib/core.js";
import { rich, typeset } from "../../lib/rich.js";

const una = (l) => l[Math.floor(Math.random() * l.length)];
const PI = Math.PI;
// número para texto y para fórmulas, con coma decimal
const n = (x) => String(Number(x.toPrecision(4))).replace(".", "{,}");
const t = (x) => String(Number(x.toPrecision(4))).replace(".", ",");

function esferica() {
	const f = una([500, 850, 1000, 1700]), v = una([340, 400, 500]), Z = una([400, 600, 900]);
	const a = una([2, 3, 4, 6]), ang = una([[30, "\\pi/6"], [45, "\\pi/4"], [60, "\\pi/3"]]);
	const th = (ang[0] * PI) / 180, w = 2 * PI * f, k = w / v;
	const P = Number(((2 * PI * a * a) / Z).toPrecision(4));
	const r = 1 / (k * Math.tan(th)), p0 = a / r, v0 = p0 / (Z * Math.cos(th));
	const xi = (v0 / w) * 1e6, I = (p0 * p0) / (2 * Z), kr = k * r;
	const fase = `${n(2 * f)}\\pi t-${n(k)}r`;
	return {
		enunciado: [
			`Un foco puntual, de potencia $${n(P * 1000)}$ mW y frecuencia $${f}$ Hz, emite ondas sonoras armónicas en un medio de impedancia $${Z}$ rayl. La velocidad de propagación es $${v}$ m/s y la fase inicial de la presión es nula. Obtener, de forma razonada:`,
			"1) La función de onda para la presión acústica, indicando el número de onda y la constante de amplitud.",
			`2) La distancia al foco de los puntos en los que presión y velocidad de las partículas están desfasadas $${ang[1]}$ rad.`,
			"3) Las funciones de onda para la velocidad y el desplazamiento de las partículas en esos puntos.",
			"4) La intensidad de la onda en ellos."
		],
		campos: [["Número de onda k (rad/m)", k], ["Constante a (Pa·m)", a], ["Distancia r (m)", r], ["Amplitud de velocidad (m/s)", v0], ["Amplitud de desplazamiento (µm)", xi], ["Intensidad (W/m²)", I]],
		solucion: [
			"1) Al tratarse de un foco puntual en un medio homogéneo e isótropo, las ondas son esféricas. Por tanto $\\vec k\\parallel\\vec u_r$, $\\vec k\\cdot\\vec r=kr$, y la amplitud de presión depende de la distancia:",
			"$$p(r,t)=\\frac{a}{r}\\cos(\\omega t-kr+\\varphi),\\qquad\\varphi=0$$",
			`Del enunciado, $\\omega=2\\pi f=${2 * f}\\pi$ rad/s y $k=\\omega/v_s=${n(k)}$ rad/m.`,
			"Como no hay pérdidas, la potencia del foco se reparte sobre la superficie esférica del frente de onda, $I=P/4\\pi r^2$. Además $I=p_0^2/2Z_m=a^2/(2Z_mr^2)$. Igualando:",
			`$$a=\\sqrt{\\frac{PZ_m}{2\\pi}}=${n(a)}\\ \\text{Pa·m}\\;\\Rightarrow\\;p(r,t)=\\frac{${n(a)}}{r}\\cos(${fase})\\ \\text{Pa}$$`,
			"2) En una onda esférica la impedancia es compleja, $Z=p/v_p=Z_m\\cos\\theta\\,e^{i\\theta}$ con $\\tan\\theta=1/kr$, y $\\theta$ es precisamente el desfase entre $p$ y $v_p$.",
			`$$r=\\frac{1}{k\\tan\\theta}=${n(r)}\\ \\text{m}\\qquad(kr=${n(kr)})$$`,
			"3) Como $Z$ es compleja hay que usar notación exponencial: $v_p=p/Z$. Las ondas sonoras son longitudinales, así que $\\vec v_p\\parallel\\vec k\\parallel\\vec u_r$, y la velocidad va retrasada $\\theta$.",
			`En esos puntos $p_0=a/r=${n(p0)}$ Pa y $v_0=p_0/(Z_m\\cos\\theta)=${n(v0)}$ m/s:`,
			`$$\\vec v_p=${n(v0)}\\cos(${2 * f}\\pi t-${n(kr)}-${ang[1]})\\,\\vec u_r\\ \\text{m/s}$$`,
			"Para el desplazamiento, $\\vec v_p=d\\vec\\xi/dt$, luego $\\xi=\\int v_p\\,dt=v_p/i\\omega$. Como $1/i=e^{-i\\pi/2}$, la amplitud es $v_0/\\omega$ y se retrasa otros $\\pi/2$:",
			`$$\\vec\\xi=${n(xi)}\\cos(${2 * f}\\pi t-${n(kr)}-${ang[1]}-\\pi/2)\\,\\vec u_r\\ \\mu\\text{m}$$`,
			`4) La intensidad es el promedio temporal $\\langle p\\,v_p\\rangle=\\tfrac12p_0v_0\\cos\\theta=p_0^2/2Z_m=${n(I)}$ W/m².`
		]
	};
}

function frontera() {
	const th = una([30, 45, 60]), v1 = una([300, 340, 400]), q = una([0.5, 0.6, 0.8, 1.1]);
	const Z1 = una([400, 450]), Z2 = una([600, 900, 1200]), p = una([14, 20, 30]), f = una([300, 500, 750]);
	const ti = (th * PI) / 180, v2 = q * v1, st = q * Math.sin(ti), ct = Math.sqrt(1 - st * st), ci = Math.cos(ti);
	const w = 2 * PI * f, k1 = w / v1, k2 = w / v2, r = (Z2 * ci - Z1 * ct) / (Z2 * ci + Z1 * ct);
	const pr = Math.abs(r) * p, pt = (1 + r) * p, R = r * r, tt = (Math.asin(st) * 180) / PI;
	const d = r < 0 ? 180 : 0, wt = `${2 * f}\\pi t`;
	const onda = (A, kv, c, s, signo, fase) => `${n(A)}\\cos(${wt}-${n(kv * s)}x${signo}${n(kv * c)}z${fase})`;
	return {
		enunciado: [
			`Una onda sonora armónica plana de $${f}$ Hz se propaga por un medio ① ($Z_1=${Z1}$ rayl, $v_1=${v1}$ m/s) que ocupa la región $z>0$, e incide sobre la frontera $z=0$ con un medio ② ($Z_2=${Z2}$ rayl, $v_2=${t(v2)}$ m/s). El plano de incidencia es XZ, la onda avanza hacia $+x$ y $-z$ formando $${th}^\\circ$ con la normal, y en el origen la presión incidente es $p_i(0,t)=${p}\\cos(${wt})$ Pa. Obtener razonadamente:`,
			"1) La función de onda de la presión incidente.",
			"2) La función de onda de la presión reflejada y su desfase respecto a la incidente.",
			"3) La función de onda de la presión transmitida.",
			"4) Las fracciones de intensidad reflejada y transmitida."
		],
		campos: [["k₁ (rad/m)", k1], ["Ángulo transmitido (°)", tt], ["Amplitud reflejada (Pa)", pr], ["Desfase de la reflejada (0 o 180°)", d], ["Amplitud transmitida (Pa)", pt], ["Coeficiente R", R]],
		solucion: [
			`1) Al ser ondas planas la amplitud no depende de la distancia: $p_i=p_{0i}\\cos(\\omega t-\\vec k_i\\cdot\\vec r+\\varphi_i)$. Comparando con el dato en el origen, $p_{0i}=${p}$ Pa, $\\varphi_i=0$ y $\\omega=${2 * f}\\pi$ rad/s. Además $k_1=\\omega/v_1=${n(k1)}$ rad/m y $\\vec k_i=k_1(\\mathrm{sen}\\,\\theta_i\\,\\vec u_x-\\cos\\theta_i\\,\\vec u_z)$:`,
			`$$p_i=${onda(p, k1, ci, Math.sin(ti), "+", "")}\\ \\text{Pa}$$`,
			"2) En la frontera se exige continuidad de la presión ($p_i+p_r=p_t$) y de la componente normal de la velocidad. Además, por Snell, $\\mathrm{sen}\\,\\theta_i/v_1=\\mathrm{sen}\\,\\theta_t/v_2$ y $\\theta_r=\\theta_i$.",
			`$$\\theta_t=${n(tt)}^\\circ,\\qquad\\frac{p_{0r}}{p_{0i}}=\\frac{Z_2\\cos\\theta_i-Z_1\\cos\\theta_t}{Z_2\\cos\\theta_i+Z_1\\cos\\theta_t}=${n(r)}$$`,
			r < 0 ? "El cociente es negativo: como la amplitud debe ser positiva, la reflejada está en oposición de fase ($\\varphi_r=\\pi$)." : "El cociente es positivo: la reflejada está en fase con la incidente.",
			`$$p_r=${onda(pr, k1, ci, Math.sin(ti), "-", r < 0 ? "+\\pi" : "")}\\ \\text{Pa}$$`,
			`3) La transmitida siempre está en fase. $p_{0t}=p_{0i}(1+p_{0r}/p_{0i})=${n(pt)}$ Pa (con el signo del cociente) y $k_2=\\omega/v_2=${n(k2)}$ rad/m:`,
			`$$p_t=${onda(pt, k2, ct, st, "+", "")}\\ \\text{Pa}$$`,
			`4) $R=(p_{0r}/p_{0i})^2=${n(R)}$. Como no hay pérdidas, la energía se conserva y $T=1-R=${n(1 - R)}$.`
		]
	};
}

function vectorial() {
	const al = una([1, 2, 3, 4]), be = una([al, al + 1, al + 2]), ga = una([1, 2, 3]), de = una([0, 2, 4]), R = una([1, 2, 3]);
	const cons = al === be, curl = be - al;
	const flujo = (de * 4 * PI * R * R * R) / 3, circ = curl * PI * R * R;
	const ay = `(${be}\\rho\\cos\\varphi-${ga}z)`, az = `(${de}z-${ga}\\rho\\,\\mathrm{sen}\\,\\varphi)`;
	const campos = [["Divergencia", de], ["Componente z del rotacional", curl], ["Flujo", flujo], ["Circulación", circ]];
	if (cons) campos.push(["Φ(1,1,1) − Φ(0,0,0)", al - ga + de / 2]);
	return {
		enunciado: [
			`Sea el campo vectorial $\\vec a=${al}\\rho\\,\\mathrm{sen}\\,\\varphi\\,\\vec u_x+${ay}\\,\\vec u_y+${az}\\,\\vec u_z$. Determinar de forma razonada:`,
			"1) Si existe una función escalar $\\Phi$ tal que $\\vec a=\\nabla\\Phi$ y, en su caso, obtenerla.",
			"2) Si existe un campo $\\vec b$ tal que $\\vec a=\\nabla\\times\\vec b$.",
			`3) El flujo del campo a través de una esfera de radio $${R}$ centrada en el origen.`,
			`4) La circulación a lo largo de una circunferencia de radio $${R}$ en el plano XY, centrada en el origen y recorrida en sentido antihorario.`
		],
		campos,
		solucion: [
			"El campo está dado con una mezcla de coordenadas. Como los vectores unitarios son cartesianos, lo más directo es usar $x=\\rho\\cos\\varphi$, $y=\\rho\\,\\mathrm{sen}\\,\\varphi$:",
			`$$\\vec a=${al}y\\,\\vec u_x+(${be}x-${ga}z)\\,\\vec u_y+(${de}z-${ga}y)\\,\\vec u_z$$`,
			"1) Existe $\\Phi$ con $\\vec a=\\nabla\\Phi$ si y solo si el campo es conservativo, es decir, $\\nabla\\times\\vec a=0$ en todo punto.",
			`$$\\nabla\\times\\vec a=(-${ga}+${ga})\\,\\vec u_x+0\\,\\vec u_y+(${be}-${al})\\,\\vec u_z=${curl}\\,\\vec u_z$$`,
			cons ? `Es nulo, luego existe. Integrando $\\partial\\Phi/\\partial x=${al}y$ se tiene $\\Phi=${al}xy+g(y,z)$; de $\\partial\\Phi/\\partial y$ y $\\partial\\Phi/\\partial z$ resulta $\\Phi=${al}xy-${ga}yz+${de / 2}z^2+C$.` : "No es nulo, luego el campo no es conservativo y no existe $\\Phi$.",
			"2) Existe $\\vec b$ si y solo si el campo es solenoidal, $\\nabla\\cdot\\vec a=0$, porque la divergencia de un rotacional es siempre nula.",
			`$$\\nabla\\cdot\\vec a=0+0+${de}=${de}$$`,
			de === 0 ? "Es nula: sí existe $\\vec b$." : "No es nula: no existe $\\vec b$.",
			`3) La superficie es cerrada, así que se aplica el teorema de Gauss: $\\oint\\vec a\\cdot d\\vec S=\\int_V\\nabla\\cdot\\vec a\\,dV$. La divergencia es constante: flujo $=${de}\\cdot\\frac43\\pi ${R}^3=${n(flujo)}$.`,
			`4) Por el teorema de Stokes, $\\oint\\vec a\\cdot d\\vec l=\\int_S(\\nabla\\times\\vec a)\\cdot d\\vec S$. Con $d\\vec S=dS\\,\\vec u_z$ (sentido antihorario), circulación $=${curl}\\cdot\\pi ${R}^2=${n(circ)}$.`
		]
	};
}

function conductor() {
	const [al, be, w, tw] = una([[4, 3, 3e8, "3\\cdot10^8"], [8, 6, 3e8, "3\\cdot10^8"], [12, 5, 3e8, "3\\cdot10^8"], [20, 20, 2e6 * PI, "2\\pi\\cdot10^6"], [50, 50, 2e6 * PI, "2\\pi\\cdot10^6"]]);
	const E0 = una([10, 20, 50, 100]), dB = una([20, 30, 40]), mu = 4e-7 * PI;
	const sigma = (2 * al * be) / (w * mu), kc = Math.sqrt(al * al + be * be), Z = (w * mu) / kc;
	const th = Math.atan(be / al), grados = (th * 180) / PI, H0 = E0 / Z, I = 0.5 * E0 * H0 * Math.cos(th);
	const d = dB / (20 * be * Math.log10(Math.E)), buen = al === be;
	const fase = `${tw}t-${al}z`;
	return {
		enunciado: [
			`Una onda electromagnética plana armónica se propaga por un medio no magnético ($\\mu=\\mu_0$). Su campo eléctrico es $\\vec E(z,t)=${E0}e^{-${be}z}\\cos(${fase})\\,\\vec u_x$ V/m, con $z$ en metros y $t$ en segundos. Obtener, razonando las respuestas:`,
			"1) La conductividad del medio. Indique si se comporta como un buen conductor.",
			"2) La impedancia intrínseca del medio, en módulo y argumento.",
			"3) La función de onda del campo magnético.",
			"4) La intensidad en el plano z = 0 y la distancia a la que ha disminuido el número de decibelios indicado.",
			`Atenuación pedida: ${dB} dB.`
		],
		campos: [["Conductividad σ (S/m)", sigma], ["|Zc| (Ω)", Z], ["Argumento θ (°)", grados], ["Amplitud de H en z = 0 (A/m)", H0], ["Intensidad en z = 0 (W/m²)", I], ["Distancia (m)", d]],
		solucion: [
			`1) El término $e^{-${be}z}$ indica que hay pérdidas. Comparando con $E_0e^{-\\beta z}\\cos(\\omega t-\\alpha z)$ se identifican $\\beta=${be}$ m⁻¹ (constante de atenuación), $\\alpha=${al}$ rad/m (constante de fase) y $\\omega=${tw}$ rad/s. El número de onda es complejo, $k_c=\\alpha-i\\beta$, y cumple $k_c^2=\\omega^2\\mu\\varepsilon-i\\omega\\mu\\sigma$. Igualando las partes imaginarias, $2\\alpha\\beta=\\omega\\mu\\sigma$:`,
			`$$\\sigma=\\frac{2\\alpha\\beta}{\\omega\\mu_0}=${n(sigma)}\\ \\text{S/m}$$`,
			buen ? "Como $\\alpha=\\beta$, el medio se comporta como un buen conductor a esta frecuencia." : "Como $\\alpha\\neq\\beta$, no es un buen conductor, sino un dieléctrico con pérdidas.",
			"2) Por analogía con el dieléctrico, sustituyendo $k$ por $k_c$ en $Z=\\mu\\omega/k$:",
			`$$Z_c=\\frac{\\mu_0\\omega}{\\sqrt{\\alpha^2+\\beta^2}}e^{i\\theta},\\quad\\tan\\theta=\\frac{\\beta}{\\alpha}\\;\\Rightarrow\\;|Z_c|=${n(Z)}\\ \\Omega,\\ \\theta=${n(grados)}^\\circ$$`,
			"3) La onda es transversal, con $\\vec E$, $\\vec H$ y $\\vec u_k=\\vec u_z$ perpendiculares, y $\\vec H=\\vec u_z\\times\\vec E/Z_c$. Como $\\vec u_z\\times\\vec u_x=\\vec u_y$ y $Z_c$ es compleja, $\\vec H$ va retrasado $\\theta$. La atenuación es la misma para ambos campos:",
			`$$\\vec H=${n(H0)}e^{-${be}z}\\cos(${fase}-${n(th)})\\,\\vec u_y\\ \\text{A/m}$$`,
			`4) La intensidad es el promedio temporal de $|\\vec E\\times\\vec H|$. Al promediar el producto de cosenos desfasados aparece $\\tfrac12\\cos\\theta$: $I(z)=\\tfrac12E_0H_0\\cos\\theta\\,e^{-2\\beta z}$, y en $z=0$ vale $${n(I)}$ W/m².`,
			`La atenuación en intensidad es $10\\log_{10}[I(0)/I(d)]=20\\beta d\\log_{10}e$. Imponiendo ${dB} dB resulta $d=${n(d)}$ m.`
		]
	};
}

function dielectrico() {
	const nr = una([1.5, 2, 3]), f = una([100, 150, 300]), A = una([10, 20, 30]), B = una([A, A + 10]), de = una([0, 180, 90, 60]);
	const w = 2e6 * PI * f, k = (w * nr) / 3e8, Z = (120 * PI) / nr, I = (A * A + B * B) / (2 * Z);
	const pol = de === 0 || de === 180 ? 1 : de === 90 && A === B ? 2 : 3;
	const d = { 0: "", 180: "+\\pi", 90: "+\\pi/2", 60: "+\\pi/3" }[de];
	const fase = `${2 * f}\\pi\\cdot10^6t-${n(k)}z`;
	const motivo = pol === 1 ? "el desfase es 0 o π, así que las componentes son proporcionales en todo instante y la punta de E describe una recta: polarización lineal (código 1)." : pol === 2 ? "el desfase es π/2 y las amplitudes son iguales, de modo que el módulo de E es constante: polarización circular (código 2)." : "no se cumplen las condiciones de polarización lineal ni circular: polarización elíptica (código 3).";
	return {
		enunciado: [
			`Una onda electromagnética plana armónica de ${f} MHz se propaga por un dieléctrico ideal no magnético en el sentido positivo del eje Z. Su campo eléctrico es $\\vec E=${A}\\cos(${fase})\\,\\vec u_x+${B}\\cos(${fase}${d})\\,\\vec u_y$ V/m. Determinar de forma razonada:`,
			"1) El índice de refracción, la permitividad relativa y la impedancia del medio.",
			"2) El estado de polarización de la onda (responda 1 si es lineal, 2 si es circular o 3 si es elíptica).",
			"3) La función de onda del campo magnético.",
			"4) La intensidad de la onda."
		],
		campos: [["Índice de refracción", nr], ["Permitividad relativa", nr * nr], ["Impedancia Z (Ω)", Z], ["Polarización (1, 2 o 3)", pol], ["Amplitud de Hx (A/m)", B / Z], ["Intensidad (W/m²)", I]],
		solucion: [
			`1) Del argumento del coseno, $\\omega=${2 * f}\\pi\\cdot10^6$ rad/s y $k=${n(k)}$ rad/m. La velocidad de fase es $v=\\omega/k$ y $n=c/v=ck/\\omega=${n(nr)}$. Al ser no magnético, $\\varepsilon_r=n^2=${n(nr * nr)}$ y $Z=\\sqrt{\\mu_0/\\varepsilon}=120\\pi/n=${n(Z)}\\ \\Omega$.`,
			`2) Las dos componentes tienen la misma frecuencia, amplitudes ${A} y ${B} V/m y desfase ${de}°. En este caso ${motivo}`,
			"3) En un dieléctrico ideal los campos están en fase, y $\\vec E$, $\\vec H$ y $\\vec u_k$ forman un triedro: $\\vec H=\\vec u_k\\times\\vec E/Z$. Con $\\vec u_z\\times\\vec u_x=\\vec u_y$ y $\\vec u_z\\times\\vec u_y=-\\vec u_x$:",
			`$$\\vec H=-${n(B / Z)}\\cos(${fase}${d})\\,\\vec u_x+${n(A / Z)}\\cos(${fase})\\,\\vec u_y\\ \\text{A/m}$$`,
			"4) La intensidad es el valor medio del módulo del vector de Poynting. Como las componentes son perpendiculares no interfieren, y cada una aporta $E_0^2/2Z$:",
			`$$I=\\frac{${A}^2+${B}^2}{2Z}=${n(I)}\\ \\text{W/m}^2$$`
		]
	};
}

export const GENERADORES = { esferica, frontera, vectorial, conductor, dielectrico };

export function examen(root) {
	const gen = GENERADORES[root.dataset.tipo];
	function nuevo() {
		const ej = gen();
		root.textContent = "";
		ej.enunciado.forEach((s) => rich(el("p", "", root), s));
		const entradas = ej.campos.map(([nombre, valor]) => {
			const fila = el("p", "", root);
			const lab = el("label", "wg-label", fila, nombre + " ");
			const inp = el("input", "wg-num", lab);
			inp.type = "text";
			inp.inputMode = "decimal";
			return { inp, valor, marca: el("span", "", fila) };
		});
		const botones = el("p", "", root);
		const comprobar = el("button", "", botones, "Comprobar y ver resolución");
		const otro = el("button", "", botones, "Generar nuevos datos");
		comprobar.type = otro.type = "button";
		const sol = el("div", "", root);
		typeset(root);
		comprobar.addEventListener("click", () => {
			let bien = 0;
			entradas.forEach(({ inp, valor, marca }) => {
				const x = Number(inp.value.trim().replace(",", ".").replace("−", "-"));
				const ok = inp.value.trim() !== "" && Math.abs(x - valor) <= Math.max(Math.abs(valor) * 0.02, 1e-9);
				bien += ok;
				marca.textContent = ok ? " ✓ Correcto" : ` ✗ Era ${t(valor)}`;
			});
			sol.textContent = "";
			el("p", "", sol, `Aciertos: ${bien} de ${entradas.length} (margen del 2 %).`);
			ej.solucion.forEach((s) => rich(el("p", "", sol), s));
			typeset(root);
		});
		otro.addEventListener("click", nuevo);
	}
	nuevo();
}
