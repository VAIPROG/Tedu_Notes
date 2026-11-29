<script setup lang="ts">
import { Rss } from "@lucide/vue";

defineProps({ entries: Array, formatDate: Function });
const emit = defineEmits(["navigate"]);
</script>

<template>
	<main id="main" class="wrap section-page journal-page">
		<header class="page-head">
			<h1 class="page-title">Дев-блог</h1>
			<p class="page-deck">
				Записи о том, как появился сайт, что меняется в конспектах и как устроена их сборка.
			</p>
			<a
				class="secondary-button"
				href="#subscriptions"
				@click="emit('navigate', $event, 'subscriptions')"
				><Rss :size="16" /> Подписаться</a
			>
		</header>
		<div class="index">
			<a
				v-for="entry in entries"
				:key="entry.id"
				class="index-row"
				:href="'#note-' + entry.id"
				@click="emit('navigate', $event, 'note-' + entry.id)">
				<time class="label-mono meta" :datetime="entry.date">{{ formatDate(entry.date) }}</time>
				<div class="index-text">
					<h2>{{ entry.title }}</h2>
					<p>{{ entry.description }}</p>
				</div>
				<span v-if="entry.draft" class="draft-label">Черновик</span>
			</a>
		</div>
	</main>
</template>
