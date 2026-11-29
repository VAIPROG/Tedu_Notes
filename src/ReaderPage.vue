<script setup lang="ts">
import { onMounted, ref } from "vue";
import { BookOpen, ChevronRight, List } from "@lucide/vue";
import Comments from "./Comments.vue";
import ShareMenu from "./ShareMenu.vue";
import Github from "./GithubIcon.vue";

const props = defineProps({ note: Object, category: String, date: String, github: String });
const emit = defineEmits(["navigate", "tag"]);
const active = ref("");
const toc = ref(null);
onMounted(async () => {
	const diagrams = [...document.querySelectorAll("pre > code.language-mermaid")];
	if (diagrams.length) {
		const { default: mermaid } = await import("mermaid");
		mermaid.initialize({ startOnLoad: false, theme: "dark", securityLevel: "strict" });
		for (const [index, node] of diagrams.entries()) {
			try {
				const { svg } = await mermaid.render("diagram-" + index, node.textContent || "");
				if (node.isConnected) node.parentElement.outerHTML = svg;
			} catch {
				/* Keep the original diagram source. */
			}
		}
	}
	if (toc.value && matchMedia("(max-width: 820px)").matches) toc.value.open = false;
});
function jump(id) {
	const section = document.getElementById("part-" + id);
	if (!section) return;
	active.value = id;
	if (toc.value && matchMedia("(max-width: 820px)").matches) toc.value.open = false;
	section.scrollIntoView({ block: "start" });
	section.focus({ preventScroll: true });
}
</script>

<template>
	<main id="main" class="wrap reader-page">
		<nav class="breadcrumbs meta" aria-label="Расположение записи">
			<a
				:href="
					note.collection === 'preface'
						? note.lang === 'en'
							? 'en/preface/'
							: 'preface/'
						: note.category === 'dev'
							? '#blog'
							: '#notes'
				"
				@click="
					emit(
						'navigate',
						$event,
						note.collection === 'preface' ? 'preface' : note.category === 'dev' ? 'blog' : 'notes'
					)
				">
				{{
					note.collection === "preface"
						? "Предисловие"
						: note.category === "dev"
							? "Дев-блог"
							: "Конспекты"
				}}
			</a>
			<template v-if="note.collection === 'note'"
				><ChevronRight :size="13" /><span>{{ category }}</span></template
			>
		</nav>
		<header class="reader-header">
			<div class="reader-meta meta">
				<span v-if="note.draft" class="draft-label">Черновик</span>
				<time class="label-mono" :datetime="note.date">{{ date }}</time>
				<span>{{ note.draft ? "Концепт TEDU Notes" : "Вадим Христенко" }}</span>
			</div>
			<h1 class="page-title">{{ note.title }}</h1>
			<p class="page-deck">{{ note.description }}</p>
			<div class="actions reader-actions">
				<ShareMenu :note="note" />
				<a v-if="!note.draft" class="secondary-button" :href="'markdown/' + note.route + 'index.md'"
					><BookOpen :size="16" /> Markdown</a
				>
			</div>
		</header>
		<div class="reader-grid">
			<article class="reader-body">
				<div class="prose reader-intro" v-html="note.html"></div>
				<section
					v-for="section in note.sections"
					:id="'part-' + section.id"
					:key="section.id"
					tabindex="-1">
					<h2 class="section-title">{{ section.title }}</h2>
					<div class="prose" v-html="section.html"></div>
				</section>
				<div class="reader-tags">
					<button v-for="tag in note.tags" :key="tag" @click="emit('tag', tag)">#{{ tag }}</button>
				</div>
				<section class="discussion">
					<Comments :term="note.route" :lang="note.lang" />
					<h2 class="section-title">Обсуждение</h2>
					<p class="meta">Вопросы и дополнения к конспектам собираются на GitHub.</p>
					<a class="secondary-button" :href="github + '/discussions'"
						><Github :size="17" /> Открыть обсуждения</a
					>
				</section>
			</article>
			<aside v-if="note.sections.length" class="toc">
				<details ref="toc" open>
					<summary><List :size="16" /> В конспекте</summary>
					<nav aria-label="Оглавление">
						<a
							v-for="section in note.sections"
							:key="section.id"
							:href="'#part-' + section.id"
							:aria-current="active === section.id ? 'location' : undefined"
							@click.prevent="jump(section.id)"
							>{{ section.title }}</a
						>
					</nav>
				</details>
			</aside>
		</div>
	</main>
</template>
