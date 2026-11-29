# TEDU Notes

Статический журнал на Vue 3 и Bun 1.4.4. Источник публикаций — Markdown и YAML в `src/content/`. Файлы с расширением `.md-draft` и записи с `draft: true` пропускаются.

```sh
bun install --frozen-lockfile
PUBLIC_FEED_BASE=https://tedu-notes.ru/beta/ bun run build
bun run preview
```

Сборка создаёт HTML для чтения без JavaScript, отдельные Markdown-файлы в `markdown/`, метаданные Schema.org, карту сайта, ленты, `llms.txt`, `llms-full.txt` и JSONL. В адресе PUBLIC_FEED_BASE должен быть завершающий слеш. Комментарии использует Giscus в категории Announcements, идентификатор обсуждения — постоянный путь записи без префикса беты.

Workflow ветки tedu/2026rework собирает main в корень артефакта GitHub Pages и новую версию в beta/. Для публикации этой ветке требуется разрешение среды github-pages.
