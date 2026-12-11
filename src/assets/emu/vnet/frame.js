export const MIN_FRAME = 14;
export const MAX_FRAME = 1522;

export function mac_to_string(bytes, offset = 0) {
	let out = "";
	for (let i = 0; i < 6; i++) {
		out += (i ? ":" : "") + bytes[offset + i].toString(16).padStart(2, "0");
	}
	return out;
}

export function parse_mac(text) {
	const parts = String(text).split(/[:-]/);
	if (parts.length !== 6 || !parts.every(p => /^[0-9a-fA-F]{1,2}$/.test(p))) {
		return null;
	}
	return new Uint8Array(parts.map(p => parseInt(p, 16)));
}

export function mac_key(bytes, offset) {
	return bytes[offset] * 0x10000000000 + bytes[offset + 1] * 0x100000000 +
		bytes[offset + 2] * 0x1000000 + bytes[offset + 3] * 0x10000 +
		bytes[offset + 4] * 0x100 + bytes[offset + 5];
}

export function is_multicast(frame) {
	return (frame[0] & 1) === 1;
}

export function is_broadcast(frame) {
	for (let i = 0; i < 6; i++) {
		if (frame[i] !== 0xff) {
			return false;
		}
	}
	return true;
}

export function ethertype(frame) {
	return (frame[12] << 8) | frame[13];
}

export function is_valid_frame(frame, max = MAX_FRAME) {
	return frame instanceof Uint8Array && frame.length >= MIN_FRAME && frame.length <= max;
}
