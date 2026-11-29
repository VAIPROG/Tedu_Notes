<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import { Binary, CodeXml, KeyRound, MessageCircle, Menu, Rss, Search, X } from "@lucide/vue";
import archive from "./notes.generated.json";
import ActivityCalendar from "./ActivityCalendar.vue";
import ReaderPage from "./ReaderPage.vue";
import PrefacePage from "./PrefacePage.vue";
import AboutPage from "./AboutPage.vue";
import JournalPage from "./JournalPage.vue";
import SubscriptionPage from "./SubscriptionPage.vue";
import Github from "./GithubIcon.vue";

const entries = archive.filter(note => note.lang === document.documentElement.lang);
const locale = document.documentElement.lang === "en" ? "en/" : "";
const routeFor = (section: string) =>
	["preface", "about", "subscriptions"].includes(section) ? locale + section + "/" : "#" + section;
const prefaces = entries.filter(entry => entry.collection === "preface");
const github = "https://github.com/VAIPROG/Tedu_Notes";
const inlinePreview = import.meta.env.MODE === "inline";
const notes = entries.filter(entry => entry.collection === "note");
const featured = [
	{
		route: "note/t_generation/algo/2025/parallel_b/251025/",
		title: "Кратчайшие пути",
		description: "Как выбрать алгоритм под веса рёбер. От BFS до Дейкстры и Беллмана–Форда."
	},
	{
		route: locale + "note/cpp_by_vai/what_is_cpp/",
		title: "Первые шаги в C++",
		description: "Как устроен язык и что стоит понять перед первой программой."
	},
	{
		route: "note/learning_with_vai/rsa-cryptography/",
		title: "Как работает RSA",
		description: "Открытый и закрытый ключи, арифметика по модулю и пример вычислений."
	}
].flatMap(selection => {
	const note = notes.find(note => note.route === selection.route);
	return note ? [{ ...note, ...(locale ? {} : selection) }] : [];
});
const journal = entries.filter(entry => entry.category === "dev");
const publishedEntries = [...notes, ...journal].filter(entry => entry.published);
const archiveTotals = publishedEntries.reduce(
	(sum, entry) => ({
		words: sum.words + entry.stats.words,
		characters: sum.characters + entry.stats.characters
	}),
	{ words: 0, characters: 0 }
);
const displayNumber = new Intl.NumberFormat("ru-RU");
const navigation = [
	{ id: "notes", label: "Конспекты" },
	{ id: "blog", label: "Дев-блог" },
	{ id: "subscriptions", label: "Подписка" },
	{ id: "preface", label: "Предисловие" },
	{ id: "about", label: "О проекте" }
];
const pageStart = ref(null);
const mobileMenu = ref(null);
const screen = ref(document.body.dataset.screen || "home");
const currentNote = computed(() => entries.find(entry => screen.value === "note-" + entry.id));
const relatedNotes = computed(() => {
	const note = currentNote.value;
	if (!note || note.collection !== "note") return [];
	return notes
		.filter(item => item.id !== note.id)
		.map(item => ({
			item,
			score:
				Number(!!note.series && item.series === note.series) * 3 +
				item.tags.filter(tag => note.tags.includes(tag)).length
		}))
		.filter(match => match.score)
		.sort((a, b) => b.score - a.score)
		.slice(0, 3)
		.map(match => match.item);
});
const showHome = computed(() => ["home", "notes"].includes(screen.value));
function isActive(section) {
	return (
		screen.value === section ||
		(section === "subscriptions" && screen.value.startsWith("subscriptions:")) ||
		(section === "preface" && currentNote.value?.collection === "preface") ||
		(currentNote.value && section === (currentNote.value.category === "dev" ? "blog" : "notes"))
	);
}
const categories = [
	{ id: "info", title: "Справка", icon: CodeXml },
	{ id: "all", title: "Все" },
	{ id: "algorithms", title: "Алгоритмы", icon: Binary },
	{ id: "cpp", title: "C++", icon: CodeXml },
	{ id: "crypto", title: "Криптография", icon: KeyRound },
	{ id: "dev", title: "Дев-блог", icon: CodeXml }
];
const publicCategories = categories.filter(item => !["dev", "info"].includes(item.id));
const categoryById = Object.fromEntries(categories.map(item => [item.id, item]));
const filter = ref("all");
const visibleNotes = computed(() => {
	const matches = filter.value === "all" ? notes : notes.filter(note => note.category === filter.value);
	return matches;
});

