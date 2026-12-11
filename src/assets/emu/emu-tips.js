(function () {
"use strict";

// Pure logic of the toolbar (no DOM, so Node can test it): the tooltip timers, where the tooltip goes,
// and which button gets the focus with the arrow keys. Timers are injected so tests can use a fake clock.

const DELAY_MS = 1200;
const TOOLTIP_DELAY_MS = DELAY_MS;
const KEY_DELAY_MS = 500;
const TOUCH_DELAY_MS = 600;
const TOUCH_HIDE_MS = 2000;
const GRACE_MS = 400;

// show(id, how) / hide() are the only side effects. "how" is "hover", "key" or "touch".
function controller(o) {
	const set = o.set_timeout || ((f, ms) => setTimeout(f, ms));
	const clear = o.clear_timeout || (h => clearTimeout(h));
	const delay = o.delay === undefined ? TOOLTIP_DELAY_MS : o.delay;
	const key_delay = o.key_delay === undefined ? KEY_DELAY_MS : o.key_delay;
	const touch_delay = o.touch_delay === undefined ? TOUCH_DELAY_MS : o.touch_delay;
	const touch_hide = o.touch_hide === undefined ? TOUCH_HIDE_MS : o.touch_hide;
	const grace = o.grace === undefined ? GRACE_MS : o.grace;
	let pending = null;
	let grace_timer = null;
	let hide_timer = null;
	let open = null;
	let warm = false;
	let swallow = false;

	const cancel = () => {
		if (pending !== null) {
			clear(pending);
			pending = null;
		}
	};
	const cool = () => {
		if (grace_timer !== null) {
			clear(grace_timer);
			grace_timer = null;
		}
		if (hide_timer !== null) {
			clear(hide_timer);
			hide_timer = null;
		}
	};
	const show = (id, how) => {
		cancel();
		if (open === id) {
			return;
		}
		open = id;
		warm = how !== "touch";
		o.show(id, how);
	};
	const hide = () => {
		cancel();
		if (open !== null) {
			open = null;
			o.hide();
		}
	};
	const later = (id, ms, how) => {
		cancel();
		pending = set(() => {
			pending = null;
			show(id, how);
		}, ms);
	};

	return {
		enter(id) {
			cool();
			if (open === id) {
				return;
			}
			if (open !== null || warm) {
				show(id, "hover");
			} else {
				later(id, delay, "hover");
			}
		},
		leave() {
			cancel();
			hide();
			if (warm) {
				cool();
				grace_timer = set(() => {
					grace_timer = null;
					warm = false;
				}, grace);
			}
		},
		focus(id) {
			cool();
			later(id, key_delay, "key");
		},
		blur() {
			hide();
		},
		// click, Escape, scroll, resize, tab change: nothing stays open and the next hover waits again
		dismiss() {
			cool();
			warm = false;
			hide();
		},
		touch_start(id) {
			cool();
			swallow = false;
			cancel();
			pending = set(() => {
				pending = null;
				swallow = true;
				show(id, "touch");
			}, touch_delay);
		},
		touch_end() {
			cancel();
			if (open !== null && swallow) {
				hide_timer = set(() => {
					hide_timer = null;
					hide();
				}, touch_hide);
			}
		},
		// true once after a long press: the click that follows it must not run the action
		consume_click() {
			const s = swallow;
			swallow = false;
			return s;
		},
		current: () => open,
		is_warm: () => warm,
	};
}

// below the anchor and centred; flipped above if it does not fit; moved inside the window sideways.
// Rects are { left, top, right, bottom }; the tip is { w, h }; the view is { w, h }.
function place(anchor, tip, view, gap, margin) {
	gap = gap === undefined ? 8 : gap;
	margin = margin === undefined ? 4 : margin;
	const centre = (anchor.left + anchor.right) / 2;
	let left = centre - tip.w / 2;
	left = Math.max(margin, Math.min(left, view.w - tip.w - margin));
	let side = "bottom";
	let top = anchor.bottom + gap;
	if (top + tip.h + margin > view.h && anchor.top - gap - tip.h >= margin) {
		side = "top";
		top = anchor.top - gap - tip.h;
	}
	const arrow = Math.max(8, Math.min(tip.w - 8, centre - left));
	return { left, top, side, arrow };
}

// the button that takes the focus: ArrowLeft/Right wrap-free, Home/End the ends; -1 if the key is not ours
function next_index(cur, count, key) {
	if (!count) {
		return -1;
	}
	if (key === "ArrowRight" || key === "ArrowDown") {
		return Math.min(count - 1, cur + 1);
	}
	if (key === "ArrowLeft" || key === "ArrowUp") {
		return Math.max(0, cur - 1);
	}
	if (key === "Home") {
		return 0;
	}
	if (key === "End") {
		return count - 1;
	}
	return -1;
}

// "NUCLEO-F429ZI" -> "F429ZI": the short name next to the Target icon
function short_name(name) {
	return String(name || "").replace(/^NUCLEO-/i, "") || String(name || "");
}

window.EmuTips = { controller, place, next_index, short_name, TOOLTIP_DELAY_MS, KEY_DELAY_MS, TOUCH_DELAY_MS };
})();
