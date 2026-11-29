let renderer: ReturnType<typeof setup> | undefined;
let sequence = 0;

async function setup() {
	const { default: mermaid } = await import("mermaid");
	mermaid.initialize({
		startOnLoad: false,
		theme: "dark",
		securityLevel: "strict",
		htmlLabels: false,
		suppressErrorRendering: true
	});
	return mermaid;
}

export function observeDiagrams(article: HTMLElement, onDiagram: (svg: string, number: number) => void) {
	let queue = Promise.resolve();
	let stopped = false;
	const diagrams = [...article.querySelectorAll("pre > code.language-mermaid")];
	const observer = new IntersectionObserver(
		records => {
			for (const record of records) {
				if (!record.isIntersecting) continue;
				const source = record.target;
				observer.unobserve(source);
				const number = diagrams.indexOf(source) + 1;
				queue = queue.then(async () => {
					if (stopped || !source.isConnected) return;
					try {
						const mermaid = await (renderer ??= setup());
						const { svg } = await mermaid.render(
							"tedu-diagram-" + sequence++,
							source.textContent ?? ""
						);
						if (stopped || !source.isConnected) return;
						const media = document.createElement("div");
						media.className = "diagram-image";
						media.innerHTML = svg;
						const figure = document.createElement("figure");
						figure.className = "article-diagram";
						const toolbar = document.createElement("figcaption");
						const expand = document.createElement("button");
						expand.type = "button";
						expand.className = "secondary-button";
						expand.textContent = "Увеличить схему";
						expand.onclick = () => onDiagram(svg, number);
						const details = document.createElement("details");
						const summary = document.createElement("summary");
						summary.textContent = "Исходник Mermaid";
						const pre = source.parentElement!;
						pre.replaceWith(figure);
						details.append(summary, pre);
						toolbar.append(expand, details);
						figure.append(media, toolbar);
					} catch {
						// Retain the original source when a diagram cannot be parsed.
					}
				});
			}
		},
		{ rootMargin: "900px" }
	);
	for (const code of diagrams) observer.observe(code);
	return () => {
		stopped = true;
		observer.disconnect();
	};
}
