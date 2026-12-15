#!/bin/sh
# Builds esp32sim (MIT, github.com/mikroverk/esp32sim) into the site: build-esp32sim.sh <esp32sim dir> <web dir>
set -eu
# rustc overflows its default stack compiling some of the chip crates
export RUST_MIN_STACK=2147483648
SRC=$(cd "$1" && pwd)
OUT=$(cd "$2" && pwd)/src/assets/esp32sim
HERE=$(cd "$(dirname "$0")" && pwd)
grep -q esp32sim_sdio_command "$SRC/wasm/src/lib.rs" || sed "s/emu_sd::/esp_periph::sdmmc::/" "$HERE/esp32sim-sdio.rs" >> "$SRC/wasm/src/lib.rs"
(cd "$SRC" && CARGO_PROFILE_RELEASE_DEBUG=0 CARGO_PROFILE_RELEASE_STRIP=true cargo build --release --target wasm32-unknown-unknown -p esp32sim-wasm)
mkdir -p "$OUT/wasm"
cp -r "$SRC/web/." "$OUT/"
cp "$SRC/target/wasm32-unknown-unknown/release/esp32sim_wasm.wasm" "$OUT/wasm/esp32sim.wasm"
cp "$SRC/LICENSE" "$OUT/LICENSE"
