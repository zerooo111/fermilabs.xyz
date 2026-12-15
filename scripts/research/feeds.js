// Machine-readable outputs: sitemap, RSS, llms.txt and a Markdown copy of
// each article for crawlers and AI assistants.
import { SITE, TOPICS, byTopic, pages } from "./content.js";
import { escapeHtml as esc } from "./markdown.js";

const absolute = (html) => html.replace(/(src|href)="\/(?!\/)/g, `$1="${SITE}/`);
const absoluteMd = (md) => md.replace(/\]\(\/(?!\/)/g, `](${SITE}/`);
const latest = (articles) => articles.reduce((max, a) => (a.updated > max ? a.updated : max), "");

export function sitemap(articles) {
	const urls = [
		{ loc: `${SITE}/`, lastmod: latest(articles), priority: "1.0" },
		{ loc: `${SITE}/research/`, lastmod: latest(articles), priority: "0.9" },
		...pages(articles).map((a) => ({ loc: `${SITE}${a.url}`, lastmod: a.updated, priority: "0.8" })),
		...articles
			.filter((a) => a.external && a.url.startsWith("/"))
			.map((a) => ({ loc: `${SITE}${a.url}`, lastmod: a.updated, priority: "0.6" })),
		...articles.filter((a) => a.pdf).map((a) => ({ loc: `${SITE}${a.pdf}`, lastmod: a.updated, priority: "0.6" })),
		{ loc: `${SITE}/whitepaper.pdf`, priority: "0.6" },
	];
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(
		(u) =>
			`  <url>\n    <loc>${u.loc}</loc>\n${u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : ""}    <priority>${u.priority}</priority>\n  </url>`,
	)
	.join("\n")}
</urlset>
`;
}

export function rss(articles) {
	const items = pages(articles)
		.map(
			(a) => `    <item>
      <title>${esc(a.title)}</title>
      <link>${SITE}${a.url}</link>
      <guid isPermaLink="true">${SITE}${a.url}</guid>
      <pubDate>${new Date(`${a.date}T12:00:00Z`).toUTCString()}</pubDate>
      <dc:creator>${esc(a.author.name)}</dc:creator>
${a.topics.map((t) => `      <category>${esc(TOPICS.find((x) => x.id === t)?.name ?? t)}</category>`).join("\n")}
      <description>${esc(a.description)}</description>
      <content:encoded><![CDATA[${a.summary ? `<p><strong>In short:</strong> ${esc(a.summary)}</p>` : ""}${absolute(a.html).replaceAll("]]>", "]]]]><![CDATA[>")}]]></content:encoded>
    </item>`,
		)
		.join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Fermi Labs Research</title>
    <link>${SITE}/research/</link>
    <atom:link href="${SITE}/research/feed.xml" rel="self" type="application/rss+xml" />
    <description>Research from Fermi Labs on market microstructure, verifiable sequencing, market making and Fermi Trade.</description>
    <language>en</language>
    <lastBuildDate>${new Date(`${latest(articles)}T12:00:00Z`).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

/** Markdown copy of an article, served at /research/<slug>.md. */
export function articleMarkdown(a) {
	return `# ${a.title}

${a.subtitle ? `${a.subtitle}\n\n` : ""}By ${a.author.name}, Fermi Labs. Published ${a.date}${a.updated !== a.date ? `, updated ${a.updated}` : ""}.
Source: ${SITE}${a.url}

${a.summary ? `> **In short:** ${a.summary}\n\n` : ""}${absoluteMd(a.markdown)}
`;
}

const ABOUT = `Fermi Labs builds high performance distributed systems for onchain trading. Its products are Fermi Trade (https://fermi.trade), a fully onchain perpetuals exchange on Solana with first-in, first-out (FIFO) order sequencing, and Continuum, a blockchain with verifiable FIFO transaction ordering (Proof of Sequence).`;

export function llmsTxt(articles) {
	const sections = TOPICS.map((t) => {
		const items = byTopic(pages(articles), t.id);
		if (!items.length) return "";
		return `## ${t.name}\n\n${items
			.map((a) => `- [${a.title}](${SITE}/research/${a.slug}.md): ${a.description}`)
			.join("\n")}\n`;
	}).filter(Boolean);
	return `# Fermi Labs

> ${ABOUT}

Every article is also available as Markdown at the linked .md URL; the HTML page is the same path without .md, ending in a slash. ${SITE}/llms-full.txt has all articles in one file.

${sections.join("\n")}
## Other

- [Research index](${SITE}/research/): all articles by topic
- [Whitepaper](${SITE}/whitepaper.pdf): Continuum and Proof of Sequence
- [Fermi Trade](https://fermi.trade): the exchange
- [RSS feed](${SITE}/research/feed.xml)
`;
}

export function llmsFullTxt(articles) {
	return `# Fermi Labs research\n\n> ${ABOUT}\n\n${pages(articles)
		.map((a) => articleMarkdown(a).replace(/^# /, "## ").replace(/^(#{2,5}) /gm, (m, h, i) => (i === 0 ? m : `#${h} `)))
		.join("\n---\n\n")}`;
}
