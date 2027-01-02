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

function planas() {
	const v = una([320, 340, 400]), rho = una([1, 1.2, 1.25]), f = una([160, 320, 640, 850]), p0 = una([4, 8, 12, 20]);
	const k = (2 * PI * f) / v, Z = rho * v, v0 = p0 / Z, xi = (v0 / (2 * PI * f)) * 1e6, I = (p0 * p0) / (2 * Z);
	const S = 10 * Math.log10(I / 1e-12), kx = 0.6 * k, ky = 0.8 * k;
	const fase = `${2 * f}\\pi t-${n(kx)}x-${n(ky)}y`;
	return {
		enunciado: [
			`Un foco emite ondas sonoras armónicas planas de ${f} Hz que se propagan en un fluido de densidad $${n(rho)}$ kg/m³ según la dirección $\\vec u=0{,}6\\,\\vec u_x+0{,}8\\,\\vec u_y$, con velocidad ${v} m/s. La amplitud de presión acústica es ${p0} Pa y la fase inicial en el origen es nula. Obtener razonadamente:`,
			"1) El vector de onda y la función de onda de la presión.",
			"2) La función de onda de la velocidad de las partículas y la de su desplazamiento.",
			"3) La intensidad y el nivel de intensidad en aire (referencia 10⁻¹² W/m²)."
		],
		campos: [["Módulo de k (rad/m)", k], ["Impedancia Z (rayl)", Z], ["Amplitud de velocidad (m/s)", v0], ["Amplitud de desplazamiento (µm)", xi], ["Intensidad (W/m²)", I], ["Nivel (dB)", S]],
		solucion: [
			`1) Las ondas son planas, luego la amplitud es constante y $p=p_0\\cos(\\omega t-\\vec k\\cdot\\vec r+\\varphi)$ con $\\varphi=0$. El módulo es $k=\\omega/v_s=${n(k)}$ rad/m y $\\vec k=k\\,\\vec u$:`,
			`$$p=${p0}\\cos(${fase})\\ \\text{Pa}$$`,
			`2) En una onda plana progresiva $Z=p/v_p=\\rho_0v_s=${n(Z)}$ rayl es real, así que presión y velocidad están en fase. La onda es longitudinal: $\\vec v_p\\parallel\\vec k$.`,
			`$$\\vec v_p=${n(v0)}\\cos(${fase})\\,(0{,}6\\,\\vec u_x+0{,}8\\,\\vec u_y)\\ \\text{m/s}$$`,
			"El desplazamiento es la integral temporal de la velocidad: se divide entre $i\\omega$, su amplitud es $v_0/\\omega$ y se retrasa $\\pi/2$.",
			`$$\\vec\\xi=${n(xi)}\\cos(${fase}-\\pi/2)\\,(0{,}6\\,\\vec u_x+0{,}8\\,\\vec u_y)\\ \\mu\\text{m}$$`,
			`3) $I=\\langle p\\,v_p\\rangle=p_0^2/2Z=${n(I)}$ W/m², y $S=10\\log_{10}(I/I_0)=${n(S)}$ dB.`
		]
	};
}

function solenoide() {
	const N = una([500, 1000, 2000]), a = una([2, 3, 5]), I0 = una([1, 2, 3]), f = una([50, 100, 200]), Rr = una([1, 2, 5]), b = a + una([2, 3, 5]);
	const mu = 4e-7 * PI, w = 2 * PI * f, B = mu * N * I0, flujo = B * PI * (a / 100) ** 2, fem = w * flujo;
	const Ein = (mu * N * I0 * w * (a / 200)) / 2;
	return {
		enunciado: [
			`Un solenoide muy largo de radio ${a} cm y ${N} espiras por metro, situado en el vacío, está recorrido por una corriente $I(t)=${I0}\\cos(${2 * f}\\pi t)$ A. Coaxial con él se coloca una espira de radio ${b} cm y resistencia ${Rr} Ω. Determinar razonadamente:`,
			"1) El campo magnético en el interior y el exterior del solenoide.",
			"2) El flujo que atraviesa la espira y la corriente inducida en ella.",
			`3) El campo eléctrico inducido a ${n(a / 2)} cm del eje.`
		],
		campos: [["Amplitud de B interior (T)", B], ["Amplitud del flujo (Wb)", flujo], ["Amplitud de la fem (V)", fem], ["Amplitud de la corriente (A)", fem / Rr], ["Amplitud de E (V/m)", Ein]],
		solucion: [
			`1) Para un solenoide muy largo, aplicando Ampère a un rectángulo que abrace las espiras, el campo es uniforme dentro, $\\vec B=\\mu_0nI\\,\\vec u_z$, y nulo fuera. Su amplitud es $${n(B)}$ T.`,
			`2) Solo atraviesa la espira el campo contenido en el radio del solenoide: $\\Phi=B\\,\\pi a^2$, de amplitud $${n(flujo)}$ Wb. Por Faraday-Lenz $\\varepsilon=-d\\Phi/dt$:`,
			`$$\\varepsilon=${n(fem)}\\,\\mathrm{sen}(${2 * f}\\pi t)\\ \\text{V},\\qquad i=\\varepsilon/R=${n(fem / Rr)}\\,\\mathrm{sen}(${2 * f}\\pi t)\\ \\text{A}$$`,
			"El signo de Faraday indica que la corriente se opone a la variación del flujo.",
			"3) Por simetría $\\vec E=E_\\varphi\\,\\vec u_\\varphi$. Se aplica Faraday en forma integral a una circunferencia de radio $\\rho\\lt a$: $2\\pi\\rho E_\\varphi=-\\pi\\rho^2\\,dB/dt$.",
			`$$E_\\varphi=-\\frac{\\rho}{2}\\frac{dB}{dt}=${n(Ein)}\\,\\mathrm{sen}(${2 * f}\\pi t)\\ \\text{V/m}$$`
		]
	};
}

function fresnel() {
	const [n1, n2] = una([[1, 1.5], [1, 2], [1.5, 1], [1, 1.732], [2, 1.5]]), th = una([20, 30, 40]);
	const ti = (th * PI) / 180, st = (n1 * Math.sin(ti)) / n2, ct = Math.sqrt(1 - st * st), ci = Math.cos(ti);
	const tt = (Math.asin(st) * 180) / PI, rs = (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct), rp = (n1 * ct - n2 * ci) / (n1 * ct + n2 * ci);
	const R = (rs * rs + rp * rp) / 2, br = (Math.atan(n2 / n1) * 180) / PI;
	return {
		enunciado: [
			`Una onda electromagnética plana, linealmente polarizada, se propaga por un dieléctrico de índice $n_1=${n(n1)}$ e incide con un ángulo de ${th}° sobre la frontera con otro de índice $n_2=${n(n2)}$, ambos no magnéticos. El campo eléctrico tiene componentes paralela y perpendicular al plano de incidencia de igual amplitud. Obtener razonadamente:`,
			"1) El ángulo de refracción.",
			"2) Los cocientes de amplitudes reflejadas respecto a las incidentes, para ambas componentes.",
			"3) La fracción total de intensidad reflejada y transmitida.",
			"4) El ángulo de Brewster."
		],
		campos: [["Ángulo de refracción (°)", tt], ["r perpendicular (con signo)", rs], ["r paralela (con signo)", rp], ["R total", R], ["T total", 1 - R], ["Ángulo de Brewster (°)", br]],
		solucion: [
			`1) Las tres ondas comparten la componente tangencial del vector de onda, de donde sale Snell: $n_1\\,\\mathrm{sen}\\,\\theta_i=n_2\\,\\mathrm{sen}\\,\\theta_t$, y $\\theta_t=${n(tt)}^\\circ$.`,
			"2) Se descompone la onda en sus dos componentes y se aplican las ecuaciones de Fresnel, que expresan la continuidad de las componentes tangenciales de E y H.",
			`$$r_\\perp=\\frac{n_1\\cos\\theta_i-n_2\\cos\\theta_t}{n_1\\cos\\theta_i+n_2\\cos\\theta_t}=${n(rs)},\\qquad r_\\parallel=\\frac{n_1\\cos\\theta_t-n_2\\cos\\theta_i}{n_1\\cos\\theta_t+n_2\\cos\\theta_i}=${n(rp)}$$`,
			"Un cociente negativo significa desfase π respecto al esquema de referencia elegido.",
			`3) Como las dos componentes llevan la misma intensidad, $R=(r_\\perp^2+r_\\parallel^2)/2=${n(R)}$. Sin absorción, por conservación de la energía, $T=1-R=${n(1 - R)}$.`,
			`4) En el ángulo de Brewster se anula $r_\\parallel$, lo que ocurre cuando $\\tan\\theta_B=n_2/n_1$: $\\theta_B=${n(br)}^\\circ$.`
		]
	};
}

