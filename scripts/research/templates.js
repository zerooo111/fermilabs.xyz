// HTML for article pages and the generated parts of the research and landing
// pages. Markup follows research/index.html: a ruled 1280px .frame, sections
// split by rules with .reg registration marks.
import { SITE, TOPICS, byTopic, formatDate, pages } from "./content.js";
import { escapeHtml as esc } from "./markdown.js";

const topicName = (id) => TOPICS.find((t) => t.id === id)?.name ?? id;
const jsonLd = (data) =>
	`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

const FONTS =
	"https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,400;0,500;0,600;1,400;1,600&family=Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..600&display=swap";

// Small uppercase label above sidebar lists
const LABEL = "text-xs font-medium tracking-[0.14em] text-rock/65 uppercase";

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

// Article pages pass progress (a lichen reading-progress line along the
// header's bottom edge) and, below 1280px, a section bar: the current
// section's name, opening to the contents timeline. src/toc.js drives both.
const header = ({ progress = false, bar = "" } = {}) => `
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
      </nav>${bar}${progress ? '\n      <div class="read-progress" aria-hidden="true"></div>' : ""}
    </header>`;

const footer = () => `
    <footer class="w-full">
      <div class="frame reg border-t border-rock/15">
        <div class="dither-footer" aria-hidden="true"></div>
        <div class="flex flex-col gap-4 border-t border-rock/15 px-5 md:px-10 py-6 text-sm text-rock/70 sm:flex-row sm:items-center sm:justify-between">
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

const EXTERNAL =
	'<svg class="ml-1.5 inline size-[0.6em] align-baseline text-rock/70" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M3 9 9 3M4.5 3H9v4.5" /></svg>';

