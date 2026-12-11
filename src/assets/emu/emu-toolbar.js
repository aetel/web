(function () {
"use strict";

// The toolbar of icons above the machine: roving focus, one shared tooltip, the Target menu and
// window.EmuToolbar.add({ id, icon, label, description, order, group, shortcut, secondary, onclick }) for tools.
// "icon" is the inside of a 24x24 stroke SVG (paths, rects). The timing and placement logic is in emu-tips.js.

const tips = window.EmuTips;
const root = document.getElementById("emu");
const bar = root && root.querySelector(".emu-actions");
if (!tips || !bar) {
	return;
}

const NS = "http://www.w3.org/2000/svg";
const GROUPS = ["target", "machine", "tools"];
const NARROW = window.matchMedia ? window.matchMedia("(max-width: 720px)") : { matches: false };
const COARSE = window.matchMedia ? window.matchMedia("(pointer: coarse)") : { matches: false };

const el = (tag, attrs, ...kids) => {
	const e = document.createElement(tag);
	for (const [k, v] of Object.entries(attrs || {})) {
		e.setAttribute(k, v);
	}
	e.append(...kids);
	return e;
};

function icon_svg(inner) {
	const s = document.createElementNS(NS, "svg");
	for (const [k, v] of Object.entries({ viewBox: "0 0 24 24", width: 20, height: 20, fill: "none", stroke: "currentColor", "stroke-width": 1.75, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false" })) {
		s.setAttribute(k, v);
	}
	s.innerHTML = inner;
	return s;
}

// ---- the one floating tooltip ----

const tip = el("div", { class: "emu-tip", role: "tooltip", id: "emu-tip", hidden: "" });
const tip_name = el("strong");
const tip_text = el("span");
const tip_key = el("kbd");
const tip_arrow = el("i", { class: "emu-tip-arrow" });
tip.append(tip_name, tip_text, tip_key, tip_arrow);
root.append(tip);

let shown_for = null;

function tip_of(btn) {
	return { name: btn.dataset.tipName || btn.getAttribute("aria-label") || "", text: btn.dataset.tipText || "", key: btn.dataset.tipKey || "" };
}

function unlink() {
	if (shown_for) {
		shown_for.removeAttribute("aria-describedby");
		shown_for = null;
	}
}

const ctl = tips.controller({
	show(id, how) {
		const btn = bar.querySelector('[data-tb="' + id + '"]');
		if (!btn || btn.hidden || !btn.isConnected) {
			return;
		}
		unlink();
		const t = tip_of(btn);
		tip_name.textContent = t.name;
		tip_text.textContent = t.text;
		tip_key.textContent = t.key;
		tip_key.hidden = !t.key;
		tip.hidden = false;
		const r = btn.getBoundingClientRect();
		const box = tip.getBoundingClientRect();
		const p = tips.place({ left: r.left, top: r.top, right: r.right, bottom: r.bottom }, { w: box.width, h: box.height }, { w: window.innerWidth, h: window.innerHeight });
		const host = root.getBoundingClientRect();
		tip.style.left = (p.left - host.left) + "px";
		tip.style.top = (p.top - host.top) + "px";
		tip.style.setProperty("--arrow", p.arrow + "px");
		tip.dataset.side = p.side;
		btn.setAttribute("aria-describedby", "emu-tip");
		shown_for = btn;
		tip.dataset.how = how;
	},
	hide() {
		tip.hidden = true;
		unlink();
	},
});

// ---- buttons ----


function roving(active) {
	const list = [...bar.querySelectorAll("[data-tb]")].filter(b => !b.hidden);
	for (const b of list) {
		b.tabIndex = b === active ? 0 : -1;
	}
}

function wire(btn) {
	const id = btn.dataset.tb;
	btn.addEventListener("pointerenter", e => {
		if (e.pointerType === "mouse" || e.pointerType === "pen") {
			ctl.enter(id);
		}
	});
	btn.addEventListener("pointerleave", e => {
		if (e.pointerType === "mouse" || e.pointerType === "pen") {
			ctl.leave();
		}
	});
	btn.addEventListener("pointerdown", e => {
		if (e.pointerType === "touch") {
			ctl.touch_start(id);
		} else {
			ctl.dismiss();
		}
	});
	const end = () => ctl.touch_end();
	btn.addEventListener("pointerup", end);
	btn.addEventListener("pointercancel", end);
	btn.addEventListener("contextmenu", e => {
		if (COARSE.matches) {
			e.preventDefault();
		}
	});
	btn.addEventListener("focus", () => {
		roving(btn);
		if (by_keyboard(btn)) {
			ctl.focus(id);
		}
	});
	btn.addEventListener("blur", () => ctl.blur());
	// the long press that showed the tooltip must not also run the action
	btn.addEventListener("click", e => {
		if (ctl.consume_click()) {
			e.preventDefault();
			e.stopImmediatePropagation();
			return;
		}
		ctl.dismiss();
	}, true);
}

// a click on a button also focuses it: the keyboard delay is only for focus-visible
function by_keyboard(btn) {
	try {
		return btn.matches(":focus-visible");
	} catch (e) {
		return true;
	}
}

function adopt(btn) {
	if (btn.dataset.tbWired) {
		return;
	}
	btn.dataset.tbWired = "1";
	wire(btn);
}

bar.addEventListener("keydown", e => {
	if (e.target.closest(".emu-tb-menu")) {
		return;
	}
	const list = [...bar.querySelectorAll("[data-tb]")].filter(b => !b.hidden);
	const i = list.indexOf(document.activeElement);
	if (i < 0) {
		return;
	}
	const n = tips.next_index(i, list.length, e.key);
	if (n >= 0) {
		e.preventDefault();
		list[n].focus();
	}
});

function dismiss_all() {
	ctl.dismiss();
}
document.addEventListener("keydown", e => {
	if (e.key === "Escape") {
		dismiss_all();
	}
});
window.addEventListener("scroll", dismiss_all, true);
window.addEventListener("resize", dismiss_all);
window.addEventListener("blur", dismiss_all);
document.addEventListener("visibilitychange", dismiss_all);

// ---- groups and the public add() ----

const group_el = {};
for (const g of GROUPS) {
	group_el[g] = bar.querySelector('[data-group="' + g + '"]');
	if (!group_el[g]) {
		group_el[g] = el("div", { class: "emu-tb-group", "data-group": g });
		bar.append(group_el[g]);
	}
}

const extra = [];

function add(o) {
	if (!o || !o.id) {
		throw new Error("EmuToolbar.add: falta id");
	}
	const old = bar.querySelector('[data-tb="' + o.id + '"]');
	if (old) {
		return old;
	}
	const btn = el("button", { type: "button", class: "emu-tb-btn", "data-tb": o.id, "aria-label": o.label, tabindex: "-1" });
	btn.dataset.tipName = o.label;
	btn.dataset.tipText = o.description || "";
	btn.dataset.tipKey = o.shortcut || "";
	btn.dataset.order = String(o.order === undefined ? 100 : o.order);
	if (o.secondary) {
		btn.dataset.secondary = "1";
	}
	btn.append(icon_svg(o.icon));
	if (o.onclick) {
		btn.addEventListener("click", o.onclick);
	}
	const host = group_el[GROUPS.includes(o.group) ? o.group : "tools"];
	const after = [...host.children].find(c => Number(c.dataset.order || 100) > Number(btn.dataset.order));
	host.insertBefore(btn, after || null);
	adopt(btn);
	extra.push(btn);
	if (!bar.querySelector('[data-tb][tabindex="0"]')) {
		btn.tabIndex = 0;
	}
	refresh_more();
	return btn;
}

function remove(id) {
	const b = bar.querySelector('[data-tb="' + id + '"]');
	if (b) {
		ctl.dismiss();
		b.remove();
		refresh_more();
	}
}

// ---- Target menu ----

const target_btn = bar.querySelector('[data-tb="target"]');
const menu = bar.querySelector(".emu-tb-menu");
let on_target = null;

function options() {
	return menu ? [...menu.querySelectorAll('[role="option"]')] : [];
}

function menu_open(open) {
	if (!menu || !target_btn) {
		return;
	}
	menu.hidden = !open;
	target_btn.setAttribute("aria-expanded", String(open));
	if (open) {
		ctl.dismiss();
		const sel = options().find(o => o.getAttribute("aria-selected") === "true") || options()[0];
		if (sel) {
			sel.focus();
		}
	}
}

function pick(opt) {
	menu_open(false);
	target_btn.focus();
	if (opt.getAttribute("aria-selected") !== "true" && on_target) {
		on_target(opt.dataset.board);
	}
}

if (target_btn && menu) {
	target_btn.addEventListener("click", () => menu_open(menu.hidden));
	target_btn.addEventListener("keydown", e => {
		if ((e.key === "ArrowDown" || e.key === "ArrowUp") && menu.hidden) {
			e.preventDefault();
			menu_open(true);
		}
	});
	menu.addEventListener("keydown", e => {
		const list = options();
		const i = list.indexOf(document.activeElement);
		if (e.key === "Escape") {
			e.preventDefault();
			e.stopPropagation();
			menu_open(false);
			target_btn.focus();
		} else if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
			e.preventDefault();
			const n = e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : (i + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
			list[n].focus();
		} else if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			if (i >= 0) {
				pick(list[i]);
			}
		} else if (e.key === "Tab") {
			menu_open(false);
		}
	});
	menu.addEventListener("click", e => {
		const o = e.target.closest('[role="option"]');
		if (o) {
			pick(o);
		}
	});
	document.addEventListener("pointerdown", e => {
		if (!menu.hidden && !menu.contains(e.target) && !target_btn.contains(e.target)) {
			menu_open(false);
		}
	});
}

// list: [{ id, name }]; the short name goes next to the chip icon
function set_targets(list, current) {
	if (!menu || !target_btn) {
		return;
	}
	for (const o of options()) {
		const found = list.find(t => t.id === o.dataset.board);
		if (found) {
			o.textContent = found.name;
		}
	}
	select_target(current, list);
}

function select_target(current, list) {
	if (!menu || !target_btn) {
		return;
	}
	const label = target_btn.querySelector(".emu-tb-label");
	for (const o of options()) {
		const on = o.dataset.board === current;
		o.setAttribute("aria-selected", String(on));
		if (on) {
			const name = (list && (list.find(t => t.id === current) || {}).name) || o.textContent;
			if (label) {
				label.textContent = tips.short_name(name);
			}
			target_btn.dataset.tipText = "Target actual: " + name + ". Cambiarlo recarga el emulador.";
			target_btn.setAttribute("aria-label", "Target: " + name);
		}
	}
}

// ---- the "⋯" menu of narrow screens ----

const more = bar.querySelector('[data-tb="more"]');
const more_menu = bar.querySelector(".emu-tb-more");

function refresh_more() {
	if (!more || !more_menu) {
		return;
	}
	const narrow = NARROW.matches;
	const hidden_ones = [];
	for (const b of bar.querySelectorAll("[data-secondary]")) {
		b.hidden = narrow;
		if (narrow) {
			hidden_ones.push(b);
		}
	}
	more.hidden = !hidden_ones.length;
	more_menu.replaceChildren(...hidden_ones.map(b => {
		const item = el("button", { type: "button", class: "emu-tb-item", role: "menuitem" }, b.dataset.tipName);
		item.addEventListener("click", () => {
			more_close();
			b.click();
		});
		return item;
	}));
	roving(bar.querySelector('[data-tb][tabindex="0"]') || bar.querySelector("[data-tb]:not([hidden])"));
}

function more_close() {
	if (more_menu) {
		more_menu.hidden = true;
		more.setAttribute("aria-expanded", "false");
	}
}

if (more && more_menu) {
	more.addEventListener("click", () => {
		const open = more_menu.hidden;
		ctl.dismiss();
		more_menu.hidden = !open;
		more.setAttribute("aria-expanded", String(open));
		if (open && more_menu.firstChild) {
			more_menu.firstChild.focus();
		}
	});
	more_menu.addEventListener("keydown", e => {
		const list = [...more_menu.children];
		const i = list.indexOf(document.activeElement);
		if (e.key === "Escape") {
			e.stopPropagation();
			more_close();
			more.focus();
		} else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			e.preventDefault();
			list[(i + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length].focus();
		}
	});
	document.addEventListener("pointerdown", e => {
		if (!more_menu.hidden && !more_menu.contains(e.target) && !more.contains(e.target)) {
			more_close();
		}
	});
	if (NARROW.addEventListener) {
		NARROW.addEventListener("change", refresh_more);
	}
}

// the machine's state shows on the buttons (a dot), nothing moves
function set_status(kind) {
	bar.dataset.status = kind || "";
}

// ---- the file button opens the picker ----

const fw_btn = bar.querySelector('[data-tb="firmware"]');
const fw_input = document.getElementById("emu-fw");
if (fw_btn && fw_input) {
	fw_btn.addEventListener("click", () => fw_input.click());
}

for (const b of bar.querySelectorAll("[data-tb]")) {
	adopt(b);
}
roving(bar.querySelector('[data-tb="target"]') || bar.querySelector("[data-tb]"));
refresh_more();

window.EmuToolbar = {
	add,
	remove,
	set_targets,
	select_target,
	set_status,
	on_target(f) {
		on_target = f;
	},
	_ctl: ctl,
};
})();
