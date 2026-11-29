import { parseArgs } from "node:util";

const { values } = parseArgs({
	args: Bun.argv.slice(2),
	options: { host: { type: "string" }, port: { type: "string" }, strictPort: { type: "boolean" } }
});

const dist = new URL("../dist/", import.meta.url).pathname;
if (!(await Bun.file(dist + "index.html").exists())) {
	throw new Error("Сначала запусти bun run build");
}

const server = Bun.serve({
	hostname: values.host ?? "0.0.0.0",
	port: Number(values.port ?? Bun.env.PORT ?? 3000),
	routes: {
		"/*": { dir: dist }
	},
	fetch() {
		return new Response("Страница не найдена", { status: 404 });
	}
});

console.log(`Local: ${server.url}`);
