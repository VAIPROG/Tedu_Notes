<script setup lang="ts">
import { computed, ref } from "vue";
import { Copy, Download } from "@lucide/vue";
import feeds from "./feeds.generated.json";

const collections = [
	{ id: "all", title: "Все записи" },
	{ id: "notes", title: "Конспекты" },
	{ id: "dev", title: "Дев-блог" }
];
const formats = [
	{ name: "RSS 1.0 / RDF", detail: "RDF-версия ленты для совместимых клиентов.", suffix: "rss1.rdf" },
	{ name: "h-feed", detail: "HTML-лента с микроформатами h-entry.", suffix: "h-feed.html" },
	{ name: "RSS 2.0", detail: "Лента для Feedly, NetNewsWire и других читалок.", suffix: "rss.xml" },
	{
		name: "Atom 1.0",
		detail: "XML-лента с отдельными полями для публикации и обновления.",
		suffix: "atom.xml"
	},
	{ name: "JSON Feed 1.1", detail: "Лента для читалок и скриптов, работающих с JSON.", suffix: "feed.json" }
];
const downloads = [
	{ name: "llms.txt", detail: "Указатель материалов для ИИ-агентов.", path: "llms.txt" },
	{
		name: "llms-full.txt",
		detail: "Все материалы с источниками в одном файле.",
		path: "llms-full.txt"
	},
	{ name: "JSONL", detail: "Один материал с тегами и Markdown на строку.", path: "agents/entries.jsonl" },
	{
		name: "OPML 2.0",
		detail: "Импорт сразу нескольких лент в читалку.",
		path: "subscriptions/tedu-notes.opml"
	},
	{
		name: "JSON-индекс",
		detail: "Заголовки, даты, теги и ссылки одним файлом.",
		path: "subscriptions/index.json"
	},
	{
		name: "XML Sitemap",
		detail: "Список адресов опубликованных материалов для поисковиков.",
		path: "subscriptions/sitemap.xml"
	}
];
const collection = ref("all");
const selected = ref(null);
const copyStatus = ref("");
const source = ref(null);
const feedByPath = Object.fromEntries(feeds.map(feed => [feed.path, feed]));
const currentFormats = computed(() =>
	formats.map(format => ({
		...format,
		path: "subscriptions/" + collection.value + "/" + format.suffix
	}))
);
const active = ref({ content: "" });
async function select(path: string) {
	selected.value = selected.value === path ? null : path;
	copyStatus.value = "";
	if (selected.value !== path) return;
	active.value = { content: "Загрузка…" };
	try {
		const response = await fetch(new URL(path, document.baseURI));
		if (!response.ok) throw Error();
		const content = await response.text();
		if (selected.value === path) active.value = { content };
	} catch {
		if (selected.value === path) active.value = { content: "Не удалось загрузить ленту" };
	}
}
function changeCollection(id) {
	collection.value = id;
	selected.value = null;
}
async function copy() {
	try {
		await navigator.clipboard.writeText(active.value.content);
		copyStatus.value = "Скопировано";
	} catch {
		const field = Array.isArray(source.value) ? source.value[0] : source.value;
		field?.select();
		copyStatus.value = "Текст выделен";
	}
}
function downloadHref(path) {
	return new URL(path, document.baseURI).href;
}
</script>

<template>
	<main id="main" class="wrap section-page subscriptions-page">
		<header class="page-head">
			<h1 class="page-title">Подписка</h1>
			<p class="page-deck">
				Выбери, какие записи читать, и формат для своей читалки. Здесь можно открыть и скачать ленты.
			</p>
		</header>

		<section aria-labelledby="feeds-heading">
			<div class="section-bar">
				<h2 id="feeds-heading" class="section-title">Ленты</h2>
				<div class="filters" role="group" aria-label="Раздел ленты">
					<button
						v-for="item in collections"
						:key="item.id"
						:aria-pressed="collection === item.id"
						@click="changeCollection(item.id)">
						{{ item.title }}
					</button>
				</div>
			</div>
			<div class="format-list">
				<div v-for="format in currentFormats" :key="format.path">
					<div class="format-row">
						<div>
							<h3>{{ format.name }}</h3>
							<p>{{ format.detail }}</p>
						</div>
						<div class="actions">
							<button
								class="secondary-button"
								:aria-expanded="selected === format.path"
								@click="select(format.path)">
								Исходник
							</button>
							<a
								class="icon-button"
								:aria-label="'Скачать ' + format.name"
								:href="downloadHref(format.path)"
								:download="format.suffix"
								><Download :size="17"
							/></a>
						</div>
					</div>
					<div v-if="selected === format.path" class="feed-source">
						<div>
							<button class="secondary-button" @click="copy">
								<Copy :size="15" /> {{ copyStatus || "Копировать содержимое" }}
							</button>
						</div>
						<textarea
							ref="source"
							:value="active.content"
							:aria-label="format.name + ', исходный текст'"
							readonly
							rows="9"></textarea>
					</div>
				</div>
			</div>
		</section>

		<section class="other-formats" aria-labelledby="exports-heading">
			<div class="section-bar"><h2 id="exports-heading" class="section-title">Импорт и данные</h2></div>
			<div class="format-list">
				<div v-for="format in downloads" :key="format.path" class="format-row">
					<div>
						<h3>{{ format.name }}</h3>
						<p>{{ format.detail }}</p>
					</div>
					<a
						class="icon-button"
						:aria-label="'Скачать ' + format.name"
						:href="downloadHref(format.path)"
						:download="format.path.split('/').at(-1)"
						><Download :size="17"
					/></a>
				</div>
			</div>
		</section>
	</main>
</template>
