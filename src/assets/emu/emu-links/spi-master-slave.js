// SPI of both boards joined: whichever is master clocks, the other answers. Replies arrive some frames late.
export default function link({ a, b }) {
	const sent = [0, 0];
	[[a, b], [b, a]].forEach(([from, to], i) => {
		from.on("spi", bytes => {
			sent[i] += bytes.length;
			to.spi_in(bytes);
		});
		from.on("spi_miso", bytes => to.spi_miso(bytes));
	});
	return { step() {}, stats: () => sent.map(n => ({ sent: n, queued: 0 })), dispose() {} };
}
