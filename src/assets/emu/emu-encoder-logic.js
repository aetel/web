(function () {
"use strict";

// Pure logic of the encoder module (no DOM, so Node can test it): the angle of a drag turned into notches,
// the wheel, the bounded queue of notches, and the pin levels of each animation frame.
//
// The machine only sees the pin levels between two frames, so every level change goes in its own frame
// and only one of A/B changes at a time (Gray code). Rest is A=B=1 (phase 2), as the pins start.

const CODE = [[0, 0], [1, 0], [1, 1], [0, 1]];
const REST_PHASE = 2;
const MAX_PENDING = 8;
const DEFAULTS = { steps: 4, detents: 20, bounce: false };
const STEPS = [1, 2, 4];
const DETENTS = [12, 16, 20, 24, 30];
const WHEEL_LINE_PX = 40;
const WHEEL_PAGE_PX = 800;
const WHEEL_CLICK_PX = 100;

// the saved options of a part, checked: anything odd falls back to the default
function options_of(part) {
	const p = part || {};
	return {
		steps: STEPS.includes(p.steps) ? p.steps : DEFAULTS.steps,
		detents: DETENTS.includes(p.detents) ? p.detents : DEFAULTS.detents,
		bounce: p.bounce === true,
	};
}

// only what differs from the defaults is written in the part: the format stays as it was
function store_options(part, o) {
	for (const k of Object.keys(DEFAULTS)) {
		if (o[k] === DEFAULTS[k]) {
			delete part[k];
		} else {
			part[k] = o[k];
		}
	}
}

// dragging on the ring: the angle around the centre (screen angle: clockwise grows) gives the notches crossed
function drag(detents) {
	const state = { detents, last: null, acc: 0 };
	const step = () => (2 * Math.PI) / state.detents;
	return {
		start(angle) {
			state.last = angle;
			state.acc = 0;
		},
		move(angle) {
			if (state.last === null) {
				return 0;
			}
			let d = angle - state.last;
			if (d > Math.PI) {
				d -= 2 * Math.PI;
			} else if (d < -Math.PI) {
				d += 2 * Math.PI;
			}
			state.last = angle;
			state.acc += d;
			const n = Math.trunc(state.acc / step() + (state.acc > 0 ? 1e-9 : -1e-9));
			state.acc -= n * step();
			return n;
		},
		end() {
			state.last = null;
			state.acc = 0;
		},
		set_detents(n) {
			state.detents = n;
			state.acc = 0;
		},
		active: () => state.last !== null,
	};
}

const angle_of = (dx, dy) => Math.atan2(dy, dx);

// a wheel "click" (about 100 px, or one line) is a notch; a touchpad adds up until it reaches one.
// Scrolling up turns clockwise (+1), as the wheel of a volume knob.
function wheel(acc, delta_y, mode) {
	const px = delta_y * (mode === 1 ? WHEEL_LINE_PX : mode === 2 ? WHEEL_PAGE_PX : 1);
	let a = acc + px;
	let n = 0;
	while (a <= -WHEEL_CLICK_PX) {
		n++;
		a += WHEEL_CLICK_PX;
	}
	while (a >= WHEEL_CLICK_PX) {
		n--;
		a -= WHEEL_CLICK_PX;
	}
	return { n, acc: a };
}

// the levels of one frame for a change of phase; with bounce the pin flickers first (to, from, to)
function plan_step(from, to, bounce) {
	const l = p => CODE[p].slice();
	return bounce ? [l(to), l(from), l(to)] : [l(to)];
}

function driver(options) {
	let o = { ...DEFAULTS, ...options };
	let phase = REST_PHASE;
	let levels = CODE[phase].slice();
	const notches = [];
	let frames = [];
	return {
		// false when 8 are already waiting: the rest of a fast spin is dropped
		turn(dir) {
			if (notches.length + (frames.length ? 1 : 0) >= MAX_PENDING) {
				return false;
			}
			notches.push(dir < 0 ? -1 : 1);
			return true;
		},
		// the levels to put on the pins in this frame, or null if there is nothing to do
		next() {
			if (!frames.length && notches.length) {
				const dir = notches.shift();
				for (let k = 0; k < o.steps; k++) {
					const to = (phase + dir + 4) % 4;
					frames.push(...plan_step(phase, to, o.bounce));
					phase = to;
				}
			}
			if (!frames.length) {
				return null;
			}
			levels = frames.shift();
			return levels.slice();
		},
		busy: () => frames.length > 0 || notches.length > 0,
		pending: () => notches.length + (frames.length ? 1 : 0),
		levels: () => levels.slice(),
		set(next) {
			o = { ...o, ...next };
		},
		clear() {
			notches.length = 0;
			frames = [];
		},
	};
}

window.EmuEncoder = { CODE, REST_PHASE, MAX_PENDING, DEFAULTS, STEPS, DETENTS, options_of, store_options, drag, angle_of, wheel, plan_step, driver };
})();
