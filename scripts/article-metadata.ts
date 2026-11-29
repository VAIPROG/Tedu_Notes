import { decodeHTML } from "entities";
import site from "../site.config.json";

const readingSpeed = 220;

export function articleCredits(
	markdown: string,
	data: Record<string, unknown>,
	lang: string,
	collection: string
) {
	const firstHeading = markdown.search(/^#{1,6}\s/m);
	const head = firstHeading === -1 ? markdown : markdown.slice(0, firstHeading);
	const tail = firstHeading === -1 ? "" : markdown.slice(firstHeading);
	const primary =
		/^>[ \t]*(?:\*\*)?(?:главный автор|автор|lead author|main author|author)(?:\*\*)?:[ \t]*(?:\*\*)?[ \t]*(.+)$/gim;
	const secondary =
		/^>[ \t]*(?:\*\*)?(?:другие авторы|соавторы|other authors|co-authors)(?:\*\*)?:[ \t]*(?:\*\*)?[ \t]*(.+)$/gim;
	const asNames = (value: unknown): string[] => {
		if (Array.isArray(value)) return value.flatMap(asNames);
		if (typeof value === "string")
			return value
				.split(/[,;]/)
				.map(name => name.trim())
				.filter(name => name && !/^[-—–]+$/.test(name));
		if (value && typeof value === "object" && "name" in value) return asNames(value.name);
		return [];
	};
	const legacyTags = /^>[ 	]*(?:_)?(?:теги|tags)(?:_)?:(?:_)?[ 	]*(.+)$/gim;
	const legacyDate =
		/^>[ 	]*(?:\*\*)?(?:последнее обновление|last updated)(?:\*\*)?:(?:\*\*)?[ 	]*\d{4}-\d{2}-\d{2}[ 	]*$/gim;
	const tags = [
		...new Map(
			[
				...asNames(data.tags),
				...[...head.matchAll(legacyTags)].flatMap(match => asNames(match[1]))
			].map(tag => [tag.toLowerCase(), tag])
		).values()
	];
	const existing = [...asNames(data.authors), ...asNames(data.author)];
	const legacy = [primary, secondary].flatMap(pattern =>
		[...head.matchAll(pattern)].flatMap(match => asNames(match[1].replace("Христенкко", "Христенко")))
	);
	const fallback = ["note", "jotting", "preface"].includes(collection)
		? [lang === "ru" ? "Вадим Христенко" : site.author.name]
		: [];
	const authors = [...new Set([...existing, ...legacy])];
	let body = head.replace(primary, "").replace(secondary, "").replace(legacyTags, "");
	if (data.last_updated_timestamp || data.timestamp) body = body.replace(legacyDate, "");
	return { authors: authors.length ? authors : fallback, tags, body: body + tail };
}

export function articleStats(html: string, lang: string) {
	html = new HTMLRewriter()
		.on(".katex-html", {
			element(element) {
				element.remove();
			}
		})
		.transform(html);
	const text = decodeHTML(
		html
			.replace(/<pre><code class="language-mermaid">[\s\S]*?<\/pre>/g, " ")
			.replace(/<annotation\b[^>]*>[\s\S]*?<\/annotation>/g, "")
			.replace(/<\/?(?:p|h[1-6]|li|tr|td|th|pre|blockquote|br|hr)\b[^>]*>/g, " ")
			.replace(/<[^>]*>/g, "")
	)
		.replace(/\s+/g, " ")
		.trim();
	const words = [...new Intl.Segmenter(lang, { granularity: "word" }).segment(text)].filter(
		token => token.isWordLike
	).length;
	return {
		words,
		characters: [...text].length,
		charactersWithoutSpaces: [...text.replaceAll(" ", "")].length,
		minutes: Math.ceil(words / readingSpeed)
	};
}
