const LETTERS = {
	A: ["    _    ", "   / \\   ", "  / _ \\  ", " / ___ \\ ", "/_/   \\_\\"],
	E: [" _____ ", "| ____|", "|  _|  ", "| |___ ", "|_____|"],
	T: [" _____ ", "|_   _|", "  | |  ", "  | |  ", "  |_|  "],
	L: [" _     ", "| |    ", "| |    ", "| |___ ", "|_____|"]
};

export const LOGO = [0, 1, 2, 3, 4].map((row) => [..."AETEL"].map((c) => LETTERS[c][row]).join("").trimEnd());

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function flicker(disp, base, pattern, reduced) {
	if (reduced) {
		disp.style.opacity = base;
		return;
	}
	for (const o of pattern) {
		disp.style.opacity = String(o * Number(base));
		await sleep(40 + Math.random() * 70);
	}
	disp.style.opacity = base;
}

export async function splash(screen, disp, reduced) {
	const base = disp.style.opacity || "1";
	const wait = (ms) => (reduced ? Promise.resolve() : sleep(ms));
	disp.style.opacity = "0";
	await wait(500);
	await flicker(disp, base, [1, 0, 0.3, 0, 1, 0.1, 1, 0, 0.6, 1, 0.2, 1], reduced);
	screen.clear();
	for (const row of LOGO) {
		screen.print(row, "bright");
		await wait(90);
	}
	screen.print("");
	screen.print("ERROR 404", "bright");
	await wait(250);
	screen.print("We are having technical difficulties,");
	await wait(250);
	screen.write("please hold on");
	for (let i = 0; i < 6; i++) {
		screen.write(".");
		await sleep(reduced ? 0 : 420);
	}
	await wait(300);
	await flicker(disp, base, [1, 0.1, 1, 0, 0.5, 0, 1], reduced);
	screen.write("\n");
	screen.clear();
}
