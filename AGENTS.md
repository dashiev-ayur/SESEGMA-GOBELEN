## Main

- Отвечай на русском языке.
- Пиши комментарии на русском языке.
- Держи документацию в актуальном состоянии.
- Используй Skill `caveman` если не указан другой. Если этого скила нет, сообщи об этом.

- PRODUCT.md - информация о проекте от skill impeccable
- При разработке компонента на React, стили для этой компоненты располагай рядом в одноименном scss файле (BEM нотация, не modules!).
  Для astro используй astro формат хранения стилей.
- Иконки используй из lucide-react, или создавай их в src/shared/icons
- При создании файлов придерживайся архитектуры проекта, файле docs/Architectura.md (если этого файла нет, создай его; обновляй этот файл).
- При создании компонент используй уже заданные css переменные (src/styles/variables.scss).
  Для дополнительных цветов можешь использовать color-mix (с черным для затемнения, с белым для осветления или с transparent на усмотрение).
  Стили всегда в scss.
  Выделяй логические повторяющиеся css инструкции в mixins (src/styles/mixins), только сперва проанализируй стоит ли добавлять или нет.
- Перед внесением правок в код, сделай код ревью принятого решения как typescript программист.

## Dev server

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Astro documentation

Full documentation: https://docs.astro.build
Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