function placas() {
	const d = una([2, 3, 4, 5]), er = una([1, 4]), f = una([8, 10, 11, 14]);
	const v = 3e8 / Math.sqrt(er), fc = v / (2 * d / 100) / 1e9, N = Math.ceil(f / fc - 1e-9) - 1, m = N;
	const s = Math.sqrt(1 - ((m * fc) / f) ** 2), lg = (v / (f * 1e9) / s) * 100;
	return {
		enunciado: [
			`Una guía de onda está formada por dos planos conductores ideales paralelos separados ${d} cm, con un dieléctrico sin pérdidas de permitividad relativa ${er} entre ellos. Se excita a ${f} GHz. Determinar razonadamente:`,
			"1) La frecuencia de corte del modo dominante y el número de modos que se propagan.",
			`2) Para el modo de mayor orden que se propaga, la longitud de onda de guía.`,
			"3) Para ese modo, las velocidades de fase y de propagación de la energía."
		],
		campos: [["Frecuencia de corte del modo 1 (GHz)", fc], ["Número de modos", N], ["Longitud de onda de guía (cm)", lg], ["Velocidad de fase (m/s)", v / s], ["Velocidad de la energía (m/s)", v * s]],
		solucion: [
			`1) La onda debe anular el campo eléctrico tangencial en ambas placas, lo que exige $k_cd=n\\pi$, es decir, $f_c=nv/2d$. En el dieléctrico $v=c/\\sqrt{\\varepsilon_r}=${n(v)}$ m/s, así que $f_{c1}=${n(fc)}$ GHz.`,
			`Solo se propagan los modos con $f\\gt f_c$, porque en caso contrario $k_g=\\sqrt{k^2-k_c^2}$ es imaginario y la onda se atenúa. Son $${N}$ modos.`,
			`2) Para $n=${m}$: $\\mathrm{sen}\\,\\theta=k_g/k=\\sqrt{1-(f_c/f)^2}=${n(s)}$ y $\\lambda_g=\\lambda/\\mathrm{sen}\\,\\theta=${n(lg)}$ cm.`,
			`3) $v_{fase}=v/\\mathrm{sen}\\,\\theta=${n(v / s)}$ m/s y $v_{energia}=v\\,\\mathrm{sen}\\,\\theta=${n(v * s)}$ m/s. La fase puede ir más rápida que la onda libre porque no transporta información; la energía va más despacio porque avanza en zigzag.`
		]
	};
}

function esfericaDosPuntos() {
	const v = una([300, 340]), f = una([250, 500, 850]), m = una([2, 3, 5]), P0 = una([10, 20, 30]), rho = una([1.2, 1.25]);
	const k = (2 * PI * f) / v, rA = PI / ((m - 1) * k), tope = 1.5 * rA, a = P0 * rA, I = (P0 * P0) / (2 * rho * v);
	const fA = -PI / (m - 1), fB = m * fA;
	return {
		enunciado: [
			`Un foco puntual emite ondas sonoras armónicas de ${f} Hz en un medio de densidad $${n(rho)}$ kg/m³ donde la velocidad de propagación es ${v} m/s. En un punto A la presión acústica es $p_A=${P0}\\cos(${2 * f}\\pi t${n(fA)})$ Pa y en un punto B, más alejado del foco, es $p_B=${n(P0 / m)}\\cos(${2 * f}\\pi t${n(fB)})$ Pa. Se sabe que A dista del foco menos de $${n(tope)}$ m. Obtener, de forma razonada:`,
			"1) Las distancias de A y de B al foco.",
			"2) La función de onda de la presión acústica.",
			"3) La intensidad en A."
		],
		campos: [["Número de onda (rad/m)", k], ["Distancia de A (m)", rA], ["Distancia de B (m)", m * rA], ["Constante a (Pa·m)", a], ["Intensidad en A (W/m²)", I]],
		solucion: [
			"1) La amplitud de presión es distinta en A y en B, así que las ondas no son planas: al ser el foco puntual son esféricas, $p=(a/r)\\cos(\\omega t-kr+\\varphi)$.",
			`Como $a=p_{0A}r_A=p_{0B}r_B$, se tiene $r_B=${m}r_A$. Además $k=\\omega/v_s=${n(k)}$ rad/m.`,
			`La diferencia de fase es $k(r_B-r_A)=${m - 1}kr_A=${n(fA - fB)}+2\\pi j$, con $j$ entero. La condición sobre la distancia de A solo permite $j=0$: $r_A=${n(rA)}$ m y $r_B=${n(m * rA)}$ m.`,
			`2) $a=p_{0A}r_A=${n(a)}$ Pa·m. De la fase en A, $\\varphi-kr_A=${n(fA)}$, resulta $\\varphi=0$:`,
			`$$p=\\frac{${n(a)}}{r}\\cos(${2 * f}\\pi t-${n(k)}r)\\ \\text{Pa}$$`,
			`3) En ondas esféricas $I=p_0^2/2\\rho_0v_s$, la misma expresión que en planas: $I_A=${n(I)}$ W/m².`
		]
	};
}

function esfericaImpedancia() {
	const g = una([30, 45, 60]), Zm = una([400, 600]), r = una([0.2, 0.5]), v = una([320, 340]), p0 = una([8, 10, 16]);
	const th = (g * PI) / 180, kr = 1 / Math.tan(th), k = kr / r, f = (v * k) / (2 * PI), I = (p0 * p0) / (2 * Zm);
	const re = Zm * Math.cos(th) ** 2, im = Zm * Math.cos(th) * Math.sin(th);
	return {
		enunciado: [
			`Un foco puntual emite ondas sonoras armónicas en un medio donde la velocidad de propagación es ${v} m/s. En un punto situado a $${n(r)}$ m del foco la impedancia acústica específica es $Z=${n(re)}+${n(im)}\\,i$ rayl y la amplitud de presión ${p0} Pa. Obtener razonadamente:`,
			"1) El número de onda y la frecuencia.",
			"2) La densidad del medio.",
			"3) La potencia del foco."
		],
		campos: [["Argumento de Z (°)", g], ["k (rad/m)", k], ["Frecuencia (Hz)", f], ["Densidad (kg/m³)", Zm / v], ["Potencia (W)", 4 * PI * r * r * I]],
		solucion: [
			`1) La impedancia es compleja, lo que confirma que la onda es esférica: $Z=\\rho_0v_s\\cos\\theta\\,e^{i\\theta}$ con $\\tan\\theta=1/kr$. El argumento del dato es $\\theta=\\arctan(\\mathrm{Im}Z/\\mathrm{Re}Z)=${g}^\\circ$.`,
			`Entonces $kr=1/\\tan\\theta=${n(kr)}$, $k=${n(k)}$ rad/m y $f=v_sk/2\\pi=${n(f)}$ Hz.`,
			`2) $|Z|=\\rho_0v_s\\cos\\theta$, de donde $\\rho_0v_s=${Zm}$ rayl y $\\rho_0=${n(Zm / v)}$ kg/m³.`,
			`3) $I=p_0^2/2\\rho_0v_s=${n(I)}$ W/m². Sin pérdidas, $P=4\\pi r^2I=${n(4 * PI * r * r * I)}$ W.`
		]
	};
}

function potencialVector() {
	const c = una([1, 2, 4, 5]), R = una([0.5, 1, 2]), mu = 4e-7 * PI, C0 = c * 1e-3;
	const J = (-3 * C0) / mu, I = (-3 * C0 * R * R) / mu;
	return {
		enunciado: [
			`En una región del vacío existe un campo magnético estacionario cuyo potencial vector, en coordenadas cilíndricas y unidades del SI, es $\\vec A=${c}\\cdot10^{-3}\\rho^2\\cos\\varphi\\,\\vec u_z$. Determinar, justificando las respuestas:`,
			"1) El campo magnético en la región.",
			"2) La densidad de corriente y si es estacionaria.",
			`3) La corriente que atraviesa el semicírculo $\\rho\\le${n(R)}$ m, $-\\pi/2\\le\\varphi\\le\\pi/2$, y el círculo completo.`
		],
		campos: [[`Bρ en ρ = ${t(R)}, φ = 90° (T)`, -C0 * R], [`Bφ en ρ = ${t(R)}, φ = 0 (T)`, -2 * C0 * R], ["Jz en φ = 0 (A/m²)", J], ["Corriente por el semicírculo (A)", I], ["Corriente por el círculo (A)", 0]],
		solucion: [
			"1) Por definición $\\vec B=\\nabla\\times\\vec A$. Como solo hay componente $A_z$ y no depende de $z$:",
			`$$\\vec B=\\frac1\\rho\\frac{\\partial A_z}{\\partial\\varphi}\\vec u_\\rho-\\frac{\\partial A_z}{\\partial\\rho}\\vec u_\\varphi=-${c}\\cdot10^{-3}\\rho\\,(\\mathrm{sen}\\,\\varphi\\,\\vec u_\\rho+2\\cos\\varphi\\,\\vec u_\\varphi)$$`,
			"2) En el vacío $\\vec H=\\vec B/\\mu_0$ y, al ser los campos estáticos, Ampère queda $\\vec J=\\nabla\\times\\vec H$.",
			`$$\\vec J=${n(J)}\\cos\\varphi\\,\\vec u_z\\ \\text{A/m}^2$$`,
			"Es estacionaria porque $\\nabla\\cdot\\vec J=\\partial J_z/\\partial z=0$, como debe ocurrir con la divergencia de un rotacional.",
			`3) $I=\\int\\vec J\\cdot d\\vec S$ con $d\\vec S=\\rho\\,d\\rho\\,d\\varphi\\,\\vec u_z$. En el semicírculo $I=${n(I)}$ A. En el círculo completo la integral de $\\cos\\varphi$ es nula: $I=0$.`
		]
	};
}