/** One row in a research list: date and reading time, title, short description. */
export function listItem(a) {
	const attrs = a.external ? ' target="_blank" rel="noreferrer"' : "";
	const meta = a.external ? esc(a.subtitle || "Link") : `${a.minutes} min read`;
	return `
            <li class="border-b border-rock/15">
              <a href="${esc(a.url)}"${attrs} class="group grid gap-x-8 gap-y-1.5 px-5 py-5 hover:bg-white/[0.03] md:grid-cols-[7rem_1fr] md:px-10 md:py-6">
                <div class="flex gap-3 text-sm text-rock/70 md:flex-col md:gap-0.5 md:pt-1">
                  <time datetime="${a.date}">${formatDate(a.date)}</time>
                  <span>${meta}</span>
                </div>
                <div class="flex flex-col gap-1.5">
                  <h3 class="font-serif text-xl leading-snug tracking-[-0.01em] text-balance group-hover:text-amber-100 md:text-[1.375rem]">${esc(a.title)}${a.external ? EXTERNAL : ""}</h3>
                  ${a.external ? "" : `<p class="line-clamp-2 text-[0.9375rem] leading-relaxed text-rock/75">${esc(a.description)}</p>`}
                </div>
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

	// Contents as a reading timeline: sticky in the right margin on wide
	// screens, in a section bar under the header below that. Fewer than three sections
	// get only the reading-progress line under the header. src/toc.js fills
	// the rail as you read; without JS it is a plain list of links.
	const hasToc = a.toc.length >= 3;
	const timeline = () => `
                <div class="tl"><div class="tl-track">
                  <span class="tl-rail" aria-hidden="true"><span class="tl-fill"></span></span>
                  <ol>${a.toc
										.map(
											(h) =>
												`<li><a href="#${h.id}"><span class="tl-node" aria-hidden="true"></span><span>${esc(h.text)}</span></a></li>`,
										)
										.join("")}</ol>
                </div></div>`;
	const contentsAside = hasToc
		? `
          <aside class="hidden xl:order-first xl:block">
            <nav aria-label="Contents" class="tl-aside sticky top-24 flex max-h-[calc(100dvh-8rem)] flex-col gap-4">
              <span class="${LABEL}">Contents</span>${timeline()}
            </nav>
          </aside>`
		: "";
	const sectionBar = hasToc
		? `
      <details class="section-bar border-t border-rock/15 xl:hidden">
        <summary class="frame flex h-10 items-center gap-3 px-5 text-sm md:px-10">
          <span class="section-bar-name min-w-0 truncate">Contents</span>
          <span class="section-bar-count ml-auto shrink-0 text-rock/65 tabular-nums">${a.toc.length} sections</span>
          <span class="contents-icon" aria-hidden="true"></span>
        </summary>
        <nav aria-label="Contents" class="section-panel">
          <div class="frame px-5 pt-3 pb-4 md:px-10">${timeline()}
          </div>
        </nav>
      </details>`
		: "";

	// With contents: the column sits beside the timeline from 1280px and is
	// centred below that. Without: one centred column at every width.
	const COLUMN = hasToc
		? "mx-auto w-full max-w-[46rem] min-w-0 xl:mx-0 xl:max-w-none"
		: "mx-auto w-full max-w-[46rem] min-w-0";
	// Related and newer/older links line up with the text column above
	const MORE = hasToc
		? "mx-auto w-full max-w-[46rem] xl:mr-0 xl:ml-[19rem]"
		: "mx-auto w-full max-w-[46rem]";

	const titleSize =
		a.title.length > 48
			? "text-[clamp(1.875rem,3.6vw,2.625rem)] leading-[1.15]"
			: "text-[clamp(2.125rem,4.4vw,3.25rem)] leading-[1.1]";

	const pager = [newer && ["Newer", newer], older && ["Older", older]]
		.filter(Boolean)
		.map(
			([label, b]) => `
            <a href="${b.url}" class="group flex flex-col gap-1 ${label === "Older" ? "sm:col-start-2 sm:text-right" : ""}">
              <span class="text-sm text-rock/70">${label === "Newer" ? "&larr; Newer" : "Older &rarr;"}</span>
              <span class="font-serif text-lg leading-snug text-balance group-hover:text-amber-100">${esc(b.title)}</span>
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
  <body>${header({ progress: true, bar: sectionBar })}

    <main>
      <article class="w-full border-b border-rock/15">
        <div class="frame px-5 pt-10 pb-16 md:px-10 md:pt-16 md:pb-20${hasToc ? " xl:grid xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-16" : ""}">
          <div class="${COLUMN}">
            <header class="max-w-[52rem]">
              <nav aria-label="Breadcrumb" data-intro class="text-sm text-rock/70">
                <ol class="flex flex-wrap items-center gap-2">
                  <li><a href="/research/" class="link">Research</a></li>
                  ${primary ? `<li aria-hidden="true" class="text-rock/30">/</li><li><a href="/research/#${primary.id}" class="link">${esc(primary.name)}</a></li>` : ""}
                </ol>
              </nav>
              <h1 data-intro class="mt-5 font-serif ${titleSize} font-light tracking-[-0.025em] text-balance">${esc(a.title)}</h1>
              ${a.subtitle ? `<p data-intro class="mt-4 text-lg leading-snug text-rock/75 text-pretty md:text-xl">${esc(a.subtitle)}</p>` : ""}
              <p data-intro class="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-rock/70">
                <span>By <a href="${esc(a.author.url)}" target="_blank" rel="noreferrer author" class="link">${esc(a.author.name)}</a></span>
                <span aria-hidden="true" class="text-rock/30">&middot;</span>
                <time datetime="${a.date}">${formatDate(a.date)}</time>
                <span aria-hidden="true" class="text-rock/30">&middot;</span>
                <span>${a.minutes} min read</span>
              </p>
            </header>
            ${
							a.summary
								? `<section aria-labelledby="in-short" class="mt-10 max-w-[46rem] border-l-2 border-lichen pl-5">
              <h2 id="in-short" class="text-xs font-medium tracking-[0.14em] text-lichen uppercase">In short</h2>
              <p class="mt-2 text-base leading-relaxed text-rock/90 md:text-[1.0625rem]">${esc(a.summary)}</p>
            </section>`
								: ""
						}
            <div class="article-body mt-10 md:mt-12">
${a.html}
            </div>
            <footer class="mt-14 flex max-w-[46rem] flex-col gap-2 border-t border-rock/15 pt-6 text-sm text-rock/70">
              <p>Filed under ${topics.map((t) => `<a href="/research/#${t.id}" class="link">${esc(t.name)}</a>`).join(", ")}</p>
              <p>New research goes out by email. <a href="https://seldonfromfermi.substack.com/subscribe" target="_blank" rel="noreferrer" class="link text-amber-200">Subscribe on Substack</a></p>
            </footer>
          </div>${contentsAside}
        </div>
      </article>
${
	related.length || pager
		? `
      <section class="w-full border-b border-rock/15" aria-label="More research">
        <div class="frame reg px-5 py-12 md:px-10 md:py-16">
          <div class="${MORE} flex flex-col gap-12">${
						related.length
							? `
            <div>
              <h2 class="${LABEL}">Related research</h2>
              <ul class="mt-3">${related
								.map(
									(b) => `
                <li class="border-b border-rock/15">
                  <a href="${b.url}" class="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-8">
                    <span class="font-serif text-xl leading-snug text-balance group-hover:text-amber-100">${esc(b.title)}</span>
                    <time datetime="${b.date}" class="shrink-0 text-sm text-rock/70 sm:ml-auto">${formatDate(b.date)}</time>
                  </a>
                </li>`,
								)
								.join("")}
              </ul>
            </div>`
							: ""
					}${
						pager
							? `
            <nav aria-label="Newer and older articles" class="grid gap-6 sm:grid-cols-2 sm:gap-10">${pager}
            </nav>`
							: ""
					}
          </div>
        </div>
      </section>`
		: ""
}
    </main>
${footer()}

    <script type="module" src="/src/main.js"></script>
  </body>
</html>
`;
}
