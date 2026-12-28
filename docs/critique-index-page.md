# Critique — лендинг (`src/pages/index.astro`)

> Снимок: `.impeccable/critique/2026-12-28T17-28-25Z__src-pages-index-astro.md` · 28/40 Good · 19 findings (0 P0 / 6 P1 / 6 P2 / 7 P3)

## Чек-лист правок

Порядок — по влиянию на пользователя. Отметка `[ ]` → `[x]`.

### P1 — до релиза

- [ ] **F1** Форма: `action="#"` + `preventDefault` теряет данные без JS → реальный endpoint (Directus flow / Formspark) + `<noscript>`-подсказка. `src/pages/index.astro`
  - _Сделано частично:_ `action=""`, `<noscript>`-подсказка с ссылками на мессенджеры. Реальный endpoint — ручное решение после подключения CMS (Directus flow).
- [x] **F2** Форма: успех не озвучивается → `role="status"` + `aria-live="polite"`, `form.reset()`, кнопка блокируется на сабмите.
- [x] **F3** Фокус полей: `:focus-visible` в `Field.astro` → `outline: 2px solid var(--color-accent); outline-offset: 2px` вместо снятия обводки.
- [x] **F4** Типографика: корень поднят до 16px (17px на `$bp-xl`), минимальный размер подписей 0.75rem (12px), `.field__hint` 0.8rem.
- [x] **F5** Мобильная навигация: nav виден всегда — на мобильном строка анкоров под брендом, горизонтальный скролл; добавлен skip-link к `<main id="main">` и `scroll-padding-top` под двухрядный хедер.
- [x] **F6** `prefers-reduced-motion`: глобальный блок отключает smooth scroll и переходы; `gallery.scss` гасит hover-масштаб.

### P2 — следующий проход

- [x] **F7** Табы галереи: `ArrowLeft`/`ArrowRight`, roving `tabIndex` (0/-1), фокус переходит на активный таб.
- [x] **F8** Широкие кадры: `object-fit: contain` + тонированная подложка `--color-accent-fon`, вертикальный гобелен не обрезается.
- [x] **F9** Мета: canonical, `og:type/locale/title/description/url/image`, `twitter:card`, JSON-LD `Person` (Улан-Удэ, RU). `Layout.astro` получил проп `image`.
- [x] **F10** Проданная работа: статус «В частной коллекции» один раз, цена → «Архив».
- [x] **F11** Навигация: 6 анкоров — `#collection`, `#craft`, `#interior`, `#about`, `#faq`, `#contact`; hero и философия в самом верху, анкоры не нужны.
- [x] **F12** Контакты: «Мастер ответит лично, обычно в течение дня».

### P3 — полировка

- [x] **F13** Align `g1`: декоративная точка в хедере убрана — бренд стартует от левого края контента (`measure align` 0 findings на 1440 и 390).
- [x] **F14** `.section-label` оставлен в одной точке (`globals.scss`, 0.75rem/0.14em); из `index.astro` удалён. Заголовки-надстрочники (eyebrow) удалены из секций.
- [x] **F15** `hero__caption` берёт оттенки из `works[0].tones`.
- [x] **F16** `ThemeToggle client:load` — SSR-разметка кнопки в хедере, пустой дыры до гидрации нет.
- [x] **F17** `--color-danger` используется: `:user-invalid` красит линию поля и hint; добавлен `--color-danger` для тёмной темы.
- [ ] **F18** Фото работ: `system-medium-cover` без `srcset`/webp → `srcset`/пресеты `asset_url`.
  - _Отложено:_ требует настройки пресетов изображений в Directus — вне правки дизайна.
- [x] **F19** Один `<link>` Google Fonts: `Manrope:wght@100..800&family=Inter:wght@400..700`.

### Что изменено сверх списка

- Палитра: `--color-text-muted` `#665c4f` (5.6:1), `--color-accent` `#7f4423` (6.5:1), `--color-danger` `#9c3a28` (5.9:1); тёмная тема — bg `#13110f`, surface `#1c1815`, accent `#d3a172` (8.2:1), danger `#e0735c` (6.1:1). Баланс 60-30-10 сохранён.
- Браузерные поверхности: `::selection`, `accent-color`, `caret-color` из палитры.
- Шум: убраны `border-left`-полосы (`collection__note`, `contact__success`), рамка у `gift`, `repeating-linear-gradient` в портрете-заглушке, точки-маркеры в хедере.
- Воздух галереи: gap 104/136px, `__footer` без `border-top`, статус 1/1 — `Manrope` 500 0.75rem.