const searchDialog = ref(null);
const searchInput = ref(null);
const query = ref("");
const normalize = text => text.toLocaleLowerCase("ru").replaceAll("ё", "е");
const searchLimit = 8;
const visibleSearchCount = ref(searchLimit);
const results = computed(() => {
	const normalized = normalize(query.value.trim());
	if (!normalized) return [];
	const terms = normalized.startsWith("#") ? [normalized] : normalized.split(/\s+/);
	return entries
		.map(note => {
			const fields = [
				note.title,
				note.tags.join(" "),
				note.description,
				categoryById[note.category].title,
				note.markdown
			].map(normalize);
			let score = 0;
			for (const term of terms) {
				if (term.startsWith("#")) {
					if (!note.tags.some(tag => normalize(tag).startsWith(term.slice(1)))) return null;
					score += 5;
				} else {
					const match = fields.findIndex(field => field.includes(term));
					if (match < 0) return null;
					score += [10, 7, 4, 3, 1][match];
				}
			}
			return { note, score };
		})
		.filter(Boolean)
		.sort((a, b) => b.score - a.score)
		.map(item => item.note);
});
function tagSearch(tag) {
	openSearch();
	query.value = "#" + tag;
}
function searchKey(event) {
	const links = [...searchDialog.value.querySelectorAll(".search-results a")];
	if (!links.length) return;
	const at = links.indexOf(document.activeElement);
	if (event.key === "Enter" && at < 0 && document.activeElement === searchInput.value) {
		event.preventDefault();
		links[0].click();
	}
	if (["ArrowDown", "ArrowUp"].includes(event.key)) {
		event.preventDefault();
		const next =
			at < 0
				? event.key === "ArrowDown"
					? 0
					: links.length - 1
				: (at + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
		links[next].focus();
	}
}
const months = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
function formatDate(date) {
	const [year, month, day] = date.split("-");
	return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

function openSearch() {
	if (searchDialog.value.open) return;
	query.value = "";
	visibleSearchCount.value = searchLimit;
	searchDialog.value.showModal();
	searchInput.value.focus();
}

async function activate(target) {
	if (searchDialog.value?.open) searchDialog.value.close();
	if (mobileMenu.value) mobileMenu.value.open = false;
	screen.value =
		navigation.some(item => item.id === target) || entries.some(entry => "note-" + entry.id === target)
			? target
			: "home";
	await nextTick();
	if (screen.value === "notes") {
		document.getElementById(screen.value)?.scrollIntoView({ block: "start" });
	} else {
		pageStart.value?.scrollIntoView({ block: "start", behavior: "instant" });
	}
}

function syncScreen() {
	activate(location.hash.slice(1) || document.body.dataset.screen || "home");
}

function navigate(event, target) {
	if (["preface", "about", "subscriptions"].includes(target)) return;
	if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
	event.preventDefault();
	if (!inlinePreview && location.hash !== "#" + target) history.pushState(null, "", "#" + target);
	if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches)
		document.startViewTransition(() => activate(target));
	else activate(target);
}

function handleShortcut(event) {
	if (document.querySelector("dialog.share-dialog[open]")) return;
	if (event.key === "Escape" && mobileMenu.value) mobileMenu.value.open = false;
	if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
		event.preventDefault();
		openSearch();
	}
}

onMounted(() => {
	window.addEventListener("keydown", handleShortcut);
	if (!inlinePreview) {
		window.addEventListener("hashchange", syncScreen);
		if (location.hash) syncScreen();
	}
});
onUnmounted(() => {
	window.removeEventListener("keydown", handleShortcut);
	window.removeEventListener("hashchange", syncScreen);
});
</script>

