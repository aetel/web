export const DNS_TYPE = { A: 1, CNAME: 5, PTR: 12, AAAA: 28, ANY: 255 };
export const DNS_RCODE = { OK: 0, FORMERR: 1, SERVFAIL: 2, NXDOMAIN: 3, NOTIMP: 4, REFUSED: 5 };

function read_name(buf, offset) {
	const labels = [];
	let i = offset;
	let end = -1;
	let jumps = 0;
	let total = 0;
	for (;;) {
		if (i >= buf.length) {
			return null;
		}
		const len = buf[i];
		if ((len & 0xc0) === 0xc0) {
			if (i + 1 >= buf.length || ++jumps > 8) {
				return null;
			}
			if (end < 0) {
				end = i + 2;
			}
			i = ((len & 0x3f) << 8) | buf[i + 1];
			continue;
		}
		if (len & 0xc0) {
			return null;
		}
		i++;
		if (len === 0) {
			break;
		}
		total += len + 1;
		if (total > 255 || i + len > buf.length) {
			return null;
		}
		let label = "";
		for (let j = 0; j < len; j++) {
			label += String.fromCharCode(buf[i + j]);
		}
		labels.push(label);
		i += len;
	}
	return { name: labels.join(".").toLowerCase(), next: end < 0 ? i : end };
}

export function encode_name(name) {
	const out = [];
	for (const label of name.split(".")) {
		if (!label) {
			continue;
		}
		if (label.length > 63) {
			throw new Error("label too long");
		}
		out.push(label.length);
		for (let i = 0; i < label.length; i++) {
			out.push(label.charCodeAt(i) & 255);
		}
	}
	out.push(0);
	return out;
}

export function parse_query(buf) {
	if (!(buf instanceof Uint8Array) || buf.length < 12 || buf.length > 4096) {
		return null;
	}
	const flags = (buf[2] << 8) | buf[3];
	const q = {
		id: (buf[0] << 8) | buf[1],
		response: !!(flags & 0x8000),
		opcode: (flags >> 11) & 15,
		rd: !!(flags & 0x100),
		qdcount: (buf[4] << 8) | buf[5],
		question: null,
		raw_question: null,
	};
	if (q.qdcount === 1) {
		const n = read_name(buf, 12);
		if (!n || n.next + 4 > buf.length) {
			return null;
		}
		q.question = { name: n.name, type: (buf[n.next] << 8) | buf[n.next + 1], class: (buf[n.next + 2] << 8) | buf[n.next + 3] };
		q.raw_question = buf.slice(12, n.next + 4);
	}
	return q;
}

export function build_response(q, rcode, answers = []) {
	const head = new Uint8Array(12);
	const flags = 0x8000 | (q.opcode << 11) | 0x400 | (q.rd ? 0x100 : 0) | 0x80 | rcode;
	head[0] = q.id >> 8;
	head[1] = q.id & 255;
	head[2] = flags >> 8;
	head[3] = flags & 255;
	head[5] = q.raw_question ? 1 : 0;
	head[7] = answers.length;
	const parts = [head];
	if (q.raw_question) {
		parts.push(q.raw_question);
	}
	for (const a of answers) {
		const rdata = a.type === DNS_TYPE.A ? Uint8Array.from(a.ip.split(".").map(Number)) : Uint8Array.from(a.rdata);
		const r = new Uint8Array(12 + rdata.length);
		r[0] = 0xc0;
		r[1] = 12;
		r[2] = a.type >> 8;
		r[3] = a.type & 255;
		r[5] = 1;
		new DataView(r.buffer).setUint32(6, a.ttl >>> 0);
		r[10] = rdata.length >> 8;
		r[11] = rdata.length & 255;
		r.set(rdata, 12);
		parts.push(r);
	}
	const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
	let o = 0;
	for (const p of parts) {
		out.set(p, o);
		o += p.length;
	}
	return out;
}

export function parse_response_answers(buf) {
	if (buf.length < 12) {
		return null;
	}
	const rcode = buf[3] & 15;
	let i = 12;
	const qd = (buf[4] << 8) | buf[5];
	for (let k = 0; k < qd; k++) {
		const n = read_name(buf, i);
		if (!n) {
			return null;
		}
		i = n.next + 4;
	}
	const answers = [];
	const an = (buf[6] << 8) | buf[7];
	for (let k = 0; k < an; k++) {
		const n = read_name(buf, i);
		if (!n || n.next + 10 > buf.length) {
			return null;
		}
		const type = (buf[n.next] << 8) | buf[n.next + 1];
		const ttl = new DataView(buf.buffer, buf.byteOffset).getUint32(n.next + 4);
		const len = (buf[n.next + 8] << 8) | buf[n.next + 9];
		const rdata = buf.slice(n.next + 10, n.next + 10 + len);
		answers.push({ name: n.name, type, ttl, ip: type === DNS_TYPE.A && len === 4 ? Array.from(rdata).join(".") : null });
		i = n.next + 10 + len;
	}
	return { id: (buf[0] << 8) | buf[1], rcode, answers };
}

export function build_query(id, name, type = DNS_TYPE.A) {
	const n = encode_name(name);
	const b = new Uint8Array(12 + n.length + 4);
	b[0] = id >> 8;
	b[1] = id & 255;
	b[2] = 1;
	b[5] = 1;
	b.set(n, 12);
	b[12 + n.length + 1] = type;
	b[12 + n.length + 3] = 1;
	return b;
}

export function is_ipv4(text) {
	const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(text);
	return !!m && m.slice(1).every(p => Number(p) <= 255);
}
