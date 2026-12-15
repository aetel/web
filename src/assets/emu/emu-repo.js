(function () {
"use strict";

// Where firmware and manifests come from: GitHub, GitLab (gitlab.com or your own server), Codeberg and
// any Gitea / Forgejo server, or a direct link to a file. Public repositories only, read from the browser:
// the host has to send CORS headers (GitHub, GitLab's and Gitea's APIs do; if a server doesn't, the
// error says so and the firmware can still be uploaded as a file).
//
// A repository is { kind, host, project, owner, repo, ref, path }:
//   kind     "github" | "gitlab" | "gitea" | "url"
//   project  "usuario/repo" (GitLab: "grupo/subgrupo/repo")
//   ref      branch, tag or commit; "HEAD" = the default branch
//   path     the file asked for ("" = look for it in the repository)
//   url      (kind "url") the link to the file; relative paths are resolved from its folder
//
// What parse() takes:
//   usuario/repo                                   GitHub
//   https://github.com/usuario/repo[/tree/rama | /blob/rama/ruta/proj.axf]
//   https://raw.githubusercontent.com/usuario/repo/rama/ruta/proj.axf
//   https://gitlab.com/grupo/repo[/-/tree/rama | /-/blob/rama/ruta/proj.axf]
//   https://codeberg.org/usuario/repo[/src/branch/rama/ruta/proj.axf]
//   gitlab:servidor.org/grupo/repo     gitea:servidor.org/usuario/repo     (servers of your own; forgejo: too)
//   https://cualquier.sitio/ruta/proj.axf          a direct link to a file (.axf, .elf, .hex, .bin or .json)
//   local:/ruta/de/esta/web/                        a folder of this same site that has the layout of a repository
//                                                   (the demos published with the page): kind "local"

// (the firmware: an ELF file, or an Intel HEX or a raw binary that emu-firmware.js wraps in one)
const ELF = /\.(axf|elf|hex|ihx|bin)$/i;
const JSON_FILE = /\.json$/i;
const NAME = /^[A-Za-z0-9_.-]+$/;
const HOST = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
const KNOWN = { "github.com": "github", "www.github.com": "github", "gitlab.com": "gitlab", "codeberg.org": "gitea" };
const PRETTY = { github: "GitHub", gitlab: "GitLab", gitea: "Gitea/Forgejo", url: "enlace directo", local: "esta web" };

const enc = p => p.split("/").map(encodeURIComponent).join("/");
const fail = t => {
	throw new Error(t);
};

function host_ok(h) {
	h = String(h || "").toLowerCase();
	// names only: no addresses, no local or internal names
	if (!HOST.test(h) || /^[0-9.]+$/.test(h) || /\.(local|localhost|internal|lan|home|corp|intranet)$/.test(h)) {
		fail("Servidor no admitido: " + h);
	}
	return h;
}

function clean_path(path, ref) {
	path = path.split("/").map(s => {
		try {
			return decodeURIComponent(s);
		} catch (e) {
			return s;
		}
	}).join("/");
	if (path && !ELF.test(path) && !JSON_FILE.test(path)) {
		fail("El archivo debe ser .axf, .elf, .hex, .bin o el manifest .json");
	}
	if (path.split("/").includes("..") || ref.split("/").includes("..")) {
		fail("Ruta no válida");
	}
	return path;
}

function names_ok(parts, what) {
	if (parts.length < 2 || !parts.every(p => NAME.test(p))) {
		fail("Nombre de " + what + " no válido");
	}
}

function make(kind, host, project, ref, path) {
	const parts = project.split("/");
	names_ok(parts, kind === "github" ? "usuario o repositorio" : "proyecto");
	if (kind !== "gitlab" && parts.length !== 2) {
		fail("Escribe usuario/repositorio");
	}
	ref = ref || "HEAD";
	return { kind, host, project, owner: parts.slice(0, -1).join("/"), repo: parts[parts.length - 1], ref, path: clean_path(path || "", ref) };
}

function segs(pathname) {
	return pathname.split("/").filter(Boolean).map(s => {
		try {
			return decodeURIComponent(s);
		} catch (e) {
			return s;
		}
	});
}

// first segment of a ref, rest of the path (a ref with slashes can't be told apart in a link; use the repository's default or a tag without slashes)
const split_ref = rest => [rest[0] || "HEAD", rest.slice(1).join("/")];

function parse(text) {
	let t = String(text || "").trim().replace(/[?#].*$/, "").replace(/\/+$/, "");
	if (!t) {
		fail("Escribe usuario/repositorio o el enlace al repositorio o al archivo");
	}
	// a folder of this site laid out as a repository
	const loc = /^local:(.+)$/i.exec(t);
	if (loc) {
		let u;
		try {
			u = new URL(loc[1].replace(/^\/{2,}/, "/") + "/", document.baseURI);
		} catch (e) {
			fail("Ruta local no válida");
		}
		if (u.origin !== location.origin || u.pathname.split("/").includes("..")) {
			fail("Una ruta local debe ser de esta misma web");
		}
		return { kind: "local", host: u.host, project: u.pathname, owner: "local", repo: "local", ref: "HEAD", path: "", url: u.origin + u.pathname };
	}
	let force = null;
	const pre = /^(github|gitlab|gitea|forgejo|codeberg):(?!\/\/)/i.exec(t);
	if (pre) {
		force = pre[1].toLowerCase();
		force = force === "forgejo" || force === "codeberg" ? "gitea" : force;
		t = t.slice(pre[0].length).replace(/^\/+/, "");
	}
	if (!/^https?:\/\//i.test(t)) {
		// "usuario/repo" is GitHub; "servidor.tld/..." is a link without its scheme
		if (!force && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(t) && !/^[^/]+\.[a-z]{2,}\//i.test(t)) {
			return make("github", "github.com", t.replace(/\.git$/, ""), "HEAD", "");
		}
		if (force === "github" && !t.includes(".")) {
			return make("github", "github.com", t.replace(/\.git$/, ""), "HEAD", "");
		}
		t = "https://" + t;
	}
	if (/^http:\/\//i.test(t)) {
		fail("Solo se admiten enlaces https");
	}
	let u;
	try {
		u = new URL(t);
	} catch (e) {
		fail("Enlace no válido");
	}
	const host = host_ok(u.hostname);
	const s = segs(u.pathname);
	const kind = force || KNOWN[host] || null;

	if (host === "raw.githubusercontent.com") {
		if (s.length < 4) {
			fail("Enlace raw de GitHub incompleto");
		}
		return make("github", "github.com", s[0] + "/" + s[1].replace(/\.git$/, ""), s[2], s.slice(3).join("/"));
	}
	if (kind === "github") {
		const [o, r, mode, ...rest] = s;
		if (!o || !r) {
			fail("Escribe usuario/repositorio o el enlace al repositorio o al archivo");
		}
		const project = o + "/" + r.replace(/\.git$/, "");
		if ((mode === "blob" || mode === "raw") && rest.length > 1) {
			const [ref, path] = split_ref(rest);
			return make("github", "github.com", project, ref, path);
		}
		if (mode === "tree" && rest.length) {
			return make("github", "github.com", project, rest[0], "");
		}
		if (s.length !== 2) {
			fail("Escribe usuario/repositorio o el enlace al repositorio o al archivo");
		}
		return make("github", "github.com", project, "HEAD", "");
	}
	// GitLab: .../proyecto/-/blob/rama/ruta (older links have no "-")
	const dash = s.indexOf("-");
	const old = s.findIndex((x, i) => i >= 2 && (x === "blob" || x === "tree" || x === "raw") && s[i + 1] !== undefined);
	if (kind === "gitlab" || (!kind && dash > 0)) {
		const at = dash > 0 ? dash : old;
		const project = (at > 0 ? s.slice(0, at) : s).join("/").replace(/\.git$/, "");
		if (at > 0) {
			const [mode, ...rest] = s.slice(at + (dash > 0 ? 1 : 0));
			if ((mode === "blob" || mode === "raw") && rest.length > 1) {
				const [ref, path] = split_ref(rest);
				return make("gitlab", host, project, ref, path);
			}
			if (mode === "tree" && rest.length) {
				return make("gitlab", host, project, rest[0], "");
			}
		}
		return make("gitlab", host, project, "HEAD", "");
	}
	// Gitea / Forgejo (Codeberg): .../usuario/repo/src/branch/rama/ruta  (also tag and commit; raw/ is the same)
	const gi = s.findIndex((x, i) => i >= 2 && (x === "src" || x === "raw") && ["branch", "tag", "commit"].includes(s[i + 1]));
	if (kind === "gitea" || (!kind && gi > 0)) {
		if (s.length < 2) {
			fail("Escribe usuario/repositorio");
		}
		const project = s[0] + "/" + s[1].replace(/\.git$/, "");
		if (gi > 0 && s.length > gi + 2) {
			const [ref, path] = split_ref(s.slice(gi + 2));
			return make("gitea", host, project, ref, path);
		}
		if (s.length !== 2) {
			fail("Escribe usuario/repositorio o el enlace al archivo (…/src/branch/rama/ruta)");
		}
		return make("gitea", host, project, "HEAD", "");
	}
	// anything else: a direct link to a file
	const last = s[s.length - 1] || "";
	if (!ELF.test(last) && !JSON_FILE.test(last)) {
		fail("No reconozco ese servidor. Para uno propio escribe gitlab:servidor/grupo/repo o gitea:servidor/usuario/repo; o pega el enlace directo al .axf");
	}
	return { kind: "url", host, project: host, owner: host, repo: host, ref: "HEAD", path: last, url: u.origin + u.pathname };
}

// ---- requests ----

const nice = g => (g.kind === "github" ? g.project : g.kind === "url" ? g.host : g.kind === "local" ? "esta web" : g.host + "/" + g.project);

async function get(g, url, what, init) {
	let r;
	try {
		r = await fetch(url, Object.assign({ cache: "no-store" }, init || {}));
	} catch (e) {
		fail("No se pudo conectar con " + g.host + " (sin red, o el servidor no permite leer archivos desde otras webs). " +
			"Prueba con el enlace directo o sube el archivo desde tu ordenador");
	}
	if (r.status === 404) {
		fail("No se encuentra " + what + " en " + nice(g) + " (¿está subido? ¿el repositorio es público?)");
	}
	if (r.status === 401 || r.status === 403 || r.status === 429) {
		fail(PRETTY[g.kind] + " (" + g.host + ") no deja leer " + what + ": el repositorio es privado o limita las consultas desde esta red. Espera unos minutos o usa el enlace directo");
	}
	if (!r.ok) {
		fail(g.host + " respondió HTTP " + r.status);
	}
	return r;
}

// the default branch, for providers whose API wants a real ref
async function resolve(g) {
	if (g.ref !== "HEAD" || g.kind === "github" || g.kind === "url" || g.kind === "local") {
		return g;
	}
	const url = g.kind === "gitlab" ?
		"https://" + g.host + "/api/v4/projects/" + encodeURIComponent(g.project) :
		"https://" + g.host + "/api/v1/repos/" + enc(g.project);
	const j = await (await get(g, url, "el repositorio")).json();
	return Object.assign({}, g, { ref: j.default_branch || "main" });
}

function file_url(g, path) {
	if (g.kind === "github") {
		return "https://raw.githubusercontent.com/" + enc(g.project) + "/" + enc(g.ref) + "/" + enc(path);
	}
	if (g.kind === "gitlab") {
		return "https://" + g.host + "/api/v4/projects/" + encodeURIComponent(g.project) + "/repository/files/" + encodeURIComponent(path) + "/raw?ref=" + encodeURIComponent(g.ref);
	}
	if (g.kind === "gitea") {
		return "https://" + g.host + "/api/v1/repos/" + enc(g.project) + "/raw/" + enc(path) + "?ref=" + encodeURIComponent(g.ref);
	}
	// a local folder: the path from its root
	if (g.kind === "local") {
		return new URL(enc(path), g.url).href;
	}
	// direct link: the file itself, or a neighbour of it
	return path === g.path ? g.url : new URL(enc(path), g.url).href;
}

async function bytes(g, path, max) {
	g = await resolve(g);
	const r = await get(g, file_url(g, path), path);
	const buf = await r.arrayBuffer();
	if (buf.byteLength > max) {
		fail(path + " es demasiado grande");
	}
	return buf;
}

async function text(g, path, max) {
	g = await resolve(g);
	const r = await get(g, file_url(g, path), path);
	const t = await r.text();
	if (t.length > max) {
		fail(path + " es demasiado grande");
	}
	return t;
}

// .axf / .elf files of the repository, proj.axf and the shortest paths first
async function tree(g, max_bytes) {
	g = await resolve(g);
	let list = [];
	let truncated = false;
	if (g.kind === "github") {
		const r = await get(g, "https://api.github.com/repos/" + enc(g.project) + "/git/trees/" + enc(g.ref) + "?recursive=1", "el repositorio", { headers: { Accept: "application/vnd.github+json" } });
		const j = await r.json();
		truncated = !!j.truncated;
		list = (j.tree || []).filter(f => f.type === "blob").map(f => ({ path: f.path, size: f.size || 0 }));
	} else if (g.kind === "gitlab") {
		for (let page = 1; page <= 40; page++) {
			const r = await get(g, "https://" + g.host + "/api/v4/projects/" + encodeURIComponent(g.project) + "/repository/tree?recursive=true&per_page=100&page=" + page + "&ref=" + encodeURIComponent(g.ref), "el repositorio");
			const j = await r.json();
			list.push(...j.filter(f => f.type === "blob").map(f => ({ path: f.path, size: 0 })));
			if (j.length < 100) {
				break;
			}
			truncated = page === 40;
		}
	} else if (g.kind === "gitea") {
		for (let page = 1; page <= 40; page++) {
			const r = await get(g, "https://" + g.host + "/api/v1/repos/" + enc(g.project) + "/git/trees/" + encodeURIComponent(g.ref) + "?recursive=true&per_page=1000&page=" + page, "el repositorio");
			const j = await r.json();
			const got = (j.tree || []).filter(f => f.type === "blob" || f.type === "file").map(f => ({ path: f.path, size: f.size || 0 }));
			list.push(...got);
			const total = j.total_count || 0;
			if (!(j.tree || []).length || (total && page * (j.tree || []).length >= total && !j.truncated)) {
				break;
			}
			if (!j.truncated && !total) {
				break;
			}
			truncated = page === 40;
		}
	} else {
		fail("Con un enlace directo no se puede buscar: pega el enlace al .axf o al manifest");
	}
	const files = list.filter(f => ELF.test(f.path) && (!f.size || f.size <= max_bytes)).map(f => f.path);
	// proj.axf, then the other ELF files, then HEX, and the raw binaries (which may be anything) last
	const rank = p => (/(^|\/)proj\.axf$/i.test(p) ? 0 : /\.(axf|elf)$/i.test(p) ? 1 : /\.(hex|ihx)$/i.test(p) ? 2 : 3);
	files.sort((a, b) => rank(a) - rank(b) || a.length - b.length || a.localeCompare(b));
	return { files, truncated };
}

// text that parse() takes back: for "firmware_repo" in a manifest
function spec(g) {
	if (g.kind === "url") {
		return g.url;
	}
	if (g.kind === "local") {
		return "local:" + g.project;
	}
	if (KNOWN[g.host] === g.kind) {
		return "https://" + g.host + "/" + g.project;
	}
	return g.kind + ":" + g.host + "/" + g.project;
}

const same = (a, b) => !!a && !!b && a.kind === b.kind && a.host === b.host && a.project === b.project && (a.ref || "HEAD") === (b.ref || "HEAD");

// short name for messages
const label = g => (g.kind === "url" ? g.url : nice(g));



// ---- the index of a repository of demos: Manifest.json with "format": "aetel-emu-index" ----
//
// { format, version: 1, name, description, default: "<demo id>",
//   demos: [{ id, name, description, tags: [...], targets: { "<mcu>": { manifest: "ruta.emu.json", firmware: ["a.axf", { path: "b.hex", name: "…" }] } } }] }
//
// index_check(j) -> { index, errors }: the same index with what it has of valid (paths inside the repository,
// firmware as { path, name }) and what is wrong with the rest.

const INDEX_FORMAT = "aetel-emu-index";
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const MCU_RE = /^[a-z0-9]{3,32}$/;
const REL = p => typeof p === "string" && p.length > 0 && p.length <= 200 && !p.startsWith("/") && !p.split("/").includes("..") && !/[\\\0:?#]/.test(p);
const str = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").slice(0, max) : "");

function index_check(j) {
	const errors = [];
	const err = m => errors.push(m);
	if (!j || typeof j !== "object" || j.format !== INDEX_FORMAT) {
		return { index: null, errors: ['falta "format": "' + INDEX_FORMAT + '"'] };
	}
	if (j.version !== 1) {
		err('"version" debe ser 1');
	}
	const demos = [];
	if (!Array.isArray(j.demos) || !j.demos.length) {
		err('"demos" debe ser una lista con alguna demo');
	}
	const seen = new Set();
	for (const [i, d] of (Array.isArray(j.demos) ? j.demos : []).slice(0, 64).entries()) {
		const at = "demos[" + i + "]";
		if (!d || typeof d !== "object" || !ID_RE.test(String(d.id || "")) || seen.has(d.id)) {
			err(at + ': "id" no válido o repetido');
			continue;
		}
		seen.add(d.id);
		const targets = {};
		for (const [mcu, t] of Object.entries(d.targets && typeof d.targets === "object" ? d.targets : {}).slice(0, 8)) {
			if (!MCU_RE.test(mcu) || !t || !REL(t.manifest) || !/\.json$/i.test(t.manifest)) {
				err(at + ".targets." + mcu + ': "manifest" debe ser una ruta relativa a un .json');
				continue;
			}
			const firmware = [];
			for (const f of (Array.isArray(t.firmware) ? t.firmware : []).slice(0, 8)) {
				const path = typeof f === "string" ? f : f && f.path;
				if (!REL(path) || !ELF.test(path)) {
					err(at + ".targets." + mcu + ": firmware no válido (" + str(path, 60) + ")");
					continue;
				}
				firmware.push({ path, name: str(f && f.name, 60) || path.replace(/^.*\//, "") });
			}
			targets[mcu] = { manifest: t.manifest, firmware, notes: str(t.notes, 200) };
		}
		if (!Object.keys(targets).length) {
			err(at + ": ninguna placa con configuración");
			continue;
		}
		const tags = Array.isArray(d.tags) ? d.tags.map(x => str(x, 24)).filter(Boolean).slice(0, 8) : [];
		demos.push({ id: d.id, name: str(d.name, 80) || d.id, description: str(d.description, 400), tags, targets });
	}
	if (j.default !== undefined && !seen.has(j.default)) {
		err('"default" no es el id de ninguna demo');
	}
	if (!demos.length) {
		return { index: null, errors };
	}
	const groups = [];
	for (const [i, gr] of (Array.isArray(j.groups) ? j.groups : []).slice(0, 16).entries()) {
		const members = gr && Array.isArray(gr.members) ? gr.members.filter(id => demos.some(d => d.id === id)) : [];
		const module = gr && gr.link && gr.link.module;
		const own = typeof module === "string" && REL(module) && /\.m?js$/i.test(module);
		const preset = own ? "custom" : gr && gr.link && gr.link.preset || "uart-cross";
		if (!gr || members.length < 2 || members.length > 8 || members.length !== gr.members.length || !(own ? ["custom"] : ["uart-cross", "uart-null", "bt-serial", "spi-master-slave", "i2c-master-slave", "esp32c6-at"]).includes(preset)) {
			err("groups[" + i + "]: hacen falta de 2 a 8 demos existentes en \"members\" y un enlace conocido");
			continue;
		}
		groups.push({ id: str(gr.id, 40), name: str(gr.name, 80) || str(gr.id, 40), members, link: { preset, module: own ? module : undefined, options: { ...(gr.link && gr.link.options) } } });
	}
	return { index: { name: str(j.name, 80), description: str(j.description, 400), default: seen.has(j.default) ? j.default : demos[0].id, demos, groups }, errors };
}

// The demo for `mcu` to start with: the index's default if it has a configuration for that chip, else the first that
// does. { demo, target, firmware } (firmware: the first one it lists, or null) or null.
function index_pick(index, mcu) {
	const has = d => d.targets[mcu];
	const demo = (index.demos.find(d => d.id === index.default && has(d))) || index.demos.find(has);
	if (!demo) {
		return null;
	}
	const target = demo.targets[mcu];
	return { demo, target, firmware: target.firmware[0] || null };
}

window.EmuRepo = {
	index_check,
	index_pick,
	INDEX_FORMAT, parse, resolve, bytes, text, tree, spec, same, label, ELF, JSON_FILE, PRETTY };
})();
