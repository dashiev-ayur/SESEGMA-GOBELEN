/**
 * Единый реестр виджетов, которые могут прийти из CMS.
 * Ключ — имя, которое остаётся после срезания префикса `widget-`
 * (`widget-info` -> `info`). Короткие теги (`x-banner`) регистрируются целиком.
 */
import BannerWidget from "./banner/BannerWidget.astro";
import { InfoWidget } from "./info/InfoWidget";
import { DemoWidget } from "./demo/DemoWidget";
import { TagsWidget, TagWidget } from "./tags/TagsWidget";

/**
 * Astro-фабрику и React-компонент нельзя объединить в один union без каста,
 * поэтому на границе реестра тип намеренно широкий.
 */
export type WidgetComponent = any;

export interface WidgetEntry {
  /** Компонент виджета */
  component: WidgetComponent;
  /** Рендерить только на клиенте (`client:only="react"`) */
  clientOnly?: boolean;
  /** Поддержка именованных слотов (`slot="actions"`) */
  slots?: boolean;
}

export const WIDGET_REGISTRY: Record<string, WidgetEntry> = {
  info: { component: InfoWidget },
  demo: { component: DemoWidget, clientOnly: true },
  tags: { component: TagsWidget },
  tag: { component: TagWidget },
  "x-banner": { component: BannerWidget, slots: true },
};

/**
 * Короткие теги, которые работают без префикса `widget-`.
 * Регистрируются в CMS как есть, без срезания префикса.
 */
export const SHORT_WIDGET_TAGS = [
  "x-banner",
  "lead-form",
  "price-card",
] as const;

export type ShortWidgetTag = (typeof SHORT_WIDGET_TAGS)[number];

/** Является ли HTML-тег виджетом (префикс `widget-` или короткий тег) */
export function isWidgetTag(tagName: string): boolean {
  const lower = tagName.toLowerCase();
  return (
    lower.startsWith("widget-") ||
    (SHORT_WIDGET_TAGS as readonly string[]).includes(lower)
  );
}

/**
 * Нормализует имя тега для поиска в реестре:
 * `widget-info` -> `info`, `x-banner` -> `x-banner`
 */
export function resolveWidgetName(tagName: string): string {
  const lower = tagName.toLowerCase();
  return lower.startsWith("widget-") ? lower.slice(7) : lower;
}

/** Описание виджета по имени тега или `undefined`, если виджет не зарегистрирован */
export function getWidget(tagName: string): WidgetEntry | undefined {
  return WIDGET_REGISTRY[resolveWidgetName(tagName)];
}

export { BannerWidget, InfoWidget, DemoWidget, TagsWidget, TagWidget };
