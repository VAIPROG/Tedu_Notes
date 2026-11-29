<script setup lang="ts">
import { computed, ref } from "vue";
import type archive from "./notes.generated.json";

const props = defineProps<{ entries: typeof archive }>();
const dayMs = 86_400_000;
const formatter = new Intl.DateTimeFormat("ru-RU", { dateStyle: "long", timeZone: "UTC" });
const moscow = new Intl.DateTimeFormat("en-CA", { dateStyle: "short", timeZone: "Europe/Moscow" });
const today = Date.parse(moscow.format(new Date()));
const byDay = computed(() => {
	const index = new Map<string, typeof archive>();
	for (const entry of props.entries.filter(entry => entry.date)) {
		index.set(entry.date, [...(index.get(entry.date) ?? []), entry]);
	}
	return index;
});
const latest = computed(() => [...byDay.value.keys()].sort().at(-1) ?? "");
const end = ref(latest.value ? Math.min(Date.parse(latest.value), today) : today);
const selected = ref(latest.value);
const days = computed(() => {
	const sunday = new Date(end.value).getUTCDay();
	const last = end.value + (6 - sunday) * dayMs;
	return Array.from({ length: 140 }, (_, index) => {
		const date = new Date(last - (139 - index) * dayMs);
		const key = date.toISOString().slice(0, 10);
		return { key, label: formatter.format(date), entries: byDay.value.get(key) ?? [] };
	});
});
const firstAllowed = computed(() =>
	Date.parse([...byDay.value.keys()].sort()[0] ?? moscow.format(new Date()))
);
const dayEntries = computed(() => byDay.value.get(selected.value) ?? []);
function shift(step: number) {
	end.value = Math.min(today, end.value + step * 140 * dayMs);
	selected.value = days.value.findLast(day => day.entries.length)?.key ?? "";
}
function showRecent() {
	end.value = today;
	selected.value = days.value.findLast(day => day.entries.length)?.key ?? "";
}
</script>

<template>
	<section class="wrap activity" aria-labelledby="activity-title">
		<div class="section-bar">
			<div>
				<h2 id="activity-title" class="section-title">Активность</h2>
				<p class="meta">{{ days[0]?.label }} — {{ days.at(-1)?.label }}</p>
			</div>
			<div class="actions">
				<button
					type="button"
					class="secondary-button"
					:disabled="Date.parse(days[0]?.key) <= firstAllowed"
					@click="shift(-1)">
					Раньше
				</button>
				<button type="button" class="secondary-button" :disabled="end >= today" @click="shift(1)">
					Позже
				</button>
				<button type="button" class="secondary-button" :disabled="end >= today" @click="showRecent">
					Последние 20 недель
				</button>
			</div>
		</div>
		<div class="activity-grid" aria-label="Публикации за 20 недель">
			<button
				v-for="day in days"
				:key="day.key"
				class="activity-cell"
				type="button"
				:data-level="Math.min(day.entries.length, 3)"
				:disabled="!day.entries.length"
				:aria-pressed="day.key === selected"
				:aria-label="day.label + ' · записей: ' + day.entries.length"
				:title="day.label + ' · записей: ' + day.entries.length"
				@click="selected = day.key"></button>
		</div>
		<div class="activity-day" aria-live="polite">
			<template v-if="dayEntries.length">
				<strong>{{ formatter.format(new Date(selected)) }}</strong>
				<a v-for="entry in dayEntries" :key="entry.id" class="link-underlined" :href="entry.route">{{
					entry.title
				}}</a>
			</template>
			<p v-else class="meta">За этот период публикаций нет.</p>
		</div>
	</section>
</template>
