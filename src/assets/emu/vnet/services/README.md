# vnet services

In-page servers on a `NetStack` (CONTRACTS.md sections 4 and 9). Each
`start_*` returns an object with `stop()` and a `stats` object. They only use
`listen_tcp`, `listen_udp`, `connect_tcp`, `ip` of the stack. Library code never
throws out of a network callback; setup errors (missing `fs`, bad route) throw
at `start_*` / API call time only.

Common option `clock` (tests): `{ now(), set_timeout(fn, ms), clear_timeout(id) }`,
defaults to `Date.now` / `setTimeout`. Common option `log(level, message, data)`.

```js
import { start_mqtt, start_ftp, start_http, start_ntp, MemoryFs } from "./services/index.js";
```

## mqtt.js

`start_mqtt(stack, options)` -> `{ stop(), publish, subscribe_local, clients, retained_messages, stats }`

| Option | Default | Meaning |
|---|---|---|
| `port` | 1883 | |
| `authenticate(user, pass)` | allow | sync or Promise, truthy = allow. `user`/`pass` are `null` when absent. Rejected: CONNACK 4 (user given) or 5 |
| `on_event(e)` | - | `e.type`: `connect`, `disconnect`, `publish`, `subscribe`, `unsubscribe`, `will` |
| `max_clients` | 16 | extra sockets closed immediately (`stats.rejected`) |
| `max_packet` | 65536 | larger packet: connection closed (`stats.malformed`) |
| `max_inflight` / `max_queue` | 16 / 256 | QoS 1 window and offline queue per session |
| `max_retained` / `max_subscriptions` / `max_sessions` | 256 / 64 / 64 | |
| `connect_timeout_ms` | 10000 | silent socket closed |

Keep-alive: connection dropped (will published) after 1.5x the client value.

In-page API:

- `publish(topic, payload /* string|Uint8Array */, { retain = false, qos = 0 })` - throws on invalid topic.
- `subscribe_local(filter, fn(topic, payload, { qos, retain }))` -> `off()`. Retained messages are replayed synchronously with `retain: true`.
- `clients()` -> `[{ client_id, ip, port, username, keep_alive, clean, connected_at, inflight, subscriptions: [{filter, qos}] }]`
- `retained_messages()` -> `[{ topic, payload, qos }]`
- `stats`: `connections, rejected, packets_in, packets_out, published, delivered, dropped, malformed, timeouts, wills, errors, retained`.

QoS decisions (documented limits):

- Granted QoS is capped at 1 (SUBACK returns 1 for a QoS 2 request).
- Inbound QoS 2: PUBREC/PUBREL/PUBCOMP handshake, duplicates with the same id are not forwarded twice, forwarded to subscribers at QoS 1.
- QoS 1 outbound: PUBACK clears the in-flight entry. No timer based retransmission; unacked messages are resent with DUP only when a persistent session (clean=0) reconnects (the only case the spec requires).
- Persistent sessions keep subscriptions, in-flight and queued QoS 1 messages while offline. QoS 0 for offline clients is dropped.
- Same client id connecting again takes over (old connection closed, its will published).
- `$`-topics do not match filters starting with `+` or `#`.
- Only MQTT 3.1.1 (level 4); level 3 gets CONNACK 1.

## ftp.js

`start_ftp(stack, options)` -> `{ stop(), sessions(), stats }`

| Option | Default | Meaning |
|---|---|---|
| `fs` | required | `FileSystem` (below) |
| `port` | 21 | |
| `users` | null | `{ name: password }` or `Map` |
| `anonymous` | true if no `users`, else false | accepts `anonymous`/`ftp` with any password |
| `anonymous_write` | true | |
| `readonly` | false | STOR, APPE, DELE, MKD, RMD, RNTO answer 550 |
| `passive_ports` | `[49152, 49407]` | `[lo, hi]`, a listener lives only until the data connection is accepted |
| `max_clients` | 8 | |
| `max_file_size` | 4 MiB | STOR above: 552 |
| `idle_ms`, `data_timeout_ms`, `transfer_timeout_ms` | 300000, 10000, 60000 | |
| `ascii_conversion` | false | with `TYPE A`: LF<->CRLF on RETR/STOR (off: bytes untouched, like vsftpd) |

