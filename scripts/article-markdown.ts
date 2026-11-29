import katex from "katex";

const markdownOptions = { noHtmlBlocks: true, noHtmlSpans: true };

export function renderArticleMarkdown(source: string) {
	const math: string[] = [];
	let prefix = "TEDUMATHPLACEHOLDER";
	while (source.includes(prefix)) prefix += "X";
	function render(tex: string, displayMode: boolean) {
		try {
			const html = katex.renderToString(tex.trim(), {
				strict: false,
				displayMode,
				throwOnError: true,
				trust: false,
				output: "htmlAndMathml"
			});
			math.push(html);
			return prefix + (math.length - 1) + "END";
		} catch {
			const label = displayMode ? "div" : "span";
			math.push(
				"<" +
					label +
					' class="math-fallback"><code>' +
					Bun.escapeHTML(tex.trim()) +
					"</code></" +
					label +
					">"
			);
			return prefix + (math.length - 1) + "END";
		}
	}

	const parsed = source.replace(
		/(^ {0,3}(`{3,}|~{3,})[ \t]*([^\n]*)\n([\s\S]*?)^ {0,3}\2[ \t]*(?=\n|$))|(`+)([^\n]*?)\5|\\\\|\\\$|\\\[([\s\S]+?)\\\]|\\\(([^\n]+?)\\\)|\$\$([\s\S]+?)\$\$|\$(?!\s)((?:\\[^\n]|[^$\\\n])+?)\$(?!\d)/gm,
		(match, fence, _marker, language, contents, _ticks, _code, bracket, parenthesis, double, single) => {
			if (fence) {
				const type = language.trim().toLowerCase();
				if (["math", "latex", "tex", "katex"].includes(type)) return render(contents, true);
				if (type === "mmd") return fence.replace(/^( {0,3}`{3,}| {0,3}~{3,})[ \t]*mmd/i, "$1mermaid");
				return fence;
			}
			const tex = bracket ?? parenthesis ?? double ?? single;
			return tex === undefined ? match : render(tex, bracket !== undefined || double !== undefined);
		}
	);
	return Bun.markdown
		.html(parsed, markdownOptions)
		.replace(
			new RegExp(`(?:<p>${prefix}(\\d+)END</p>|${prefix}(\\d+)END)`, "g"),
			(_, standalone, inline) => math[Number(standalone ?? inline)]
		);
}