---

⚠️ DEGRADED: single-context (no sub-agent tool exposed)

**Target:** `src/pages/index.astro` · `http://localhost:4321/` · viewports 1440x900, 390x844

# Design Critique — Лендинг мастерской гобеленов

| #         | Heuristic                       | Score     | Key Issue                                                                      |
| --------- | ------------------------------- | --------- | ------------------------------------------------------------------------------ |
| 1         | Visibility of System Status     | 2         | Нет активного состояния в навигации; успех формы не озвучивается (F2, F6 -> 3) |
| 2         | Match System / Real World       | 4         | Термины точные: 1/1, сертификат, оттенки, размеры, ₽                           |
| 3         | User Control and Freedom        | 3         | Нет возврата к началу, мобильная навигация отсутствует (F5)                    |
| 4         | Consistency and Standards       | 3         | Дубль `.section-label`, двойной статус «В частной коллекции» (F10, F14)        |
| 5         | Error Prevention                | 2         | Форма: только `required`, `action="#"`, без типа/маски (F1, F7)                |
| 6         | Recognition Rather Than Recall  | 3         | Селект работ с ценами — хорошо; навигация теряет 2 секции (F11)                |
| 7         | Flexibility and Efficiency      | 3         | Анкор-навигация + табы; без scrollspy и клавиатурных стрелок (F7)              |
| 8         | Aesthetic and Minimalist Design | 3         | Микро-подписи 9.5px при 14px корне (F4)                                        |
| 9         | Error Recovery                  | 2         | Состояний ошибок нет вообще, `--color-danger` не используется (F17)            |
| 10        | Help and Documentation          | 3         | FAQ сильный; нет ожидания по сроку ответа (F12)                                |
| **Total** |                                 | **28/40** | **Good**                                                                       |

## Design Specificity Verdict

Аутентично для продукта. Палитра из некрашеного волоса (экрю/песочный/каштановый/вороной), хайрлайны 1px вместо теней, асимметричная галерея с широкими кадрами, статус «1/1 · сертификат», перечисление оттенков каждой работы, ноль декоративных иконок — это не шаблон маркетплейса крафта. Слабое место: сам каркас (badge→h1→lead→2 CTA→dl-факты) и секционная сетка 8 блоков interchangeable с любым авторским лендингом; уникальность держится на материале и семантике 1/1, не на композиции.

**Deterministic scan:** `impeccable detect --json src/pages/index.astro src/components` → 0 findings. **Align:** 1 finding на обоих вьюпортах — `[g1] align.left`: текст бренда сдвинут на 20px вправо от левого края контента (F13). **Visual overlays:** браузер запущен, страница снята (1440/390), но модель не отображает изображения → визуальный разбор по DOM/исходникам, не по пиксельной картинке. Инъекция overlay-детектора не выполнялась (нет mutable browser automation, только CLI screenshot).

## Overall Impression

Сильный галерейный вкус: цвет, ритм, тишина работают на «вещь в единственном экземпляре». Слабые места — интерактивная часть: форма и фокус сделаны как макет, а не как продукт. Главная возможность: дать фактуре волоса место в интерфейсе (крупный кроп, масштаб в интерьере), а не только в 4/5-миниатюре.

## What's Working

- Палитра и токены: `variables.scss` держит 60-30-10, контрасты AA/AAA (body 15:1, muted 5.2–7.1:1, accent 5.8–7.2:1), тёмная тема без хардкода.
- Галерея: табы с счётчиками, `aria-selected`/`aria-controls`, статус 1/1, проданные приглушены — сценарий «наличие/архив» читается сразу.
- FAQ на нативных `<details>` + подпись «Демо-форма: заявки не отправляются» — честно и без JS.

## Priority Issues

**F1 · P1 — Форма без JS уходит в никуда**
Why: `action="#" method="post"` + `preventDefault` в инлайне. Без JS браузер POST-ит на `/` и теряет данные.
Fix: реальный endpoint (Directus flow / Formspark) + `form` с `action`/`method`, либо `onsubmit="return false"` как временный guard + `<noscript>`-подсказка.
Suggested: `/skill:impeccable harden`

