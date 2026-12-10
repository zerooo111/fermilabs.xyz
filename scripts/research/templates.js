// HTML for article pages and the generated parts of the research and landing
// pages. Markup follows research/index.html: a ruled 1280px .frame, sections
// split by rules with .reg registration marks.
import { SITE, TOPICS, byTopic, formatDate, pages } from "./content.js";
import { escapeHtml as esc } from "./markdown.js";

const topicName = (id) => TOPICS.find((t) => t.id === id)?.name ?? id;
const jsonLd = (data) =>
	`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

const FONTS =
	"https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..600&display=swap";

const NAV_LINK =
	"flex h-full items-center border-l border-rock/15 px-4 hover:bg-white/5 hover:text-amber-100 sm:px-6";

export const PUBLISHER = {
	"@type": "Organization",
	"@id": `${SITE}/#organization`,
	name: "Fermi Labs",
	url: SITE,
	logo: { "@type": "ImageObject", url: `${SITE}/logo-48.png`, width: 48, height: 48 },
	sameAs: ["https://x.com/FermiLabs", "https://fermi.trade", "https://seldonfromfermi.substack.com"],
};

const header = () => `
    <header class="sticky top-0 z-20 w-full border-b border-rock/15 bg-dark-forest/95 md:bg-dark-forest/80 md:backdrop-blur-lg">
      <nav class="frame flex h-14 items-stretch justify-between">
        <a href="/" class="flex items-center gap-2.5 pl-5 hover:text-amber-200 md:pl-10">
          <img src="/logo-48.png" alt="" width="24" height="24" class="size-6" />
          <span class="font-serif text-xl tracking-tight">Fermi Labs</span>
        </a>
        <div class="flex items-stretch text-sm text-rock/75">
          <a href="/research/" class="${NAV_LINK}" aria-current="page">Research</a>
          <a href="https://docs-v2.fermilabs.xyz" target="_blank" rel="noreferrer" class="${NAV_LINK}">Docs</a>
          <a href="/whitepaper.pdf" target="_blank" rel="noreferrer" class="${NAV_LINK} max-sm:hidden">Whitepaper</a>
          <a href="https://fermi.trade" target="_blank" rel="noreferrer" class="${NAV_LINK}">Trade</a>
        </div>
      </nav>
    </header>`;

const footer = () => `
    <footer class="w-full">
      <div class="frame reg border-t border-rock/15">
        <div class="dither-footer" aria-hidden="true"></div>
        <div class="flex flex-col gap-4 border-t border-rock/15 px-5 md:px-10 py-6 text-sm text-rock/60 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; <span id="year">2026</span> Fermi Labs</p>
          <div class="flex items-center gap-6">
            <a href="https://x.com/FermiLabs" target="_blank" rel="noreferrer" class="hover:text-amber-100">X</a>
            <a href="https://discord.gg/kNcktKSk7u" target="_blank" rel="noreferrer" class="hover:text-amber-100">Discord</a>
            <a href="/research/feed.xml" class="hover:text-amber-100">RSS</a>
            <a href="https://seldonfromfermi.substack.com" target="_blank" rel="noreferrer" class="hover:text-amber-100">Substack</a>
          </div>
        </div>
      </div>
    </footer>

    <div class="noise-overlay" aria-hidden="true"></div>`;

const ARROW_OUT =
	'<svg class="card-arrow col-start-2 row-span-2 row-start-1 size-10 shrink-0 self-center md:col-start-3 md:row-span-1 md:size-12" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" aria-hidden="true"><path d="M13 35 35 13M17 13h18v18" /></svg>';
const ARROW_IN =
	'<svg class="card-arrow col-start-2 row-span-2 row-start-1 size-10 shrink-0 self-center md:col-start-3 md:row-span-1 md:size-12" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" aria-hidden="true"><path d="M8 24h30M26 12l12 12-12 12" /></svg>';

