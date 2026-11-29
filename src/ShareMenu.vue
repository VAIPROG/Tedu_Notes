<script setup lang="ts">
import { computed, ref } from "vue";
import { Check, Copy, Download, Share2, X } from "@lucide/vue";
import type archive from "./notes.generated.json";
import { destinations, exportsFor } from "./sharing";

const props = defineProps<{ note: (typeof archive)[number] }>();
const dialog = ref<HTMLDialogElement>();
const address = ref<HTMLInputElement>();
const trigger = ref<HTMLButtonElement>();
const showMore = ref(false);
const opened = ref(false);
const copied = ref(false);
const status = ref("");
const networks = computed(() => destinations(props.note));
const files = computed(() => (opened.value ? exportsFor(props.note) : []));
const nativeShare = typeof navigator.share === "function";

function open() {
	showMore.value = false;
	copied.value = false;
	status.value = "";
	opened.value = true;
	dialog.value?.showModal();
}
function close() {
	dialog.value?.close();
}
async function shareNative() {
	try {
		await navigator.share({ title: props.note.title, url: props.note.url });
	} catch (error) {
		if (!(error instanceof DOMException && error.name === "AbortError"))
			status.value = "Выбери сервис из списка";
	}
}
async function copy() {
	try {
		await navigator.clipboard.writeText(props.note.url);
		copied.value = true;
		status.value = "Ссылка скопирована";
	} catch {
		address.value?.focus();
		address.value?.select();
		status.value = "Ссылка выделена";
	}
}
</script>

<template>
	<button
		ref="trigger"
		class="secondary-button share-trigger"
		type="button"
		aria-haspopup="dialog"
		@click="open">
		<Share2 :size="16" /> Поделиться
	</button>
	<Teleport to="body">
		<dialog
			ref="dialog"
			class="share-dialog"
			aria-labelledby="share-title"
			@close="trigger?.focus()"
			@click.self="close">
			<div class="share-panel">
				<header class="share-heading">
					<div>
						<h2 id="share-title">Поделиться</h2>
						<p>{{ note.title }}</p>
					</div>
					<button class="icon-button" type="button" aria-label="Закрыть" @click="close">
						<X :size="20" />
					</button>
				</header>
				<div class="share-link" v-if="!note.draft">
					<input
						ref="address"
						class="label-mono"
						aria-label="Ссылка на запись"
						:value="note.url"
						readonly
						@focus="address?.select()" />
					<button class="primary-button" type="button" @click="copy">
						<Check v-if="copied" :size="16" /><Copy v-else :size="16" />
						{{ copied ? "Скопировано" : "Копировать ссылку" }}
					</button>
				</div>
				<p v-if="status" class="meta share-feedback" role="status">{{ status }}</p>
				<section v-if="!note.draft" class="share-group" aria-labelledby="share-services">
					<h3 id="share-services">Отправить через</h3>
					<div id="share-destinations" class="share-options">
						<a
							v-for="network in networks.slice(0, showMore ? networks.length : 4)"
							:key="network.name"
							class="secondary-button"
							:href="network.href"
							target="_blank"
							rel="noopener noreferrer"
							>{{ network.name }}</a
						>
						<button
							v-if="nativeShare"
							class="secondary-button"
							type="button"
							@click="shareNative">
							Другие приложения
						</button>
					</div>
					<button
						type="button"
						class="secondary-button share-more"
						:aria-expanded="showMore"
						aria-controls="share-destinations"
						@click="showMore = !showMore">
						{{ showMore ? "Свернуть список" : "Все сервисы" }}
					</button>
				</section>
				<section class="share-group" aria-labelledby="share-downloads">
					<h3 id="share-downloads">Скачать запись</h3>
					<div class="share-options">
						<a
							v-for="file in files"
							:key="file.name"
							class="secondary-button"
							:href="file.href"
							:download="file.filename"
							><Download :size="15" /> {{ file.name }}</a
						>
					</div>
				</section>
			</div>
		</dialog>
	</Teleport>
</template>
