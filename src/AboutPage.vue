<script setup lang="ts">
import logo from "../public/mark.svg?raw";
const logoDownload = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(logo);
import Github from "./GithubIcon.vue";
defineProps({ github: String });
</script>

<template>
	<main id="main" class="wrap section-page about-page">
		<header class="page-head">
			<h1 class="page-title">О проекте</h1>
			<p class="page-deck">
				TEDU Notes ведёт Вадим Христенко. Здесь собраны конспекты с занятий и разборы задач по
				программированию.
			</p>
			<a class="link-underlined" :href="logoDownload" download="tedu-notes.svg">Скачать логотип SVG</a>
		</header>
		<div class="about-grid">
			<section>
				<h2 class="section-title">Что здесь читать</h2>
				<p>
					В архиве есть материалы Параллели B по алгоритмам, серия по C++ и разбор RSA. Конспекты
					можно читать в любом порядке. Для отдельных тем удобно взять задачу из занятия и сверить
					решение с разбором.
				</p>
				<a class="link-underlined" href="https://tedu-notes.ru/note/">Открыть архив</a>
			</section>
			<section>
				<h2 class="section-title">Как предложить правку</h2>
				<p>
					Тексты хранятся в Markdown. Если заметил ошибку в формуле или знаешь пример, который
					прояснит объяснение, можно открыть обсуждение или прислать pull request.
				</p>
				<a class="secondary-button" :href="github"><Github :size="17" /> Репозиторий</a>
			</section>
		</div>
	</main>
</template>
