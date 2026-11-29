// Teoria de errores en regimen permanente (RP), sin DOM: la usan el simulador de la practica 3 y las pruebas de verificacion.
// Convenio: realimentacion con sensor H (KH), perturbacion sustractiva a la salida de la planta y error e = r − v.
// K0 es la ganancia de orden "tipo" de la cadena abierta CA = F·G·H: Kp si el tipo es 0, Kv si es 1, Ka si es 2.

// Error en RP ante cada entrada (escalon R, rampa de pendiente Sr, perturbacion escalon P) para un sistema de cierto tipo.
export function teoriaRP({ tipo, K0, R = 0, Sr = 0, P = 0 }) {
	const finito = (x) => (isFinite(x) ? x : Infinity);
	return {
		// escalon: R/(1+Kp) en tipo 0; 0 si hay algun integrador en la cadena abierta
		eEscalon: tipo === 0 ? R / (1 + K0) : 0,
		// perturbacion escalon (entra despues del regulador): su error depende de la cadena abierta completa
		ePert: tipo === 0 ? P / (1 + K0) : 0,
		// rampa: infinito (tipo 0), Sr/Kv (tipo 1) o 0 (tipo 2)
		eRampa: tipo === 0 ? Infinity : tipo === 1 ? finito(Sr / K0) : 0
	};
}

// Pendiente de la salida ante una rampa de pendiente Sr (realimentacion unitaria). Tipo 0: Kp/(1+Kp)·Sr (la salida diverge con esa pendiente).
export function pendienteSalida({ tipo, K0, Sr }) {
	return tipo === 0 ? K0 / (1 + K0) * Sr : Sr;
}

// Equivalente con retenedor de orden cero de una planta K/(tau s + 1): g(1−a)/(z−a) con a = e^(−T/tau)
export function zohPrimerOrden(g, tau, T) {
	const a = Math.exp(-T / tau);
	return { a, num: g * (1 - a), den: [1, -a] };
}
