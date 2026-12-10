// Reading progress on article pages: the lichen line under the header and
// the contents timeline (.tl), whose rail fills continuously between section
// nodes as you read. Positions are measured once (and again when the layout
// changes); scrolling only reads scrollY, throttled to one update per frame.
// Without JS the timeline is a plain list of links.

// Where reading happens: just under the sticky header, past the headings'
// 5rem scroll-margin, so a section jumped to from the contents is current
const READ_LINE = 96;

const clamp = (n) => Math.min(1, Math.max(0, n));

export function initReading() {
	const body = document.querySelector(".article-body");
	if (!body) return;
	const bar = document.querySelector(".read-progress");
	const headings = [...body.querySelectorAll(":scope > h2")];
	const timelines = [...document.querySelectorAll(".tl")].map((el) => ({
		el,
		track: el.querySelector(".tl-track"),
		rail: el.querySelector(".tl-rail"),
		fill: el.querySelector(".tl-fill"),
		links: [...el.querySelectorAll("a")],
		nodes: [],
		end: 0,
		current: -2,
	}));

	let tops = [];
	let start = 0;
	let end = 0;

	const measure = () => {
		const y = window.scrollY;
		tops = headings.map((h) => h.getBoundingClientRect().top + y);
		const box = body.getBoundingClientRect();
		start = box.top + y;
		end = box.bottom + y;
		// Node positions down the rail, from the first node's centre
		for (const t of timelines) {
			const first = t.links[0]?.offsetTop ?? 0;
			t.nodes = t.links.map((a) => a.offsetTop - first);
			t.end = t.rail.offsetHeight;
		}
	};

	const update = () => {
		const y = window.scrollY;
		if (bar) {
			const from = start - READ_LINE;
			const to = end - window.innerHeight;
			bar.style.transform = `scaleX(${to > from ? clamp((y - from) / (to - from)) : 1})`;
		}

		// Current section, and how far through it the read line is
		const line = y + READ_LINE;
		let current = -1;
		while (current + 1 < tops.length && tops[current + 1] <= line) current++;
		const next = tops[current + 1] ?? end;
		const through =
			current < 0 ? 0 : clamp((line - tops[current]) / (next - tops[current]));

		for (const t of timelines) {
			if (!t.end) continue;
			const from = current < 0 ? 0 : t.nodes[current];
			const to = current < 0 ? 0 : (t.nodes[current + 1] ?? t.end);
			t.fill.style.transform = `scaleY(${(from + (to - from) * through) / t.end})`;
			if (t.current === current) continue;
			t.current = current;
			for (const [i, a] of t.links.entries()) {
				a.toggleAttribute("data-read", i < current);
				if (i === current) a.setAttribute("aria-current", "location");
				else a.removeAttribute("aria-current");
			}
			keepInView(t, t.links[current]);
		}
	};

	// Scroll the margin timeline (never the page) to keep the current section
	// in view when the list is taller than the screen
	const keepInView = ({ el, track }, a) => {
		if (!a || el.scrollHeight <= el.clientHeight) return;
		const top = a.offsetTop + track.offsetTop;
		if (
			top >= el.scrollTop &&
			top + a.offsetHeight <= el.scrollTop + el.clientHeight
		)
			return;
		el.scrollTop = top - el.clientHeight / 3;
	};

	let frame = 0;
	const schedule = () => {
		if (!frame)
			frame = requestAnimationFrame(() => {
				frame = 0;
				update();
			});
	};
	const remeasure = () => {
		measure();
		schedule();
	};

	measure();
	update();
	window.addEventListener("scroll", schedule, { passive: true });
	window.addEventListener("resize", remeasure, { passive: true });
	// Images loading, fonts swapping and the folded contents opening all move things
	const resized = new ResizeObserver(remeasure);
	resized.observe(body);
	for (const t of timelines) resized.observe(t.track);

	// Picking a section from the folded contents closes it before the jump
	for (const a of document.querySelectorAll(".contents-fold a")) {
		a.addEventListener("click", () =>
			a.closest("details").removeAttribute("open"),
		);
	}
}
