import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import research from "./scripts/research/index.js";

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export default defineConfig({
	plugins: [tailwindcss(), research()],
	resolve: {
		alias: {
			"@": resolve(fileURLToPath(new URL(".", import.meta.url)), "src"),
		},
	},
	build: {
		rollupOptions: {
			input: {
				main: resolve(fileURLToPath(new URL(".", import.meta.url)), "index.html"),
				research: resolve(fileURLToPath(new URL(".", import.meta.url)), "research/index.html"),
				notFound: resolve(fileURLToPath(new URL(".", import.meta.url)), "404.html"),
			},
			output: {
				manualChunks: {
					posthog: ["posthog-js"],
				},
			},
		},
		minify: true,
	},
});
