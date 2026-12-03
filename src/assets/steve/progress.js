import { STEVE } from "./steve_config.js";

export async function sha256(text) {
	const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
	return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function load() {
	try {
		const data = JSON.parse(localStorage.getItem(STEVE.storageKey));
		return data && Array.isArray(data.solved) ? data : { solved: [] };
	} catch {
		return { solved: [] };
	}
}

function save(data) {
	try {
		localStorage.setItem(STEVE.storageKey, JSON.stringify(data));
	} catch {}
}

export const progress = {
	solved: () => load().solved,
	count: () => load().solved.length,
	total: () => STEVE.nodes.length,
	has: (id) => load().solved.includes(id),
	mark(id) {
		const data = load();
		if (!data.solved.includes(id)) {
			data.solved.push(id);
			save(data);
		}
	},
	reset: () => save({ solved: [] }),
	climaxReady: () => STEVE.nodes.filter((n) => n.requiredForClimax).every((n) => load().solved.includes(n.id))
};

export async function tryFlag(candidate, nodeId) {
	const hash = await sha256(candidate.trim());
	const node = STEVE.nodes.find((n) => n.flagHash === hash && (!nodeId || n.id === nodeId));
	if (!node) {
		return null;
	}
	progress.mark(node.id);
	return node;
}
