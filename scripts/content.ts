import { rm } from "node:fs/promises";
import katex from "katex";
import { articleCredits, articleStats } from "./article-metadata";
const archiveDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Moscow", dateStyle: "short" });
const day = (value: string | null) => (value ? archiveDate.format(new Date(value)) : "");

const base = new URL(Bun.env.PUBLIC_FEED_BASE ?? "https://tedu-notes.ru/");
await rm("generated", { recursive: true, force: true });
const entries = [];
for (const file of new Bun.Glob("src/content/{note,jotting,preface,information}/**/*.md").scanSync(".")) {
	const [, , collection, lang, ...parts] = file.split("/");
	const slug = parts.join("/").replace(/\.md$/, "").toLowerCase();
	const source = await Bun.file(file).text();
	const front = source.match(/^---\s*\n([\s\S]*?)\n---\s*\n/);
	const data = front ? (Bun.YAML.parse(front[1]) ?? {}) : {};
	if (data.draft || parts.some(p => p.startsWith("_"))) continue;
	const markdown = source.slice(front?.[0].length ?? 0);
	const title = String(data.title ?? markdown.match(/^# (.+)$/m)?.[1] ?? slug)
		.replace(/<br\s*\/?\s*>/gi, " ")
		.replace(/\s*\{id:.*?\}/g, "")
		.trim();
	const route =
		(lang === "ru" ? "" : lang + "/") +
		(collection === "information" ? slug : collection + "/" + slug) +
		"/";
	const id = [lang, collection, ...slug.split("/")].join("--");
	const published = data.timestamp ? new Date(data.timestamp).toISOString() : null;
	const updated = data.last_updated_timestamp
		? new Date(data.last_updated_timestamp).toISOString()
		: published;
	const description = String(data.description ?? title);
	const segments = [{ id: "intro", title: "", lines: [] as string[] }];
	const { authors, body, tags } = articleCredits(markdown, data, lang, collection);
	let fence = "";
	for (const line of body.split("\n")) {
		const marker = line.match(/^\s{0,3}(`{3,}|~{3,})/);
		if (marker) {
			if (!fence) fence = marker[1];
			else if (marker[1].startsWith(fence)) fence = "";
		}
		const heading = !fence && line.match(/^#{1,2}\s+(.+)$/);
		if (heading) {
			const anchor = heading[1].match(/\s*\{id:\s*["']([^"']+)["']\}\s*$/);
			segments.push({
				id: anchor?.[1] ?? "section-" + segments.length,
				title: heading[1].replace(/\s*\{id:.*?\}\s*$/, ""),
				lines: []
			});
		} else segments.at(-1)!.lines.push(line);
	}
	function render(lines: string[]) {
		const math: string[] = [];
		const tokens = lines.join("\n").split(/(^\s*`{3,}[^\n]*\n[\s\S]*?^\s*`{3,}\s*$|`[^`\n]+`)/gm);
		const text = tokens
			.map((s, i) =>
				i % 2
					? s
					: s.replace(/\$\$([\s\S]+?)\$\$|\$([^\n$]+?)\$/g, (_, block, inline) => {
							math.push(
								katex.renderToString(block ?? inline, {
									strict: false,
									displayMode: !!block,
									throwOnError: false,
									output: "mathml"
								})
							);
							return "TEDUMATHPLACEHOLDER" + (math.length - 1) + "END";
						})
			)
			.join("");
		return Bun.markdown
			.html(text, { noHtmlBlocks: true, noHtmlSpans: true })
			.replace(/TEDUMATHPLACEHOLDER(\d+)END/g, (_, i) => math[+i])
			.replaceAll('src="/notes_images/', 'src="' + new URL("notes_images/", base).href);
	}
	const html = render(segments[0].lines);
	const sections = segments.slice(1).map(s => ({ id: s.id, title: s.title, html: render(s.lines) }));
	const stats = articleStats(
		html +
			sections.map(section => "<h2>" + Bun.escapeHTML(section.title) + "</h2>" + section.html).join(""),
		lang
	);
	entries.push({
		id,
		title,
		lang,
		collection,
		route,
		url: new URL(route, base).href,
		description,
		published,
		updated,
		date: day(published),
		updatedDate: day(updated),
		authors,
		stats,
		draft: false,
		category:
			collection === "jotting"
				? "dev"
				: collection !== "note"
					? "info"
					: slug.startsWith("cpp_")
						? "cpp"
						: slug.includes("rsa")
							? "crypto"
							: "algorithms",
		tags,
		series: data.series ?? "",
		markdown,
		html,
		sections
	});
	await Bun.write("generated/markdown/" + route + "index.md", "# " + title + "\n\n" + markdown);
}
entries.sort((a, b) => b.date.localeCompare(a.date));
await Bun.write("src/notes.generated.json", JSON.stringify(entries));
