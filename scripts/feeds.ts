import notes from "../src/notes.generated.json";

const root = new URL("../", import.meta.url);
const site = Bun.env.PUBLIC_FEED_BASE ?? "https://tedu-notes.ru/";
const host = new URL(Bun.env.PUBLIC_FEED_BASE ?? site);
const entries = notes.filter(
	note => !note.draft && note.published && ["note", "jotting"].includes(note.collection)
);
const topics = [
	{ id: "all", title: "Все записи", entries },
	{ id: "notes", title: "Конспекты", entries: entries.filter(note => note.category !== "dev") },
	{ id: "dev", title: "Дев-блог", entries: entries.filter(note => note.category === "dev") }
];
const bodyFromEntries = (items, render) => items.map(render).join("\n");
const opmlText = (value: string) =>
	Bun.escapeHTML(value).replace(/[^\x00-\x7F]/gu, char => "&#" + char.codePointAt(0) + ";");
const xml = value => Bun.escapeHTML(String(value));
const iso = date => new Date(date).toISOString();
const utc = date => new Date(iso(date)).toUTCString();
const loc = path => new URL(path, host).href;
const pathFor = (topic, suffix) => `subscriptions/${topic.id}/${suffix}`;
const outputs = [];

function output(path, type, content, collection = "all") {
	if (type.includes("xml")) Bun.XML.parse(content);
	outputs.push({ path, type, content, collection });
}

for (const topic of topics) {
	const title = `TEDU Notes · ${topic.title}`;
	const desc = "Конспекты по программированию и записи о проекте";
	const rssPath = pathFor(topic, "rss.xml");
	const atomPath = pathFor(topic, "atom.xml");
	const jsonPath = pathFor(topic, "feed.json");
	const latest = topic.entries
		.map(note => iso(note.updated))
		.sort()
		.at(-1);

	output(
		rssPath,
		"application/rss+xml",
		`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(title)}</title>
    <link>${xml(site)}</link>
    <description>${xml(desc)}</description>
    <language>ru</language>
    <lastBuildDate>${utc(latest)}</lastBuildDate>
    <atom:link href="${xml(loc(rssPath))}" rel="self" type="application/rss+xml"/>
${bodyFromEntries(
	topic.entries,
	note => `    <item>
      <title>${xml(note.title)}</title>
      <link>${xml(note.url)}</link>
      <guid isPermaLink="true">${xml(note.url)}</guid>
      <pubDate>${utc(note.published)}</pubDate>
      <description>${xml(note.description)}</description>
    </item>`
)}
  </channel>
</rss>
`,
		topic.id
	);

	output(
		atomPath,
		"application/atom+xml",
		`<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="ru">
  <title>${xml(title)}</title>
  <subtitle>${xml(desc)}</subtitle>
  <id>${xml(loc(atomPath))}</id>
  <link href="${xml(site)}"/>
  <link href="${xml(loc(atomPath))}" rel="self" type="application/atom+xml"/>
  <updated>${iso(latest)}</updated>
  <author><name>TEDU Notes</name></author>
${bodyFromEntries(
	topic.entries,
	note => `  <entry>
    <title>${xml(note.title)}</title>
    <id>${xml(note.url)}</id>
    <link href="${xml(note.url)}"/>
    <published>${iso(note.published)}</published>
    <updated>${iso(note.updated)}</updated>
    <summary>${xml(note.description)}</summary>
    ${note.authors.map(name => "<author><name>" + xml(name) + "</name></author>").join("")}
  </entry>`
)}
</feed>
`,
		topic.id
	);

	output(
		jsonPath,
		"application/feed+json",
		JSON.stringify(
			{
				version: "https://jsonfeed.org/version/1.1",
				title,
				description: desc,
				home_page_url: site,
				feed_url: loc(jsonPath),
				language: "ru",
				authors: [{ name: "TEDU Notes" }],
				items: topic.entries.map(note => ({
					id: note.url,
					url: note.url,
					title: note.title,
					content_text: note.description,
					date_published: iso(note.published),
					...(note.updated !== note.published && { date_modified: iso(note.updated) }),
					tags: note.tags,
					...(note.authors.length && { authors: note.authors.map(name => ({ name })) })
				}))
			},
			null,
			2
		),
		topic.id
	);
}

output(
	"subscriptions/tedu-notes.opml",
	"text/x-opml+xml",
	`<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head><title>TEDU Notes</title></head>
  <body>
${bodyFromEntries(topics, topic => `    <outline text="${opmlText(topic.title)}" title="${opmlText(topic.title)}" type="rss" xmlUrl="${xml(loc(pathFor(topic, "rss.xml")))}" htmlUrl="${xml(site)}"/>`)}
  </body>
</opml>
`
);
output(
	"subscriptions/index.json",
	"application/json",
	JSON.stringify(
		{
			language: "ru",
			site,
			items: entries.map(({ id, title, description, published, updated, url, category, tags }) => ({
				id,
				title,
				description,
				published,
				updated,
				url,
				category,
				tags
			}))
		},
		null,
		2
	)
);
output(
	"subscriptions/sitemap.xml",
	"application/xml",
	`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${xml(site)}</loc></url>
${bodyFromEntries(entries, note => `  <url><loc>${xml(note.url)}</loc></url>`)}
</urlset>
`
);