/** One row in a research list. */
export function listItem(a) {
	const attrs = a.external ? ' target="_blank" rel="noreferrer"' : "";
	const meta = a.external ? esc(a.subtitle || "Link") : `${a.minutes} min read`;
	return `
            <li class="border-b border-rock/15">
              <a href="${esc(a.url)}"${attrs} class="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 px-5 md:px-10 py-6 hover:bg-white/[0.03] md:grid-cols-[8rem_1fr_auto] md:gap-x-8">
                <div class="col-start-1 flex gap-3 text-sm text-rock/55 md:flex-col md:gap-1 md:pt-1.5">
                  <time datetime="${a.date}">${formatDate(a.date)}</time>
                  <span>${meta}</span>
                </div>
                <div class="col-start-1 md:col-start-2 flex flex-col gap-1.5">
                  <h3 class="font-serif text-2xl tracking-[-0.01em] group-hover:text-amber-100">${esc(a.title)}</h3>
                  ${a.external ? "" : `<p class="text-rock/60">${esc(a.description)}</p>`}
                </div>
                ${a.external ? ARROW_OUT : ARROW_IN}
              </a>
            </li>`;
}

/** The right-hand column of a topic section on the research page. */
export function topicList(articles, topic) {
	const items = byTopic(articles, topic);
	if (!items.length) {
		return `
          <div class="lg:col-span-8 lg:border-l lg:border-rock/15">
            <p class="border-b border-rock/15 px-5 md:px-10 py-6 text-rock/65">
              The first article is in progress.
              <a href="https://seldonfromfermi.substack.com" target="_blank" rel="noreferrer" class="link">Subscribe on Substack</a>
              to get it when it's published.
            </p>
          </div>`;
	}
	return `
          <ul class="lg:col-span-8 lg:border-l lg:border-rock/15">${items.map(listItem).join("")}
          </ul>`;
}

/** Replaces <!-- research:... --> markers in index.html and research/index.html. */
export function fillMarkers(html, articles) {
	return html.replace(/<!--\s*research:([a-z-]+):?([a-z-]*)\s*-->/g, (marker, kind, topic) => {
		const items = topic ? byTopic(articles, topic) : articles;
		switch (kind) {
			case "list":
				return topicList(articles, topic);
			case "count":
				return items.length ? String(items.length) : "soon";
			case "count-label":
				return items.length ? `${items.length} article${items.length === 1 ? "" : "s"}` : "In progress";
			case "latest":
				return esc(
					items.length
						? `Latest: ${items[0].title}`
						: (TOPICS.find((t) => t.id === topic)?.blurb ?? ""),
				);
			case "jsonld":
				return jsonLd({
					"@context": "https://schema.org",
					"@type": "CollectionPage",
					name: "Research - Fermi Labs",
					url: `${SITE}/research/`,
					publisher: PUBLISHER,
					mainEntity: {
						"@type": "ItemList",
						itemListElement: pages(articles).map((a, i) => ({
							"@type": "ListItem",
							position: i + 1,
							url: `${SITE}${a.url}`,
							name: a.title,
						})),
					},
				});
			case "org":
				return jsonLd({
					"@context": "https://schema.org",
					"@graph": [
						PUBLISHER,
						{ "@type": "WebSite", "@id": `${SITE}/#website`, name: "Fermi Labs", url: SITE, publisher: { "@id": `${SITE}/#organization` } },
					],
				});
			default:
				throw new Error(`Unknown research marker ${marker}`);
		}
	});
}

