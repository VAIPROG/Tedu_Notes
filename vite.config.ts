import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig(({ mode }) => ({
	base: "./",
	plugins: [vue()],
	build: {
		modulePreload: mode !== "inline" && mode !== "kit",
		rolldownOptions: mode === "kit" ? { input: "ui-kit.html" } : undefined
	}
}));