function conductorAtenuacion() {
	const [f, tf] = una([[1e5, "10^5"], [1e6, "10^6"]]), dB = una([20, 30, 40]), d = una([10, 20, 50]), H0 = una([1, 2, 5]);
	const mu = 4e-7 * PI, w = 2 * PI * f, b = dB / (20 * Math.log10(Math.E) * (d / 100)), s = (2 * b * b) / (w * mu), Z = (w * mu) / (Math.SQRT2 * b);
	const E0 = Z * H0, I = 0.5 * E0 * H0 * Math.SQRT1_2;
	return {
		enunciado: [
			`Una onda electromagnética plana de frecuencia $${tf}$ Hz, linealmente polarizada, se propaga por un buen conductor no magnético. La amplitud del campo magnético en z = 0 es ${H0} A/m y se comprueba que la intensidad disminuye ${dB} dB al recorrer ${d} cm. Obtener razonadamente:`,
			"1) Las constantes de atenuación y de fase.",
			"2) La conductividad del medio.",
			"3) La amplitud del campo eléctrico y la intensidad en z = 0."
		],
		campos: [["β (m⁻¹)", b], ["α (rad/m)", b], ["σ (S/m)", s], ["Amplitud de E (V/m)", E0], ["Intensidad (W/m²)", I]],
		solucion: [
			`1) La intensidad decae como $e^{-2\\beta z}$, luego $${dB}=10\\log_{10}e^{2\\beta d}$ y $\\beta=${n(b)}$ m⁻¹. Por ser un buen conductor la corriente de conducción domina sobre la de desplazamiento y $\\alpha=\\beta$.`,
			`2) De $\\alpha=\\beta=\\sqrt{\\omega\\mu\\sigma/2}$ resulta $\\sigma=2\\beta^2/\\omega\\mu_0=${n(s)}$ S/m.`,
			`3) La impedancia es $Z_c=(\\mu_0\\omega/\\sqrt2\\beta)\\,e^{i\\pi/4}$, de módulo $${n(Z)}\\ \\Omega$. Así $E_0=|Z_c|H_0=${n(E0)}$ V/m.`,
			`Los campos están desfasados $\\pi/4$, por lo que $I=\\tfrac12E_0H_0\\cos(\\pi/4)=${n(I)}$ W/m².`
		]
	};
}

function fronteraReflejada() {
	const q = una([1.5, 1.8]), Z2 = una([900, 1200]), v1 = una([300, 340]), pr = una([3, 5, 8]), f = una([300, 500]);
	const ti = PI / 6, st = q * 0.5, ct = Math.sqrt(1 - st * st), ci = Math.cos(ti), k1 = (2 * PI * f) / v1;
	const r = (Z2 * ci - 400 * ct) / (Z2 * ci + 400 * ct), pi = pr / r, pt = pi * (1 + r);
	return {
		enunciado: [
			`En la superficie plana z = 0 que separa el medio ① ($z>0$, $Z_1=400$ rayl, $v_1=${v1}$ m/s) del medio ② ($Z_2=${Z2}$ rayl, $v_2=${t(q * v1)}$ m/s) incide una onda sonora plana. La onda reflejada es $p_r=${pr}\\cos(${2 * f}\\pi t-${n(k1 * 0.5)}x-${n(k1 * ci)}z)$ Pa. Determinar razonadamente:`,
			"1) El ángulo de incidencia y el de transmisión.",
			"2) Las amplitudes de las ondas incidente y transmitida.",
			"3) El ángulo límite y la fracción de intensidad transmitida."
		],
		campos: [["Ángulo de incidencia (°)", 30], ["Ángulo de transmisión (°)", (Math.asin(st) * 180) / PI], ["Amplitud incidente (Pa)", pi], ["Amplitud transmitida (Pa)", pt], ["Ángulo límite (°)", (Math.asin(1 / q) * 180) / PI], ["T", 1 - r * r]],
		solucion: [
			`1) Del vector de onda reflejado, $k_x=k_1\\,\\mathrm{sen}\\,\\theta_r=${n(k1 * 0.5)}$ y $k_z=k_1\\cos\\theta_r=${n(k1 * ci)}$, luego $\\theta_r=30^\\circ$. Por la ley de la reflexión $\\theta_i=\\theta_r$. Snell da $\\mathrm{sen}\\,\\theta_t=(v_2/v_1)\\,\\mathrm{sen}\\,\\theta_i=${n(st)}$.`,
			`2) Imponiendo continuidad de presión y de velocidad normal, $p_{0r}/p_{0i}=(Z_2\\cos\\theta_i-Z_1\\cos\\theta_t)/(Z_2\\cos\\theta_i+Z_1\\cos\\theta_t)=${n(r)}$, positivo (en fase). Por tanto $p_{0i}=${n(pi)}$ Pa y $p_{0t}=p_{0i}+p_{0r}=${n(pt)}$ Pa.`,
			`3) Como $v_2\\gt v_1$ existe ángulo límite, $\\mathrm{sen}\\,\\theta_c=v_1/v_2$. Sin pérdidas $T=1-R=${n(1 - r * r)}$.`
		]
	};
}

function planasVelocidad() {
	const v = una([200, 400, 500]), rho = una([1.5, 2, 4]), f = una([200, 400, 500]), v0 = una([10, 20, 40]) / 1000;
	const k = (2 * PI * f) / v, Z = rho * v, p0 = Z * v0, xi = (v0 / (2 * PI * f)) * 1e6, I = (p0 * v0) / 2;
	const fase = `${2 * f}\\pi t+${n(k)}x`;
	return {
		enunciado: [
			`En un fluido de densidad $${n(rho)}$ kg/m³ se propaga una onda sonora armónica plana. La velocidad de sus partículas es $\\vec v_p=${n(v0)}\\cos(${fase})\\,\\vec u_x$ m/s. Obtener, de forma razonada:`,
			"1) El sentido y la velocidad de propagación.",
			"2) La función de onda de la presión acústica, utilizando la ecuación de Euler.",
			"3) La amplitud del desplazamiento y la intensidad."
		],
		campos: [["Velocidad de propagación (m/s)", v], ["Amplitud de presión (Pa)", p0], ["Desfase de p respecto a vx (°)", 180], ["Amplitud de desplazamiento (µm)", xi], ["Intensidad (W/m²)", I]],
		solucion: [
			`1) El argumento es $\\omega t+kx$: para mantener la fase constante $x$ debe disminuir, luego la onda avanza hacia $-x$. Su velocidad es $v_s=\\omega/k=${v}$ m/s.`,
			"2) La ecuación de Euler, $\\partial p/\\partial x=-\\rho_0\\,\\partial v_x/\\partial t$, al integrar en $x$ da $p=-\\rho_0v_sv_x$. El signo menos se escribe como un desfase de π, porque la amplitud es positiva:",
			`$$p=${n(p0)}\\cos(${fase}+\\pi)\\ \\text{Pa}$$`,
			`3) $\\xi_0=v_0/\\omega=${n(xi)}$ µm e $I=\\tfrac12p_0v_0=${n(I)}$ W/m². La energía viaja hacia $-x$.`
		]
	};
}

function condensador() {
	const R = una([5, 10, 20]), d = una([1, 2, 5]), V0 = una([50, 100, 230]), f = una([1, 10, 50]);
	const e0 = 8.854e-12, w = 2e3 * PI * f, E0 = V0 / (d / 1000), Jd = e0 * w * E0, Id = Jd * PI * (R / 100) ** 2;
	const H1 = (Jd * (R / 200)) / 2, H2 = Id / (2 * PI * ((2 * R) / 100));
	return {
		enunciado: [
			`Un condensador de placas circulares de radio ${R} cm, separadas ${d} mm en el vacío, está sometido a una tensión $V(t)=${V0}\\,\\mathrm{sen}(${2 * f}\\cdot10^3\\pi t)$ V. Despreciando los efectos de borde, determinar razonadamente:`,
			"1) El campo eléctrico entre las placas.",
			"2) La densidad de corriente de desplazamiento y la corriente total.",
			`3) El campo magnético a ${n(R / 2)} cm y a ${2 * R} cm del eje.`
		],
		campos: [["Amplitud de E (V/m)", E0], ["Amplitud de Jd (A/m²)", Jd], ["Amplitud de Id (A)", Id], [`Amplitud de H a ${t(R / 2)} cm (A/m)`, H1], [`Amplitud de H a ${2 * R} cm (A/m)`, H2]],
		solucion: [
			`1) Sin efectos de borde el campo es uniforme y normal a las placas: $E=V/d$, de amplitud $${n(E0)}$ V/m.`,
			`2) $\\vec J_d=\\varepsilon_0\\,\\partial\\vec E/\\partial t$, de amplitud $\\varepsilon_0\\omega E_0=${n(Jd)}$ A/m². Multiplicando por el área, $I_d=${n(Id)}$ A, igual a la corriente de los hilos.`,
			"3) Por simetría $\\vec H=H_\\varphi\\,\\vec u_\\varphi$. Se aplica Ampère-Maxwell, $\\oint\\vec H\\cdot d\\vec l=\\int\\vec J_d\\cdot d\\vec S$, a circunferencias centradas en el eje.",
			`Dentro, $2\\pi\\rho H=J_d\\pi\\rho^2$, así que $H=J_d\\rho/2=${n(H1)}$ A/m. Fuera se abarca toda la corriente: $H=I_d/2\\pi\\rho=${n(H2)}$ A/m.`
		]
	};
}

