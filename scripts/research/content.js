// Research articles: Markdown files in content/research, one per article.
// Frontmatter: title, subtitle, description, summary, date, updated, author,
// topics, substack, pdf (a full paper the page summarises). A file with `href` and no body (e.g. a PDF paper) is
// listed on the research page but gets no page of its own.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { renderMarkdown } from "./markdown.js";

export const SITE = "https://fermilabs.xyz";

export const TOPICS = [
	{
		id: "market-microstructure",
		name: "Market microstructure",
		blurb:
			"How orders match, queue and clear, and how to get exchange-grade market structure onchain.",
	},
	{
		id: "verifiable-sequencing",
		name: "Verifiable sequencing",
		blurb: "Provable, fair transaction ordering without trusting the sequencer.",
	},
	{
		id: "market-making",
		name: "Market making",
		blurb: "Liquidity provision and quoting on low-latency venues.",
	},
	{
		id: "rust-optimizations",
		name: "Low-level Rust optimizations",
		blurb: "Memory layout, allocation and lock-free design on the hot path.",
	},
	{
		id: "fermi-trade",
		name: "Fermi Trade",
		blurb: "Launches, listings and incentive programs on Fermi Trade.",
	},
];

export const AUTHORS = {
	Seldon: {
		name: "Seldon",
		url: "https://x.com/yettisheep4",
		sameAs: ["https://x.com/yettisheep4", "https://seldonfromfermi.substack.com"],
	},
	"Fermi Labs": { name: "Fermi Labs", url: SITE, sameAs: [] },
};

const isoDate = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));

export function loadArticles(root) {
	const dir = join(root, "content/research");
	const topicIds = new Set(TOPICS.map((t) => t.id));
	const articles = readdirSync(dir)
		.filter((f) => f.endsWith(".md"))
		.map((file) => {
			const slug = file.replace(/\.md$/, "");
			const { data, content } = matter(readFileSync(join(dir, file), "utf8"));
			for (const key of ["title", "description", "date"]) {
				if (!data[key]) throw new Error(`content/research/${file}: missing "${key}"`);
			}
			for (const topic of data.topics ?? []) {
				if (!topicIds.has(topic)) throw new Error(`content/research/${file}: unknown topic "${topic}"`);
			}
			const external = Boolean(data.href);
			const words = content.split(/\s+/).filter(Boolean).length;
			return {
				slug,
				title: data.title,
				subtitle: data.subtitle || "",
				description: data.description,
				summary: data.summary || "",
				date: isoDate(data.date),
				updated: isoDate(data.updated || data.date),
				author: AUTHORS[data.author] ?? { name: data.author, url: SITE, sameAs: [] },
				topics: data.topics ?? [],
				substack: data.substack || "",
				pdf: data.pdf || "",
				external,
				url: external ? data.href : `/research/${slug}/`,
				markdown: content.trim(),
				words,
				minutes: Math.max(1, Math.round(words / 230)),
				...(external ? {} : renderMarkdown(content, root)),
			};
		});
	return articles.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

export const pages = (articles) => articles.filter((a) => !a.external);

export const byTopic = (articles, topic) => articles.filter((a) => a.topics.includes(topic));

export const formatDate = (iso) =>
	new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
		timeZone: "UTC",
	});
