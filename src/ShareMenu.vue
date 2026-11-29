<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { Copy, Download, Link2, Send, Share2 } from "@lucide/vue";

import { destinations, exportsFor } from "./sharing.ts";
const props = defineProps({ note: { type: Object, required: true } });
const menu = ref(null);
const trigger = ref(null);
const manual = ref(null);
const status = ref("");
const showUrl = ref(false);
const networks = computed(() => destinations(props.note));
const files = computed(() => exportsFor(props.note));
const nativeShare = typeof navigator.share === "function";
async function shareNative() {
	try {
		await navigator.share({ title: props.note.title, url: props.note.url });
	} catch (e) {
		if (e.name !== "AbortError") status.value = "Выберите сервис из списка";
	}
}
async function copy() {
	try {
		await navigator.clipboard.writeText(props.note.url);
		status.value = "Ссылка скопирована";
		showUrl.value = false;
	} catch {
		showUrl.value = true;
	}
}
function close() {
	menu.value.open = false;
	trigger.value.focus();
}
function outside(event) {
	if (menu.value?.open && !menu.value.contains(event.target)) menu.value.open = false;
}
onMounted(() => document.addEventListener("pointerdown", outside));
onUnmounted(() => document.removeEventListener("pointerdown", outside));
</script>

<template>
	<details ref="menu" class="share menu-anchor" @keydown.esc.prevent.stop="close">
		<summary ref="trigger" class="secondary-button"><Share2 :size="16" /> Поделиться</summary>
		<div class="glass menu-surface share-surface">
			<button v-if="!note.draft" class="menu-item" type="button" @click="copy">
				<Copy :size="16" /> Копировать ссылку
			</button>
			<div v-if="showUrl" class="field share-url">
				<Link2 :size="14" /><input
					ref="manual"
					aria-label="Ссылка для копирования"
					:value="note.url"
					readonly
					@focus="manual.select()" />
			</div>
			<button v-if="nativeShare && !note.draft" class="menu-item" @click="shareNative">
				Системное меню
			</button>
			<details v-if="!note.draft">
				<summary class="menu-item">Социальные сети · {{ networks.length - 1 }} и почта</summary>
				<a
					v-for="network in networks"
					:key="network.name"
					class="menu-item"
					:href="network.href"
					target="_blank"
					rel="noopener noreferrer"
					>{{ network.name }}</a
				>
			</details>
			<a
				v-for="file in files"
				:key="file.name"
				class="menu-item"
				:href="file.href"
				:download="file.filename"
				><Download :size="15" /> Скачать {{ file.name }}</a
			>
			<p v-if="status" class="meta share-status" role="status">{{ status }}</p>
		</div>
	</details>
</template>