function dielectricoPoynting() {
	const nr = una([1.5, 2, 3]), f = una([100, 300, 450]), S0 = una([50, 120, 168]);
	const k = (2 * PI * f * 1e6 * nr) / 3e8, Z = (120 * PI) / nr, E0 = Math.sqrt(S0 * Z);
	return {
		enunciado: [
			`El vector de Poynting de una onda electromagnética plana que se propaga en un dieléctrico ideal no magnético es $\\vec S=${S0}\\cos^2(${2 * f}\\pi\\cdot10^6t-${n(k)}y)\\,\\vec u_y$ W/m². El campo eléctrico oscila en la dirección del eje Z. Determinar, justificando las respuestas:`,
			"1) La permitividad relativa del medio.",
			"2) El estado de polarización.",
			"3) Las funciones de onda de los campos eléctrico y magnético.",
			"4) La intensidad."
		],
		campos: [["Permitividad relativa", nr * nr], ["Amplitud de E (V/m)", E0], ["Amplitud de H (A/m)", E0 / Z], ["Intensidad (W/m²)", S0 / 2]],
		solucion: [
			`1) $v=\\omega/k$ y $n=c/v=${n(nr)}$, luego $\\varepsilon_r=n^2=${n(nr * nr)}$ y $Z=120\\pi/n=${n(Z)}\\ \\Omega$.`,
			"2) Un único término en coseno al cuadrado indica que E tiene una dirección fija: polarización lineal.",
			`3) En un dieléctrico E y H están en fase y $S=E^2/Z$, luego $E_0=\\sqrt{S_0Z}=${n(E0)}$ V/m. La dirección de H es $\\vec u_y\\times\\vec u_z=\\vec u_x$:`,
			`$$\\vec E=${n(E0)}\\cos(${2 * f}\\pi\\cdot10^6t-${n(k)}y)\\,\\vec u_z,\\qquad\\vec H=${n(E0 / Z)}\\cos(${2 * f}\\pi\\cdot10^6t-${n(k)}y)\\,\\vec u_x$$`,
			`4) El promedio de $\\cos^2$ es $1/2$: $I=S_0/2=${n(S0 / 2)}$ W/m².`
		]
	};
}

function brewster() {
	const n2 = una([1.33, 1.5, 2, 2.4]), I0 = una([50, 100, 200]);
	const tb = Math.atan(n2), tt = PI / 2 - tb, rs = (Math.cos(tb) - n2 * Math.cos(tt)) / (Math.cos(tb) + n2 * Math.cos(tt));
	const Ir = (I0 / 2) * rs * rs, It = ((I0 - Ir) * Math.cos(tb)) / Math.cos(tt);
	return {
		enunciado: [
			`Luz no polarizada de ${I0} W/m² que viaja por el aire incide sobre un dieléctrico de índice $${n(n2)}$ con un ángulo tal que la luz reflejada está linealmente polarizada. Obtener razonadamente:`,
			"1) Los ángulos de incidencia y de refracción.",
			"2) La intensidad reflejada.",
			"3) La intensidad transmitida."
		],
		campos: [["Ángulo de incidencia (°)", (tb * 180) / PI], ["Ángulo de refracción (°)", (tt * 180) / PI], ["r perpendicular (con signo)", rs], ["Intensidad reflejada (W/m²)", Ir], ["Intensidad transmitida (W/m²)", It]],
		solucion: [
			`1) Que la reflejada sea lineal significa que se anula la componente paralela: es el ángulo de Brewster, $\\tan\\theta_B=n_2/n_1$. Además $\\theta_B+\\theta_t=90^\\circ$, así que $\\theta_B=${n((tb * 180) / PI)}^\\circ$ y $\\theta_t=${n((tt * 180) / PI)}^\\circ$.`,
			`2) La luz no polarizada reparte su intensidad por igual entre ambas componentes, ${I0 / 2} W/m² cada una. Solo se refleja la perpendicular, con $r_\\perp=${n(rs)}$: $I_r=${I0 / 2}\\,r_\\perp^2=${n(Ir)}$ W/m².`,
			`3) La energía se conserva a través de la superficie de la frontera, no en intensidad, porque cambia la sección del haz: $I_i\\cos\\theta_i=I_r\\cos\\theta_i+I_t\\cos\\theta_t$, de donde $I_t=${n(It)}$ W/m².`
		]
	};
}

function rectangular() {
	const a = una([2, 3, 4]), L = una([1, 2, 5]);
	const f10 = 15 / a, f = 1.5 * f10, s = Math.sqrt(1 - (f10 / f) ** 2);
	const k = (2 * PI * f * 1e9) / 3e8, kc = (2 * PI) / (a / 100), beta = Math.sqrt(kc * kc - k * k), at = 20 * Math.log10(Math.E) * beta * (L / 100);
	return {
		enunciado: [
			`Una guía rectangular de dimensiones ${a} cm × ${n(a / 2)} cm, con paredes conductoras ideales y vacío en su interior, se excita a $${n(f)}$ GHz. Determinar razonadamente:`,
			"1) Las frecuencias de corte de los modos TE10 y TE20 y los modos TE que se propagan.",
			"2) Las velocidades de fase y de la energía del modo que se propaga.",
			`3) La atenuación en intensidad del modo TE20 en ${L} cm.`
		],
		campos: [["Corte TE10 (GHz)", f10], ["Corte TE20 (GHz)", 2 * f10], ["Velocidad de fase (m/s)", 3e8 / s], ["Velocidad de la energía (m/s)", 3e8 * s], ["Atenuación del TE20 (dB)", at]],
		solucion: [
			`1) $f_{mn}=\\frac c2\\sqrt{(m/a)^2+(n/b)^2}$, con lo que $f_{10}=${n(f10)}$ GHz y $f_{20}=f_{01}=${n(2 * f10)}$ GHz. Como $f_{10}\\lt f\\lt f_{20}$, solo se propaga el modo dominante TE10.`,
			`2) $\\mathrm{sen}\\,\\theta=\\sqrt{1-(f_{10}/f)^2}=${n(s)}$, $v_{fase}=c/\\mathrm{sen}\\,\\theta=${n(3e8 / s)}$ m/s y $v_{energia}=c\\,\\mathrm{sen}\\,\\theta=${n(3e8 * s)}$ m/s.`,
			`3) El TE20 está bajo el corte: $k_g$ es imaginario y el campo decae como $e^{-\\beta x}$, con $\\beta=\\sqrt{k_c^2-k^2}=${n(beta)}$ m⁻¹. En intensidad, $10\\log_{10}e^{2\\beta L}=${n(at)}$ dB.`
		]
	};
}

const unit = (ang) => ({ 30: ["\\frac12", "\\frac{\\sqrt3}{2}"], 45: ["\\frac{\\sqrt2}{2}", "\\frac{\\sqrt2}{2}"], 60: ["\\frac{\\sqrt3}{2}", "\\frac12"] })[ang];