/** A full article page. */
export function articlePage(a, articles) {
	const url = `${SITE}${a.url}`;
	const title = `${a.title} | Fermi Labs Research`;
	const og = `${SITE}/research/og/${a.slug}.png`;
	const topics = a.topics.map((id) => ({ id, name: topicName(id) }));
	const primary = topics.find((t) => t.id !== "fermi-trade") ?? topics[0];
	const related = pages(articles)
		.filter((b) => b.slug !== a.slug && b.topics.some((t) => a.topics.includes(t)))
		.slice(0, 3);
	const index = pages(articles).findIndex((b) => b.slug === a.slug);
	const newer = pages(articles)[index - 1];
	const older = pages(articles)[index + 1];

	const ld = {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "BlogPosting",
				"@id": `${url}#article`,
				headline: a.title,
				description: a.description,
				abstract: a.summary || undefined,
				url,
				mainEntityOfPage: url,
				image: { "@type": "ImageObject", url: og, width: 1200, height: 630 },
				datePublished: a.date,
				dateModified: a.updated,
				author: { "@type": "Person", name: a.author.name, url: a.author.url, sameAs: a.author.sameAs },
				publisher: PUBLISHER,
				articleSection: topics.map((t) => t.name),
				wordCount: a.words,
				inLanguage: "en",
				isPartOf: { "@type": "Blog", name: "Fermi Labs Research", url: `${SITE}/research/` },
			},
			{
				"@type": "BreadcrumbList",
				itemListElement: [
					{ "@type": "ListItem", position: 1, name: "Fermi Labs", item: `${SITE}/` },
					{ "@type": "ListItem", position: 2, name: "Research", item: `${SITE}/research/` },
					{ "@type": "ListItem", position: 3, name: a.title, item: url },
				],
			},
		],
	};

	const toc = a.toc.length
		? `
              <nav aria-label="On this page" class="flex flex-col gap-3">
                <span class="text-xs font-medium tracking-[0.14em] text-rock/50 uppercase">On this page</span>
                <ol class="toc flex flex-col gap-2 text-sm text-rock/65">${a.toc
									.map((h) => `<li><a href="#${h.id}" class="hover:text-amber-100">${esc(h.text)}</a></li>`)
									.join("")}</ol>
              </nav>`
		: "";

	const pager = [newer && ["Newer", newer], older && ["Older", older]]
		.filter(Boolean)
		.map(
			([label, b]) => `
            <a href="${b.url}" class="group flex flex-col gap-1.5 bg-dark-forest px-5 md:px-10 py-6 hover:bg-[rgb(29_86_61)]">
              <span class="text-sm text-rock/55">${label}</span>
              <span class="font-serif text-xl tracking-[-0.01em] group-hover:text-amber-100">${esc(b.title)}</span>
            </a>`,
		)
		.join("");

	return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/logo.svg" />
    <meta name="theme-color" content="#185038" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(a.description)}" />
    <meta name="author" content="${esc(a.author.name)}" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" type="text/markdown" href="${SITE}/research/${a.slug}.md" title="Markdown" />
    <link rel="alternate" type="application/rss+xml" href="${SITE}/research/feed.xml" title="Fermi Labs Research" />

    <meta property="og:type" content="article" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(a.title)}" />
    <meta property="og:description" content="${esc(a.description)}" />
    <meta property="og:image" content="${og}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(a.title)}" />
    <meta property="og:site_name" content="Fermi Labs" />
    <meta property="og:locale" content="en_US" />
    <meta property="article:published_time" content="${a.date}" />
    <meta property="article:modified_time" content="${a.updated}" />
    <meta property="article:author" content="${esc(a.author.url)}" />
