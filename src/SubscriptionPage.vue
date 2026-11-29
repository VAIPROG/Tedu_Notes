<script setup lang="ts">
import { computed, ref } from "vue";
import { Copy, Download } from "@lucide/vue";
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

		<section v-if="item" class="subscription-detail" aria-labelledby="address-title">
			<h2 id="address-title" class="section-title">{{ collection ? "Адрес ленты" : "Адрес файла" }}</h2>
			<label class="subscription-address">
				<span class="meta">{{ collection ? "Ссылка для читалки" : "Прямая ссылка" }}</span>
				<input ref="urlField" class="label-mono" :value="url" readonly @focus="urlField?.select()" />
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
			<p v-if="collection" class="meta">
				Скопируй адрес, затем вставь его в поле добавления ленты в читалке.
			</p>
		</section>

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
					><span>{{ stream.detail }}</span>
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
	</main>
</template>
