import entries from "../src/notes.generated.json";
import { collections, downloadView, exportsList, formats, subscriptionPath } from "../src/subscriptions";
import { cp } from "node:fs/promises";
await cp("generated", "dist", { recursive: true });
const shell = await Bun.file("dist/index.html").text();
async function page(
	route: string,
	screen: string,
	content = "",
	extra = "",
	lang = "ru",
	title = "TEDU Notes"
) {
	const base = "../".repeat(route.split("/").filter(Boolean).length) || "./";
	const html = shell
		.replace("<head>", '<head><base href="' + base + '">' + extra)
		.replace('<html lang="ru">', '<html lang="' + lang + '">')
		.replace(/<title>.*?<\/title>/, "<title>" + Bun.escapeHTML(title) + "</title>")
		.replace("<body>", '<body data-screen="' + screen + '">')
		.replace('<div id="app"></div>', '<div id="app">' + content + "</div>");
	await Bun.write("dist/" + route + "index.html", html);
}
for (const n of entries) {
	const file = Bun.file("generated/" + n.route + "index.html");
	const staticPage = (await file.exists()) ? await file.text() : "";
	const meta = staticPage.match(/<link rel="canonical"[\s\S]*?<\/script>/)?.[0] ?? "";
	const body =
		staticPage.match(/<article>[\s\S]*?<\/article>/)?.[0] ??
		"<h1>" + Bun.escapeHTML(n.title) + "</h1>" + n.html + n.sections.map(s => s.html).join("");
	await page(
		n.route,
		"note-" + n.id,
		body,
		meta + '<link rel="alternate" type="text/markdown" href="markdown/' + n.route + 'index.md">',
		n.lang,
		n.title + " · TEDU Notes"
	);
	if (n.collection === "note")
		await page(n.route.replace("note/", "note-legacy/"), "note-" + n.id, body, meta, n.lang, n.title);
}
for (const lang of ["ru", "en"]) {
	const prefix = lang === "ru" ? "" : "en/";
	for (const [path, screen, title] of [
		["note/", "notes", "Конспекты"],
		["note-legacy/", "notes", "Конспекты"],
		["jotting/", "blog", "Дев-блог"],
		["preface/", "preface", "Предисловие"],
		["about/", "about", "О проекте"]
	]) {
		const content =
			screen === "preface"
				? "<h1>Предисловие</h1><ul>" +
					entries
						.filter(note => note.lang === lang && note.collection === "preface")
						.map(
							note =>
								'<li><a href="' + note.route + '">' + Bun.escapeHTML(note.title) + "</a></li>"
						)
						.join("") +
					"</ul>"
				: screen === "about"
					? '<h1>О проекте</h1><p>TEDU Notes — открытый архив конспектов Вадима Христенко.</p><a href="' +
						prefix +
						'note/">Архив</a>'
					: "";
		await page(prefix + path, screen, content, "", lang, title + " · TEDU Notes");
	}
}
const escape = Bun.escapeHTML;
const linkList = (items: { href: string; title: string }[]) =>
	"<ul>" +
	items
		.map(item => '<li><a href="' + escape(item.href) + '">' + escape(item.title) + "</a></li>")
		.join("") +
	"</ul>";

for (const lang of ["ru", "en"]) {
	const prefix = lang === "en" ? "en/" : "";
	const index = subscriptionPath(prefix);
	await page(
		index,
		"subscriptions",
		"<h1>Подписка</h1>" +
			linkList([
				...collections.map(stream => ({
					href: subscriptionPath(prefix, stream.id),
					title: stream.title
				})),
				...exportsList.map(file => ({
					href: subscriptionPath(prefix, "exports", file.id),
					title: file.name
				}))
			]),
		"",
		lang,
		"Подписка · TEDU Notes"
	);
	for (const stream of collections) {
		const route = subscriptionPath(prefix, stream.id);
		await page(
			route,
			"subscriptions:" + stream.id,
			"<h1>" +
				escape(stream.title) +
				"</h1>" +
				linkList(
					formats.map(format => ({
						href: subscriptionPath(prefix, stream.id, format.id),
						title: format.name
					}))
				),
			"",
			lang,
			stream.title + " · Подписка · TEDU Notes"
		);
	}
	for (const [stream, items] of [
		...collections.map(stream => [stream.id, formats] as const),
		["exports", exportsList] as const
	]) {
		for (const file of items) {
			const item = downloadView(stream, file.id);
			if (!item || !(await Bun.file("dist/" + item.path).exists()))
				throw Error("Missing subscription file: " + file.id);
			await page(
				subscriptionPath(prefix, stream, file.id),
				"subscriptions:" + stream + ":" + file.id,
				"<h1>" +
					escape(item.name) +
					"</h1><p>" +
					escape(item.detail) +
					"</p>" +
					linkList([
						{ href: item.path, title: "Открыть файл" },
						{ href: index, title: "Подписка" }
					]),
				"",
				lang,
				item.name + " · Подписка · TEDU Notes"
			);
		}
	}
}
await page("en/", "home", "", "", "en");
