<script setup lang="ts">
import { onMounted, ref } from "vue";
const props = defineProps<{ term: string; lang: string }>();
const mount = ref<HTMLElement>();
onMounted(() => {
	const el = document.createElement("script");
	el.src = "https://giscus.app/client.js";
	const settings = {
		repo: "VAIPROG/Tedu_Notes",
		repoId: "R_kgDOP6IbIQ",
		category: "Announcements",
		categoryId: "DIC_kwDOP6IbIc4CwLZw",
		mapping: "specific",
		term: props.term,
		strict: "1",
		reactionsEnabled: "1",
		theme: "dark",
		lang: props.lang,
		loading: "lazy"
	};
	Object.assign(el.dataset, settings);
	el.async = true;
	el.crossOrigin = "anonymous";
	mount.value?.append(el);
});
</script>
<template><div ref="mount" class="giscus"></div></template>
