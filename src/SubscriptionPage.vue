<script setup lang="ts">
import { computed, ref } from "vue";
import { Copy, Download } from "@lucide/vue";
import archive from "./notes.generated.json";
import {
	collections,
	collectionView,
	downloadView,
	exportsList,
	formats,
	subscriptionPath
} from "./subscriptions";

const props = defineProps<{ locale: string; collectionId?: string; itemId?: string }>();
const collection = computed(() => collectionView(props.collectionId ?? ""));
const item = computed(() => downloadView(props.collectionId ?? "", props.itemId ?? ""));
const clipboard = ref("");
const urlField = ref<HTMLInputElement>();
const url = computed(() => (item.value ? new URL(item.value.path, document.baseURI).href : ""));
const index = computed(() => subscriptionPath(props.locale));

const entries = archive.filter(note => note.published && ["note", "jotting"].includes(note.collection));
const streamEntries = (id: string) =>
	entries.filter(
		note => id === "all" || (id === "dev" ? note.collection === "jotting" : note.collection === "note")
	);
const preview = ref("");
const previewState = ref<"idle" | "loading" | "ready" | "failed">("idle");
const previewTruncated = ref(false);
const previewLimit = 6000;
const date = new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Moscow", dateStyle: "medium" });
async function loadPreview() {
	if (!item.value || previewState.value === "loading" || previewState.value === "ready") return;
	previewState.value = "loading";
	try {
		const response = await fetch(url.value);
		if (!response.ok) throw Error(String(response.status));
		const text = new TextDecoder("utf-8", { fatal: true }).decode(await response.arrayBuffer());
		preview.value = text.slice(0, previewLimit);
		previewTruncated.value = text.length > previewLimit;
		previewState.value = "ready";
	} catch {
		previewState.value = "failed";
	}
}
async function copyLink() {
	try {
		await navigator.clipboard.writeText(url.value);
		clipboard.value = "Адрес скопирован";
	} catch {
		urlField.value?.focus();
		urlField.value?.select();
		clipboard.value = "Адрес выделен";
	}
}
</script>

