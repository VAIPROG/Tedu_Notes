export const collections = [
	{ id: "all", title: "Все записи", detail: "Конспекты и дев-блог в одной ленте." },
	{ id: "notes", title: "Конспекты", detail: "Новые материалы из учебного архива." },
	{ id: "dev", title: "Дев-блог", detail: "Записи о проекте и работе над сайтом." }
];

export const formats = [
	{ id: "rss", name: "RSS 2.0", detail: "Стандартный выбор для большинства RSS-читалок.", file: "rss.xml" },
	{
		id: "atom",
		name: "Atom 1.0",
		detail: "XML-лента с отдельными датами публикации и обновления.",
		file: "atom.xml"
	},
	{
		id: "json-feed",
		name: "JSON Feed 1.1",
		detail: "Лента для клиентов с поддержкой JSON Feed.",
		file: "feed.json"
	},
	{
		id: "rdf",
		name: "RSS 1.0 / RDF",
		detail: "RDF-лента для клиентов, которым нужен RSS 1.0.",
		file: "rss1.rdf"
	},
	{
		id: "h-feed",
		name: "h-feed",
		detail: "HTML-лента с микроформатами для чтения в браузере и импорта.",
		file: "h-feed.html"
	}
];

export const exportsList = [
	{
		id: "opml",
		name: "OPML 2.0",
		detail: "Импорт трёх RSS-лент списком в совместимую читалку.",
		path: "subscriptions/tedu-notes.opml"
	},
	{
		id: "index",
		name: "JSON-индекс",
		detail: "Заголовки, даты, теги и ссылки на опубликованные материалы.",
		path: "subscriptions/index.json"
	},
	{
		id: "sitemap",
		name: "XML Sitemap",
		detail: "Список адресов для поисковых роботов.",
		path: "subscriptions/sitemap.xml"
	},
	{
		id: "llms",
		name: "llms.txt",
		detail: "Указатель для агентов со ссылками на Markdown.",
		path: "llms.txt"
	},
	{
		id: "llms-full",
		name: "llms-full.txt",
		detail: "Все материалы с источниками в одном текстовом файле.",
		path: "llms-full.txt"
	},
	{
		id: "jsonl",
		name: "JSONL",
		detail: "По одной записи с тегами и Markdown на каждой строке.",
		path: "agents/entries.jsonl"
	}
];

export function collectionView(id: string) {
	return collections.find(collection => collection.id === id);
}

export function downloadView(collection: string, id: string) {
	if (collection === "exports") return exportsList.find(item => item.id === id);
	const format = formats.find(item => item.id === id);
	if (!format || !collectionView(collection)) return;
	return { ...format, path: `subscriptions/${collection}/${format.file}` };
}

export function subscriptionPath(locale: string, collection = "", item = "") {
	return [locale.replace(/\/$/, ""), "subscriptions", collection, item].filter(Boolean).join("/") + "/";
}
