export function destinations(note) {
	const url = note.url;
	const title = note.title;
	const text = title + " " + url;
	return [
		["Telegram", "https://t.me/share/url", { url, text: title }],
		["VK", "https://vk.com/share.php", { url, title }],
		["Одноклассники", "https://connect.ok.ru/offer", { url, title }],
		["WhatsApp", "https://api.whatsapp.com/send", { text }],
		["Bluesky", "https://bsky.app/intent/compose", { text }],
		["Threads", "https://www.threads.net/intent/post", { text }],
		["X", "https://twitter.com/intent/tweet", { text: title, url }],
		["Reddit", "https://www.reddit.com/submit", { url, title }],
		["LinkedIn", "https://www.linkedin.com/sharing/share-offsite/", { url }],
		["Facebook", "https://www.facebook.com/sharer/sharer.php", { u: url }],
		["Hacker News", "https://news.ycombinator.com/submitlink", { u: url, t: title }],
		["Tumblr", "https://www.tumblr.com/widgets/share/tool", { canonicalUrl: url, title }],
		["Flipboard", "https://share.flipboard.com/bookmarklet/popout", { url, title }],
		["Email", "mailto:", { subject: title, body: text }]
	].map(([name, endpoint, params]) => ({ name, href: endpoint + "?" + new URLSearchParams(params) }));
}

export function exportsFor(note) {
	const escape = s =>
		s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
	const html =
		'<!doctype html><html lang="ru"><meta charset="utf-8"><title>' +
		escape(note.title) +
		"</title><article><h1>" +
		escape(note.title) +
		"</h1>" +
		note.html +
		note.sections.map(s => "<h2>" + escape(s.title) + "</h2>" + s.html).join("") +
		"</article></html>";
	const doc = new DOMParser().parseFromString(html, "text/html");
	doc.querySelectorAll(".katex-html").forEach(element => element.remove());
	const document = "<!doctype html>" + doc.documentElement.outerHTML;
	return [
		["Markdown", "md", "text/markdown", "# " + note.title + "\n\n" + note.markdown],
		["HTML", "html", "text/html", document],
		[
			"TXT",
			"txt",
			"text/plain",
			new DOMParser()
				.parseFromString(document, "text/html")
				.querySelector("article")
				.innerHTML.replace(/<\/(p|h[12]|pre)>/g, "\n\n")
				.replace(/<[^>]*>/g, "")
				.replaceAll("&lt;", "<")
				.replaceAll("&gt;", ">")
				.replaceAll("&amp;", "&")
		],
		[
			"JSON",
			"json",
			"application/json",
			JSON.stringify(
				{
					title: note.title,
					source: note.url,
					tags: note.tags,
					updated: note.updated,
					content: note.markdown
				},
				null,
				2
			)
		]
	].map(([name, ext, mime, data]) => ({
		name,
		filename: note.id + "." + ext,
		href: "data:" + mime + ";charset=utf-8," + encodeURIComponent(data)
	}));
}
