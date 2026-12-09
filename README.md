# Rokky — твой цифровой друг 🥚

**Rokky: your digital friend** — пиксельный Pomodoro-таймер с мини-компаньоном: ты работаешь над задачами, а Рокки учится рядом, пьёт чай на перерыве и радостно прыгает, когда ты доводил дело до конца.

🌐 **Сайт:** https://rokky-your-digital-friend.lovable.app

---

## Идея

Люди доводят до конца задачи, на которых им трудно сосредоточиться. Обычный таймер сам по себе не греет: скучно сидеть и ждать, пока тикают минуты.

Поэтому у фокуса здесь есть маленький спутник. Рокки меняется вместе с твоим состоянием: ждёт, учится вместе с тобой, отдыхает с чаем и ликующе скачет с яйцом, когда задача закрыта. Награда настоящая, но честная:

- **Завершённая фокус-сессия** — всегда 3 звезды, даже если задача ещё не готова.
- **Выполненная задача** — одно яйцо, ровно одно на каждую задачу (снять галочку и поставить заново — не сработает).
- **Из яйца вылупляется** один из девяти динозавриков с учётом редкости (обычные / редкие / легендарные). Когда все девять дома — вместо нового питомца капает бонус в 3 звезды.

Всё живёт в браузере: задачи, план шагов, коллекция, звёзды, тема и язык сохраняются в LocalStorage, аккаунт не нужен.

## Скриншоты

| Приветствие на звёздном небе | Облачко-подсказка с подсветкой блоков |
| --- | --- |
| <img src="docs/screenshots/01-intro.png" width="420" alt="Полноэкранный Рокки на пиксельном звёздном небе"> | <img src="docs/screenshots/02-guide.png" width="420" alt="Облачко Рокки с пошаговой инструкцией и подсвеченным блоком задач"> |

| Главная: задачи, сцена и консоль таймера | Коллекция яиц и динозавриков |
| --- | --- |
| <img src="docs/screenshots/03-main-dark.png" width="420" alt="Главный экран в тёмной теме: список задач, Рокки в центре и ретро-консоль таймера"> | <img src="docs/screenshots/04-collection.png" width="420" alt="Окно коллекции: открытые питомцы и силуэты закрытых"> |

| ИИ-помощник: разбить задачу на шаги | Награда: новое яйцо вылупилось |
| --- | --- |
| <img src="docs/screenshots/05-helper.png" width="420" alt="Окно помощника с задачей, сложностью и важностью"> | <img src="docs/screenshots/07-hatched.png" width="420" alt="Окно награды: вылупился новый динозаврик, вокруг конфетти"> |

| Светлая тема | Телефон |
| --- | --- |
| <img src="docs/screenshots/08-light.png" width="420" alt="Главный экран в светлой теме"> | <img src="docs/screenshots/09-mobile.png" width="230" alt="Главный экран на телефоне"> |

## Что внутри

- **Список задач в любом порядке.** Добавляй сколько угодно, отмечай выполненной любую — порядок не важен, активная задача всегда видна.
- **Ретро-консоль Pomodoro.** Режимы «Фокус», «Короткий перерыв» (5 мин) и «Длинный перерыв» (15 мин), длительность фокуса на выбор: 15 / 25 / 30 минут, 1 час или 2 часа, крупные пиксельные цифры и 8-битный сигнал по окончании (Web Audio API).
- **Сцена с Рокки.** Четыре спрайта переключаются по состоянию: ожидание, учёба, перерыв, победа — плюс лёгкое покачивание и пиксельное конфетти.
- **Коллекция из 9 питомцев.** Рокки открыт сразу, остальные — из яиц; счётчик «Открыто: N / 9», звёзды и силуэты закрытых.
- **ИИ-помощник.** Рокки разбивает большую задачу на 3–5 маленьких шагов под одну сессию; план показывается под целью с прогрессом «Шаг X из Y», готовый план можно взять в фокус целиком.
- **Забота о деталях.** Светлая и тёмная темы, русский и английский, адаптив от телефона до широкого экрана, управление с клавиатуры (Escape, Tab, заметный фокус) и уважение к `prefers-reduced-motion`.

## Стек

