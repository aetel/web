// Cruza el puerto serie y deja en el registro cada byte que envía la placa A
export default function link({ a, b, log }) {
	a.on("uart", (n, bytes) => {
		log("A→B " + Array.from(bytes).join(" "));
		b.uart_in(n, bytes);
	});
	b.on("uart", (n, bytes) => a.uart_in(n, bytes));
	a.on("pin", (port, pin, level) => b.pin_in(port, pin, level));
	b.on("pin", (port, pin, level) => a.pin_in(port, pin, level));
	return { dispose() {} };
}
