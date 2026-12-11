(function () {
"use strict";

// Firmware that is not an ELF file: Intel HEX (.hex) and raw binaries (.bin). The machine loads ELF
// files (their segments at their addresses), so these are wrapped in a small ELF: a .hex gives one
// segment per run of contiguous bytes, a .bin one segment at `address` (the start of the flash by default).

const FLASH = 0x08000000;
const MAX_BYTES = 16 * 1024 * 1024;
const KIND = /\.(axf|elf|hex|ihx|bin)$/i;

function kind_of(name) {
	const m = /\.([a-z]+)$/i.exec(String(name || ""));
	const e = m ? m[1].toLowerCase() : "";
	return e === "hex" || e === "ihx" ? "hex" : e === "bin" ? "bin" : "elf";
}

// "0x08000000" or a number; the start of the flash if it is not valid
function address_of(v) {
	const n = typeof v === "number" ? v : /^(0x[0-9a-f]{1,8}|[0-9]{1,10})$/i.test(String(v || "")) ? Number(v) : NaN;
	return Number.isInteger(n) && n >= 0 && n <= 0xffffffff ? n >>> 0 : FLASH;
}

// segments: [{ addr, data: Uint8Array }]
function make_elf(segments) {
	const n = segments.length;
	let at = 52 + 32 * n;
	const offsets = segments.map(s => {
		const o = at;
		at += s.data.length;
		return o;
	});
	const buf = new ArrayBuffer(at);
	const dv = new DataView(buf);
	new Uint8Array(buf).set([0x7f, 0x45, 0x4c, 0x46, 1, 1, 1], 0);
	dv.setUint16(16, 2, true);
	dv.setUint16(18, 40, true);
	dv.setUint32(20, 1, true);
	dv.setUint32(28, 52, true);
	dv.setUint32(36, 0x05000000, true);
	dv.setUint16(40, 52, true);
	dv.setUint16(42, 32, true);
	dv.setUint16(44, n, true);
	dv.setUint16(46, 40, true);
	segments.forEach((s, i) => {
		const ph = 52 + 32 * i;
		dv.setUint32(ph, 1, true);
		dv.setUint32(ph + 4, offsets[i], true);
		dv.setUint32(ph + 8, s.addr, true);
		dv.setUint32(ph + 12, s.addr, true);
		dv.setUint32(ph + 16, s.data.length, true);
		dv.setUint32(ph + 20, s.data.length, true);
		dv.setUint32(ph + 24, 5, true);
		dv.setUint32(ph + 28, 4, true);
		new Uint8Array(buf).set(s.data, offsets[i]);
	});
	return buf;
}

function parse_hex(text) {
	const bytes = new Map();
	let base = 0;
	let eof = false;
	const lines = String(text).split(/\r?\n/);
	for (let n = 0; n < lines.length; n++) {
		const line = lines[n].trim();
		if (!line) {
			continue;
		}
		if (line[0] !== ":" || line.length < 11 || line.length % 2 === 0 || !/^:[0-9a-f]+$/i.test(line)) {
			throw new Error("línea " + (n + 1) + " del .hex no válida");
		}
		const b = [];
		for (let i = 1; i < line.length; i += 2) {
			b.push(parseInt(line.slice(i, i + 2), 16));
		}
		const len = b[0];
		if (b.length !== len + 5) {
			throw new Error("línea " + (n + 1) + " del .hex: longitud incorrecta");
		}
		if (b.reduce((a, v) => (a + v) & 0xff, 0) !== 0) {
			throw new Error("línea " + (n + 1) + " del .hex: suma de comprobación incorrecta");
		}
		const addr = (b[1] << 8) | b[2];
		const type = b[3];
		if (type === 0) {
			for (let i = 0; i < len; i++) {
				bytes.set(((base + addr + i) >>> 0), b[4 + i]);
			}
			if (bytes.size > MAX_BYTES) {
				throw new Error(".hex demasiado grande");
			}
		} else if (type === 1) {
			eof = true;
			break;
		} else if (type === 2) {
			base = ((b[4] << 8) | b[5]) * 16;
		} else if (type === 4) {
			base = (((b[4] << 8) | b[5]) << 16) >>> 0;
		}
		// (types 3 and 5: the start address; the vector table says where to start)
	}
	if (!eof && bytes.size === 0) {
		throw new Error("el .hex no tiene datos");
	}
	const addrs = [...bytes.keys()].sort((x, y) => x - y);
	const segments = [];
	for (const a of addrs) {
		const last = segments[segments.length - 1];
		if (last && last.addr + last.bytes.length === a) {
			last.bytes.push(bytes.get(a));
		} else {
			segments.push({ addr: a, bytes: [bytes.get(a)] });
		}
	}
	return segments.map(s => ({ addr: s.addr, data: Uint8Array.from(s.bytes) }));
}

// An ELF ready for the machine from what the file is, and what it is
function to_elf(buffer, name, address) {
	const kind = kind_of(name);
	if (kind === "elf") {
		return { buffer, kind };
	}
	if (kind === "bin") {
		const data = new Uint8Array(buffer);
		if (!data.length) {
			throw new Error("el .bin está vacío");
		}
		return { buffer: make_elf([{ addr: address_of(address), data }]), kind };
	}
	const text = new TextDecoder("latin1").decode(buffer);
	return { buffer: make_elf(parse_hex(text)), kind };
}

window.EmuFirmware = { KIND, FLASH, kind_of, address_of, make_elf, parse_hex, to_elf };
})();
