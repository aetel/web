// Modelo de planta del cargador buck (una sola rama HS-1/L1 del esquema real,
// Q3/Q5 de la rama HS-2 fijos a paso directo) y generador del netlist ngspice
// que consume el motor WASM. Los valores de componentes son los de la
// serigrafia real del cargador (ver blog.zeruns.tech) para que las formas de
// onda del osciloscopio simulado tengan una escala creible.
export const PARTS = {
	VBUS: 72, // V, bus de entrada (rectificado/paneles) a la rama de carga
	L: 22e-6, DCR: 10e-3, // L1/L2 22uH, igual que en el esquema serigrafiado
	FSW: 180e3, // Hz, periodo de conmutacion HRTIM de la rama
	DEAD: 60e-9,
	COSS: 700e-12,
	RDS: 9e-3, // CJAC80SN10, Rds(on) aprox.
	COUT: 700e-6, ESR: 14e-3, // C8+C9+C10..C12 en paralelo, ESR equivalente
	RSH: 5e-3, // R14, shunt de salida hacia baterias
	RCABLE: 0.06, LCABLE: 1.2e-6, // cableado + conexiones hasta el banco
};

// Punto de flotacion de fabrica: 4 vasos de 12V en serie, 13.70V/vaso
// (mismo numero que FLOAT_VOLTAGE_MV del widget de /subjects/CTF/).
export const BANK = {
	CELLS: 4,
	FLOAT_V: 13.70 * 4, // 54.80 V
	GASSING_V: 14.70 * 4, // 58.80 V
	HARD_TRIP_V: 15.20 * 4, // 60.80 V
	R_INT: 0.06, // ohm, resistencia interna equivalente del banco a este SOC
};

// Umbral de pendiente de Steve, en las mismas unidades (mV/s, escala "por
// vaso") que STEVE_RATE_TRIP_MVPS del widget /subjects/CTF/ups-ctf-lazo.md.
// No se escala por BANK.CELLS porque es una tasa, no un nivel: firmware y
// lado JS hablan de la misma magnitud sin conversion.
export const STEVE_RATE_TRIP_MVPS = 150;

// Punto de operacion en regimen permanente para un duty dado, resolviendo
// la caida resistiva de la rama (Rds x2 + DCR + shunt + cable + banco) de
// forma autoconsistente con el bus de entrada. vTarget es la tension total
// de banco (48V) que el lazo intenta sostener: por defecto la de fabrica,
// pero el firmware "flasheado" puede pedir otra.
function operatingPoint(duty, vTarget = BANK.FLOAT_V) {
	const Rtot = 2 * PARTS.RDS + PARTS.DCR + PARTS.RSH + PARTS.RCABLE + BANK.R_INT;
	const vb = vTarget;
	const iBat = Math.max(0, (duty * PARTS.VBUS - vb) / (duty * 0.004 + Rtot));
	const vOut = vb + iBat * (PARTS.RSH + PARTS.RCABLE + BANK.R_INT);
	const dI = (PARTS.VBUS - vOut) * duty / (PARTS.L * PARTS.FSW);
	return { duty, iBat, vOut, vBat: vb, iL0: Math.max(0.05, iBat - dI / 2), ripple: dI };
}

// Duty de fabrica (firmware original, firmado) para ~8A de carga: el mismo
// orden de magnitud que el fondo de escala de 10.6A del sensor de corriente
// de entrada/salida (R39/R40 = 6.2k, ganancia 62).
export function dutyForCurrent(iTarget, vTarget = BANK.FLOAT_V) {
	const Rtot = 2 * PARTS.RDS + PARTS.DCR + PARTS.RSH + PARTS.RCABLE + BANK.R_INT;
	// Resuelve duty * VBUS - vOut(duty) = iTarget * Rtot, con vOut ~ vb + iTarget * Rsal
	let lo = 0.3, hi = 0.97;
	for (let i = 0; i < 60; i++) {
		const mid = (lo + hi) / 2;
		const op = operatingPoint(mid, vTarget);
		if (op.iBat < iTarget) lo = mid; else hi = mid;
	}
	return (lo + hi) / 2;
}

export const DUTY_NOMINAL = dutyForCurrent(8.0);

// delta: fraccion de ajuste sobre el duty nominal (slider de "ajuste fino").
// Representa el cambio en el perfil de control: a mas delta, mas tiempo de
// conduccion -> el inductor "carga" mas tiempo cada ciclo -> Vout sube.
// Mantiene la tension objetivo de fabrica (BANK.FLOAT_V): es el control
// original del slider, no toca el firmware firmado real.
export function pointFor(delta) {
	const duty = Math.min(0.94, Math.max(0.35, DUTY_NOMINAL * (1 + delta)));
	return operatingPoint(duty);
}