function campoCompleto() {
	const A = una([1, 2, 3]), B = una([2, 3, 4]), C = una([1, 2, 5]), R = una([2, 3, 4]);
	const ax = `${2 * A}xy+${B}z^2`, ay = `${A}x^2+${2 * C}yz`, az = `${2 * B}xz+${C}y^2`;
	return {
		enunciado: [
			`Dado el campo vectorial $\\vec a=(${ax})\\,\\vec u_x+(${ay})\\,\\vec u_y+(${az})\\,\\vec u_z$, determinar de forma razonada y justificando todos los pasos:`,
			"1) Si existe una función escalar $\\varphi$ tal que $\\vec a=\\nabla\\varphi$ y, en caso afirmativo, obtenerla.",
			"2) Si existe una función vectorial $\\vec b$ tal que $\\vec a=\\nabla\\times\\vec b$.",
			"3) Si existen fuentes escalares y fuentes vectoriales del campo.",
			`4) La circulación del campo a lo largo de una circunferencia de radio $${R}$ centrada en el origen y contenida en el plano XY.`
		],
		campos: [["φ(1,1,1) − φ(0,0,0)", A + B + C], ["Divergencia en (1,1,1)", 2 * (A + B + C)], ["Módulo del rotacional", 0], ["Circulación", 0]],
		solucion: [
			"1) Un campo vectorial es conservativo si es irrotacional, es decir, si su rotacional se anula en todos los puntos del espacio ($\\nabla\\times\\vec a\\equiv0$). En coordenadas cartesianas:",
			"$$\\nabla\\times\\vec a=\\left(\\frac{\\partial a_z}{\\partial y}-\\frac{\\partial a_y}{\\partial z}\\right)\\vec u_x+\\left(\\frac{\\partial a_x}{\\partial z}-\\frac{\\partial a_z}{\\partial x}\\right)\\vec u_y+\\left(\\frac{\\partial a_y}{\\partial x}-\\frac{\\partial a_x}{\\partial y}\\right)\\vec u_z$$",
			`$$=(${2 * C}y-${2 * C}y)\\,\\vec u_x+(${2 * B}z-${2 * B}z)\\,\\vec u_y+(${2 * A}x-${2 * A}x)\\,\\vec u_z\\equiv0$$`,
			"Por tanto el campo es conservativo y puede expresarse como el gradiente de una función potencial, con $a_x=\\partial\\varphi/\\partial x$, $a_y=\\partial\\varphi/\\partial y$ y $a_z=\\partial\\varphi/\\partial z$. Se parte de la componente $x$:",
			`$$\\varphi=\\int(${ax})\\,dx=${A}x^2y+${B}xz^2+f_1(y,z)$$`,
			`La función $f_1$ es desconocida. Para obtenerla se deriva respecto de $y$ y se compara con $a_y$: $${A}x^2+\\partial f_1/\\partial y=${ay}$, luego $f_1=${C}y^2z+f_2(z)$.`,
			`Derivando respecto de $z$ y comparando con $a_z$: $${2 * B}xz+${C}y^2+df_2/dz=${az}$, de donde $f_2$ es una constante $K$:`,
			`$$\\varphi=${A}x^2y+${B}xz^2+${C}y^2z+K$$`,
			"2) Para que exista $\\vec b$ tal que $\\vec a=\\nabla\\times\\vec b$, el campo debe ser solenoidal, es decir, su divergencia debe anularse en todos los puntos:",
			`$$\\nabla\\cdot\\vec a=\\frac{\\partial a_x}{\\partial x}+\\frac{\\partial a_y}{\\partial y}+\\frac{\\partial a_z}{\\partial z}=${2 * A}y+${2 * C}z+${2 * B}x\\not\\equiv0$$`,
			"Por tanto no existe ninguna función $\\vec b$ que lo cumpla.",
			"3) El rotacional informa de la densidad de fuentes vectoriales: como es idénticamente nulo, no existen fuentes vectoriales. La divergencia informa de la densidad de fuentes escalares: como no es idénticamente nula, sí existen fuentes escalares.",
			"4) Si $\\gamma$ es la circunferencia y $\\Sigma$ cualquier superficie limitada por ella, por el teorema de Stokes:",
			"$$\\oint_\\gamma\\vec a\\cdot d\\vec l=\\iint_\\Sigma(\\nabla\\times\\vec a)\\cdot d\\vec\\Sigma=0$$"
		]
	};
}

function campoCilindricas() {
	const m = una([1, 2, 3, 4]);
	return {
		enunciado: [
			`Dado el campo vectorial $\\vec b=-${2 * m}xz\\,\\vec u_x-${m}x^2\\,\\vec u_z$, determinar de forma razonada y justificando todos los pasos:`,
			"1) Si el campo es solenoidal.",
			"2) Si el campo es conservativo y, en caso afirmativo, obtener la función potencial asociada.",
			"3) La expresión del campo en coordenadas cilíndricas."
		],
		campos: [["Divergencia en (1,1,2)", -4 * m], ["Φ(2,0,3) − Φ(0,0,0)", -12 * m], ["bρ en ρ = 2, φ = 60°, z = 1", -m], ["bφ en ese punto", Math.sqrt(3) * m], ["bz en ese punto", -m]],
		solucion: [
			"1) El campo es solenoidal si su divergencia es nula en todos los puntos del espacio. Sus componentes son $b_x(x,z)$ y $b_z(x)$, con $b_y=0$:",
			`$$\\nabla\\cdot\\vec b=\\frac{\\partial b_x}{\\partial x}+\\frac{\\partial b_z}{\\partial z}=-${2 * m}z$$`,
			"Como no es igual a cero en todos los puntos del espacio, el campo NO es solenoidal.",
			"2) El campo es conservativo si su rotacional se anula en todos los puntos. El resto de derivadas parciales son nulas y queda:",
			`$$\\nabla\\times\\vec b=\\left(\\frac{\\partial b_x}{\\partial z}-\\frac{\\partial b_z}{\\partial x}\\right)\\vec u_y=(-${2 * m}x+${2 * m}x)\\,\\vec u_y=0$$`,
			`El campo SÍ es conservativo, luego $\\vec b=\\nabla\\Phi$. De $\\partial\\Phi/\\partial x=-${2 * m}xz$ se obtiene $\\Phi=-${m}x^2z+f_1(y,z)$. Como $\\partial\\Phi/\\partial y=b_y=0$, $f_1=f_1(z)$. Y de $\\partial\\Phi/\\partial z=-${m}x^2+df_1/dz=b_z$ resulta $f_1=C$:`,
			`$$\\Phi(x,z)=-${m}x^2z+C$$`,
			"3) Se sustituye $x=\\rho\\cos\\varphi$, $z=z$, $\\vec u_x=\\cos\\varphi\\,\\vec u_\\rho-\\mathrm{sen}\\,\\varphi\\,\\vec u_\\varphi$ y $\\vec u_z=\\vec u_z$:",
			`$$\\vec b=-${2 * m}\\rho z\\cos^2\\varphi\\,\\vec u_\\rho+${2 * m}\\rho z\\,\\mathrm{sen}\\,\\varphi\\cos\\varphi\\,\\vec u_\\varphi-${m}\\rho^2\\cos^2\\varphi\\,\\vec u_z$$`
		]
	};
}

function focoCompleto() {
	const v = una([340, 400]), rho = una([1.2, 1.25]), lam = una([0.2, 0.4, 0.5]), a = una([3, 6, 12]), c = una([0.5, 0.6, 0.8]);
	const Z = rho * v, k = (2 * PI) / lam, f = v / lam, w = 2 * PI * f;
	const I2 = Number(((a * a) / (8 * Z) * 1000).toPrecision(4)), th = Math.acos(c), r = 1 / (k * Math.tan(th));
	const v0 = a / (r * Z * c), xi = (v0 / w) * 1000, wt = `${n(2 * f)}\\pi t-${n(2 / lam)}\\pi r`;
	return {
		enunciado: [
			`Un foco puntual emite ondas sonoras armónicas de longitud de onda $${n(lam)}$ m en un medio de densidad $${n(rho)}$ kg/m³ en el que la velocidad de propagación es $${v}$ m/s. La intensidad de la onda a 2 m del foco es $${n(I2)}$ mW/m² y la fase inicial en el foco es nula. Determinar razonadamente:`,
			"1) La función de onda para la presión acústica.",
			`2) La función de onda para la velocidad de las partículas del medio en los puntos en los que $|Z|=${n(c * Z)}$ rayl.`,
			"3) La función de onda para el desplazamiento de las partículas en los puntos del apartado anterior."
		],
		campos: [["Constante a (Pa·m)", a], ["Distancia r (m)", r], ["Desfase θ (°)", (th * 180) / PI], ["Amplitud de velocidad (m/s)", v0], ["Amplitud de desplazamiento (mm)", xi]],
		solucion: [
			"1) Por ser el foco puntual, las ondas son esféricas, $\\vec k=k\\,\\vec u_r$ y $\\vec k\\cdot\\vec r=kr$. La función de onda de la presión acústica puede escribirse:",
			"$$p(r,t)=\\frac ar\\cos(\\omega t-kr+\\varphi)$$",
			`De los datos del enunciado: $\\varphi=0$, $k=2\\pi/\\lambda=${n(k)}$ rad/m, $\\omega=v_sk=${n(w)}$ rad/s y $Z_m=\\rho_0v_s=${n(Z)}$ rayl. Por otro lado:`,
			"$$I=\\frac{p_0^2}{2Z_m}=\\frac{a^2}{2Z_mr^2}\\;\\Rightarrow\\;a^2=2Ir^2Z_m$$",
			`Con $r=2$ m e $I=${n(I2)}\\cdot10^{-3}$ W/m² se obtiene $a=${n(a)}$ Pa·m, y por tanto:`,
			`$$p(r,t)=\\frac{${a}}{r}\\cos(${wt})\\ \\text{Pa},\\quad t\\text{ en s},\\ r\\text{ en m}$$`,
			"2) Por tratarse de ondas esféricas, la impedancia es compleja:",
			"$$Z=Z_m\\cos\\theta\\,e^{i\\theta},\\qquad\\tan\\theta=\\frac1{kr},\\qquad0\\lt\\theta\\lt\\frac\\pi2$$",
			`Como $|Z|=Z_m\\cos\\theta$, resulta $\\cos\\theta=${n(c)}$, $\\tan\\theta=${n(Math.tan(th))}$ y $r=1/(k\\tan\\theta)=${n(r)}$ m.`,
			"Al ser la impedancia compleja, para obtener la velocidad a partir de la presión hay que usar notación exponencial:",
			"$$v_p=\\frac pZ=\\frac{a}{rZ_m\\cos\\theta}\\,e^{i(\\omega t-kr+\\varphi-\\theta)}$$",
			"Las ondas sonoras son longitudinales, así que $\\vec v_p\\parallel\\vec k$, y al ser esféricas $\\vec v_p\\parallel\\vec u_r$:",
			`$$\\vec v_p=${n(v0)}\\,e^{i(${wt}-${n(th)})}\\,\\vec u_r\\ \\text{m/s}$$`,
			"3) Por definición $\\vec v_p=\\partial\\vec\\xi/\\partial t$, luego $\\vec\\xi=\\int\\vec v_p\\,dt=\\vec v_p/i\\omega$. Como $1/i=e^{-i\\pi/2}$:",
			`$$\\vec\\xi=${n(xi)}\\,e^{i(${wt}-${n(th)}-\\pi/2)}\\,\\vec u_r\\ \\text{mm}$$`
		]
	};
}

