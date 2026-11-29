<script setup lang="ts">
import logo from "../public/mark.svg?raw";
import Github from "./GithubIcon.vue";

defineProps<{
	github: string;
	locale: string;
	noteCount: number;
	featured: { route: string; title: string; description: string }[];
}>();
const logoDownload = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(logo);
</script>

<template>
	<main id="main" class="wrap section-page about-page project-landing">
		<header class="project-hero">
			<div class="project-intro">
				<p class="label-mono meta">О проекте / TEDU Notes</p>
				<h1 class="page-title">Конспекты<br />с занятий.</h1>
				<p class="page-deck">
					Открытый архив Вадима Христенко. В конспектах собраны задачи с занятий, их решения и
					объяснения, к которым можно вернуться перед следующей задачей.
				</p>
				<div class="actions">
					<a class="primary-button" :href="locale + 'note/'">Открыть конспекты</a>
					<a class="secondary-button" :href="locale + 'preface/'">Читать предисловие</a>
				</div>
			</div>
			<div class="project-cover">
				<img src="../public/mark.svg" alt="" />
				<div>
					<strong>{{ noteCount }}</strong
					><span class="label-mono">Конспектов в этом архиве</span>
				</div>
			</div>
		</header>

		<section v-if="featured.length" class="project-section" aria-labelledby="route-title">
			<div class="project-section-head">
				<h2 id="route-title" class="section-title">Выбери задачу</h2>
				<p>
					Начни с темы, которую хочешь разобрать. У каждого конспекта свой адрес, оглавление и
					исходник.
				</p>
			</div>
			<div class="featured-grid project-featured">
				<a v-for="note in featured" :key="note.route" :href="note.route">
					<h3>{{ note.title }}</h3>
					<p>{{ note.description }}</p>
					<span class="link-underlined">Читать конспект</span>
				</a>
			</div>
		</section>

		<section class="project-section" aria-labelledby="reading-title">
			<div class="project-section-head">
				<h2 id="reading-title" class="section-title">От занятия к повторению</h2>
				<p>Отыщи нужное место в тексте, сохрани запись или подпишись на обновления.</p>
			</div>
			<div class="project-reading">
				<article>
					<h3>Найти фрагмент</h3>
					<p>
						Поиск в шапке ищет по заголовкам, тегам и тексту. Внутри материала к нужному разделу
						ведёт оглавление.
					</p>
				</article>
				<article>
					<h3>Сохранить исходник</h3>
					<p>
						Конспекты хранятся в Markdown. Их можно скачать со страницы записи и читать в
						редакторе.
					</p>
				</article>
				<article>
					<h3>Следить за новыми записями</h3>
					<p>Можно подписаться на конспекты, дев-блог или оба потока сразу.</p>
					<a class="link-underlined" :href="locale + 'subscriptions/'">Открыть подписки</a>
				</article>
			</div>
		</section>

		<section class="project-contribute" aria-labelledby="contribute-title">
			<div>
				<p class="label-mono">GitHub</p>
				<h2 id="contribute-title" class="section-title">Нашёл ошибку в конспекте?</h2>
			</div>
			<div>
				<p>
					Укажи ссылку, раздел и предложенное исправление. Вопрос к записи можно оставить в
					обсуждении под ней.
				</p>
				<div class="actions">
					<a class="primary-button" :href="github + '/issues/new/choose'">Предложить правку</a>
					<a class="secondary-button" :href="github"><Github :size="17" /> Репозиторий</a>
				</div>
			</div>
		</section>

		<footer class="about-resources actions">
			<a class="link-underlined" :href="locale + 'preface/'">Предисловие и архив вступлений</a>
			<a class="link-underlined" :href="locale + 'policy/'">Политика конфиденциальности</a>
			<a class="link-underlined" :href="logoDownload" download="tedu-notes.svg">Логотип SVG</a>
		</footer>
	</main>
</template>
