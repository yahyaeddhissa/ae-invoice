import { defineConfig } from "vite";

// The app's current engine needs these headers. The encrypted one doesn't, but
// the conversion check runs both.
const headers = {
	"Cross-Origin-Opener-Policy": "same-origin",
	"Cross-Origin-Embedder-Policy": "require-corp",
};

export default defineConfig({
	server: { headers, fs: { allow: ["../.."] } },
	preview: { headers },
	worker: { format: "es" },
	optimizeDeps: {
		exclude: ["@journeyapps/wa-sqlite", "@sqlite.org/sqlite-wasm"],
	},
});
