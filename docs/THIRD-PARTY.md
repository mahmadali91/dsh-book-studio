# Сторонние компоненты

## dsh-audiobook 0.8.1 (адаптированная встроенная копия)

- Автор: AIcivilization.
- Исходный код: https://github.com/AIcivilization/dsh-audiobook
- npm: https://www.npmjs.com/package/dsh-audiobook
- Лицензия: MIT, Copyright (c) 2026 AIcivilization — полный текст в [docs/licenses/dsh-audiobook.txt](licenses/dsh-audiobook.txt).

Book Studio 4.1 содержит адаптированную копию `dsh-audiobook@0.8.1` в `vendor/dsh-audiobook/`: Host-код (`plugin/index.js`, `lib/`), веб-панель (`web/`), Python-компоненты и CLI-исходники. Копия нужна, чтобы локализовать интерфейс и управлять интеграцией как частью одного плагина. Исходная лицензия MIT сохранена в `vendor/dsh-audiobook/LICENSE`.

### Что изменено в копии Book Studio

- `plugin/index.js` подключён из `index.js` Book Studio; старые кнопки и API самообновления/самоудаления пакета `dsh-audiobook` удалены — обновлением и удалением управляет только Book Studio в DSH.
- `plugin/client.js` перенесён в `client.js` Book Studio: ModuleLoader id/name равен `dsh-book-studio`, добавлены словари ru/en/zh для DSH-интерфейса и языка текущей локали, iframe получает `?lang=<язык DSH>`; меню самообновления upstream убрано.
- В `web/` добавлены `i18n.js`, `i18n-data.js` и локализованные подписи: русский, английский и исходный китайский. Интерфейс читает язык DSH из query-параметра, переводит только UI (текст книг, названия, цитаты, заметки и ответы AI не изменяются); `talk.js` форматирует даты по правилам выбранного языка.
- Статические маршруты `/api-dsh-audiobook/i18n*.js` добавлены в `lib/server.js`; остальные API, плеер, источники, заметки, TTS и экспорт сохранены.
- В версии 4.2 универсализирован поиск: в `lib/sources.js` добавлены Open Library (каталог) и многоязычная Wikisource (17 языков), в `lib/custom.js` — глобальные ссылки на поисковики и книжные каталоги; `lib/edge.js` и `web/panel.js` получили голоса Edge для 14 языков и выбор языка/голоса по тексту книги. Оригинальный движок Google Books API не используется из-за квот; Google Books доступен как внешняя поисковая ссылка. В версии 4.2.1 обновлён `engines.dsh` до `^0.4.0-rc.1`: DSH 0.4 больше не принимал прежнюю декларацию `^0.3.0-rc.5`. Язык интерфейса теперь передаётся в запросы AI для обсуждений, заголовков заметок, рецензий и обзоров, чтобы ответы не уходили по-китайски в русском/английском интерфейсе.

### Зависимости встроенного аудиомодуля

`sherpa-onnx-node 1.13.8` и `unpdf 1.9.1` теперь прямые зависимости Book Studio (как и в dsh-audiobook); `sherpa-onnx-darwin-arm64` ставится как платформенный optional-пакет. Авторские права на исходный аудиокод принадлежат AIcivilization; адаптация Book Studio не меняет лицензию MIT.

## Mermaid 13.0.0

MIT; локальный рендер Mermaid в `vendor/mermaid/`. См. [vendor/mermaid/LICENSE](../vendor/mermaid/LICENSE).

## epub2 4.0.0

ISC; устанавливается из npm. См. `package-lock.json`.