- **TanStack Start v1** (React 19, TanStack Router + Query, Vite 8, TypeScript) — full-stack каркас и SSR.
- **Tailwind CSS v4** + Radix UI / shadcn-примитивы — пиксельные рамки, тени и кнопки-консоль.
- **Шрифты:** Pixelify Sans и Press Start 2P для таймера и заголовков, Nunito для читаемого текста и русской типографики.
- **Web Audio API** — чиптюн-сигналы без звуковых файлов.
- **LocalStorage** (`rokky-state-v1`) — лока-first хранение без бэкенда и аккаунта.
- **Vitest + Testing Library** — 18 тестов на правила таймера, задач, плана, коллекции и наград (`src/test/`).
- **Lovable AI Gateway** — обращения к модели идут через шлюз, ключ остаётся на сервере.
- **Lovable** — платформа, облако и публикация проекта.

## Как использовался ИИ

- **Lovable собирал и дорабатывал приложение** по описаниям: экран за экраном, от первого макета таймера до коллекции, помощника, тем и адаптивной полировки.
- **ИИ-помощник внутри приложения** (`src/lib/steps.functions.ts`) — серверная функция, которая через Lovable AI Gateway просит модель `openai/gpt-6-astra` вернуть строго структурированный JSON (3–5 шагов, формат `json_schema`), так что промпт и ключ не попадают в браузер.
- **Правила наград и состояния** вынесены в отдельные модули (`src/lib/reward.ts`, `tasks.ts`, `plan.ts`, `collection.ts`, `pomodoro.ts`) и покрыты тестами — ИИ помогал держать логику проверяемой отдельно от интерфейса.

## Запуск локально

```sh
git clone <this-repository-url>
cd rokky-your-digital-friend
npm i        # или bun install
npm run dev  # или bun run dev
```

Полезные команды: `npm run test` (Vitest), `npm run lint`, `npm run build`.

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d7cc9937-a06b-40c5-9eea-d4f76b81725d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

---

# Rokky — your digital friend 🥚

**Rokky: your digital friend** is a pixel-art Pomodoro timer with a tiny companion: you work through your tasks while Rokky studies next to you, sips tea on breaks and jumps for joy the moment you finish something.

🌐 **Live site:** https://rokky-your-digital-friend.lovable.app

## The idea

People finish the tasks they can actually focus on. A plain timer does not warm anyone up — sitting and watching minutes tick is boring.

So focus gets a small companion here. Rokky changes with your state: waiting, studying with you, resting with tea, and hopping with an egg when a task is done. The reward is real, but honest:

- **A finished focus session** always pays 3 stars, even if the task is not done yet.
- **A completed task** earns one egg — exactly one per task (unticking and ticking it again does not work).
- **The egg hatches** one of nine dinosaurs, weighted by rarity (common / rare / legendary). Once all nine are home, you get a 3-star bonus instead of a new pet.

Everything lives in the browser: tasks, step plans, collection, stars, theme and language are kept in LocalStorage, no account needed.

## What's inside

- **A task list in any order.** Add as many as you like, tick off any of them — the active task is always visible.
- **A retro Pomodoro console.** Focus, Short Break (5 min) and Long Break (15 min), focus length of 15 / 25 / 30 minutes, 1 hour or 2 hours, big pixel digits and an 8-bit end-of-session chime (Web Audio API).
- **Rokky's scene.** Four sprites follow your state — idle, studying, break, victory — plus a gentle bob and pixel confetti.
- **A 9-pet collection.** Rokky is unlocked from the start, the rest come from eggs; "Unlocked: N / 9" counter, stars and silhouettes of locked pets.
- **An AI helper.** Rokky splits a big task into 3–5 small steps for one session; the plan appears under your goal with "Step X of Y" progress, and you can take the whole plan into focus.
- **Care for the details.** Light and dark themes, Russian and English, responsive from phone to wide desktop, keyboard support (Escape, Tab, visible focus) and respect for `prefers-reduced-motion`.

## Stack