function fronteraCritica() {
	const th = una([30, 45, 60]), v1 = una([250, 300]), Z1 = una([400, 500]), p0 = una([14, 20, 30]), f = una([500, 750]);
	const s = Math.sin((th * PI) / 180), co = Math.cos((th * PI) / 180), k = (2 * PI * f) / v1, [us, uc] = unit(th);
	const wt = `${2 * f}\\pi t`, ki = `${n(k * s)}x+${n(k * co)}z`;
	return {
		enunciado: [
			`Una onda sonora armónica plana se propaga en un medio ① de impedancia $${Z1}$ rayl, que ocupa la región $z>0$, con velocidad $${v1}$ m/s, e incide sobre la superficie $z=0$ que lo separa de un medio ②. La presión acústica incidente en el origen es $p_i(0,t)=${p0}\\cos(${wt}+\\pi/4)$ Pa, y la onda se propaga en el plano XZ, hacia $+x$ y $-z$, formando $${th}^\\circ$ con la normal. Determinar razonadamente:`,
			"1) La función de onda para la presión acústica de la onda incidente.",
			"2) La velocidad de propagación en el medio ② sabiendo que la incidencia se produce con el ángulo crítico.",
			"3) La función de onda para la velocidad de partícula de la onda reflejada."
		],
		campos: [["k₁ (rad/m)", k], ["Velocidad en el medio 2 (m/s)", v1 / s], ["Amplitud de presión reflejada (Pa)", p0], ["Amplitud de velocidad reflejada (m/s)", p0 / Z1]],
		solucion: [
			"1) Al ser ondas planas, la función de onda es de la forma $p=p_0\\cos(\\omega t-\\vec k\\cdot\\vec r+\\varphi)$, con $p_0$ independiente de la distancia. Evaluando en el origen y comparando con el dato:",
			`$$p_{0i}=${p0}\\ \\text{Pa},\\qquad\\omega=${2 * f}\\pi\\ \\text{rad/s},\\qquad\\varphi_i=\\pi/4$$`,
			`Falta el vector de propagación, $\\vec k_i=k_1\\vec u_{o,i}$, con $\\vec u_{o,i}=${us}\\,\\vec u_x-${uc}\\,\\vec u_z$ y $k_1=\\omega/v_1=${n(k)}$ rad/m. Como $\\vec r=x\\,\\vec u_x+y\\,\\vec u_y+z\\,\\vec u_z$:`,
			`$$p_i=${p0}\\cos\\left(${wt}-(${n(k * s)}x-${n(k * co)}z)+\\frac\\pi4\\right)\\ \\text{Pa}$$`,
			"2) Si el ángulo de incidencia es mayor o igual que el crítico se produce reflexión total. Cuando coincide con él, $\\mathrm{sen}\\,\\theta_t=1$, y la ley de Snell, $v_2\\,\\mathrm{sen}\\,\\theta_i=v_1\\,\\mathrm{sen}\\,\\theta_t$, da $\\mathrm{sen}\\,\\theta_c=v_1/v_2$:",
			`$$v_2=\\frac{v_1}{\\mathrm{sen}\\,${th}^\\circ}=${n(v1 / s)}\\ \\text{m/s}$$`,
			`3) Con $\\theta_t=90^\\circ$, $\\cos\\theta_t=0$ y el cociente $p_{0r}/p_{0i}$ de la relación de amplitudes vale 1: $p_{0r}=${p0}$ Pa, sin desfase. La velocidad de la onda reflejada es $v_{0r}=p_{0r}/Z_1=${n(p0 / Z1)}$ m/s.`,
			`Las ondas sonoras son longitudinales, luego $\\vec v_{pr}\\parallel\\vec k_r$, con $\\vec u_{o,r}=${us}\\,\\vec u_x+${uc}\\,\\vec u_z$ por la ley de la reflexión:`,
			`$$\\vec v_{pr}=${n(p0 / Z1)}\\cos\\left(${wt}-(${ki})+\\frac\\pi4\\right)\\left(${us}\\,\\vec u_x+${uc}\\,\\vec u_z\\right)\\ \\text{m/s}$$`
		]
	};
}

function conductorCompleto() {
	const C = una([2, 4, 8]), H0 = una([5, 10, 20]), [w, tw] = una([[3e7 * PI, "3\\pi\\cdot10^7"], [2e7 * PI, "2\\pi\\cdot10^7"]]);
	const mu = 4e-7 * PI, b = 5 * C * PI, Z = (w * mu) / (Math.SQRT2 * b), E0 = Z * H0, s = (2 * b * b) / (w * mu), I = 0.5 * E0 * H0 * Math.SQRT1_2;
	const bt = `${5 * C}\\pi`, fase = `${tw}t-${bt}y`;
	return {
		enunciado: [
			`Una onda electromagnética linealmente polarizada se propaga en la dirección del eje Y en un material no magnético que puede considerarse buen conductor, siendo la atenuación de la intensidad $${C}\\pi\\log e$ dB·cm⁻¹. La función de onda para el campo magnético en el foco es $\\vec H=${H0}\\,e^{i(${tw}t)}\\,\\vec u_x$ A·m⁻¹, con $t$ en segundos. Determinar de forma razonada y justificando todos los pasos:`,
			"1) La función de onda para el campo $\\vec H$.",
			"2) La función de onda para el campo $\\vec E$, sin utilizar las ecuaciones de Maxwell.",
			"3) La intensidad instantánea de la onda y su valor medio en el foco."
		],
		campos: [["β (m⁻¹)", b], ["Conductividad (S/m)", s], ["|Zc| (Ω)", Z], ["Amplitud de E en el foco (V/m)", E0], ["Intensidad media en el foco (W/m²)", I]],
		solucion: [
			"1) En un medio conductor la onda está atenuada. Al propagarse según Y y estar linealmente polarizada:",
			"$$\\vec H(y,t)=H_0\\,e^{-\\beta y}e^{i(\\omega t-\\alpha y+\\varphi)}\\,\\vec u_H$$",
			`Comparando con el dato en $y=0$: $H_0=${H0}$ A/m, $\\omega=${tw}$ rad/s, $\\varphi=0$ y $\\vec u_H=\\vec u_x$. La atenuación en intensidad en una distancia $d$ es $at=10\\log(e^{2\\beta d})=20\\beta d\\log e$. Con $d=0{,}01$ m:`,
			`$$20\\beta\\cdot0{,}01\\log e=${C}\\pi\\log e\\;\\Rightarrow\\;\\beta=${bt}\\ \\text{m}^{-1}$$`,
			"Como es un buen conductor, $\\alpha=\\beta$. Por tanto:",
			`$$\\vec H=${H0}\\,e^{-${bt}y}e^{i(${fase})}\\,\\vec u_x\\ \\text{A/m}$$`,
			`2) Sin usar Maxwell se emplea la impedancia del medio, que en un buen conductor es compleja: $Z_c=\\frac{\\mu_0\\omega}{\\sqrt{\\alpha^2+\\beta^2}}e^{i\\pi/4}=${n(Z)}\\,e^{i\\pi/4}\\ \\Omega$. El módulo del campo eléctrico es $E=Z_cH$.`,
			"La dirección se obtiene de que $\\vec E$, $\\vec H$ y $\\vec u_k$ son perpendiculares y $\\vec E\\times\\vec H$ sigue a $\\vec u_k=\\vec u_y$: $\\vec u_E=\\vec u_H\\times\\vec u_k=\\vec u_x\\times\\vec u_y=\\vec u_z$.",
			`$$\\vec E=${n(E0)}\\,e^{-${bt}y}e^{i(${fase}+\\pi/4)}\\,\\vec u_z\\ \\text{V/m}$$`,
			"3) Para un producto de campos hay que volver a la parte real: $I_{inst}=|\\vec E\\times\\vec H|$.",
			`$$I_{inst}=${n(E0 * H0)}\\,e^{-${10 * C}\\pi y}\\cos(${fase}+\\pi/4)\\cos(${fase})\\ \\text{W/m}^2$$`,
			`Su valor medio es $I=\\tfrac12E_0H_0e^{-2\\beta y}\\cos(\\pi/4)$, que en el foco vale $${n(I)}$ W/m². La conductividad resulta de $\\beta=\\sqrt{\\omega\\mu\\sigma/2}$: $\\sigma=${n(s)}$ S/m.`
		]
	};
}