Commands: USER PASS QUIT NOOP SYST FEAT OPTS PWD CWD CDUP TYPE MODE STRU ALLO
PASV EPSV PORT EPRT LIST NLST RETR STOR APPE DELE MKD RMD RNFR RNTO SIZE MDTM
ABOR HELP (plus X-aliases). Others: 502. Notes:

- PASV advertises `stack.ip`; data connections must come from the control peer's IP. PORT/EPRT must name the control peer's IP and a port >= 1024 (anti bounce).
- Passive: `150` is sent right away, then the server waits (`data_timeout_ms`) for the data connection (`425` on timeout). Active: `connect_tcp` first, `150` after it succeeds, `425` on failure.
- `226` is sent right after the data side is closed; the stack has no "all acked" event.
- Commands are processed one at a time (pipelining is fine). ABOR is only honoured between commands.
- Everyone sees the whole tree from `/`; `users` only controls login.

`FileSystem` (sync or async methods, all paths absolute and normalised):
`list(path) -> [{ name, type: "file"|"dir", size, mtime(ms) }]`, `stat(path) -> entry | null`,
`read(path) -> Uint8Array`, `write(path, bytes)`, `remove(path)` (file or empty dir), `mkdir(path)`,
`rename(from, to)`. Errors: throw `Error` with `code` (`ENOENT`, `ENOSPC` -> 552, ...).

`new MemoryFs(initial = { "/a/b.txt": "text" | Uint8Array }, { now, max_bytes = 8 MiB })` implements it;
parent directories of `initial` are created. UI helpers: it is an ordinary object, call `write`/`remove` directly.

## http.js

`start_http(stack, options)` -> `{ stop(), set_route(key, fn), remove_route(key), set_file(path, content, type?), remove_file(path), stats }`

| Option | Default | Meaning |
|---|---|---|
| `port` | 80 | |
| `routes` | `{}` | object or Map, see below |
| `files` | `{}` | `{ "/path": string \| Uint8Array \| { body, type, headers } }`; `/dir/` serves `/dir/index.html` |
| `max_header` / `max_uri` / `max_body` | 8192 / 2048 / 1 MiB | 431 / 414 / 413 |
| `max_connections`, `keepalive_ms`, `max_requests` | 16, 15000, 100 | |
| `on_request({ method, path, status, remote, bytes })` | - | for the UI log |

Route keys: `"GET /path"` (one method), `"/path"` (any method), a trailing `*`
is a prefix (`"/api/*"`). Exact beats prefix, longest prefix wins. A HEAD
request uses the GET handler. Handler: `(req) -> { status = 200, headers, body }`
(sync or Promise; `body` string/Uint8Array/null; `null` result = 204).
`req = { method, url, path, query_string, query, version, headers (lowercase), body: Uint8Array, remote, text(), json() }`.
Handler `content-length`/`transfer-encoding` headers are ignored, `connection` is set by the server.
Handler exception: 500. Known path, wrong method: 405 with `Allow`. Request errors (400/414/431/413/501/505) close the connection.
Supports keep-alive, pipelining (responses in order), `Expect: 100-continue`, chunked request bodies (not chunked responses; every response has `Content-Length`).

## ntp.js

`start_ntp(stack, { port = 123, stratum = 2, now = Date.now })` -> `{ stop(), set_offset(ms), stats }`.
Answers client (mode 3) and symmetric active (mode 1) requests of version 1..4 with >= 48 bytes; the reply keeps the
request version, copies the client transmit time into the originate field, and fills receive and transmit time from
`now()` (+ offset). Reference id is `LOCL` at stratum 1, else the stack's IPv4. Everything else is dropped silently (`stats.dropped`).