for (const topic of topics) {
	const rdfPath = pathFor(topic, "rss1.rdf");
	output(
		rdfPath,
		"application/rdf+xml",
		`<?xml version="1.0" encoding="UTF-8"?>
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
<channel rdf:about="${xml(loc(rdfPath))}"><title>TEDU Notes · ${xml(topic.title)}</title><link>${site}</link><description>${xml(topic.title)}</description><items><rdf:Seq>
${topic.entries.map(n => `<rdf:li rdf:resource="${xml(n.url)}"/>`).join("")}
</rdf:Seq></items></channel>
${topic.entries.map(n => `<item rdf:about="${xml(n.url)}"><title>${xml(n.title)}</title><link>${xml(n.url)}</link><description>${xml(n.description)}</description></item>`).join("")}
</rdf:RDF>`,
		topic.id
	);
	output(
		pathFor(topic, "h-feed.html"),
		"text/html",
		`<!doctype html><html lang="ru"><meta charset="utf-8"><title>TEDU Notes · ${xml(topic.title)}</title><main class="h-feed"><h1 class="p-name">${xml(topic.title)}</h1>${topic.entries.map(n => `<article class="h-entry"><h2><a class="u-url p-name" href="${xml(n.url)}">${xml(n.title)}</a></h2><time class="dt-published" datetime="${iso(n.published)}">${n.date}</time><p class="p-summary">${xml(n.description)}</p></article>`).join("")}</main></html>`,
		topic.id
	);
}
const agentIndex =
	"# TEDU Notes\n\n> Конспекты по программированию. Материалы доступны в Markdown по постоянным адресам.\n\n## Записи\n\n" +
	entries
		.map(n => `- [${n.title}](${loc("markdown/" + n.route + "index.md")}): ${n.description}`)
		.join("\n");
output("llms.txt", "text/plain", agentIndex);
output(
	"llms-full.txt",
	"text/plain",
	entries
		.map(n => `# ${n.title}\nИсточник: ${n.url}\nОбновление: ${n.updated}\n\n${n.markdown}`)
		.join("\n\n---\n\n")
);
output(
	"agents/entries.jsonl",
	"application/x-ndjson",
	entries
		.map(n =>
			JSON.stringify({
				id: n.id,
				title: n.title,
				source: n.url,
				tags: n.tags,
				updated: n.updated,
				markdown: n.markdown
			})
		)
		.join("\n") + "\n"
);
for (const n of entries) {
	const structured = JSON.stringify({
		"@context": "https://schema.org",
		"@type": n.category === "dev" ? "BlogPosting" : "TechArticle",
		headline: n.title,
		description: n.description,
		keywords: n.tags,
		datePublished: iso(n.published),
		dateModified: iso(n.updated),
		inLanguage: n.lang,
		author: n.authors.map(name => ({ "@type": "Person", name })),
		wordCount: n.stats.words,
		url: n.url
	}).replaceAll("<", "\\u003c");
	const article = `<!doctype html><html lang="${n.lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${xml(n.title)} · TEDU Notes</title><meta name="description" content="${xml(n.description)}"><link rel="canonical" href="${xml(n.url)}">${n.authors.map(name => `<meta name="author" content="${xml(name)}">`).join("")}<meta property="og:type" content="article"><meta property="og:title" content="${xml(n.title)}"><meta property="og:description" content="${xml(n.description)}"><meta property="og:url" content="${xml(n.url)}"><script type="application/ld+json">${structured}</script><style>body{max-width:67ch;margin:4rem auto;padding:0 1rem;font:18px/1.65 system-ui;background:#000;color:#fff}a{color:inherit}pre{overflow:auto}</style><article><h1>${xml(n.title)}</h1><p>${n.authors.map(xml).join(", ")} · ${n.stats.words} слов · ${n.stats.characters} символов</p><p>${xml(n.description)}</p>${n.html}${n.sections.map(s => `<h2>${xml(s.title)}</h2>${s.html}`).join("")}<p><a href="${xml(n.url)}">Оригинал</a></p></article></html>`;
	await Bun.write(new URL("generated/" + n.route + "index.html", root), article);
}
await Bun.write(
	new URL("generated/read/index.html", root),
	'<!doctype html><html lang="ru"><meta charset="utf-8"><title>Конспекты TEDU Notes</title><h1>Конспекты TEDU Notes</h1>' +
		entries.map(n => `<p><a href="../${n.route}">${xml(n.title)}</a></p>`).join("") +
		"</html>"
);
const aliases = {
	"feed.xml": "rss.xml",
	"feed.rss": "rss.xml",
	"feed.json": "feed.json",
	"atom.xml": "atom.xml"
};
const aliasesToWrite = Object.entries(aliases).map(([path, suffix]) => {
	const source = outputs.find(item => item.path === pathFor(topics[0], suffix));
	return { path, content: source.content };
});
await Promise.all(
	[...outputs, ...aliasesToWrite].map(({ path, content }) =>
		Bun.write(new URL("generated/" + path, root), content)
	)
);
await Bun.write(
	new URL("src/feeds.generated.json", root),
	JSON.stringify(outputs.map(({ content, ...file }) => file))
);
