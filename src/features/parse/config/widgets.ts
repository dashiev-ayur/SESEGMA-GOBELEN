/**
 * Короткие теги, которые работают без префикса `widget-`
 * Рекомендуется использовать имена с дефисом (по стандарту Custom Elements),
 * чтобы не пересекаться со стандартными HTML5-тегами.
 */
export const SHORT_WIDGET_TAGS = [
  "x-banner",
  "lead-form",
  "price-card",
] as const;

export type ShortWidgetTag = (typeof SHORT_WIDGET_TAGS)[number];

/**
 * Проверяет, является ли HTML-тег виджетом (с префиксом widget- или из списка коротких)
 */
export function isWidgetTag(tagName: string): boolean {
  const lower = tagName.toLowerCase();
  return (
    lower.startsWith("widget-") ||
    (SHORT_WIDGET_TAGS as readonly string[]).includes(lower)
  );
}

/**
 * Нормализует имя виджета для WidgetSlot:
 * "widget-info" -> "info"
 * "x-banner"    -> "x-banner"
 */
export function resolveWidgetName(tagName: string): string {
  const lower = tagName.toLowerCase();
  return lower.startsWith("widget-") ? lower.slice(7) : lower;
}
