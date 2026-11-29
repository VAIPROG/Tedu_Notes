import assert from "node:assert/strict";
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
