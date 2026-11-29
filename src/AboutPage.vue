<script setup lang="ts">
import logo from "../public/mark.svg?raw";
import Github from "./GithubIcon.vue";

defineProps<{ github: string; locale: string; noteCount: number }>();
const logoDownload = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(logo);
</script>

<template>
	<main id="main" class="wrap section-page about-page">
		<header class="editorial-header">
			<div>
				<p class="label-mono meta">TEDU Notes / О проекте</p>
				<h1 class="page-title">Конспекты<br />из практики.</h1>
			</div>
			<p class="page-deck">
				Вадим Христенко ведёт TEDU Notes. В архиве собраны материалы занятий по алгоритмам, статьи о
				C++ и разбор RSA.
			</p>
		</header>
		<div class="about-ledger">
			<section>
				<h2 class="section-title">Что в архиве</h2>
				<div>
					<p>
						В материалах Параллели B есть графы, геометрия и динамическое программирование.
						Англоязычная часть архива содержит материалы по C++. Поиск работает по заголовкам,
						тегам и тексту записей.
					</p>
					<a class="link-underlined" :href="locale + 'note/'">Открыть архив · {{ noteCount }}</a>
				</div>
			</section>
			<section>
				<h2 class="section-title">Как читать</h2>
				<div>
					<p>
						Оглавление ведёт к нужному разделу. Конспекты можно скачать в Markdown. Для новых
						записей есть RSS, Atom и JSON Feed.
					</p>
					<a class="link-underlined" :href="locale + 'subscriptions/'">Форматы подписки</a>
				</div>
			</section>
			<section>
				<h2 class="section-title">Как внести правку</h2>
				<div>
					<p>
						Вопрос к записи можно оставить под конспектом через GitHub. Для исправления пришли
						ссылку, заголовок раздела и предлагаемый текст. Исходные Markdown-файлы доступны в
						репозитории.
					</p>
					<div class="actions">
						<a class="primary-button" :href="github + '/issues/new/choose'">Предложить правку</a>
						<a class="secondary-button" :href="github"><Github :size="17" /> Репозиторий</a>
					</div>
				</div>
			</section>
		</div>
		<footer class="about-resources actions">
			<a class="link-underlined" :href="locale + 'preface/'">Предисловие</a>
			<a class="link-underlined" :href="locale + 'policy/'">Политика конфиденциальности</a>
			<a class="link-underlined" :href="logoDownload" download="tedu-notes.svg">Логотип SVG</a>
		</footer>
	</main>
</template>
