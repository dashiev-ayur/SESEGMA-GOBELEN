# Архитектура проекта

Модульно-доменная архитектура: **Hybrid Feature-Based + Widget Registry**.
Инфраструктура, UI-кит и встраиваемые из CMS виджеты разделены. Бюрократии FSD
(entities / features / processes) нет — слой один, `widgets`.

## Структура

```
src/
├── components/          # Переиспользуемый UI
│   ├── ui/              # Базовые примитивы (Button, Input, Modal) — пока пусто
│   ├── shared/          # Составные блоки (LineSidebar, ThemeToggle, Scrolljacking, Typewriter, PageTreeItem)
│   └── index.ts         # Публичный API UI-кита
├── widgets/             # ТОЛЬКО то, что может прийти из CMS тегом <widget-*>/<x-*>
│   ├── index.ts         # Реестр виджетов (WIDGET_REGISTRY) + хелперы тегов
│   ├── banner/          # BannerWidget.astro
│   ├── info/            # InfoWidget.tsx
│   ├── demo/            # DemoWidget.tsx
│   └── tags/            # TagsWidget.tsx, tags.scss
├── engine/              # Ядро рендеринга контента из Directus
│   ├── SectionRenderer.astro
│   ├── LayoutRenderer.astro  # Рендер layout-шаблона страницы
│   ├── LayoutNode.astro      # Обход layout: section-header/main/footer
│   ├── HtmlNode.astro
│   ├── WidgetSlot.astro
│   ├── html-parser.ts
│   ├── scss.ts            # Компиляция SCSS из CMS
│   └── liquid.ts
├── services/            # API и внешние данные
│   ├── directus.ts
│   ├── fetchers.ts
│   └── router.ts
├── layouts/             # Каркасы страниц (Layout.astro)
├── pages/               # Роутинг (index.astro, [...slug].astro, sitemap.astro, demo/*)
├── store/               # Глобальное состояние (@tanstack/react-store)
├── styles/              # globals.scss, variables.scss
├── types/               # types.ts (Page, Layout, Section, DirectusSchema), section.ts (SectionData)
└── assets/
```

## Слои и направления зависимостей

```
pages ──► layouts
  │
  ├────► services ──► types
  │
  └────► engine ──► widgets ──► components ──► store
                 └► types
```

Правила:

- `pages` — единственное место, где собираются данные (`services`) и рендер (`engine`, `layouts`).
- `engine` знает про `widgets` (реестр), но **не** про `services`. Движок не ходит в API.
- `widgets` не знают про `engine` и `services`. Виджет получает только пропсы.
- `components` не знают ни про `engine`, ни про `widgets`. Только `store` (например, `ThemeToggle`).
- `services` не рендерят и не импортируют компоненты.
- `types` — листья, ни от кого не зависят.
- Алиас `@/*` → `src/*`. Внутри одного слоя допустимы относительные пути.

## Поток данных

1. **SSG.** `pages/[...slug].astro` экспортирует `getStaticPaths = getStaticPageRoutes` — `services/fetchers` одним запросом тянет все опубликованные страницы с `content`, `services/router` строит дерево (`parent`), разворачивает в плоский список путей и отдаёт `props.page`.
2. **SSR / preview.** Если `props.page` нет (или `?preview=true`, или `NODE_ENV=development`) — `resolveDynamicPage(slug, isPreview)` находит страницу по `fullPath` и догружает её через `getPageById`.
3. **Выбор layout.** `resolvePageLayout(page.layout)`: если `page.layout` задан — загружается layout по ID, если `null` — layout с `name = "default"`. Берутся только `published` записи; секции тянутся плоско с сортировкой `sort`, `id`.
4. **Сборка секции.** Если layout не найден — fallback на `page.content`:

   ```ts
   const { content, ...pageData } = page;

   const section: SectionData = {
     id: page.id,
     code: content,      // HTML + Liquid + виджет-теги
     page: pageData,     // поля страницы — доступны в Liquid как {{ title }} и т.д.
     payload: {},        // данные для виджетов (пока пусто)
     style: {},          // SCSS-стили секции (пока пусто)
   };
   ```

