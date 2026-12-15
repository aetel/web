// Service worker for the emulator page's own network (net-ui.js, board-web.js):
// it serves BASE + "board/<port>/..." from the board's TCP port <port>, so the
// pages of the firmware's web server can be shown in an iframe.
//
// Scope: only BASE + "board/", the smallest that covers those paths. Inside it
// only "<scope><port>/..." with a port of 1 to 65535 is answered; anything else
// (including every other path of the site) goes untouched to the network. Each
// request is passed to the emulator page (board-web.js, v86-guest-http), which
// sends it to the board over the virtual network. The emulator page that
// registered last (it does so when focused) serves the requests; as the worker's
// state is lost when the browser stops it, otherwise the focused (or any) page.

const REPLY_TIMEOUT = 300000;
// by instance ("" without ?inst=)
const owners = new Map();

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("message", event =>
{
    if(event.data && event.data.type === "v86-guest-web-owner" && event.source)
    {
        owners.set(event.data.inst || "", { id: event.source.id, tab_scripts: !!event.data.tab_scripts });
    }
});

function escape_html(text)
{
    return String(text).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
}

function error_page(status, message)
{
    return new Response(`<!doctype html><meta charset="utf-8"><title>${status}</title>` +
        `<body style="font: 14px system-ui, sans-serif; color: #ccc; background: #111">${escape_html(message)}`,
        { status, headers: { "content-type": "text/html; charset=utf-8" } });
}

async function client_url(id)
{
    const client = id && await self.clients.get(id);
    return client ? client.url : "";
}

function inst_of(url)
{
    const scope = new URL(self.registration.scope).pathname;
    const m = /^([a-z][a-z0-9-]*)\//i.exec(url.pathname.slice(scope.length));
    return m ? m[1] : "";
}

async function find_owner(inst)
{
    const scope = new URL(self.registration.scope).pathname;
    const pages = (await self.clients.matchAll({ type: "window", includeUncontrolled: true }))
        .filter(c => !new URL(c.url).pathname.startsWith(scope));
    const owner = owners.get(inst);
    // the worker forgets its owners when stopped: then the address tells
    const same = pages.filter(c => (new URL(c.url).searchParams.get("inst") || "") === inst);
    return pages.find(c => owner && c.id === owner.id) || same.find(c => c.focused) || same[0];
}

async function handle(request, client_id)
{
    const from = await client_url(client_id) || request.referrer;
    const inst = inst_of(new URL(request.url));
    const owner = await find_owner(inst);
    if(!owner)
    {
        return error_page(503, "The emulator page isn't open. Open it (or reload it) and start the web interface from there.");
    }

    const url = new URL(request.url);
    const body = request.method === "GET" || request.method === "HEAD" ? null : await request.arrayBuffer();
    const reply = await new Promise(resolve =>
    {
        const channel = new MessageChannel();
        channel.port1.onmessage = e => resolve(e.data);
        setTimeout(() => resolve({ error: "The emulator page didn't answer." }), REPLY_TIMEOUT);
        owner.postMessage({
            type: "v86-guest-http",
            method: request.method,
            path: url.pathname + url.search,
            // the page that asked (a path from the server's root goes to its
            // server): its address (gdb-wui's pages send no referrer)
            referrer: from,
            headers: [...request.headers],
            body,
        }, [channel.port2].concat(body ? [body] : []));
    });

    if(reply.error)
    {
        return error_page(502, reply.error);
    }
    const null_body = reply.status === 204 || reply.status === 205 || reply.status === 304 || request.method === "HEAD";
    try
    {
        let headers = reply.headers;
        if(request.mode === "navigate" && request.destination === "document" && !(owners.get(inst) || {}).tab_scripts)
        {
            // a page in its own tab has the site's origin (a sandboxed one would not be controlled by this worker,
            // and its style, scripts and images would not load): without the person's say-so it runs no scripts
            headers = new Headers(headers);
            headers.append("content-security-policy", "script-src 'none'; object-src 'none'; base-uri 'none'");
        }
        return new Response(null_body ? null : reply.body, {
            status: reply.status,
            statusText: reply.status_text,
            headers,
        });
    }
    catch(e)
    {
        return error_page(502, "The guest's web server sent a response the browser can't use: " + e.message);
    }
}

function is_board_path(url)
{
    const scope = new URL(self.registration.scope).pathname;
    if(url.origin !== self.location.origin || !url.pathname.startsWith(scope)) return false;
    const m = /^(?:[a-z][a-z0-9-]*\/)?(\d{1,5})(\/|$)/i.exec(url.pathname.slice(scope.length));
    return !!m && +m[1] >= 1 && +m[1] <= 65535;
}

self.addEventListener("fetch", event =>
{
    // Only "<scope><port>/..." goes to the board (its pages may load things
    // from elsewhere, and those requests are left alone)
    if(!is_board_path(new URL(event.request.url))) return;
    event.respondWith(handle(event.request, event.clientId));
});
