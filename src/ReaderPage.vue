<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { BookOpen, ChevronRight, Download, List, X } from "@lucide/vue";
import type archive from "./notes.generated.json";
import { observeDiagrams } from "./diagrams";
import Comments from "./Comments.vue";
import ShareMenu from "./ShareMenu.vue";

const props = defineProps<{
	note: (typeof archive)[number];
	related: typeof archive;
	category: string;
}>();
const number = new Intl.NumberFormat(props.note.lang);
const date = new Intl.DateTimeFormat(props.note.lang, { timeZone: "Europe/Moscow", dateStyle: "long" });
const article = ref<HTMLElement>();
const progress = ref(0);
const contentStats = computed(() => props.note.stats);
const diagramDialog = ref<HTMLDialogElement>();
const diagram = ref({ uri: "", number: 0 });
let stopDiagrams: (() => void) | undefined;
function openDiagram(svg: string, number: number) {
	diagram.value = { uri: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg), number };
	diagramDialog.value?.showModal();
}
function updateProgress() {
	if (!article.value) return;
	const rect = article.value.getBoundingClientRect();
	progress.value = Math.min(
		100,
		Math.max(0, Math.round(((innerHeight - rect.top) / Math.max(rect.height, 1)) * 100))
	);
}
onUnmounted(() => {
	stopDiagrams?.();
	window.removeEventListener("scroll", updateProgress);
	window.removeEventListener("resize", updateProgress);
});
const emit = defineEmits(["navigate", "tag"]);
const active = ref("");
const toc = ref(null);
onMounted(() => {
	window.addEventListener("scroll", updateProgress, { passive: true });
	window.addEventListener("resize", updateProgress);
	updateProgress();
	for (const code of article.value?.querySelectorAll<HTMLElement>("pre > code:not(.language-mermaid)") ??
		[]) {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "secondary-button code-copy";
		button.textContent = "Копировать код";
		button.onclick = async () => {
			try {
				await navigator.clipboard.writeText(code.textContent ?? "");
				button.textContent = "Скопировано";
			} catch {
				const selection = window.getSelection();
				const range = document.createRange();
				range.selectNodeContents(code);
				selection?.removeAllRanges();
				selection?.addRange(range);
				button.textContent = "Код выделен";
			}
		};
		code.parentElement?.before(button);
	}

	if (article.value) stopDiagrams = observeDiagrams(article.value, openDiagram);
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
			<h1 class="page-title">{{ note.title }}</h1>
			<p v-if="note.description !== note.title" class="page-deck">{{ note.description }}</p>
			<dl class="article-metadata">
				<div v-if="note.authors.length">
					<dt>{{ note.authors.length === 1 ? "Автор" : "Авторы" }}</dt>
					<dd>{{ note.authors.join(", ") }}</dd>
				</div>
				<div v-if="note.published">
					<dt>Опубликовано</dt>
					<dd>
						<time :datetime="note.published">{{ date.format(new Date(note.published)) }}</time>
					</dd>
				</div>
				<div v-if="note.updated && note.updated !== note.published">
					<dt>Обновлено</dt>
					<dd>
						<time :datetime="note.updated">{{ date.format(new Date(note.updated)) }}</time>
					</dd>
				</div>
				<div v-if="note.series">
					<dt>Серия</dt>
					<dd>{{ note.series }}</dd>
				</div>
				<div>
					<dt>Объём и время</dt>
					<dd>
						{{ number.format(contentStats.words) }} слов ·
						{{ number.format(contentStats.characters) }} символов · ~{{ contentStats.minutes }}
						мин
					</dd>
				</div>
			</dl>
			<details class="reader-statistics">
				<summary>Как считается объём</summary>
				<p>
					{{ number.format(contentStats.charactersWithoutSpaces) }} символов без пробелов.
					Статистика считается по тексту статьи. Время чтения рассчитано по 220 словам в минуту.
				</p>
			</details>
			<div class="actions reader-actions">
				<ShareMenu :note="note" />
				<a v-if="!note.draft" class="secondary-button" :href="'markdown/' + note.route + 'index.md'"
					><BookOpen :size="16" /> Markdown</a
				>
			</div>
		</header>
		<progress class="reader-progress" :value="progress" max="100" aria-label="Прогресс чтения"></progress>
		<div class="reader-grid">
			<article class="reader-body">
				<div ref="article">
					<div class="prose reader-intro" v-html="note.html"></div>
					<section
						v-for="section in note.sections"
						:id="'part-' + section.id"
						:key="section.id"
						tabindex="-1">
						<h2 class="section-title">{{ section.title }}</h2>
						<div class="prose" v-html="section.html"></div>
					</section>
				</div>
				<div class="reader-tags">
					<button v-for="tag in note.tags" :key="tag" @click="emit('tag', tag)">#{{ tag }}</button>
				</div>
				<section v-if="related.length" class="related-notes">
					<h2 class="section-title">По теме</h2>
					<ul>
						<li v-for="entry in related" :key="entry.id">
							<a class="link-underlined" :href="entry.route">{{ entry.title }}</a>
						</li>
					</ul>
				</section>
				<Comments :term="note.route" :lang="note.lang" />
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
	<Teleport to="body">
		<dialog
			ref="diagramDialog"
			class="share-dialog diagram-dialog"
			aria-labelledby="diagram-title"
			@click.self="diagramDialog?.close()">
			<div class="share-panel">
				<header class="share-heading">
					<h2 id="diagram-title">Схема {{ diagram.number }}</h2>
					<button
						class="icon-button"
						type="button"
						aria-label="Закрыть схему"
						@click="diagramDialog?.close()">
						<X :size="20" />
					</button>
				</header>
				<div class="diagram-viewport" tabindex="0" aria-label="Просмотр схемы">
					<img v-if="diagram.uri" :src="diagram.uri" :alt="'Схема ' + diagram.number" />
				</div>
				<a
					class="secondary-button"
					:href="diagram.uri"
					:download="'diagram-' + diagram.number + '.svg'"
					><Download :size="15" /> Скачать SVG</a
				>
			</div>
		</dialog>
	</Teleport>
</template>