5. **Рендер layout.** `engine/LayoutRenderer.astro` рендерит `layout.code` через Liquid и `parseLayoutHtml`. `LayoutNode.astro` обрабатывает изолированные служебные теги:
   - `section-header` → секция с `name = "header"`, если есть;
   - `section-footer` → секция с `name = "footer"`, если есть;
   - `section-main` → все остальные секции плоским списком в порядке `sort`, `id`;
   - каждая секция рендерится через `SectionRenderer`. Теги layout не входят в `WIDGET_REGISTRY` и не встраиваются в обычный контент.

6. **Рендер секции.** `engine/SectionRenderer.astro`:
   - `liquid.ts` рендерит `code` с контекстом `{...page, ...payload, page, payload, cms_url}`: поля страницы доступны как `{{ title }}` / `{{ page.title }}`, включая `{{ page.content }}`;
   - `html-parser.ts` нормализует самозакрывающиеся виджет-теги (`<widget-info />` → `<widget-info></widget-info>`) и парсит в дерево `node-html-parser`;
   - `HtmlNode.astro` рекурсивно обходит дерево: текст → `set:html`, обычный элемент → `<Tag {...attrs}>` + рекурсия (только если внутри есть виджет, иначе `set:html` целиком), виджет-тег → `WidgetSlot`;
   - `WidgetSlot.astro` ищет виджет в реестре и рендерит его, включая именованные слоты `slot="..."`;
   - `style` компилируется и подключается как глобальный CSS; изоляция — BEM-имена блоков. У корневых элементов остаётся `data-section-id="<id>"` (и `data-layout-id` у layout) без дополнительных обёрток.

## Реестр виджетов

`src/widgets/index.ts` — единственная точка правды.

```ts
export const WIDGET_REGISTRY: Record<string, WidgetEntry> = {
  info: { component: InfoWidget },            // <widget-info>
  demo: { component: DemoWidget, clientOnly: true }, // <widget-demo>
  tags: { component: TagsWidget },            // <widget-tags>
  tag: { component: TagWidget },              // <widget-tag>
  "x-banner": { component: BannerWidget, slots: true }, // <x-banner>
};
```

- Ключ — имя после срезания префикса `widget-` (`widget-info` → `info`). Короткие теги из `SHORT_WIDGET_TAGS` (`x-banner`, `lead-form`, `price-card`, `ThemeToggle`, `MobileMenu`, `<Button>`) регистрируются целиком. `<Button>` регистрозависим: нативный `<button>` не перехватывается.
- Клиентские компоненты из CMS (`DemoWidget`, `ThemeToggle`, `MobileMenu`, `SiteFooter`, `ScrollToTop`) подключаются в `WidgetSlot.astro` явными статическими ветками с `client:*` директивой. Теги: `<widget-footer />`, `<widget-scrolltotop />`.

Обёртка с плавным появлением: `<widget-fade-in client:visible delay="0.1">...</widget-fade-in>` (`as="section|article|li|div"`, `class="..."`).

Галерея: `<widget-tapestry-gallery items='{{ payload.works | json }}' />`; сетка карточек 3/2/1 колонки, фон карточек чередуется, вкладки переносятся на узких экранах.

Иконки: `<widget-icon name="arrow-up" size="18" stroke-width="1.5" />`. Доступные имена — whitelist в `widgets/icon/IconWidget.tsx` (`arrow-up`, `arrow-down`, `arrow-left`, `arrow-right`, `arrow-up-right`, `chevron-*`, `phone`, `mail`, `map-pin`, `menu`, `x`, `sun`, `moon`, `check`, `plus`, `minus`, `search`, `send`, `star`, `heart`, `user`, `copy`, `external-link`). Серверный рендер, без гидратации; цвет наследуется через `currentColor`.

