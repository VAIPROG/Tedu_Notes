<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { MessageCircle } from "@lucide/vue";

const props = defineProps<{ term: string; lang: string }>();
const mount = ref<HTMLElement>();
const state = ref<"loading" | "ready" | "failed">("loading");
let timeout: ReturnType<typeof setTimeout>;

function receive(event: MessageEvent) {
	const frame = mount.value?.querySelector("iframe");
	if (event.origin !== "https://giscus.app" || event.source !== frame?.contentWindow || !event.data?.giscus)
		return;
	const message = event.data.giscus;
	if (message.error) {
		clearTimeout(timeout);
		state.value = "failed";
	} else if (message.discussion || message.resizeHeight) {
		clearTimeout(timeout);
		state.value = "ready";
	}
}
onMounted(() => {
	window.addEventListener("message", receive);
	const script = document.createElement("script");
	script.src = "https://giscus.app/client.js";
	Object.assign(script.dataset, {
		repo: "VAIPROG/Tedu_Notes",
		repoId: "R_kgDOP6IbIQ",
		category: "Announcements",
		categoryId: "DIC_kwDOP6IbIc4CwLZw",
		mapping: "specific",
		term: props.term,
		strict: "1",
		reactionsEnabled: "1",
		emitMetadata: "1",
		inputPosition: "top",
		theme: "transparent_dark",
		lang: props.lang === "en" ? "en" : "ru"
	});
	script.async = true;
	script.crossOrigin = "anonymous";
	script.onerror = () => {
		state.value = "failed";
		clearTimeout(timeout);
	};
	timeout = setTimeout(() => {
		if (state.value === "loading") state.value = "failed";
	}, 18000);
	mount.value?.append(script);
});
onUnmounted(() => {
	clearTimeout(timeout);
	window.removeEventListener("message", receive);
});
</script>

<template>
	<section class="discussion reader-discussion" aria-labelledby="comments-title">
		<div class="comments-heading">
			<div>
				<h2 class="section-title" id="comments-title"><MessageCircle :size="21" /> Комментарии</h2>
				<p class="meta">Чтобы написать комментарий, войди через GitHub.</p>
			</div>
			<a class="secondary-button" href="https://github.com/VAIPROG/Tedu_Notes/discussions"
				>Обсуждения на GitHub</a
			>
		</div>
		<div class="comments-frame">
			<p v-if="state === 'loading'" class="meta comments-state" role="status">Загружаем комментарии…</p>
			<p v-if="state === 'failed'" class="meta comments-state" role="status">
				Комментарии не загрузились. Открой обсуждения на GitHub.
			</p>
			<div ref="mount" class="giscus"></div>
		</div>
	</section>
</template>