**F2 · P1 — Успех формы не озвучивается**
Why: `.contact__success` показывается снятием `hidden`; нет `role="status"`/`aria-live` → скринридер молчит, кнопка остаётся активной, форма не сбрасывается.
Fix: `role="status"` на сообщение, `form.reset()`, дизейбл кнопки на сабмите.
Suggested: `/skill:impeccable audit`

**F3 · P1 — Фокус полей убит**
Why: `Field.astro` `&:focus { outline: none }` и `&:focus-visible { outline: none }`; остаётся смена цвета нижней границы 1px — единственный индикатор фокуса, противоречит правилу «focus-visible outline на всех полях» из `docs/lending.md`.
Fix: `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }`, убрать `outline: none` у `:focus-visible`.
Suggested: `/skill:impeccable audit`

**F4 · P1 — Микро-подписи нечитаемы на мобильном**
Why: корень `font-size: clamp(14px, 1vw + 10px, 18px)` → 14px на 390px; `.badge`/`.section-label` 0.68rem = 9.5px, `.field__label` 0.7rem = 9.8px, uppercase + letter-spacing 0.14em. Ниже 12px в капсе — не читается.
Fix: минимум `0.78rem` (≈11px) для uppercase-подписей и пол 12px на мобильном, либо поднять корень до 16px на мобильном.
Suggested: `/skill:impeccable typeset`

**F5 · P1 — На мобильном нет навигации**
Why: `.site-header__nav { display: none }` до `$bp-md`, замены нет. До 768px пользователь не может прыгнуть к коллекции/контактам, только скроллить; skip-link тоже отсутствует.
Fix: бургер-меню или горизонтальный скролл-список анкоров; добавить skip-link к `<main>`.
Suggested: `/skill:impeccable adapt`

**F6 · P1 — Нет `prefers-reduced-motion`**
Why: `scroll-behavior: smooth` в `globals.scss` + `transform: scale(1.03)` на hover карточек + переходы темы — без медиа-запроса.
Fix: `@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto } ... transition: none }`.
Suggested: `/skill:impeccable animate`

**F8 · P2 — Широкие кадры режут вертикальные гобелены**
Why: `--wide` ставит `aspect-ratio: 16/10` + `object-fit: cover` на фото 4/5 → у 1/1-работы срезаются верх и низ композиции.
Fix: для широких кадров давать `object-fit: contain` на фоне `--color-accent-fon` или отдельное широкое фото из CMS.
Suggested: `/skill:impeccable layout`

**F10 · P2 — «В частной коллекции» дважды**
Why: у проданной работы `price` тоже «В частной коллекции» и статус-строка то же.
Fix: `price` для sold → пусто/«архив», статус-строка оставляет текст.
Suggested: `/skill:impeccable distill`

## Persona Red Flags

- **Jordan (landing, первый визит):** хочет увидеть работы сразу → на 390px нет анкора «Коллекция», скролл через 2 текстовых экрана; hero-CTA «Смотреть коллекцию» спасает.
- **Riley (мобильный, нестабильная связь):** фото грузятся с внешнего `cms.buryatia.name` без `srcset`/webp, в галерее нет `width`/`height` (aspect-ratio спасает от CLS); 798px-кадр на десктопе из `system-medium-cover` может мылить.
- **Casey (edge cases / клавиатура):** фокус в форме невидим (F3), табы галереи без стрелок и roving tabindex (F7), успех формы не озвучен (F2).
- **Ценитель искусства (PRODUCT.md):** «1/1» и сертификат читаются; но 4/5-миниатюра и 16/10-кроп не дают разглядеть фактуру волоса — нет зума/крупного плана.
- **Покупатель статусного подарка (PRODUCT.md):** карточка `aside.gift` есть, но нет сроков и сценария «успеть к дате»; после формы — «Демо-форма… не отправляются» в самый высокий по ставкам момент.

## Minor Observations

