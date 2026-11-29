<script setup lang="ts">
import { ref } from "vue";
import { Copy, Download, Search, Share2 } from "@lucide/vue";

const themes = ["Все", "Алгоритмы", "C++", "Криптография"];
const selected = ref("Все");
const query = ref("");
const message = ref("");
const menu = ref(null);
const colors = [
	["Фон", "#000000"],
	["Текст", "#FFFFFF"],
	["Метаданные", "#B7B7B7"],
	["Разделитель", "#353535"],
	["Код", "#151515"]
];
function choose(value) {
	message.value = value;
	menu.value.open = false;
}
</script>

<template>
	<main class="kit wrap">
		<header>
			<p class="meta">TEDU Notes</p>
			<h1 class="page-title">UI kit</h1>
			<p>AMOLED. Чёрный фон, белый текст и инверсия при выборе.</p>
		</header>

		<div class="kit-grid">
			<section aria-labelledby="kit-color">
				<h2 id="kit-color">Цвет</h2>
				<div class="swatches">
					<div v-for="[name, hex] in colors" :key="name">
						<span class="swatch" :style="{ background: hex }"></span>
						<span>{{ name }}</span>
						<code>{{ hex }}</code>
					</div>
				</div>
			</section>
			<section aria-labelledby="kit-type">
				<h2 id="kit-type">Типографика</h2>
				<p class="kit-specimen">RSA и открытый ключ</p>
				<p>Onest для текста, IBM Plex Mono для дат и кода.</p>
				<p class="label-mono meta">17.11.2025</p>
			</section>
			<section aria-labelledby="kit-interaction">
				<h2 id="kit-interaction">Действия</h2>
				<div class="actions">
					<button class="primary-button" @click="message = 'Основное действие'">
						Читать конспект
					</button>
					<details ref="menu" class="menu-anchor" @keydown.esc.stop="menu.open = false">
						<summary class="secondary-button"><Share2 :size="16" /> Поделиться</summary>
						<div class="glass menu-surface">
							<button class="menu-item" @click="choose('Выбрано копирование ссылки')">
								<Copy :size="16" /> Копировать ссылку
							</button>
							<button class="menu-item" @click="choose('Выбрана загрузка Markdown')">
								<Download :size="16" /> Скачать Markdown
							</button>
						</div>
					</details>
				</div>
				<div class="field">
					<Search :size="17" /><input
						v-model="query"
						aria-label="Поиск"
						placeholder="Поиск по конспектам" />
				</div>
				<p class="meta" aria-live="polite">{{ query ? "Запрос: " + query : message }}</p>
			</section>
			<section aria-labelledby="kit-list">
				<h2 id="kit-list">Указатель</h2>
				<div class="filters" role="group" aria-label="Тема">
					<button
						v-for="theme in themes"
						:key="theme"
						:aria-pressed="selected === theme"
						@click="selected = theme">
						{{ theme }}
					</button>
				</div>
				<div class="specimen-row">
					<time class="label-mono meta" datetime="2025-11-17">17.11.2025</time>
					<div>
						<strong>RSA и открытый ключ</strong>
						<p>Что можно сделать с открытым ключом.</p>
					</div>
				</div>
				<p class="meta">Сетка с шагом 4 px. Строки разделены линией в 1 px.</p>
			</section>
		</div>
	</main>
</template>

<style>
.kit {
	padding-block: 42px 48px;
}
.kit > header {
	padding-bottom: var(--s6);
	border-bottom: 1px solid var(--rule);
}
.kit h1 {
	margin: var(--s2) 0 var(--s3);
}
.kit p:not(.meta) {
	line-height: 1.6;
}
.kit-grid {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 0 var(--s7);
}
.kit-grid section {
	min-width: 0;
	padding-block: var(--s5);
	border-bottom: 1px solid var(--rule);
}
.kit-grid h2 {
	font-size: 15px;
	font-weight: 550;
	color: var(--muted);
	margin-bottom: var(--s4);
}
.kit-grid p + p {
	margin-top: var(--s2);
}
.kit-specimen {
	font-size: clamp(23px, 4vw, 36px);
	font-weight: 630;
	letter-spacing: -0.055em;
}
.swatches {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(72px, 1fr));
	gap: var(--s2);
}
.swatches > div {
	display: grid;
	gap: var(--s1);
	font-size: 0.76rem;
}
.swatch {
	display: block;
	height: 42px;
	border: 1px solid #555;
	margin-bottom: var(--s1);
}
.swatches code {
	font: 0.7rem var(--mono);
	color: var(--muted);
}
.kit .field {
	margin-block: var(--s3);
}
.specimen-row {
	display: grid;
	grid-template-columns: auto 1fr;
	gap: var(--s3);
	align-items: baseline;
	padding-block: var(--s3);
	margin: var(--s2) 0;
	border-block: 1px solid var(--rule);
}
.specimen-row p {
	color: var(--muted);
	font-size: 0.89rem;
}
@media (max-width: 620px) {
	.kit-grid {
		grid-template-columns: 1fr;
	}
}
</style>
