# English Path — адаптивная PWA для изучения английского (Pre-A1 → B1)

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Lucide · Supabase · Web Speech API.

## Быстрый старт

```bash
npm install
npm run dev        # http://localhost:3000
```

Приложение полностью работает **без ключей**: прогресс хранится в `localStorage`, озвучка и
распознавание речи — через браузерный Web Speech API, проверка письменных ответов — локальным
алгоритмом (нормализация + расстояние Левенштейна).

## Что внутри

| Экран | Путь | Что делает |
|---|---|---|
| Приветствие | `/` | «Начать», выбор семейного профиля (с ПИН-кодом) |
| Онбординг | `/start` | Режим Kids / Teen / Adult → имя + аватар → необязательный ПИН → гостевой старт |
| Входной тест | `/placement` | 12 адаптивных вопросов (картинки, аудио, грамматика, чтение); «Я совсем с нуля» → Pre-A1 |
| Путь обучения | `/learn` | 7 юнитов / 14 уроков от Pre-A1 до B1, разблокировка по уровню и прогрессу |
| Урок | `/lesson/[id]` | Новые слова → Listening (выбор / сборка фразы) → Reading (тап по слову = перевод, IPA, озвучка, «+ В мой словарь») → Writing (плитки для Pre-A1–A1, ввод с AI-проверкой для A2–B1) → Speaking (микрофон, пословная подсветка, % совпадения) |
| Словарь | `/dictionary` | Слова из уроков и текстов, поиск, озвучка, карточки-тренировка |
| Профиль | `/profile` | Статистика по 4 навыкам, смена режима/уровня, медленная озвучка, семья, аккаунт |
| Аккаунт | `/account` | Supabase: email + пароль, magic link |

### Возрастные режимы
- **Kids** — крупный шрифт, тёплая палитра, автоозвучка заданий (в т.ч. на русском) и вариантов ответа, звёздочки, конфетти, плиточный ввод.
- **Teen** — XP, уровень игрока, серия дней 🔥, звёзды.
- **Adult** — сдержанный интерфейс, тёмная тема по системной настройке, без автоозвучки инструкций.

Режим переключается в профиле; он задаёт CSS-токены через `<html data-age="…">`.

## Переменные окружения (все опциональны)

Скопируйте `.env.example` → `.env.local`.

### Облачная синхронизация (Supabase)
1. Создайте проект на supabase.com, выполните `supabase/schema.sql` в SQL-редакторе.
2. `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. В Auth → URL Configuration добавьте адрес сайта (для magic link).

Один аккаунт (родитель/взрослый) хранит несколько профилей учеников; дети входят в свой профиль
по 4-значному ПИН на общем устройстве. Синхронизация — слияние по `updatedAt`, RLS ограничивает
доступ владельцем.

### AI-проверка письма — `POST /api/ai-check`
```json
{ "task": "Переведи: …", "expected": "She goes to school", "accept": [], "answer": "she go to school", "level": "A2" }
→ { "correct": false, "score": 80, "feedbackRu": "…", "corrected": "She goes to school", "source": "ai" | "rules" }
```
- `AI_PROVIDER=anthropic` + `ANTHROPIC_API_KEY` — Claude через официальный SDK со структурированным выводом (zod-схема). Модель по умолчанию `claude-opus-5-5` (`ANTHROPIC_MODEL` для смены), `effort: low`, включён серверный fallback на случай отказа модели.
- `AI_PROVIDER=openai` + `OPENAI_API_KEY` — Chat Completions с JSON-ответом.
- Без ключа, при ошибке или точном совпадении — локальная проверка (`source: "rules"`).

### Речь — `POST /api/speech`
По умолчанию клиент использует `speechSynthesis` (скорость 1.0x / 0.7x) и `SpeechRecognition`.
Для серверной речи: `SPEECH_PROVIDER=openai`, `OPENAI_API_KEY` на сервере и
`NEXT_PUBLIC_SPEECH_PROVIDER=openai` на клиенте — TTS (`gpt-4o-mini-tts`) и STT (Whisper) пойдут
через `/api/speech`, код UI не меняется (`src/lib/speech.ts`).

## Структура

```
src/
  app/                 страницы App Router + API routes
  components/          AppShell, упражнения, SpeakButton, WordPopover, PinPad
  content/             course.ts (юниты/уроки), placement.ts (тест), lexicon.ts (словарь для тапа)
  lib/                 store (состояние + синхронизация), speech, textCheck, progress, supabase
supabase/schema.sql    таблица learners + RLS
public/sw.js           service worker (офлайн-оболочка)
```

### Добавить урок
Добавьте объект в `COURSE` (`src/content/course.ts`) с помощью билдеров `lc` / `lb` / `rd` / `wr` / `sp`;
новые слова из текстов — в `BASE` в `lexicon.ts`.

## Картинки
Все эмодзи в интерфейсе показываются как мультяшные картинки **Noto Emoji** (Google, лицензия Apache 2.0),
поэтому выглядят одинаково на любом телефоне. Скрипт `scripts/build-emoji.mjs` (запускается перед каждой
сборкой, вручную — `npm run emoji`) находит все эмодзи в `src/` и кладёт нужные SVG в `public/emoji/`.
В коде просто пишите эмодзи как обычно: `<Emoji e="🐱" size={64} />` или `<EmojiText text="Ура! 🎉" />`.

## PWA
`app/manifest.ts` + `public/sw.js` (регистрируется в production). На телефоне: «Поделиться → На экран
«Домой»» (iOS) или «Установить приложение» (Android/Chrome).

## Деплой
Vercel: импортировать репозиторий, задать переменные окружения — готово. Распознавание речи
требует HTTPS.