${topics.map((t) => `    <meta property="article:section" content="${esc(t.name)}" />`).join("\n")}

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@FermiLabs" />
    <meta name="twitter:title" content="${esc(a.title)}" />
    <meta name="twitter:description" content="${esc(a.description)}" />
    <meta name="twitter:image" content="${og}" />
    <meta name="twitter:image:alt" content="${esc(a.title)}" />

    <link rel="apple-touch-icon" href="/logo.svg" />
    <link rel="manifest" href="/manifest.json" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="preload" as="style" href="${FONTS}" />
    <link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'" />
    <noscript><link rel="stylesheet" href="${FONTS}" /></noscript>
    ${jsonLd(ld)}
  </head>
  <body>${header()}

    <main>
      <article>
        <header class="w-full border-b border-rock/15">
          <div class="frame px-5 md:px-10 pt-8 pb-8 md:pt-12 md:pb-10">
            <nav aria-label="Breadcrumb" data-intro class="text-sm text-rock/60">
              <ol class="flex flex-wrap items-center gap-2">
                <li><a href="/research/" class="link">Research</a></li>
                ${primary ? `<li aria-hidden="true" class="text-rock/30">/</li><li><a href="/research/#${primary.id}" class="link">${esc(primary.name)}</a></li>` : ""}
              </ol>
            </nav>
            <h1 data-intro class="mt-6 max-w-5xl font-serif text-[clamp(2.25rem,5.5vw,4.5rem)] leading-[1.08] font-light tracking-[-0.03em] text-balance">${esc(a.title)}</h1>
            ${a.subtitle ? `<p data-intro class="mt-5 max-w-3xl text-lg leading-relaxed text-amber-200 md:text-xl">${esc(a.subtitle)}</p>` : ""}
            <p data-intro class="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-rock/15 pt-5 text-sm text-rock/60">
              <span>By <a href="${esc(a.author.url)}" target="_blank" rel="noreferrer author" class="link">${esc(a.author.name)}</a></span>
              <span aria-hidden="true" class="text-rock/30">/</span>
              <time datetime="${a.date}">${formatDate(a.date)}</time>
              <span aria-hidden="true" class="text-rock/30">/</span>
              <span>${a.minutes} min read</span>
            </p>
          </div>
        </header>

        <div class="w-full border-b border-rock/15">
          <div class="frame reg grid lg:grid-cols-12">
            <aside class="hidden border-r border-rock/15 px-10 py-12 lg:col-span-3 lg:block">
              <div class="sticky top-24 flex flex-col gap-8">${toc}
                <div class="flex flex-col gap-3">
                  <span class="text-xs font-medium tracking-[0.14em] text-rock/50 uppercase">Topics</span>
                  <ul class="flex flex-col gap-2 text-sm">${topics
										.map((t) => `<li><a href="/research/#${t.id}" class="link text-rock/75">${esc(t.name)}</a></li>`)
										.join("")}</ul>
                </div>
              </div>
            </aside>
            <div class="px-5 md:px-10 py-10 md:py-12 lg:col-span-9">
              ${
								a.summary
									? `<section aria-labelledby="in-short" class="blueprint mb-10 max-w-[42rem] border border-rock/15 p-5 md:p-6">
                <h2 id="in-short" class="text-xs font-medium tracking-[0.14em] text-lichen uppercase">In short</h2>
                <p class="mt-3 font-serif text-lg leading-relaxed text-rock/90 md:text-xl">${esc(a.summary)}</p>
              </section>`
									: ""
							}
              <div class="article-body">
${a.html}
              </div>
              <aside class="mt-12 flex max-w-[42rem] flex-col gap-3 border-t border-rock/15 pt-6 text-rock/70 sm:flex-row sm:items-center sm:justify-between">
                <p>Get new research from Fermi Labs by email.</p>
                <a href="https://seldonfromfermi.substack.com/subscribe" target="_blank" rel="noreferrer" class="link shrink-0 text-amber-200">Subscribe on Substack</a>
              </aside>
            </div>
          </div>
        </div>
      </article>
${
	related.length
		? `
      <section class="w-full border-b border-rock/15" aria-labelledby="related">
        <div class="frame reg grid lg:grid-cols-12">
          <div class="border-b border-rock/15 px-5 md:px-10 py-8 lg:col-span-4 lg:border-b-0">
            <h2 id="related" class="font-serif text-3xl leading-tight font-light tracking-[-0.02em]">Related research</h2>
          </div>
          <ul class="lg:col-span-8 lg:border-l lg:border-rock/15">${related.map(listItem).join("")}
          </ul>
        </div>
      </section>`
		: ""
}${
	pager
		? `
      <nav class="w-full border-b border-rock/15" aria-label="More articles">
        <div class="frame grid gap-px bg-rock/15 sm:grid-cols-2">${pager}
        </div>
      </nav>`
		: ""
}
    </main>
${footer()}

    <script type="module" src="/src/main.js"></script>
  </body>
</html>
`;
}
