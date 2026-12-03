export function createHardware(svg, screen, onChange) {
	const hw = {
		crtOn: true,
		aux: false,
		locked: true,
		tape: false,
		freqs: [42, 88, 104, 144, 433],
		freqIndex: 1,
		gains: [25, 50, 75, 100],
		gainIndex: 2,
		keypad: ""
	};
	const q = (id) => svg.querySelector("#" + id);
	const bind = (id, fn) => {
		const el = q(id);
		if (el) {
			el.addEventListener("click", fn);
			el.addEventListener("keydown", (e) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					fn();
				}
			});
		}
	};

	hw.freq = () => hw.freqs[hw.freqIndex];
	hw.gain = () => hw.gains[hw.gainIndex];

	function telemetry() {
		screen.setText("hud-telemetry", `F:${hw.freq()}MHz G:${hw.gain()}%`);
		screen.setText("label-freq", `FREQ ${hw.freq()}`);
		screen.setText("label-gain", `GAIN ${hw.gain()}%`);
		const disp = q("terminal-display");
		if (disp && hw.crtOn) {
			disp.style.opacity = String(0.45 + (hw.gain() / 100) * 0.55);
		}
		onChange("telemetry", hw);
	}

	bind("ctrl-crt", () => {
		hw.crtOn = !hw.crtOn;
		svg.classList.toggle("crt-off", !hw.crtOn);
		q("switch-crt-thumb").setAttribute("x", hw.crtOn ? "45" : "36.5");
		q("switch-crt-thumb").setAttribute("fill", hw.crtOn ? "#c78314" : "#595244");
		q("led-power").setAttribute("fill", hw.crtOn ? "#ffb000" : "#3b2800");
	});

	bind("ctrl-aux", () => {
		hw.aux = !hw.aux;
		svg.classList.toggle("aux-active", hw.aux);
		q("switch-aux-thumb").setAttribute("x", hw.aux ? "75" : "66.5");
		q("switch-aux-thumb").setAttribute("fill", hw.aux ? "#2e8b57" : "#8f3b1e");
		screen.print(hw.aux ? "[AUX] P31 phosphor diagnostic mode." : "[AUX] P3 amber standard mode.", "dim");
	});

	bind("ctrl-lock", () => {
		hw.locked = !hw.locked;
		q("lock-key-slot").setAttribute("transform", hw.locked ? "rotate(0 97 15)" : "rotate(90 97 15)");
		screen.print(hw.locked ? "[LOCK] Hardware interlock ENGAGED." : "[LOCK] Hardware interlock RELEASED.", hw.locked ? "dim" : "bright");
		onChange("lock", hw);
	});

	bind("knob-freq", () => {
		hw.freqIndex = (hw.freqIndex + 1) % hw.freqs.length;
		q("knob-freq-needle").setAttribute("transform", `rotate(${[-110, -45, 0, 55, 115][hw.freqIndex]})`);
		telemetry();
	});

	bind("knob-gain", () => {
		hw.gainIndex = (hw.gainIndex + 1) % hw.gains.length;
		q("knob-gain-needle").setAttribute("transform", `rotate(${[-100, -35, 35, 105][hw.gainIndex]})`);
		telemetry();
	});

	function toggleTape() {
		hw.tape = !hw.tape;
		q("tape-cartridge-visual").setAttribute("opacity", hw.tape ? "1" : "0");
		q("btn-tape-label").textContent = hw.tape ? "EJECT" : "INSERT";
		q("tape-status-text").textContent = hw.tape ? "LOADED" : "NO TAPE";
		q("tape-banner-title").textContent = hw.tape ? "TAPE-04 MOUNTED" : "RESTRICTED ARCHIVE";
		q("tape-banner-sub").textContent = hw.tape ? "TYPE 'TAPE' IN CLI" : "CLEARANCE LEVEL 0";
		screen.print(hw.tape ? "[TAPE] Cartridge AETEL_BACKUP inserted." : "[TAPE] Cartridge ejected.", hw.tape ? "bright" : "dim");
		onChange("tape", hw);
	}
	bind("btn-tape-eject", toggleTape);
	bind("tape-slot-area", toggleTape);

	svg.querySelectorAll(".keypad-btn").forEach((btn) => {
		btn.addEventListener("click", () => {
			btn.classList.add("pressed");
			setTimeout(() => btn.classList.remove("pressed"), 140);
			if (hw.keypad.length >= 4) {
				hw.keypad = "";
			}
			hw.keypad += btn.getAttribute("data-key");
			const disp = q("keypad-led-display");
			disp.textContent = `[ ${hw.keypad.padEnd(4, "-")} ]`;
			if (hw.keypad.length === 4) {
				onChange("keypad", hw);
				setTimeout(() => {
					disp.textContent = "[ ---- ]";
					hw.keypad = "";
				}, 700);
			}
		});
	});

	telemetry();
	return hw;
}
