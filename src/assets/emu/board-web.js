// The firmware's TCP servers (the MDK HTTP server, port 80, or any other port)
// in an iframe of the emulator page. board-sw.js serves BASE + "board/<port>/"
// by passing each request here; board_http sends it to that port of the board
// over the page's virtual network (net-ui.js gives it a connector: an object
// with connect(port) -> connection, e.g. a NetStack or v86's "fetch" adapter)
// and the response comes back. The port is the first path segment, so pages of
// different ports never share a path and nothing outside BASE + "board/" is
// touched.
//
// The board's pages ask for files from the server's root (/style.css,
// '/rt_st.cgx'): their addresses are moved under BASE + "board/<port>/" in the
// HTML and CSS, and a script put in each page does the same for what its
// scripts fetch, and gives them a WebSocket that goes to the board's port
// through this page (set_ws_opener).
(function () {
"use strict";

const ATTEMPTS = 3;
const CONNECT_TIMEOUT = 8000;
const IDLE_TIMEOUT = 30000;
// v86's TCP stack doesn't retransmit and the board's receive ring is small
const MAX_CONNECTIONS = 2;
const FORWARD = new Set(["accept", "accept-language", "authorization", "content-type", "x-requested-with"]);
const DROP = new Set(["connection", "content-length", "keep-alive", "set-cookie", "transfer-encoding"]);
const STATIC = /\.(css|js|gif|png|ico)$/i;

let base_prefix = "";
let ws_opener = null;
let adapter = null;
let connections = 0;
const waiting = [];
const cache = new Map();
const ws_sockets = new Map();
const MAX_WS_PER_PAGE = 8;
let registration = null;
// si las páginas abiertas en una pestaña propia pueden ejecutar scripts (el service worker las aísla con CSP sandbox)
let tab_scripts = false;
let claim = () => {};

function concat(chunks) {
	const out = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
	let offset = 0;
	for (const c of chunks) {
		out.set(c, offset);
		offset += c.length;
	}
	return out;
}

function decode_chunked(data) {
	const chunks = [];
	let i = 0;
	for (;;) {
		const eol = data.indexOf(13, i);
		if (eol < 0) {
			break;
		}
		const size = parseInt(new TextDecoder().decode(data.subarray(i, eol)), 16);
		if (!(size > 0)) {
			break;
		}
		chunks.push(data.subarray(eol + 2, eol + 2 + size));
		i = eol + 2 + size + 2;
	}
	return concat(chunks);
}

function shim(prefix, port) {
	const ws = "var W=function(u,p){var l=new URL(u,location.href);if(l.protocol!==\"ws:\"&&l.protocol!==\"wss:\"&&l.protocol!==\"http:\"&&l.protocol!==\"https:\"){throw new SyntaxError(\"bad URL\")}" +
		"var s=this,id=Math.random().toString(36).slice(2),h={};s.url=l.href;s.readyState=0;s.binaryType=\"blob\";s.protocol=\"\";s.extensions=\"\";s.bufferedAmount=0;" +
		"s.onopen=s.onmessage=s.onclose=s.onerror=null;" +
		"s.addEventListener=function(n,f){(h[n]=h[n]||[]).push(f)};s.removeEventListener=function(n,f){h[n]=(h[n]||[]).filter(function(x){return x!==f})};" +
		"function fire(n,e){e.type=n;e.target=s;var f=s[\"on\"+n];if(f){f.call(s,e)}(h[n]||[]).forEach(function(x){x.call(s,e)})}" +
		"window.addEventListener(\"message\",function m(e){var d=e.data;if(e.source!==parent||!d||d.type!==\"board-ws-event\"||d.id!==id){return}" +
		"if(d.ev===\"open\"){s.readyState=1;s.protocol=d.protocol||\"\";fire(\"open\",{})}" +
		"else if(d.ev===\"message\"){fire(\"message\",{data:d.data})}" +
		"else if(d.ev===\"error\"){fire(\"error\",{})}" +
		"else if(d.ev===\"close\"){s.readyState=3;window.removeEventListener(\"message\",m);fire(\"close\",{code:d.code,reason:d.reason||\"\",wasClean:d.code===1000})}});" +
		"s.send=function(x){if(s.readyState!==1){throw new Error(\"InvalidStateError\")}parent.postMessage({type:\"board-ws\",op:\"send\",id:id,data:x},location.origin)};" +
		"s.close=function(c){if(s.readyState<2){s.readyState=2;parent.postMessage({type:\"board-ws\",op:\"close\",id:id,code:c},location.origin)}};" +
		"parent.postMessage({type:\"board-ws\",op:\"open\",id:id,port:PORT,path:l.pathname+l.search,protocols:p===undefined?[]:[].concat(p)},location.origin)};" +
		"W.CONNECTING=0;W.OPEN=1;W.CLOSING=2;W.CLOSED=3;window.WebSocket=W;";
	return "<script>(function(){var P=" + JSON.stringify(prefix) + ",PORT=" + port + ";" +
		"function f(u){return typeof u===\"string\"&&u.charAt(0)===\"/\"&&u.charAt(1)!==\"/\"&&u.indexOf(P+\"/\")!==0?P+u:u}" +
		"var F=window.fetch;if(F){window.fetch=function(a,b){return F.call(this,f(a),b)}}" +
		"var O=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){var a=Array.prototype.slice.call(arguments);a[1]=f(String(u));return O.apply(this,a)};" +
		ws + "})();<\/script>";
}

function rewrite_html(html, prefix, port) {
	html = html.replace(/(\b(?:href|src|action)\s*=\s*)(["']?)\/(?!\/)/gi, (m, a, q) => a + q + prefix + "/");
	html = html.replace(/url\(\s*(["']?)\/(?!\/)/gi, (m, q) => "url(" + q + prefix + "/");
	return /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, m => m + shim(prefix, port)) : html;
}

function rewrite_css(css, prefix) {
	return css.replace(/url\(\s*(["']?)\/(?!\/)/gi, (m, q) => "url(" + q + prefix + "/");
}

function parse_response(data, prefix, port) {
	let end = -1;
	for (let i = 0; i + 3 < data.length; i++) {
		if (data[i] === 13 && data[i + 1] === 10 && data[i + 2] === 13 && data[i + 3] === 10) {
			end = i;
			break;
		}
	}
	if (end < 0) {
		return { error: "La placa envió una respuesta incompleta." };
	}
	const [status_line, ...lines] = new TextDecoder().decode(data.subarray(0, end)).split("\r\n");
	const m = status_line.match(/^HTTP\/1\.[01] (\d{3}) ?(.*)$/);
	if (!m) {
		return { error: "La placa envió una respuesta no válida." };
	}
	let body = data.subarray(end + 4);
	const headers = [];
	let type = "";
	for (const line of lines) {
		const colon = line.indexOf(":");
		if (colon < 1) {
			continue;
		}
		const name = line.slice(0, colon).trim().toLowerCase();
		let value = line.slice(colon + 1).trim();
		if (name === "transfer-encoding" && value.toLowerCase() === "chunked") {
			body = decode_chunked(body);
		}
		if (name === "content-type") {
			type = value.toLowerCase();
		}
		if (name === "location") {
			value = value.replace(/^https?:\/\/[^/]*/i, "");
			if (value.startsWith("/")) {
				value = prefix + value;
			}
		}
		if (!DROP.has(name)) {
			headers.push([name, value]);
		}
	}
	if (type.startsWith("text/html")) {
		body = new TextEncoder().encode(rewrite_html(new TextDecoder().decode(body), prefix, port));
	} else if (type.startsWith("text/css")) {
		body = new TextEncoder().encode(rewrite_css(new TextDecoder().decode(body), prefix));
	}
	return { status: +m[1], status_text: m[2], headers, body: body.slice().buffer };
}

async function with_slot(f) {
	if (connections >= MAX_CONNECTIONS) {
		await new Promise(resolve => waiting.push(resolve));
	} else {
		connections++;
	}
	try {
		return await f();
	} finally {
		const next = waiting.shift();
		if (next) {
			next();
		} else {
			connections--;
		}
	}
}

// One connection to the board's port 80: { reply } or { error, sent }
function attempt(a, port, data) {
	return new Promise(resolve => {
		const chunks = [];
		let done = false;
		let sent = false;
		const conn = a.connect(port);
		let timer = setTimeout(() => fail("La placa no responde en el puerto " + port + "."), CONNECT_TIMEOUT);

		function finish(result) {
			if (done) {
				return;
			}
			done = true;
			clearTimeout(timer);
			conn.close();
			resolve(result);
		}
		function fail(error) {
			finish({ error, sent });
		}
		function complete() {
			const reply = parse_response(concat(chunks), prefix_of(port), port);
			if (reply.error) {
				fail(reply.error);
			} else {
				finish({ reply });
			}
		}
		function wait_for_data() {
			clearTimeout(timer);
			timer = setTimeout(() => fail("La placa dejó de responder."), IDLE_TIMEOUT);
		}

		conn.on("connect", () => {
			sent = true;
			wait_for_data();
			for (const d of data) {
				conn.write(d);
			}
		});
		conn.on("data", d => {
			chunks.push(d.slice());
			wait_for_data();
		});
		conn.on("shutdown", complete);
		conn.on("close", () => chunks.length ? complete() : fail("La placa rechazó la conexión."));
	});
}

function prefix_of(port) {
	return base_prefix + "/" + port;
}

// "/<base>board/<port>/rest" -> { port, path: "/rest" } or null
function split_path(pathname) {
	if (!pathname.startsWith(base_prefix + "/")) {
		return null;
	}
	const m = /^(\d{1,5})(\/.*)?$/.exec(pathname.slice(base_prefix.length + 1));
	const port = m ? Number(m[1]) : 0;
	return port >= 1 && port <= 65535 ? { port, path: m[2] || "/" } : null;
}

function board_http(request) {
	const a = adapter;
	if (!a) {
		return Promise.resolve({ error: "La placa no está en marcha." });
	}
	const q = request.path.indexOf("?");
	const target = split_path(q < 0 ? request.path : request.path.slice(0, q));
	if (!target) {
		return Promise.resolve({ error: "Dirección no válida: usa " + base_prefix + "/<puerto>/." });
	}
	const { port } = target;
	const path = target.path + (q < 0 ? "" : request.path.slice(q));
	const key = port + path;
	const cacheable = request.method === "GET" && STATIC.test(path.split("?")[0]);
	if (cacheable && cache.has(key)) {
		return Promise.resolve(cache.get(key));
	}
	// HTTP/1.0: the server closes the connection after the response
	const head = [request.method + " " + path + " HTTP/1.0", "Host: " + location.host, "Connection: close"];
	for (const [name, value] of request.headers) {
		if (FORWARD.has(name)) {
			head.push(name + ": " + value);
		}
	}
	if (request.body) {
		head.push("Content-Length: " + request.body.byteLength);
	}
	const data = [new TextEncoder().encode(head.join("\r\n") + "\r\n\r\n")];
	if (request.body) {
		data.push(new Uint8Array(request.body));
	}
	const idempotent = request.method === "GET" || request.method === "HEAD";
	return with_slot(async () => {
		for (let n = 1; ; n++) {
			const result = await attempt(a, port, data);
			if (result.reply) {
				if (cacheable && result.reply.status === 200) {
					cache.set(key, result.reply);
				}
				return result.reply;
			}
			if (a !== adapter || n === ATTEMPTS || result.sent && !idempotent) {
				return { error: result.error };
			}
			await new Promise(resolve => setTimeout(resolve, 500 * n));
		}
	});
}

// WebSockets that the pages in the iframes ask for (see shim()): one opener
// for all, set by net-ui.js; each socket belongs to the window that opened it
function ws_message(e) {
	const d = e.data;
	const source = e.source;
	if (e.origin !== location.origin || !d || d.type !== "board-ws" || !source || source === window || source.parent !== window || typeof d.id !== "string" || d.id.length > 32) {
		return;
	}
	const sockets = ws_sockets.get(source) || new Map();
	ws_sockets.set(source, sockets);
	const reply = (ev, extra) => source.postMessage({ type: "board-ws-event", id: d.id, ev, ...extra }, location.origin);
	if (d.op === "open") {
		const port = Number(d.port);
		const protocols = Array.isArray(d.protocols) ? d.protocols.filter(p => typeof p === "string" && /^[\w.-]{1,64}$/.test(p)).slice(0, 8) : [];
		if (!ws_opener || !(port >= 1 && port <= 65535) || typeof d.path !== "string" || d.path.length > 2048 || d.path.charAt(0) !== "/" ||
			sockets.has(d.id) || sockets.size >= MAX_WS_PER_PAGE) {
			reply("error");
			reply("close", { code: 1006 });
			return;
		}
		const socket = ws_opener(port, d.path, protocols);
		sockets.set(d.id, socket);
		socket.on("open", protocol => reply("open", { protocol }));
		socket.on("message", data => reply("message", { data: typeof data === "string" ? data : data.slice().buffer }));
		socket.on("error", () => reply("error"));
		socket.on("close", (code, reason) => {
			sockets.delete(d.id);
			reply("close", { code, reason });
		});
	} else if (d.op === "send" && sockets.has(d.id) && (typeof d.data === "string" || d.data instanceof ArrayBuffer)) {
		sockets.get(d.id).send(d.data);
	} else if (d.op === "close" && sockets.has(d.id)) {
		sockets.get(d.id).close(Number.isInteger(d.code) ? d.code : 1000);
	}
}

function active_worker(reg) {
	return new Promise(resolve => {
		if (reg.active) {
			return resolve(reg.active);
		}
		const worker = reg.installing || reg.waiting;
		worker.addEventListener("statechange", () => {
			if (worker.state === "activated") {
				resolve(worker);
			}
		});
	});
}

window.BoardWeb = {
	// the service worker for base + "board/<port>/" (once)
	register(base) {
		if (registration) {
			return registration;
		}
		if (!("serviceWorker" in navigator)) {
			return Promise.reject(new Error("este navegador no admite service workers"));
		}
		const scope = new URL(base + "board", document.baseURI).pathname;
		const inst = (new URLSearchParams(location.search).get("inst") || "").replace(/[^a-z0-9-]/gi, "").replace(/^[^a-z]+/i, "");
		base_prefix = scope + (inst ? "/" + inst : "");
		registration = (async () => {
			const reg = await navigator.serviceWorker.register(base + "board-sw.js", { scope: scope + "/" });
			navigator.serviceWorker.onmessage = e => {
				if (e.data && e.data.type === "v86-guest-http") {
					board_http(e.data).then(reply => e.ports[0].postMessage(reply));
				}
			};
			window.addEventListener("message", ws_message);
			claim = () => reg.active && reg.active.postMessage({ type: "v86-guest-web-owner", inst, tab_scripts });
			await active_worker(reg);
			claim();
			window.addEventListener("focus", claim);
		})();
		return registration;
	},
	// the network of the machine that is running (null: none)
	use(a) {
		adapter = a;
		cache.clear();
	},
	// who opens the WebSockets of the pages: fn(port, path, protocols) -> { on(event, fn), send, close }
	set_ws_opener(fn) {
		ws_opener = fn;
	},
	// scripts in the pages opened in their own tab (default: no)
	set_tab_scripts(on) {
		tab_scripts = !!on;
		claim();
	},
	// where the pages of a port of the board are
	url(port = 80) {
		return prefix_of(port) + "/";
	},
	// whether the board accepts connections on a port
	port_open(a, port = 80) {
		return new Promise(resolve => {
			const conn = a.connect(port);
			const timer = setTimeout(() => {
				conn.close();
				resolve(false);
			}, 4000);
			conn.on("connect", () => {
				clearTimeout(timer);
				conn.close();
				resolve(true);
			});
			conn.on("close", () => {
				clearTimeout(timer);
				resolve(false);
			});
		});
	},
};
})();