- **TanStack Start v1** (React 19, TanStack Router + Query, Vite 8, TypeScript) — full-stack shell with SSR.
- **Tailwind CSS v4** + Radix UI / shadcn primitives — pixel frames, shadows and console-style buttons.
- **Fonts:** Pixelify Sans and Press Start 2P for the timer and headings, Nunito for readable body text and Russian typography.
- **Web Audio API** — chiptune signals without sound files.
- **LocalStorage** (`rokky-state-v1`) — local-first storage, no backend, no account.
- **Vitest + Testing Library** — 18 tests covering timer, task, plan, collection and reward rules (`src/test/`).
- **Lovable AI Gateway** — model calls go through the gateway, the key stays server-side.
- **Lovable** — the platform, cloud and publishing.

## How AI was used

- **Lovable built and refined the app** from written descriptions, screen by screen: from the first timer layout to the collection, the helper, both themes and the responsive polish.
- **The in-app AI helper** (`src/lib/steps.functions.ts`) is a server function that asks `openai/gpt-6-astra` through the Lovable AI Gateway for strictly structured JSON (3–5 steps, `json_schema` format), so the prompt and the key never reach the browser.
- **Reward rules and state** live in their own modules (`src/lib/reward.ts`, `tasks.ts`, `plan.ts`, `collection.ts`, `pomodoro.ts`) with tests, so the logic stays verifiable apart from the UI.

This project was built with [Lovable](https://lovable.dev).

<details>
<summary>Исходный бриф / original brief</summary>

Собери первый экран тёмной темы Pomodoro-таймера "Rokky: your digital friend" в ретро-пиксельном стиле с четырьмя прикрепленными спрайтами Рокки и базовым функционалом таймера.

Визуальный стиль и палитра:

- Пастельная тёмная тема: глубокий индиго/ночное черничное небо (#151528, #1e1b4b), мягкие пастельно-лавандовые, нежно-розовые и голубые акценты (#c4b5fd, #fbcfe8, #93c5fd).
- Эстетика ретро-игры: пиксельные объемные рамки (border-box с тенями в 3-4px), пиксельные кнопки в стиле игровой консоли с эффектом нажатия (active:translate-y-1).
- Типографика: ретро-пиксельный шрифт (Pixelify Sans / Press Start 2P) для таймера, заголовков и кнопок; чистый читаемый шрифт Nunito для текста задач и описаний.

Ассеты Рокки (использовать прикрепленные файлы):

1. Ожидание (Idle): прикрепленный спрайт Рокки в очках
2. Учёба (Studying): прикрепленный спрайт Рокки за партой с книгами и лампой
3. Перерыв (Break): прикрепленный спрайт Рокки в кресле с чаем и пледом
4. Победа (Victory): прикрепленный спрайт ликующего Рокки в прыжке с яйцом и искрами

Структура главной страницы:

1. Хедер:
   - Логотип "Rokky" с милой пиксельной иконкой/сердечком
   - Слоган: "your digital friend"
   - Справа: кнопка-иконка яйца (коллекция) и кнопка меню (гамбургер / ретро-иконка) с переключателем языка RU/EN.
2. Центральная игровая зона (3 блока):
   - Слева: плашка "Текущая задача" (Focus Task) с возможностью ввести название задачи, чекбоксом выполнения и кнопкой "Завершить задачу" (Complete Task).
   - По центру: сцена с Рокки. Большой интерактивный блок-витрина с персонажем:
     * При статусе "Ожидание" показывается спрайт Idle.
     * При запущенном таймере фокуса автоматически включается спрайт Studying (Рокки за партой).
     * Во время перерыва показывается спрайт Break (Рокки пьет чай).
     * При нажатии "Завершить задачу" срабатывает состояние победы Victory (прыжок с яйцом) и сыпется пиксельное конфетти!
     * Добавь легкую живую CSS-анимацию покачивания/левитации персонажа.
   - Справа: ретро-консоль таймера Pomodoro:
     * Крупные пиксельные цифры (минуты:секунды).
     * Переключатели режимов: Фокус (25 мин), Короткий перерыв (5 мин), Длинный перерыв (15 мин).
     * Кнопки управления: "Старт", "Пауза", "Сброс".
     * Звуковой 8-битный ретро-сигнал по окончании сессии через Web Audio API.
3. Нижний блок помощи:
   - Плашка "Трудности с фокусом? Разбей задачу на шаги с Рокки" с кнопкой открытия окна AI-помощника.

Сделай интерфейс полностью отзывчивым (отличный вид как на широких экранах, так и на мобильных устройствах) и с сохранением состояния задач в LocalStorage.

</details>
