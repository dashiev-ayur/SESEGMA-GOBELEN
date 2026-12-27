import { parse, NodeType, type HTMLElement, type Node } from "node-html-parser";
import { SHORT_WIDGET_TAGS } from "../config/widgets";
import type { WidgetProps } from "../types/section";

export interface SlotGroup {
  defaultNodes: Node[];
  namedSlots: Array<{ name: string; node: HTMLElement }>;
}

// Собираем паттерн для всех виджетов: с префиксом widget-* и из списка коротких тегов
const allTagsPattern = [
  "widget-[a-z0-9-]+",
  ...SHORT_WIDGET_TAGS.map((tag) => tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
].join("|");

const SELF_CLOSING_WIDGET_REGEX = new RegExp(
  `<(${allTagsPattern})([^>]*?)\\s*\\/>`,
  "gi",
);

const HAS_WIDGET_REGEX = new RegExp(`<(${allTagsPattern})(?:\\s|>|\\/)`, "i");

/**
 * Превращает самозакрывающиеся теги виджетов (<widget-info /> или <x-banner />)
 * в парные (<widget-info></widget-info>), чтобы HTML-парсер не поглощал соседей.
 */
export function parseSectionHtml(rawHtml: string): HTMLElement {
  const normalizedHtml = rawHtml.replace(
    SELF_CLOSING_WIDGET_REGEX,
    "<$1$2></$1>",
  );

  return parse(normalizedHtml, {
    comment: false,
  });
}

/**
 * Проверяет, есть ли внутри HTML-строки хотя бы один виджет (с префиксом или короткий)
 */
export function containsAnyWidget(html: string): boolean {
  return HAS_WIDGET_REGEX.test(html);
}

/**
 * Преобразует атрибуты HTMLElement в типизированный объект пропсов для React/Astro
 */
export function extractWidgetProps(el: HTMLElement): WidgetProps {
  const props: WidgetProps = {};
  const rawAttrs = el.rawAttrs;

  for (const [key, value] of Object.entries(el.attributes)) {
    const camelKey = key.replace(/-([a-z])/g, (_, char: string) =>
      char.toUpperCase(),
    );

    const isBooleanAttr =
      value === "" && !new RegExp(`(?:^|\\s)${key}\\s*=`, "i").test(rawAttrs);

    if (isBooleanAttr) {
      props[camelKey] = true;
      continue;
    }

    const trimmed = value.trim();
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
      trimmed === "true" ||
      trimmed === "false" ||
      (trimmed !== "" && !Number.isNaN(Number(trimmed)))
    ) {
      try {
        props[camelKey] = JSON.parse(trimmed);
        continue;
      } catch {
        // Оставляем строкой при ошибке парсинга JSON
      }
    }

    props[camelKey] = value;
  }

  return props;
}

/**
 * Разделяет дочерние узлы виджета на default-слот и именованные слоты (slot="...")
 */
export function partitionSlotNodes(childNodes: Node[]): SlotGroup {
  const defaultNodes: Node[] = [];
  const namedSlots: Array<{ name: string; node: HTMLElement }> = [];

  for (const child of childNodes) {
    if (child.nodeType === NodeType.ELEMENT_NODE) {
      const el = child as HTMLElement;
      const slotName = el.getAttribute("slot");

      if (slotName) {
        el.removeAttribute("slot");
        namedSlots.push({ name: slotName, node: el });
        continue;
      }
    }

    defaultNodes.push(child);
  }

  return { defaultNodes, namedSlots };
}