<template>
	<main id="main" class="wrap section-page subscriptions-page">
		<nav v-if="collection || item" class="meta subscription-breadcrumb" aria-label="Путь к подписке">
			<a :href="index" class="link-underlined">Подписка</a>
			<a
				v-if="item && collection"
				:href="subscriptionPath(locale, collection.id)"
				class="link-underlined"
				>{{ collection.title }}</a
			>
		</nav>
		<header class="editorial-header subscription-header">
			<h1 class="page-title">{{ item?.name || collection?.title || "Подписка" }}</h1>
			<p class="page-deck">
				{{ item?.detail || collection?.detail || "Выбери поток и формат для своей читалки." }}
			</p>
		</header>

		<div v-if="item" class="subscription-content">
			<section class="subscription-detail" aria-labelledby="address-title">
				<h2 id="address-title" class="section-title">
					{{ collection ? "Адрес ленты" : "Адрес файла" }}
				</h2>
				<label class="subscription-address">
					<span class="meta">{{ collection ? "Ссылка для читалки" : "Прямая ссылка" }}</span>
					<input
						ref="urlField"
						class="label-mono"
						:value="url"
						readonly
						@focus="urlField?.select()" />
				</label>
				<div class="actions">
					<button type="button" class="primary-button" @click="copyLink">
						<Copy :size="16" /> Копировать адрес
					</button>
					<a class="secondary-button" :href="url"><span>Открыть файл</span></a>
					<a class="secondary-button" :href="url" :download="item.path.split('/').at(-1)"
						><Download :size="16" /> Скачать</a
					>
				</div>
				<p v-if="clipboard" role="status" class="meta">{{ clipboard }}</p>
				<details class="subscription-source" @toggle="$event.target.open && loadPreview()">
					<summary>Показать содержимое файла</summary>
					<p v-if="previewState === 'loading'" class="meta" role="status">Загрузка…</p>
					<p v-else-if="previewState === 'failed'" class="meta" role="status">
						Не удалось загрузить содержимое. Попробуй открыть файл напрямую.
					</p>
					<template v-else-if="previewState === 'ready'">
						<p v-if="previewTruncated" class="meta">
							Первые {{ previewLimit }} символов. Полный файл доступен для скачивания.
						</p>
						<pre
							tabindex="0"
							:aria-label="'Содержимое ' + item.name"><code>{{ preview }}</code></pre>
					</template>
				</details>
			</section>
			<aside class="subscription-help">
				<h2 class="section-title">
					{{
						item.id === "opml"
							? "Как импортировать OPML"
							: collection
								? "Как добавить ленту"
								: "Другие выгрузки"
					}}
				</h2>
				<ol v-if="item.id === 'opml'">
					<li>Скачай файл OPML.</li>
					<li>В читалке выбери импорт подписок из OPML.</li>
					<li>Выбери нужные потоки после импорта.</li>
				</ol>
				<ol v-else-if="collection">
					<li>Скопируй адрес ленты.</li>
					<li>В читалке открой добавление подписки по адресу.</li>
					<li>Вставь ссылку и подтверди подписку.</li>
				</ol>
				<p v-else class="meta">Другие машиночитаемые файлы собраны в каталоге подписок.</p>
				<a
					:href="
						item.id === 'opml'
							? index
							: collection
								? subscriptionPath(locale, collection.id)
								: index
					"
					class="link-underlined"
					>{{ collection ? "Все форматы этого потока" : "Каталог подписок" }}</a
				>
			</aside>
		</div>

		<section v-else-if="collection" class="subscription-list" aria-labelledby="formats-title">
			<h2 id="formats-title" class="section-title">Форматы</h2>
			<a
				v-for="format in formats"
				:key="format.id"
				class="subscription-row"
				:href="subscriptionPath(locale, collection.id, format.id)">
				<strong>{{ format.name }}</strong
				><span>{{ format.detail }}</span>
			</a>
		</section>

		<template v-else>
			<section class="subscription-list" aria-labelledby="streams-title">
				<h2 id="streams-title" class="section-title">Ленты</h2>
				<a
					v-for="stream in collections"
					:key="stream.id"
					class="subscription-row"
					:href="subscriptionPath(locale, stream.id)">
					<strong>{{ stream.title }}</strong
					><span
						>{{ stream.detail }}
						<small>{{ streamEntries(stream.id).length }} записей</small></span
					>
				</a>
			</section>
			<section class="subscription-list" aria-labelledby="export-title">
				<h2 id="export-title" class="section-title">Экспорт и данные</h2>
				<a
					v-for="file in exportsList"
					:key="file.id"
					class="subscription-row"
					:href="subscriptionPath(locale, 'exports', file.id)">
					<strong>{{ file.name }}</strong
					><span>{{ file.detail }}</span>
				</a>
			</section>
		</template>
		<section v-if="item?.id === 'opml'" class="subscription-list" aria-labelledby="opml-contents">
			<h2 id="opml-contents" class="section-title">Подписки в файле</h2>
			<a
				v-for="stream in collections"
				:key="stream.id"
				class="subscription-row"
				:href="subscriptionPath(locale, stream.id, 'rss')">
				<strong>{{ stream.title }}</strong
				><span>{{ stream.detail }}</span>
			</a>
		</section>

		<section v-if="collection" class="subscription-list" aria-labelledby="latest-feed">
			<h2 id="latest-feed" class="section-title">Последние записи в ленте</h2>
			<a
				v-for="entry in streamEntries(collection.id).slice(0, 5)"
				:key="entry.id"
				:href="entry.route"
				class="subscription-row">
				<time :datetime="entry.published" class="meta label-mono">{{
					date.format(new Date(entry.published))
				}}</time>
				<strong>{{ entry.title }}</strong>
			</a>
		</section>
		<section v-else-if="!item" class="subscription-list" aria-labelledby="choose-format">
			<h2 id="choose-format" class="section-title">С чего начать</h2>
			<div class="subscription-recommendations">
				<a :href="subscriptionPath(locale, 'all', 'rss')" class="secondary-button"
					>RSS для всех записей</a
				>
				<a :href="subscriptionPath(locale, 'exports', 'opml')" class="secondary-button"
					>Импортировать потоки через OPML</a
				>
			</div>
		</section>
	</main>
</template>
