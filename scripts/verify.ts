import assert from "node:assert/strict";
import { collections } from "../src/subscriptions";
import { renderArticleMarkdown } from "./article-markdown";
import { articleStats } from "./article-metadata";
import entries from "../src/notes.generated.json";

for (const entry of entries) {
	const html = await Bun.file("dist/" + entry.route + "index.html").text();
	assert.ok(html.includes('data-screen="note-' + entry.id + '"'), entry.route);
	const md = await Bun.file("dist/markdown/" + entry.route + "index.md").text();
	assert.ok(md.includes(entry.markdown), entry.route);
}
for (const path of new Bun.Glob("subscriptions/**/*.{xml,rdf,opml,json}").scanSync("dist")) {
	const source = await Bun.file("dist/" + path).text();
	if (path.endsWith(".json")) JSON.parse(source);
	else Bun.XML.parse(source);
}
assert.ok((await Bun.file("dist/llms.txt").text()).includes("/index.md)"));
console.log("Verified", entries.length, "article routes and Markdown exports.");

const opml = await Bun.file("dist/subscriptions/tedu-notes.opml").text();
assert.match(opml, /^[\x00-\x7F]*$/);
const decoded = Bun.XML.parse(opml).opml.body.outline;
assert.deepEqual(
	decoded.map(item => item["@title"]),
	collections.map(item => item.title)
);
assert.deepEqual(articleStats("<p>Раз два &amp; три</p>", "ru"), {
	words: 3,
	characters: 13,
	charactersWithoutSpaces: 10,
	minutes: 1
});
const reference = entries.find(entry => entry.route === "note/learning_with_vai/rsa-cryptography/");
assert.deepEqual(reference?.authors, ["Вадим Христенко"]);
assert.ok(reference?.stats.words && reference.stats.characters > reference.stats.words);

const formulaFixture = renderArticleMarkdown(
	[
		"Проверка $a^2$ и \\( x_1 \\).",
		"\\[x^3\\]",
		"$$\\frac{a}{b}$$",
		"```latex\n1+2\n```",
		"```mmd\ngraph TD\nA-->B\n```",
		"`$literal$`",
		"\\$10",
		"$\\notAKaTeXCommand{x}$"
	].join("\n\n")
);
assert.equal([...formulaFixture.matchAll(/class="katex"/g)].length, 5);
assert.match(formulaFixture, /language-mermaid/);
assert.ok(formulaFixture.includes("<code>$literal$</code>"));
assert.ok(formulaFixture.includes("$10"));
assert.match(formulaFixture, /class="math-fallback"/);
