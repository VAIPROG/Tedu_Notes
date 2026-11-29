import entries from "../src/notes.generated.json";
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
		["subscriptions/", "subscriptions", "Подписка"],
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
await page("en/", "home", "", "", "en");