function polarizacionCompleta() {
	const A = una([5, 10, 20]), [nr, tw] = una([[1.2, "125\\pi\\cdot10^7"], [1.5, "10^9\\pi"], [2, "75\\pi\\cdot10^7"]]);
	const Z = (120 * PI) / nr, fase = `${tw}t-5\\pi z`;
	return {
		enunciado: [
			`Una onda electromagnética tiene asociado el siguiente campo eléctrico: $\\vec E=${A}\\cos(${fase})\\,\\vec u_x+${A}\\,\\mathrm{sen}(${fase})\\,\\vec u_y$ V·m⁻¹ ($t$ en s, $z$ en m), y se propaga en un dieléctrico no magnético. Obtener razonadamente y justificando todos los pasos:`,
			"1) El estado de polarización de la onda (responda 1 si es lineal, 2 si es circular o 3 si es elíptica).",
			"2) La impedancia e índice de refracción del medio.",
			"3) La función de onda para el campo magnético, sin hacer uso de las ecuaciones de Maxwell.",
			"4) La intensidad de la onda."
		],
		campos: [["Polarización (1, 2 o 3)", 2], ["Índice de refracción", nr], ["Impedancia (Ω)", Z], ["Amplitud de cada componente de H (A/m)", A / Z], ["Intensidad (W/m²)", (A * A) / Z]],
		solucion: [
			"1) Para analizar la polarización conviene escribir las dos componentes con la misma función trigonométrica, usando $\\mathrm{sen}\\,\\alpha=\\cos(\\alpha-\\pi/2)$:",
			`$$\\vec E=${A}\\cos(${fase})\\,\\vec u_x+${A}\\cos(${fase}-\\pi/2)\\,\\vec u_y$$`,
			"Las amplitudes son iguales y el desfase es $\\pi/2$. El módulo de $\\vec E$ es constante y su dirección cambia con el tiempo: la polarización es circular. No existe una dirección de polarización.",
			`2) La onda avanza según $+z$ con $k=5\\pi$ rad/m. La velocidad es $v=\\omega/k$ y $n=c/v=${n(nr)}$. Al ser no magnético, $Z=120\\pi/n=${n(Z)}\\ \\Omega$.`,
			"3) Sin usar Maxwell: en un dieléctrico los campos están en fase y $\\vec H=\\vec u_k\\times\\vec E/Z$, con $\\vec u_k=\\vec u_z$, $\\vec u_z\\times\\vec u_x=\\vec u_y$ y $\\vec u_z\\times\\vec u_y=-\\vec u_x$:",
			`$$\\vec H=${n(A / Z)}\\left[-\\mathrm{sen}(${fase})\\,\\vec u_x+\\cos(${fase})\\,\\vec u_y\\right]\\ \\text{A/m}$$`,
			`4) El vector de Poynting es $\\vec S=\\vec E\\times\\vec H=\\frac{${A}^2}{Z}(\\cos^2+\\mathrm{sen}^2)\\,\\vec u_z$. Es constante, luego su media es él mismo: $I=${n((A * A) / Z)}$ W/m².`
		]
	};
}

function brewsterTransmitida() {
	const [n1, n2, s1, s2] = una([[1.732, 1, "\\sqrt3", "1"], [1, 1.732, "1", "\\sqrt3"], [2, 1, "2", "1"], [1, 2, "1", "2"]]);
	const a = n1 > 1.7 && n1 < 1.8 ? Math.sqrt(3) : n1, c = n2 > 1.7 && n2 < 1.8 ? Math.sqrt(3) : n2;
	const Ap = una([10, 20, 30]), As = una([10, 20, 30]), tb = Math.atan(c / a), tt = PI / 2 - tb;
	const rs = (a * a - c * c) / (a * a + c * c), ts = 1 + rs, tp = a / c, Z2 = (120 * PI) / c;
	const Asi = As / ts, Api = Ap / tp, k1 = 2 * PI * a, k2 = 2 * PI * c, wt = "6\\pi\\cdot10^8t";
	const ex = (k, ang, sg) => `${wt}-${n(k * Math.sin(ang))}y${sg}${n(k * Math.cos(ang))}z`;
	return {
		enunciado: [
			`Una onda electromagnética que se propaga en un medio ① de índice de refracción $n_1=${s1}$, que ocupa la región $z>0$, incide con el ángulo de Brewster en la frontera $z=0$ con un medio ② de índice $n_2=${s2}$. El plano de incidencia es YZ. Fruto de la refracción, el campo magnético de la onda transmitida es $\\vec H_t=\\left[${n(Ap / Z2)}\\,\\vec u_x-${n(As / Z2)}\\,(${n(Math.cos(tt))}\\,\\vec u_y+${n(Math.sin(tt))}\\,\\vec u_z)\\right]e^{i(${ex(k2, tt, "+")})}$ A/m. Determinar, de forma razonada:`,
			"1) El campo eléctrico asociado a la onda incidente.",
			"2) El campo eléctrico asociado a la onda reflejada."
		],
		campos: [["Ángulo de incidencia (°)", (tb * 180) / PI], ["Incidente: amplitud perpendicular (V/m)", Asi], ["Incidente: amplitud paralela (V/m)", Api], ["Reflejada: amplitud perpendicular (V/m)", Math.abs(rs) * Asi], ["Reflejada: amplitud paralela (V/m)", 0]],
		solucion: [
			"1) Primero se identifica la onda transmitida. La componente de $\\vec H_t$ según $x$ (perpendicular al plano de incidencia) corresponde a $\\vec E_\\parallel$, y la contenida en el plano YZ corresponde a $\\vec E_\\perp$, que va según $x$.",
			`Con $Z_2=120\\pi/n_2=${n(Z2)}\\ \\Omega$ y $\\vec E=Z_2\\,\\vec H\\times\\vec u_k$: $E_{t\\perp}=${As}$ V/m y $E_{t\\parallel}=${Ap}$ V/m.`,
			`En el ángulo de Brewster $\\tan\\theta_B=n_2/n_1$, luego $\\theta_i=${n((tb * 180) / PI)}^\\circ$ y, como $\\theta_i+\\theta_t=90^\\circ$, $\\theta_t=${n((tt * 180) / PI)}^\\circ$. De Fresnel, $t_\\perp=${n(ts)}$ y $t_\\parallel=n_1/n_2=${n(tp)}$, así que $E_{i\\perp}=${n(Asi)}$ y $E_{i\\parallel}=${n(Api)}$ V/m.`,
			`Con $k_1=\\omega n_1/c=${n(k1)}$ rad/m:`,
			`$$\\vec E_i=\\left[${n(Asi)}\\,\\vec u_x+${n(Api)}\\,(${n(Math.cos(tb))}\\,\\vec u_y+${n(Math.sin(tb))}\\,\\vec u_z)\\right]e^{i(${ex(k1, tb, "+")})}\\ \\text{V/m}$$`,
			`2) En Brewster $r_\\parallel=0$: la reflejada solo tiene componente perpendicular. $r_\\perp=${n(rs)}$${rs < 0 ? ", negativo, lo que supone oposición de fase" : ", positivo, en fase"}. Por la ley de la reflexión $\\theta_r=\\theta_i$:`,
			`$$\\vec E_r=${n(rs * Asi)}\\,\\vec u_x\\,e^{i(${ex(k1, tb, "-")})}\\ \\text{V/m}$$`
		]
	};
}

