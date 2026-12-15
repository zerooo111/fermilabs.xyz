// Markdown -> article HTML: heading anchors and a table of contents, images
// as sized figures with captions, external links opening in a new tab.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import MarkdownIt from "markdown-it";

const md = new MarkdownIt({ html: false, linkify: false, typographer: false });

export const slugify = (text) =>
	text
		.toLowerCase()
		.replace(/[’']/g, "")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

export const escapeHtml = (s) =>
	String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Width and height from a WebP header, so images reserve their space.
function webpSize(file) {
	const b = readFileSync(file);
	const chunk = b.toString("ascii", 12, 16);
	if (chunk === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
	if (chunk === "VP8L") {
		const bits = b.readUInt32LE(21);
		return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
	}
	if (chunk === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
	throw new Error(`${file}: not a WebP image`);
}

function imageSize(root, src) {
	if (!src.startsWith("/") || !src.endsWith(".webp")) return null;
	return webpSize(join(root, "public", src));
}

// `root` is the project root; image paths resolve against its public/.
export function renderMarkdown(source, root) {
	const env = { toc: [], ids: new Set(), root };
	const html = md.render(source, env);
	return { html: html.replace(/<p>(<figure[\s\S]*?<\/figure>)<\/p>/g, "$1"), toc: env.toc };
}

md.renderer.rules.heading_open = (tokens, i, options, env, self) => {
	const token = tokens[i];
	const text = tokens[i + 1].children.map((c) => c.content).join("");
	let id = slugify(text) || "section";
	for (let n = 2; env.ids.has(id); n++) id = `${slugify(text)}-${n}`;
	env.ids.add(id);
	token.attrSet("id", id);
	if (token.tag === "h2") env.toc.push({ id, text });
	return self.renderToken(tokens, i, options);
};

md.renderer.rules.heading_close = (tokens, i, options, env, self) => {
	const id = tokens[i - 2].attrGet("id");
	// The "#" is drawn by CSS so it stays out of the heading's text for readers and crawlers.
	return `<a class="anchor" href="#${id}" aria-label="Link to this section"></a>${self.renderToken(tokens, i, options)}`;
};

md.renderer.rules.image = (tokens, i, _options, env) => {
	const token = tokens[i];
	const src = token.attrGet("src");
	const alt = token.children.map((c) => c.content).join("");
	const caption = token.attrGet("title");
	const size = imageSize(env.root, src);
	const dims = size ? ` width="${size[0]}" height="${size[1]}"` : "";
	return `<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}"${dims} loading="lazy" decoding="async" />${
		caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""
	}</figure>`;
};

const defaultLinkOpen = md.renderer.rules.link_open ?? ((tokens, i, options, _env, self) => self.renderToken(tokens, i, options));

md.renderer.rules.link_open = (tokens, i, options, env, self) => {
	const href = tokens[i].attrGet("href") ?? "";
	if (/^https?:\/\//.test(href)) {
		tokens[i].attrSet("target", "_blank");
		tokens[i].attrSet("rel", "noopener");
	}
	return defaultLinkOpen(tokens, i, options, env, self);
};