- `.section-label` определён дважды: `globals.scss` (1rem, 0.08em) и `index.astro` (0.68rem, 0.14em) — конфликт каскада.
- `hero__caption` хардкодит оттенки строкой вместо `works[0].tones`.
- `--color-danger` объявлен, но не используется — состояний ошибок нет.
- `ThemeToggle client:only` оставляет пустую дыру 40×40 до гидрации.
- Навигация покрывает 5 из 8 секций: нет `#interior` и `#faq`.
- Два отдельных `<link>` Google Fonts вместо одного combined.
- `width`/`height` отсутствуют у img галереи (aspect-ratio в CSS покрывает CLS).
- FAQ-аккордеон: `list-style: none` + скрытый webkit-маркер, свой `+` с поворотом 45° — ок.
- `h2` из globals: `line-height: 1`; секции переопределяют 1.08, но `.gift__title`/`.about` подхватывают 1 — тесно для русского текста с выносными.

## Questions to Consider

- Что должно быть главным «пиком» страницы: галерея или фактура волоса крупным планом?
- Стоит ли показывать «архив» так же крупно, как работы в наличии, или он должен быть тише (продано = социальное доказательство)?
- Нужен ли на мобильном не бургер, а один sticky-CTA «Смотреть коллекцию»?

## All Findings

| ID  | P   | H   | Where                                       | What                                                                   | Fix                                              |
| --- | --- | --- | ------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------ |
| F1  | P1  | 5   | `index.astro` форма                         | `action="#" method="post"` + JS preventDefault: без JS данные теряются | реальный endpoint + noscript-фолбэк              |
| F2  | P1  | 1   | `.contact__success`                         | Показ снятием `hidden`, нет `role="status"`, форма не сбрасывается     | `role="status"`, `form.reset()`, дизейбл кнопки  |
| F3  | P1  | 5   | `Field.astro`                               | `:focus-visible { outline: none }`, фокус = цвет 1px-линии             | вернуть outline 2px accent                       |
| F4  | P1  | 8   | `.badge`, `.section-label`, `.field__label` | 0.68–0.7rem при корне 14px → 9.5–9.8px uppercase                       | пол 12px на мобильном / корень 16px              |
| F5  | P1  | 3   | `.site-header__nav`                         | Скрыт до 768px, замены нет; нет skip-link                              | бургер/скролл-анкоры + skip-link                 |
| F6  | P1  | 8   | `globals.scss`, `gallery.scss`              | Нет `prefers-reduced-motion` для smooth scroll и scale                 | медиа-запрос отключения                          |
| F7  | P2  | 7   | `gallery.tsx` tablist                       | Нет стрелок/roving tabindex у табов                                    | ArrowLeft/Right + `tabIndex`                     |
| F8  | P2  | 2   | `gallery.scss` `--wide`                     | 16/10 + cover режет 4/5 гобелен                                        | `object-fit: contain` или широкое фото           |
| F9  | P2  | 1   | `Layout.astro`                              | Нет og:image/og:*, JSON-LD, canonical                                  | добавить OG + JSON-LD Product/Person             |
| F10 | P2  | 4   | `gallery.tsx` sold                          | «В частной коллекции» дважды                                           | убрать дубль в price                             |
| F11 | P2  | 6   | `site-header__nav`                          | Нет ссылок на `#interior` и `#faq`                                     | добавить или сократить секции                    |
| F12 | P2  | 10  | `.contact__intro`                           | Нет ожидания по сроку ответа мастера                                   | строка «отвечаю в течение …»                     |
| F13 | P3  | 8   | `site-header__brand`                        | Текст бренда на 20px правее левого края контента (align g1)            | компенсировать отступ или вынести точку absolute |
| F14 | P3  | 4   | `globals.scss` / `index.astro`              | `.section-label` определён дважды с разными размерами                  | одна точка определения                           |
| F15 | P3  | 6   | `hero__caption`                             | Оттенки строкой вместо `works[0].tones`                                | брать из данных                                  |
| F16 | P3  | 1   | `ThemeToggle client:only`                   | Пустая дыра 40×40 до гидрации                                          | skeleton-заглушка/`client:load`                  |
| F17 | P3  | 9   | `variables.scss`                            | `--color-danger` не используется, ошибок формы нет                     | стили ошибок инпута                              |
| F18 | P3  | 8   | `works[].img`                               | `system-medium-cover`, без srcset/webp                                 | srcset или `asset_url`-пресеты                   |
| F19 | P3  | 8   | `Layout.astro`                              | Два отдельных `<link>` Google Fonts                                    | объединить в один запрос                         |
