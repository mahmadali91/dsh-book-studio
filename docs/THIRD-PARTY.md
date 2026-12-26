# Сторонние компоненты

## dsh-audiobook 0.8.1

- Автор: AIcivilization.
- Исходный код: https://github.com/AIcivilization/dsh-audiobook
- npm: https://www.npmjs.com/package/dsh-audiobook
- Лицензия: MIT, Copyright (c) 2026 AIcivilization — полный текст в [docs/licenses/dsh-audiobook.txt](licenses/dsh-audiobook.txt).

Book Studio 4.0 использует пакет `dsh-audiobook@0.8.1` как runtime-зависимость: его Host-плагин запускается из `apply` Book Studio и регистрирует чтение, поиск, импорт, экспорт MP3, заметки, API-маршруты `/api-dsh-audiobook/*` и инструменты `audiobook_*`. Файл `client.js` Book Studio — адаптированная копия клиентского бандла dsh-audiobook 0.8.1: изменён только идентификатор модуля `window.__ModuleLoader__` и имя экспортируемого плагина (`dsh-book-studio`), чтобы панель «搜书听» и раздел настроек загружались как часть единого плагина Book Studio. Остальной код аудиомодуля не копируется в репозиторий: он устанавливается из npm вместе с зависимостями `sherpa-onnx-node` и `unpdf` по их собственным лицензиям.

### Что унаследовано от dsh-audiobook

Поиск в публичных библиотеках (Project Gutenberg, Wikisource, Internet Archive, Standard Ebooks, OPDS), импорт EPUB/PDF/TXT/DOCX/Markdown/HTML/RTF, компоненты озвучки и голосовые модели, ASR-заметки, генерация MP3/LRC/SRT, сервер `/api-dsh-audiobook`, боковая панель и раздел настроек. Авторские права и лицензия на эти части принадлежат AIcivilization; адаптация Book Studio не меняет их лицензию.

## Mermaid 13.0.0

MIT; локальный рендер Mermaid в `vendor/mermaid/`. См. [vendor/mermaid/LICENSE](../vendor/mermaid/LICENSE).

## epub2 4.0.0

ISC; устанавливается из npm. См. `package-lock.json`.
