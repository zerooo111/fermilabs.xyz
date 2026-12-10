// Vite plugin: builds the research section from content/research/*.md.
//
// - research/<slug>/index.html is generated for each article (gitignored) and
//   added to the build inputs, so pages are plain static HTML.
// - <!-- research:... --> markers in index.html and research/index.html are
//   filled from the articles (lists, counts, JSON-LD).
// - sitemap.xml, research/feed.xml, llms.txt, llms-full.txt,
//   research/<slug>.md and research/og/<slug>.png are emitted at build time
//   and served by the dev server.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { loadArticles, pages } from "./content.js";
import { articleMarkdown, llmsFullTxt, llmsTxt, rss, sitemap } from "./feeds.js";
import { ogImage } from "./og.js";
import { articlePage, fillMarkers } from "./templates.js";

const GENERATED = "<!-- Generated from content/research by scripts/research. Do not edit. -->";

function writeIfChanged(file, content) {
	if (existsSync(file) && readFileSync(file, "utf8") === content) return;
	mkdirSync(join(file, ".."), { recursive: true });
	writeFileSync(file, content);
}

/** Writes research/<slug>/index.html for each article; removes stale ones. */
function writePages(root, articles) {
	const dir = join(root, "research");
	const slugs = new Set(pages(articles).map((a) => a.slug));
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const file = join(dir, entry.name, "index.html");
		if (entry.isDirectory() && !slugs.has(entry.name) && existsSync(file) && readFileSync(file, "utf8").includes(GENERATED)) {
			rmSync(join(dir, entry.name), { recursive: true });
		}
	}
	for (const a of pages(articles)) {
		writeIfChanged(join(dir, a.slug, "index.html"), articlePage(a, articles).replace("<head>", `<head>\n    ${GENERATED}`));
	}
}

/** Files that exist only in the build output, keyed by URL path. */
function outputs(articles) {
	const files = {
		"sitemap.xml": () => sitemap(articles),
		"research/feed.xml": () => rss(articles),
		"llms.txt": () => llmsTxt(articles),
		"llms-full.txt": () => llmsFullTxt(articles),
	};
	for (const a of pages(articles)) files[`research/${a.slug}.md`] = () => articleMarkdown(a);
	return files;
}

const TYPES = {
	xml: "application/xml; charset=utf-8",
	txt: "text/plain; charset=utf-8",
	md: "text/markdown; charset=utf-8",
	png: "image/png",
};

export default function research() {
	let root;
	let articles;

	return {
		name: "fermi-research",

		config(config) {
			root = resolve(config.root ?? process.cwd());
			articles = loadArticles(root);
			writePages(root, articles);
			return {
				build: {
					rollupOptions: {
						input: Object.fromEntries(
							pages(articles).map((a) => [`research/${a.slug}`, join(root, "research", a.slug, "index.html")]),
						),
					},
				},
			};
		},

		transformIndexHtml(html) {
			return fillMarkers(html, articles);
		},

		async generateBundle() {
			for (const [fileName, make] of Object.entries(outputs(articles))) {
				this.emitFile({ type: "asset", fileName, source: make() });
			}
			for (const a of pages(articles)) {
				this.emitFile({ type: "asset", fileName: `research/og/${a.slug}.png`, source: await ogImage(a, root) });
			}
		},

		configureServer(server) {
			const content = join(root, "content/research");
			server.watcher.add(content);
			server.watcher.on("all", (_event, file) => {
				if (!file.startsWith(content)) return;
				try {
					articles = loadArticles(root);
					writePages(root, articles);
					server.ws.send({ type: "full-reload" });
				} catch (error) {
					server.config.logger.error(String(error));
				}
			});

			server.middlewares.use(async (req, res, next) => {
				const path = decodeURIComponent((req.url ?? "").split("?")[0]).replace(/^\//, "");
				const og = path.match(/^research\/og\/([a-z0-9-]+)\.png$/);
				const make = outputs(articles)[path];
				const article = og && pages(articles).find((a) => a.slug === og[1]);
				if (!make && !article) return next();
				try {
					res.setHeader("Content-Type", TYPES[path.split(".").pop()]);
					res.end(article ? Buffer.from(await ogImage(article, root)) : make());
				} catch (error) {
					next(error);
				}
			});
		},
	};
}
