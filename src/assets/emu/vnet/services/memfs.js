import { to_bytes, normalize_path, dirname, basename } from "./util.js";

function fs_error(code, path) {
	const e = new Error(`${code}: ${path}`);
	e.code = code;
	return e;
}

export class MemoryFs {
	constructor(initial = {}, { now = () => Date.now(), max_bytes = 8 * 1024 * 1024 } = {}) {
		this.now = now;
		this.max_bytes = max_bytes;
		this.used = 0;
		this.nodes = new Map([["/", { type: "dir", data: null, mtime: now() }]]);
		for (const [path, content] of Object.entries(initial)) {
			this.write_deep(path, content);
		}
	}

	write_deep(path, content) {
		path = normalize_path(path);
		const parts = path.split("/").filter(Boolean);
		let p = "";
		for (let i = 0; i < parts.length - 1; i++) {
			p += "/" + parts[i];
			if (!this.nodes.has(p)) {
				this.mkdir(p);
			}
		}
		this.write(path, to_bytes(content));
	}

	entry(path, node) {
		return {
			name: path === "/" ? "/" : basename(path),
			type: node.type,
			size: node.type === "dir" ? 0 : node.data.length,
			mtime: node.mtime,
		};
	}

	stat(path) {
		path = normalize_path(path);
		const node = this.nodes.get(path);
		return node ? this.entry(path, node) : null;
	}

	list(path) {
		path = normalize_path(path);
		const node = this.nodes.get(path);
		if (!node) {
			throw fs_error("ENOENT", path);
		}
		if (node.type !== "dir") {
			throw fs_error("ENOTDIR", path);
		}
		const out = [];
		for (const [p, n] of this.nodes) {
			if (p !== "/" && dirname(p) === path) {
				out.push(this.entry(p, n));
			}
		}
		out.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
		return out;
	}

	read(path) {
		path = normalize_path(path);
		const node = this.nodes.get(path);
		if (!node) {
			throw fs_error("ENOENT", path);
		}
		if (node.type === "dir") {
			throw fs_error("EISDIR", path);
		}
		return node.data.slice();
	}

	write(path, bytes) {
		path = normalize_path(path);
		const parent = this.nodes.get(dirname(path));
		if (!parent) {
			throw fs_error("ENOENT", path);
		}
		if (parent.type !== "dir") {
			throw fs_error("ENOTDIR", path);
		}
		const old = this.nodes.get(path);
		if (old && old.type === "dir") {
			throw fs_error("EISDIR", path);
		}
		const data = to_bytes(bytes).slice();
		const delta = data.length - (old ? old.data.length : 0);
		if (this.used + delta > this.max_bytes) {
			throw fs_error("ENOSPC", path);
		}
		this.used += delta;
		this.nodes.set(path, { type: "file", data, mtime: this.now() });
	}

	remove(path) {
		path = normalize_path(path);
		const node = this.nodes.get(path);
		if (!node || path === "/") {
			throw fs_error(node ? "EBUSY" : "ENOENT", path);
		}
		if (node.type === "dir" && this.list(path).length > 0) {
			throw fs_error("ENOTEMPTY", path);
		}
		if (node.type === "file") {
			this.used -= node.data.length;
		}
		this.nodes.delete(path);
	}

	mkdir(path) {
		path = normalize_path(path);
		if (this.nodes.has(path)) {
			throw fs_error("EEXIST", path);
		}
		const parent = this.nodes.get(dirname(path));
		if (!parent || parent.type !== "dir") {
			throw fs_error(parent ? "ENOTDIR" : "ENOENT", path);
		}
		this.nodes.set(path, { type: "dir", data: null, mtime: this.now() });
	}

	rename(from, to) {
		from = normalize_path(from);
		to = normalize_path(to);
		const node = this.nodes.get(from);
		if (!node || from === "/") {
			throw fs_error("ENOENT", from);
		}
		const parent = this.nodes.get(dirname(to));
		if (!parent || parent.type !== "dir") {
			throw fs_error("ENOENT", to);
		}
		if (from === to) {
			return;
		}
		if (to.startsWith(from + "/")) {
			throw fs_error("EINVAL", to);
		}
		const target = this.nodes.get(to);
		if (target) {
			if (target.type === "dir" || node.type === "dir") {
				throw fs_error("EEXIST", to);
			}
			this.used -= target.data.length;
		}
		const moves = [];
		for (const [p, n] of this.nodes) {
			if (p === from || p.startsWith(from + "/")) {
				moves.push([p, n]);
			}
		}
		for (const [p] of moves) {
			this.nodes.delete(p);
		}
		for (const [p, n] of moves) {
			this.nodes.set(to + p.slice(from.length), n);
		}
	}
}
