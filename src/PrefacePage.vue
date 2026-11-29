<script setup lang="ts">
import type archive from "./notes.generated.json";

defineProps<{ entries: typeof archive; locale: string }>();
const date = new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Moscow", dateStyle: "short" });
</script>

<template>
	<main id="main" class="wrap section-page preface-page">
		<header class="editorial-header">
			<div>
				<p class="label-mono meta">TEDU Notes / Preface</p>
				<h1 class="page-title">Предисловие</h1>
			</div>
			<p class="page-deck">Как менялся сайт и с чего начать, если ты здесь впервые.</p>
		</header>
		<div class="preface-layout">
			<article class="preface-letter">
				<h2 class="section-title">Сначала задача</h2>
				<p>
					Конспекты здесь привязаны к задачам и темам занятий. В записях по графам есть обходы и
					разборы задач. В серии по C++ сначала пригодится статья о языке, затем можно перейти к
					линтерам. В разборе RSA есть пример вычислений, который можно повторить вручную.
				</p>
				<p>
					При чтении держи рядом условие или код. Если в объяснении потерялся шаг, открой нужный
					раздел через оглавление. Вопрос к конкретному фрагменту можно оставить под статьёй.
				</p>
				<a class="primary-button" :href="locale + 'note/'">Перейти к конспектам</a>
			</article>
			<section class="preface-history" aria-labelledby="preface-history">
				<h2 id="preface-history" class="section-title">Из архива</h2>
				<ol>
					<li v-for="entry in entries" :key="entry.id">
						<time class="label-mono meta" :datetime="entry.published">{{
							date.format(new Date(entry.published))
						}}</time>
						<a class="link-underlined" :href="entry.route">{{ entry.title }}</a>
					</li>
				</ol>
			</section>
		</div>
	</main>
</template>
