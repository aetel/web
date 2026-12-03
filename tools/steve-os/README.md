# STEVE guest OS

`boot` in the 404 terminal starts a real x86 Linux (Buildroot 6.12, BusyBox) in v86, serial console on the CRT.
Without `/assets/steve/os/manifest.json` the terminal falls back to the virtual shell (`assets/steve/shell.js`).

## Files in `src/assets/steve/os/`

Taken from https://github.com/Darin755/browser-linux (GPL-3, keep `LICENSE-browser-linux.txt`):
`libv86.js`, `v86.wasm`, `seabios.bin`, `vgabios.bin`, `steve.iso` (= `src/minimal.iso`, 12 MB).
Config for the image: https://github.com/Darin755/browser-buildroot (`minimal/board`).

## Own image

Build with browser-buildroot (Buildroot 2024.02.5), add `board/.../rootfs_overlay/usr/local/bin/{scan,inject,override}`, replace `steve.iso`.
Keep serial console on ttyS0 and a prompt ending in `# ` or `$ `.

## manifest.json

- `bootstrap`: lines sent by host after first prompt (output hidden until `STEVE_READY`). Defines `inject` as shell function.
- `prompt_regex`: boot-done detector.
- `state`: optional v86 snapshot URL (fast boot).
- Other `arch` values (`riscv64`, `aarch64`) need the retrocpugeek/v86 `ports` build: set `arch`, `wasm`, `bios`, `kernel`, `rootfs`, `cmdline`.

## Guest -> host bridge

Guest prints OSC on serial:

```
printf '\033]777;steve;{"t":"inject","flag":"FLAG{...}"}\007'
printf '\033]777;steve;{"t":"goto","path":"/root_truth/"}\007'
```

Host hashes flag with SHA-256 against `steve_config.js`. No plaintext flags in JS.
Demo flag `power_daemon`: `FLAG{ST3V3_N3V3R_SL33PS}` (replace hash before launch).

## Why no iframe

browser-linux iframe embed only accepts `postMessage` in (`cmd=...`). No output channel, so CRT cannot read serial or bridge flags. Direct v86 embed used instead.

## Size

Whole `assets/steve` ~15 MB. GitHub Pages: 100 MB per file, 1 GB site.
