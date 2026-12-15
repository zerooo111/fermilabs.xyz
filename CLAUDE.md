# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Fermilabs.xyz is a website for a research lab focused on building the future of decentralized finance. Built with HTML-first approach using vanilla JavaScript, a canvas dither animation, and Vite. Most content is in HTML for better SEO and performance, with minimal JavaScript for interactivity and animations.

## Essential Commands

```bash
# Development
bun run dev        # Start development server on port 3000

# Build & Preview
bun run build      # Production build
bun run serve      # Preview production build locally

# Code Quality
bun run lint       # Lint with Biome
bun run format     # Format with Biome
bun run check      # Combined lint + format check

# Testing
bun run test       # Run tests with Vitest
```

## Architecture & Key Patterns

### Tech Stack
- **HTML-first**: Most content is static HTML in index.html for better SEO and initial load
- **Vanilla JavaScript**: Minimal JS (year display, lazy loading animations)
- **CSS keyframes**: Hero intro fade (no JS, runs on first paint)
- **Canvas 2D**: Dithered "sequencer" field (loaded when near viewport) and hero logo field (loaded on idle)
- **PostHog**: Analytics tracking (dynamically imported after `load`, never on the critical path)
- **Tailwind CSS v4**: Utility-first styling

### Architecture
- **HTML-first approach**: All content structure is in index.html and research/index.html; articles are Markdown built into static HTML pages at build time
- **Progressive enhancement**: JavaScript enhances the experience but isn't required
- **Lazy loading**: Animations are loaded on demand to reduce initial bundle
- **Minimal JS**: Only ~4KB initial JS for basic setup
- **Code splitting**: Animations are separate chunks loaded asynchronously

### Styling
- Tailwind CSS v4 with Vite plugin
- Custom fonts loaded via Google Fonts:
  - Serif (headlines, reading): "Newsreader"
  - Sans (UI, body): "Hanken Grotesk"
- Use Tailwind utility classes for styling

### Path Aliases
- `@/*` maps to `src/*` - use this for imports (e.g., `import { createHeader } from '@/components/Header.js'`)

### Code Quality
- Biome handles both linting and formatting
- Uses tabs for indentation and double quotes for strings
- Import organization is automatic

### File Structure
```
index.html              # Landing page
research/index.html     # Research page: articles grouped by topic (lists filled at build time)
content/research/*.md   # Articles, one Markdown file each (see "Research articles" below)
scripts/research/       # Vite plugin that builds article pages, feeds and share images
public/research/img/    # Article images (WebP), one folder per article
src/
  main.js              # Entry point - year, lazy loads animations
  styles.css           # Tailwind imports and theme tokens
  animations/
    sequencer.js       # Canvas dither field: unordered -> sequenced transactions
    dither.js          # Shared Bayer matrix, packed-pixel colours, fixed 60 steps/sec clock
public/dither/         # Pre-rendered Bayer dither PNGs (section bands, footer, hover corners)
```

### Key Features
- **Sequencer field**: Bayer-dithered canvas where transactions drift in, queue at a gate and leave in FIFO lanes; reacts to the pointer, pauses offscreen, renders a still frame for reduced motion
- **Layout**: Pages sit in a `.frame` (1280px, ruled sides); sections are separated by rules with `.reg` registration marks. Illustrations are inline blueprint SVGs styled by `.bp`
- **Research page**: Lists, topic counts and the landing page's "Latest" lines are generated from content/research via `<!-- research:... -->` markers

## Research articles

Articles are self-hosted for SEO: fermilabs.xyz is the canonical home, Substack is the email newsletter.

To add one, create `content/research/<slug>.md` (the slug is the URL: `/research/<slug>/`):

```markdown
---
title: "Article title"
subtitle: ""                      # optional, shown under the title
description: "Under 160 characters. Used for search results and link previews."
summary: "Two or three sentences answering what the article says. Shown as 'In short' and given to AI assistants."
date: 2026-12-08
updated: 2026-12-10               # optional, when the content changes materially
author: Seldon                    # an entry in AUTHORS in scripts/research/content.js
topics: [market-microstructure]   # ids from TOPICS in scripts/research/content.js
substack: https://seldonfromfermi.substack.com/p/<slug>   # optional
pdf: /research/<slug>.pdf         # optional, a full paper this page summarises (listed in the sitemap)
---

Body in Markdown. Use ## for sections (they become the table of contents).

![Alt text describing the image](/research/img/<slug>/1.webp "Optional caption")
```

- Images go in `public/research/img/<slug>/` as WebP (`magick in.png -resize '1600x>' -quality 82 out.webp`); width/height are read at build time.
- A file with `href:` and no body (e.g. a PDF paper in public/research/) is listed but gets no page.
- The build generates `research/<slug>/index.html` (gitignored; don't edit), `sitemap.xml`, `research/feed.xml` (RSS), `llms.txt`, `llms-full.txt`, `research/<slug>.md` and a share image at `research/og/<slug>.png`. The dev server serves all of them.
- Publish here first, then send the Substack newsletter with a link back to the fermilabs.xyz page.