function guiaAtenuacion() {
	const [a, b] = una([[10, 15], [12, 8], [15, 10], [20, 10]]), m = una([2, 3]), q = una([0.6, 0.7, 0.8]);
	const corte = (i, j) => 150 * Math.sqrt((i / a) ** 2 + (j / b) ** 2); // GHz, con a y b en mm
	const f = q * corte(m, 0), kc = (m * PI) / (a / 1000), k = (2 * PI * f * 1e9) / 3e8, beta = Math.sqrt(kc * kc - k * k);
	const X = beta / (5 * PI), modos = [];
	for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if ((i || j) && corte(i, j) < f - 1e-6) modos.push(`TE_{${i}${j}}`);
	return {
		enunciado: [
			`En una guía rectangular de lados $a=${a}$ mm y $b=${b}$ mm, vacía en su interior, la atenuación en intensidad para el modo $TE_{${m}0}$ es de $${n(X)}\\pi\\log e$ dB·cm⁻¹. De forma razonada, determinar:`,
			"1) La frecuencia a la que se excita la guía.",
			"2) Los modos TE que se propagan sin atenuación."
		],
		campos: [["β del modo atenuado (m⁻¹)", beta], ["Frecuencia de excitación (GHz)", f], ["Frecuencia de corte TE10 (GHz)", corte(1, 0)], ["Frecuencia de corte TE01 (GHz)", corte(0, 1)], ["Número de modos TE que se propagan", modos.length]],
		solucion: [
			"1) La frecuencia se obtiene de $f_0=v_0/\\lambda_0$, o equivalentemente de $k=2\\pi f_0/v_0$, donde $v_0$ es la velocidad de la onda excitadora no confinada en el mismo medio que llena la guía; al estar vacía, $v_0=c$.",
			`Si el modo se atenúa, $k_g$ es imaginario y los campos decaen como $e^{-\\beta x}$, con lo que la intensidad decae como $e^{-2\\beta x}$. La atenuación en una distancia $d$ es $20\\beta d\\log e$. Con $d=0{,}01$ m, $0{,}2\\,\\beta\\log e=${n(X)}\\pi\\log e$, luego $\\beta=${n(beta)}$ m⁻¹.`,
			`Para el modo $TE_{${m}0}$, $k_c=${m}\\pi/a=${n(kc)}$ m⁻¹. Como $k^2=k_c^2+k_g^2=k_c^2-\\beta^2$:`,
			`$$k=\\sqrt{k_c^2-\\beta^2}=${n(k)}\\ \\text{rad/m},\\qquad f_0=\\frac{ck}{2\\pi}=${n(f)}\\ \\text{GHz}$$`,
			"2) Un modo se propaga sin atenuación si su frecuencia de corte es menor que la de excitación:",
			"$$f_{nm}=\\frac c2\\sqrt{\\left(\\frac na\\right)^2+\\left(\\frac mb\\right)^2}$$",
			`Se tiene $f_{10}=${n(corte(1, 0))}$ GHz y $f_{01}=${n(corte(0, 1))}$ GHz. Comparando cada combinación con $f_0$, ${modos.length ? `se propagan: $${modos.join(",\\ ")}$.` : "no se propaga ningún modo."}`
		]
	};
}

function solenoidePoynting() {
	const a = una([2, 4, 5]), N = una([500, 1000, 2000]), I0 = una([1, 2, 5]), f = una([50, 100, 500]);
	const mu = 4e-7 * PI, w = 2 * PI * f, ra = a / 100, B = mu * N * I0;
	const Ein = (B * w * (ra / 2)) / 2, Eout = (B * w * ra * ra) / (2 * 2 * ra), S = (B * w * ra * N * I0) / 4, wt = `${2 * f}\\pi t`;
	return {
		enunciado: [
			`Un solenoide de longitud muy grande frente a su radio, $a=${a}$ cm, tiene ${N} espiras por metro y está situado en el vacío. Por él circula una corriente $i(t)=${I0}\\,\\mathrm{sen}(${wt})$ A. Determinar de forma razonada y justificando todos los pasos:`,
			"1) El campo magnético dentro y fuera del solenoide.",
			"2) El campo eléctrico inducido en ambas regiones.",
			"3) El vector de Poynting en la superficie lateral y su valor medio."
		],
		campos: [["Amplitud de B interior (T)", B], [`Amplitud de E a ${t(a / 2)} cm (V/m)`, Ein], [`Amplitud de E a ${2 * a} cm (V/m)`, Eout], ["Amplitud de S en ρ = a, término en sen 2ωt (W/m²)", S], ["Valor medio de S (W/m²)", 0]],
		solucion: [
			"1) Por la simetría del sistema, $\\vec H=H_z(\\rho,t)\\,\\vec u_z$. Despreciando la corriente de desplazamiento y aplicando Ampère a un contorno rectangular con un lado dentro y otro fuera:",
			`$$\\vec B=\\mu_0ni(t)\\,\\vec u_z=${n(B)}\\,\\mathrm{sen}(${wt})\\,\\vec u_z\\ \\text{T}\\quad(\\rho\\lt a),\\qquad\\vec B=0\\quad(\\rho\\gt a)$$`,
			"2) Un campo magnético variable induce un campo eléctrico de líneas circulares, $\\vec E=E_\\varphi(\\rho,t)\\,\\vec u_\\varphi$. Por Faraday en forma integral, $\\oint\\vec E\\cdot d\\vec l=-d\\Phi/dt$, sobre una circunferencia de radio $\\rho$:",
			"$$\\rho\\lt a:\\ E_\\varphi=-\\frac\\rho2\\frac{dB}{dt},\\qquad\\rho\\gt a:\\ E_\\varphi=-\\frac{a^2}{2\\rho}\\frac{dB}{dt}$$",
			`Las amplitudes pedidas son $${n(Ein)}$ y $${n(Eout)}$ V/m, ambas variando como $-\\cos(${wt})$. Fuera hay campo eléctrico aunque $B$ sea nulo, porque el contorno abarca flujo.`,
			"3) $\\vec S=\\vec E\\times\\vec H$, tomando $H$ en el lado interior de la superficie. Como $\\vec u_\\varphi\\times\\vec u_z=\\vec u_\\rho$:",
			`$$\\vec S=-${n(S)}\\,\\mathrm{sen}(2\\cdot${wt})\\,\\vec u_\\rho\\ \\text{W/m}^2$$`,
			"El valor medio es nulo: durante un cuarto de periodo entra energía para crear el campo magnético y en el siguiente se devuelve."
		]
	};
}

function planasIntensidad() {
	const K = una([1, 2, 4]), v = una([340, 390, 400]), Z = una([400, 500]), mm = una([10, 20, 64]);
	const v0 = mm / 1000, I = 0.5 * Z * v0 * v0, k = K * PI, w = v * k, p0 = Z * v0, xi = (v0 / w) * 1e6;
	const wt = `${v * K}\\pi t`, kr = `(${n(0.6 * K)}\\pi x+${n(0.8 * K)}\\pi y)`;
	return {
		enunciado: [
			`Un foco emite ondas sonoras planas, siendo la intensidad de estas $${n(I)}$ W·m⁻² y el vector de onda $\\vec k=\\pi(${n(0.6 * K)}\\,\\vec u_x+${n(0.8 * K)}\\,\\vec u_y)$ rad·m⁻¹. La velocidad vibratoria de las partículas en el foco satisface $v_p=${n(v0)}\\cos(${wt})$ m·s⁻¹, con $t$ en segundos. Obtener de forma razonada y justificando todos los pasos:`,
			"1) La función de onda para la velocidad vibratoria.",
			"2) La función de onda para la presión acústica.",
			"3) La función de onda para el desplazamiento de las partículas."
		],
		campos: [["Velocidad de propagación (m/s)", v], ["Impedancia (rayl)", Z], ["Densidad del medio (kg/m³)", Z / v], ["Amplitud de presión (Pa)", p0], ["Amplitud de desplazamiento (µm)", xi]],
		solucion: [
			`1) Al ser ondas planas la amplitud no depende de la distancia: $v_p=v_0\\cos(\\omega t-\\vec k\\cdot\\vec r+\\varphi)$. Comparando en el foco, $v_0=${n(v0)}$ m/s, $\\omega=${v * K}\\pi$ rad/s y $\\varphi=0$. Las ondas sonoras son longitudinales, luego $\\vec v_p\\parallel\\vec k$, con $\\vec u=\\vec k/|\\vec k|=0{,}6\\,\\vec u_x+0{,}8\\,\\vec u_y$:`,
			`$$\\vec v_p=${n(v0)}\\cos(${wt}-${kr})\\,(0{,}6\\,\\vec u_x+0{,}8\\,\\vec u_y)\\ \\text{m/s}$$`,
			`2) En ondas planas presión y velocidad están en fase, y $I=\\tfrac12p_0v_0$. Por tanto $p_0=2I/v_0=${n(p0)}$ Pa. La presión es un escalar:`,
			`$$p=${n(p0)}\\cos(${wt}-${kr})\\ \\text{Pa}$$`,
			`De aquí $Z=p_0/v_0=${n(Z)}$ rayl, $v_s=\\omega/k=${v}$ m/s y $\\rho_0=Z/v_s=${n(Z / v)}$ kg/m³.`,
			"3) Como $\\vec v_p=\\partial\\vec\\xi/\\partial t$, se integra respecto del tiempo: la amplitud es $v_0/\\omega$ y la fase se retrasa $\\pi/2$.",
			`$$\\vec\\xi=${n(xi)}\\cos(${wt}-${kr}-\\pi/2)\\,(0{,}6\\,\\vec u_x+0{,}8\\,\\vec u_y)\\ \\mu\\text{m}$$`
		]
	};
}

export const GENERADORES = {
	esferica: [focoCompleto, esferica, esfericaDosPuntos, esfericaImpedancia],
	frontera: [fronteraCritica, frontera, fronteraReflejada],
	vectorial: [campoCompleto, campoCilindricas, vectorial, potencialVector],
	conductor: [conductorCompleto, conductor, conductorAtenuacion],
	dielectrico: [polarizacionCompleta, dielectrico, dielectricoPoynting],
	planas: [planasIntensidad, planas, planasVelocidad],
	solenoide: [solenoidePoynting, solenoide, condensador],
	fresnel: [brewsterTransmitida, fresnel, brewster],
	placas: [guiaAtenuacion, placas, rectangular]
};

export function examen(root) {
	const lista = GENERADORES[root.dataset.tipo];
	let turno = 0;
	function nuevo() {
		const ej = lista[turno++ % lista.length]();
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
