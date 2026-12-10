// Reading progress on article pages: the lichen line under the header and
// the contents timeline (.tl), whose rail fills continuously between section
// nodes as you read. Positions are measured once (and again when the layout
// changes); scrolling only reads scrollY, throttled to one update per frame.
// Without JS the timeline is a plain list of links.

// Where reading happens: this far under the sticky header, past the
// headings' scroll-margin, so a section jumped to from the contents is current
const READ_GAP = 40;

const clamp = (n) => Math.min(1, Math.max(0, n));

export function initReading() {
	const body = document.querySelector(".article-body");
	if (!body) return;
	const header = document.querySelector("body > header");
	const bar = document.querySelector(".read-progress");
	const section = document.querySelector(".section-bar");
	const sectionName = section?.querySelector(".section-bar-name");
	const sectionCount = section?.querySelector(".section-bar-count");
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

	let readLine = 96;
	let shown = -2;
	let tops = [];
	let start = 0;
	let end = 0;

	const measure = () => {
		const y = window.scrollY;
		readLine = (header?.getBoundingClientRect().bottom ?? 56) + READ_GAP;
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
			const from = start - readLine;
			const to = end - window.innerHeight;
			bar.style.transform = `scaleX(${to > from ? clamp((y - from) / (to - from)) : 1})`;
		}

		// Current section, and how far through it the read line is
		const line = y + readLine;
		let current = -1;
		while (current + 1 < tops.length && tops[current + 1] <= line) current++;
		const next = tops[current + 1] ?? end;
		const through =
			current < 0 ? 0 : clamp((line - tops[current]) / (next - tops[current]));

		// Section bar: the current section's name and "n of N"
		if (sectionName && shown !== current) {
			shown = current;
			const link = timelines[0].links[current];
			sectionName.textContent = link
				? link.lastElementChild.textContent
				: "Contents";
			sectionCount.textContent = link
				? `${current + 1} of ${headings.length}`
				: `${headings.length} sections`;
		}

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

	// The section bar's panel closes on a pick, Escape or a tap outside it
	if (section) {
		const close = () => section.removeAttribute("open");
		for (const a of section.querySelectorAll("a"))
			a.addEventListener("click", close);
		section.addEventListener("keydown", (event) => {
			if (event.key !== "Escape" || !section.open) return;
			close();
			section.querySelector("summary").focus();
		});
		document.addEventListener("click", (event) => {
			if (section.open && !section.contains(event.target)) close();
		});
	}
}