Карточка hero: `<widget-hero-card id="<file-uuid>" />` (или `file-id="..."`). Название и описание берутся из полей `title` / `description` файла Directus через `getFileById()`; изображение — `/assets/<id>?width=900&format=webp&quality=80`. Стили карточки изолированы в её Astro-компоненте.
- `WidgetEntry`: `component`, `clientOnly` (React-остров), `slots` (поддержка `slot="name"`).
- Хелперы: `isWidgetTag`, `resolveWidgetName`, `getWidget`.
- Незарегистрированный тег в `DEV` рендерит красную плашку «Неизвестный виджет», в проде — ничего.

### Добавить виджет

1. Папка `src/widgets/<name>/` с компонентом `NameWidget.astro|tsx`.
2. Стили — рядом, `<name>.scss`, BEM-нотация, импорт из компонента.
3. Строка в `WIDGET_REGISTRY`.
4. В CMS — `<widget-name ... />` или `<x-name ... />`.

Пропсы: атрибуты кебаб-кейсом (`title="..."`), `data-*`-like булевы флаги (`accent`), JSON (`btns='[{"title":"Контакты"}]'`). `html-parser.ts:extractWidgetProps` конвертирует кебаб → camelCase и парсит JSON.

**Грабли `client:only`.** Директивы `client:*` требуют статического импорта: динамический `<Component client:only="react">` падает с `NoMatchingImport: Could not render 'Component'`. Поэтому клиентские виджеты подключаются в `WidgetSlot.astro` явной веткой (`name === "demo"`), а `clientOnly` в реестре только помечает виджет.

## Данные из Directus

`services/directus.ts` — клиент (`@directus/sdk`), `PUBLIC_DIRECTUS_URL` (обязателен) и опциональный `DIRECTUS_SERVER_TOKEN` (доступ к черновикам).

`services/fetchers.ts`:
- `getPages(isPreview)` — список без `content` (дерево, меню, sitemap);
- `getAllPagesWithContent()` — все опубликованные страницы с контентом (SSG, один запрос);
- `getPageById(id, isPreview)` — точечная загрузка (SSR/preview);
- `getLayoutById(id)` / `getDefaultLayout()` / `resolvePageLayout(layoutId)` — layout с опубликованными секциями (`ResolvedLayout`), fallback на `default` при `page.layout = null`;
- `buildPageTree` / `flattenPageTree` — дерево по `parent`, плоский список с `fullPath`;
- типы `ResolvedPage`, `PageListItem`, `PageTreeNode`; `normalizeSlug` чистит slug (крайние слэши, пробелы → дефисы, небезопасные символы), `"/"`/`index` → `index`, пустой → `page_<id>`.

`services/router.ts`: `getStaticPageRoutes` (маршруты + пропсы, отсекает `RESERVED_PATHS = sitemap, 404, api` и дубликаты путей), `resolveDynamicPage` (поиск по URL).

## Стили

- Глобальные: `styles/globals.scss`, `styles/variables.scss` — подключаются в `layouts/Layout.astro`.
- Компонент: одноимённый `.scss` рядом с компонентом, **BEM, не CSS Modules**. Для Astro — `<style>` внутри `.astro`, если стили не переиспользуются.
- Контент из CMS: `SectionRenderer` и `LayoutRenderer` компилируют `style` как SCSS (`engine/scss.ts`, доступны `tokens`: брейкпоинты и миксины) и подключают глобальный CSS прозрачно через `<style>`, без `@scope` и DOM-обёрток. Изоляция — BEM-нотация. Ошибка SCSS не ломает страницу: в DEV показывается плашка, в проде стиль пропускается.
- Тема: `data-theme="light|dark"` на `<html>`, инлайн-скрипт в `Layout` читает `localStorage` до гидратации, `store/theme.store.ts` синхронизирует состояние после монтирования (начальное состояние всегда `light` — иначе hydration mismatch).

## Правила

- Новый UI, который не приходит из CMS → `components/`. Может прийти тегом из CMS → `widgets/`.
- Бизнес-логика и запросы — в `services/`, не в `.astro`.
- Парсинг/рендер CMS-разметки — только в `engine/`, страницы его не дублируют.
- Типы, общие для слоёв, — в `types/`; типы конкретного виджета — в его папке.
