Приведи проект к следующей архитектуре:

Модульно-доменная архитектура с выделенным слоем виджетов (Hybrid Feature-Based + Widget Registry) — она убирает бюрократию FSD (не нужно гадать между entities и features), но четко разделяет инфраструктуру, UI-кит и встраиваемые CMS-виджеты.

Гибридная структура с изолированным слоем widgets.

src/
├── components/ # Весь переиспользуемый UI (кнопки, карточки, слайдеры, PageTreeItem)
│ ├── ui/ # Базовые примитивы (Input, Button, Modal)
│ └── shared/ # Составные блоки (LineSidebar, ThemeToggle, Scrolljacking)
│
├── widgets/ # ТОЛЬКО компоненты, которые могут прийти с бэкенда (<widget-*>)
│ ├── team/ # Папка конкретного виджета (изолирована!)
│ │ ├── TeamWidget.astro
│ │ ├── TeamMemberCard.tsx
│ │ ├── team.types.ts
│ │ └── team.scss
│ ├── order-form/ # Например, форма заказа с корзиной
│ │ ├── OrderForm.tsx
│ │ └── order-form.scss
│ └── index.ts # Единый реестр (Registry) всех виджетов для SectionRenderer
│
├── engine/ # Ядро рендеринга контента из Directus (бывший features/parse)
│ ├── SectionRenderer.astro
│ ├── HtmlNode.astro
│ ├── WidgetSlot.astro
│ ├── html-parser.ts
│ └── liquid.ts
│
├── layouts/ # Каркасы страниц (Layout.astro)
├── pages/ # Роутинг Astro ([...slug].astro, sitemap.astro)
├── services/ # Работа с API и внешними данными (directus.ts, fetchers.ts, router.ts)
├── store/ # Глобальное состояние (nanostores: cart.store.ts, theme.store.ts)
├── styles/ # Глобальные стили, переменные, миксины BEM
└── types/ # Общие TypeScript-интерфейсы (Page, SectionData, DirectusSchema)