// pointForFirmware: punto de operacion resultante de un firmware OTA real
// (firmado), con sus propios floatVoltageMv/chargeRampMvps -- mismos nombres
// que app/charge_profile.h y el widget didactico. floatVoltageMv esta en la
// escala "por vaso de 12V" del firmware (igual que FLOAT_VOLTAGE_MV=13700 de
// fabrica); aqui se multiplica por BANK.CELLS para obtener la tension total
// de banco de 48V que ve el modelo SPICE.
export function pointForFirmware(floatVoltageMv, chargeRampMvps) {
	const vTarget = (floatVoltageMv / 1000) * BANK.CELLS;
	const duty = dutyForCurrent(8.0, vTarget);
	const op = operatingPoint(duty, vTarget);
	return { ...op, floatVoltageMv, chargeRampMvps, vTarget };
}

// Condicion de "reto resuelto": el firmware firmado lleva el banco a un
// punto que el propio cargador legitimo nunca alcanzaria por su cuenta.
export function isOverGassing({ vTarget, chargeRampMvps }) {
	return vTarget >= BANK.HARD_TRIP_V || chargeRampMvps >= STEVE_RATE_TRIP_MVPS;
}

export function netlist({ duty, vBat, iBat, iL0, vOut, tStop, tStep }) {
	const T = 1 / PARTS.FSW;
	const tOn = duty * T;
	const f = (x) => x.toExponential(6);
	return `UPS blueprint: rama HS-1/L1, carga de banco de plomo 48V
VBUS vbus 0 DC ${PARTS.VBUS}
RIN vbus vin 4m
CIN vin 0 680u IC=${PARTS.VBUS}
.model SWM SW(Ron=${PARTS.RDS} Roff=1Meg Vt=6 Vh=0.5)
.model DB D(Is=2e-9 N=1.2 Rs=6m Vj=0.7 Cjo=1n)
S2 vin hs1 g1h 0 SWM
D2 hs1 vin DB
C2 hs1 vin ${PARTS.COSS}
S4 hs1 0 g1l 0 SWM
D4 0 hs1 DB
C4 hs1 0 ${PARTS.COSS}
L1 hs1 lx ${PARTS.L} IC=${iL0}
RL lx hs2 ${PARTS.DCR}
S3 hs2 vout g2h 0 SWM
D3 hs2 vout DB
S5 hs2 0 g2l 0 SWM
D5 0 hs2 DB
CO vout xo ${PARTS.COUT} IC=${vOut}
RESR xo 0 ${PARTS.ESR}
RSH vout vsh ${PARTS.RSH}
LC vsh vb ${f(PARTS.LCABLE)} IC=${iBat}
RB vb bat ${BANK.R_INT}
VBAT bat 0 DC ${vBat}
VG1H g1h 0 PULSE(0 12 0 5n 5n ${f(tOn)} ${f(T)})
VG1L g1l 0 PULSE(0 12 ${f(tOn + PARTS.DEAD)} 5n 5n ${f(T - tOn - 2 * PARTS.DEAD)} ${f(T)})
VG2H g2h 0 DC 12
VG2L g2l 0 DC 0
.ic v(vout)=${vOut} v(hs2)=${vOut} v(vin)=${PARTS.VBUS}
.tran ${f(tStep)} ${f(tStop)} 0 ${f(tStep)} uic
.end`;
}

// Nodos exportados como puntas de sonda: id -> { label, spice, unidad, color de canal, rango de autoescala sugerido }
export const PROBES = {
	"g1h": { label: "GATE1-H", title: "Puerta superior (Q2)", spice: "v(g1h)", unit: "V", color: "#ffe066", range: [-2, 14] },
	"g1l": { label: "GATE1-L", title: "Puerta inferior (Q4)", spice: "v(g1l)", unit: "V", color: "#5ad7ff", range: [-2, 14] },
	"l1": { label: "L1", title: "Corriente de bobina", spice: "i(l1)", unit: "A", color: "#8dff6a", range: [0, 16] },
	"vin": { label: "VIN", title: "Entrada de la rama (bus 72 V)", spice: "v(vin)", unit: "V", color: "#ff6ad5", range: [65, 76] },
	"vbat": { label: "VOUT", title: "Salida hacia el banco 48 V", spice: "v(vb)", unit: "V", color: "#ffb000", range: [53, 60] },
};