<template>
	<div ref="pageStart" class="page-start" aria-hidden="true"></div>
	<a class="skip-link" href="#main">К содержанию</a>
	<header class="site-header">
		<div class="header-inner wrap">
			<a class="brand" :href="locale || './'" aria-label="TEDU Notes, главная">
				<img src="../public/mark.svg" width="36" height="36" alt="" />
				<span>TEDU<span class="brand-secondary"> Notes</span></span>
			</a>
			<nav class="navigation" aria-label="Разделы">
				<a
					v-for="item in navigation"
					:key="item.id"
					:href="routeFor(item.id)"
					:aria-current="isActive(item.id) ? 'page' : undefined"
					@click="navigate($event, item.id)"
					>{{ item.label }}</a
				>
			</nav>
			<div class="header-actions">
				<a class="label-mono" :href="entries[0]?.lang === 'en' ? './' : 'en/'">{{
					entries[0]?.lang === "en" ? "RU" : "EN"
				}}</a>
				<button
					class="search-trigger secondary-button"
					type="button"
					aria-label="Поиск по конспектам"
					@click="openSearch">
					<Search :size="16" />
					<span>Поиск</span>
					<kbd>Ctrl K</kbd>
				</button>
				<a :href="github" class="icon-button github-button" aria-label="Репозиторий на GitHub">
					<Github :size="20" />
				</a>
				<details ref="mobileMenu" class="mobile-menu menu-anchor">
					<summary class="icon-button" aria-label="Меню"><Menu :size="21" /></summary>
					<nav class="menu-surface glass" aria-label="Разделы">
						<a
							class="menu-item"
							v-for="item in navigation"
							:key="item.id"
							:href="routeFor(item.id)"
							:aria-current="isActive(item.id) ? 'page' : undefined"
							@click="navigate($event, item.id)"
							>{{ item.label }}</a
						>
						<a class="menu-item" :href="github"><Github :size="16" /> GitHub</a>
					</nav>
				</details>
			</div>
		</div>
	</header>

	<main v-if="showHome" id="main">
		<template v-if="screen === 'home'">
			<section class="landing-hero wrap" aria-labelledby="home-title">
				<div class="landing-copy">
					<p class="label-mono meta">Открытый архив по программированию</p>
					<h1 id="home-title" class="display">TEDU Notes</h1>
					<p class="page-deck">
						Конспекты Вадима Христенко. Алгоритмы, C++ и криптография с примерами, которые можно
						разобрать самостоятельно.
					</p>
					<div class="actions">
						<a class="primary-button" :href="locale + 'note/'" @click="navigate($event, 'notes')"
							>Читать конспекты</a
						>
						<a class="secondary-button" :href="locale + 'preface/'">Предисловие</a>
					</div>
				</div>
				<div class="landing-art" aria-hidden="true">
					<img src="../public/mark.svg" alt="" />
				</div>
			</section>
			<section v-if="featured.length" class="wrap landing-featured" aria-labelledby="featured-title">
				<h2 id="featured-title" class="section-title">С чего начать</h2>
				<div class="featured-grid">
					<a v-for="note in featured" :key="note.id" :href="note.route">
						<span class="meta label-mono">{{ categoryById[note.category].title }}</span>
						<h3>{{ note.title }}</h3>
						<p>{{ note.description }}</p>
					</a>
				</div>
			</section>
			<ActivityCalendar :entries="publishedEntries" />
		</template>

		<section id="notes" class="notes-section wrap" aria-labelledby="notes-title">
			<div class="section-bar">
				<h2 id="notes-title" class="section-title">Конспекты</h2>
				<div class="filters" role="group" aria-label="Фильтр по теме">
					<button
						v-for="category in publicCategories"
						:key="category.id"
						:aria-pressed="filter === category.id"
						@click="filter = category.id">
						{{ category.title }}
					</button>
				</div>
			</div>
			<div class="index" aria-live="polite">
				<a
					v-for="note in visibleNotes"
					:key="note.id"
					class="index-row note-link"
					:href="'#note-' + note.id"
					@click="navigate($event, 'note-' + note.id)">
					<time class="label-mono meta" :datetime="note.date">{{
						note.date.split("-").reverse().join(".")
					}}</time>
					<div class="index-text">
						<h3>{{ note.title }}</h3>
						<p>{{ note.description }}</p>
					</div>
					<span class="index-topic">{{ categoryById[note.category].title }}</span>
				</a>
			</div>
			<div v-if="screen === 'home' && filter === 'all'" class="index-footer actions">
				<a class="link-underlined" :href="locale + 'note/'">Полный архив</a>
			</div>
		</section>

		<section class="about wrap journal-teaser">
			<div>
				<h2>Дев-блог</h2>
				<p>Откуда взялись конспекты и какие изменения идут в следующий выпуск сайта.</p>
			</div>
			<a class="secondary-button" href="#blog" @click="navigate($event, 'blog')"
				><CodeXml :size="18" /> Читать дев-блог</a
			>
		</section>
	</main>

	<ReaderPage
		@tag="tagSearch"
		v-else-if="currentNote"
		:key="currentNote.id"
		:note="currentNote"
		:category="categoryById[currentNote.category].title"
		:related="relatedNotes"
		@navigate="navigate" />
	<JournalPage
		v-else-if="screen === 'blog'"
		:locale="locale"
		:entries="journal"
		:format-date="formatDate"
		@navigate="navigate" />
	<SubscriptionPage
		v-else-if="screen === 'subscriptions' || screen.startsWith('subscriptions:')"
		:locale="locale"
		:collection-id="screen.split(':')[1]"
		:item-id="screen.split(':')[2]" />
	<PrefacePage v-else-if="screen === 'preface'" :entries="prefaces" :locale="locale" />
	<AboutPage
		v-else-if="screen === 'about'"
		:github="github"
		:locale="locale"
		:note-count="notes.length"
		:featured="featured" />

	<footer class="site-footer wrap">
		<a class="brand" :href="locale || './'">
			<img src="../public/mark.svg" width="30" height="30" alt="" />
			<span>TEDU<span class="brand-secondary"> Notes</span></span>
		</a>
		<p class="meta archive-totals" aria-label="Статистика архива">
			{{ displayNumber.format(archiveTotals.words) }} слов ·
			{{ displayNumber.format(archiveTotals.characters) }} символов
		</p>
		<div class="footer-links">
			<a :href="routeFor('subscriptions')"><Rss :size="16" /> Подписка</a>
			<a :href="github + '/discussions'"><MessageCircle :size="16" /> Обсуждения</a>
		</div>
	</footer>

	<dialog
		ref="searchDialog"
		@keydown="searchKey"
		class="dialog search-dialog glass"
		aria-labelledby="search-title"
		@click.self="searchDialog.close()">
		<div class="dialog-body">
			<div class="dialog-heading">
				<h2 id="search-title">Поиск по конспектам</h2>
				<button
					class="icon-button"
					type="button"
					aria-label="Закрыть поиск"
					@click="searchDialog.close()">
					<X :size="21" />
				</button>
			</div>
			<div class="search-field field">
				<Search :size="20" />
				<input
					ref="searchInput"
					v-model="query"
					@input="visibleSearchCount = searchLimit"
					type="search"
					aria-label="Поисковый запрос"
					placeholder="Например, RSA или C++" />
			</div>
			<template v-if="query.trim()">
				<p v-if="!results.length" class="no-results" role="status">
					Ничего не нашлось. Попробуй другой запрос.
				</p>
				<template v-else>
					<ul class="search-results" aria-label="Результаты">
						<li v-for="note in results.slice(0, visibleSearchCount)" :key="note.id">
							<a :href="note.route">
								<span
									>{{ note.title
									}}<small>{{ categoryById[note.category].title }}</small></span
								>
							</a>
						</li>
					</ul>
					<button
						v-if="results.length > visibleSearchCount"
						class="secondary-button"
						type="button"
						@click="visibleSearchCount += searchLimit">
						Показать ещё
					</button>
				</template>
			</template>
		</div>
	</dialog>
</template>
