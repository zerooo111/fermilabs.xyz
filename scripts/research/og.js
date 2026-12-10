// Share image (1200x630 PNG) for each article, in the style of public/og.jpg.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import satori from "satori";
import { TOPICS, formatDate } from "./content.js";

const require = createRequire(import.meta.url);
const file = (spec) => readFileSync(require.resolve(spec));

let ready;
function setup(root) {
	ready ??= initWasm(file("@resvg/resvg-wasm/index_bg.wasm")).then(() => ({
		fonts: [
			{ name: "Newsreader", weight: 300, style: "normal", data: file("@fontsource/newsreader/files/newsreader-latin-300-normal.woff") },
			{ name: "Hanken Grotesk", weight: 400, style: "normal", data: file("@fontsource/hanken-grotesk/files/hanken-grotesk-latin-400-normal.woff") },
		],
		logo: `data:image/png;base64,${readFileSync(join(root, "public/logo-48.png")).toString("base64")}`,
		sphere: `data:image/png;base64,${readFileSync(join(root, "scripts/research/assets/og-sphere.png")).toString("base64")}`,
	}));
	return ready;
}

const h = (type, style, ...children) => ({
	type,
	props: { style: { display: "flex", ...style }, children: children.flat().filter((c) => c !== null && c !== false) },
});

export async function ogImage(a, root) {
	const { fonts, logo, sphere } = await setup(root);
	const size = a.title.length > 70 ? 60 : a.title.length > 40 ? 72 : 84;
	const topic = TOPICS.find((t) => t.id === a.topics[0])?.name ?? "Research";

	const tree = h(
		"div",
		{ width: 1200, height: 630, flexDirection: "column", backgroundColor: "#0f2f1e", color: "#f8f7e7", fontFamily: "Hanken Grotesk", position: "relative" },
		{ type: "img", props: { src: sphere, width: 600, height: 300, style: { position: "absolute", right: 0, bottom: 0 } } },
		h(
			"div",
			{ height: 56, alignItems: "center", gap: 14, paddingLeft: 44, borderBottom: "1px solid rgba(248,247,231,0.12)" },
			{ type: "img", props: { src: logo, width: 22, height: 22 } },
			h("span", { fontFamily: "Newsreader", fontSize: 21 }, "Fermi Labs"),
			h("span", { fontSize: 18, color: "rgba(248,247,231,0.45)", marginLeft: 8 }, "/  Research"),
		),
		h(
			"div",
			{ flex: 1, flexDirection: "column", justifyContent: "flex-start", padding: "88px 44px 0" },
			h(
				"div",
				{ fontFamily: "Newsreader", fontWeight: 300, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.025em", maxWidth: 1040 },
				a.title,
			),
		),
		h(
			"div",
			{ alignItems: "center", gap: 14, padding: "0 44px 52px", fontSize: 21 },
			h("span", { color: "#fde68a" }, "fermilabs.xyz"),
			h("span", { color: "rgba(248,247,231,0.35)" }, "/"),
			h("span", { color: "rgba(248,247,231,0.7)" }, `${topic}  ·  ${formatDate(a.date)}`),
		),
	);

	const svg = await satori(tree, { width: 1200, height: 630, fonts });
	return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}
