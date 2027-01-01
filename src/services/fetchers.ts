import { readFile, readItem, readItems, type QueryFields } from "@directus/sdk";
import { directus } from "./directus";
import type {
  CmsFile,
  DirectusSchema,
  Layout,
  Page,
  ResolvedLayout,
  Section,
} from "@/types/types";

// Статические маршруты проекта, которые не должны перезаписываться из CMS
export const RESERVED_PATHS = new Set(["sitemap", "404", "api"]);

export type ResolvedPage = Omit<Page, "slug"> & { slug: string };
export type PageListItem = Omit<ResolvedPage, "content">;

export type TreeNode<T> = T & {
  children: TreeNode<T>[];
  fullPath: string;
};

export type PageTreeNode = TreeNode<PageListItem>;

const PAGE_LIST_FIELDS = [
  "id",
  "parent",
  "slug",
  "sort",
  "status",
  "user_created",
  "date_created",
  "user_updated",
  "date_updated",
  "short",
  "title",
  "description",
  "tags",
] as const satisfies QueryFields<DirectusSchema, Page>;

const PAGE_DETAIL_FIELDS = [
  ...PAGE_LIST_FIELDS,
  "layout",
  "content",
] as const satisfies QueryFields<DirectusSchema, Page>;

/**
 * Очищает slug от слэшей, пробелов и небезопасных для ФС/URL символов.
 * Если результат пустой — подставляет page_<id>.
 */
function normalizeSlug<T extends { id: number; slug: string | null }>(
  item: T,
): Omit<T, "slug"> & { slug: string } {
  // Если явно задан "/" или "index", считаем это главной страницей
  const raw = item.slug?.trim() ?? "";
  if (raw === "/" || raw.toLowerCase() === "index") {
    return { ...item, slug: "index" };
  }

  const sanitized = raw
    .replace(/^\/+|\/+$/g, "") // убираем крайние слэши
    .replace(/\s+/g, "-") // пробелы -> дефисы
    .replace(/[<>:"\\|?*#%&]+/g, ""); // удаляем символы, ломающие ФС и query-строку

  return {
    ...item,
    slug: sanitized.length > 0 ? sanitized : `page_${item.id}`,
  };
}

/**
 * Облегченный список всех страниц без content (для дерева, меню и SSR-поиска)
 */
export async function getPages(isPreview = false): Promise<PageListItem[]> {
  const pages = await directus.request(
    readItems("pages", {
      limit: -1,
      filter: isPreview ? {} : { status: { _eq: "published" } },
      fields: [...PAGE_LIST_FIELDS],
      sort: ["sort", "id"],
    }),
  );

  return pages.map((page) => normalizeSlug(page as Omit<Page, "content">));
}

/**
 * Полный список опубликованных страниц с контентом за 1 запрос (для SSG)
 */
export async function getAllPagesWithContent(): Promise<ResolvedPage[]> {
  const pages = await directus.request(
    readItems("pages", {
      limit: -1,
      filter: { status: { _eq: "published" } },
      fields: [...PAGE_DETAIL_FIELDS],
      sort: ["sort", "id"],
    }),
  );

  return pages.map((page) => normalizeSlug(page as Page));
}

/**
 * Точечная загрузка одной страницы по ID (для SSR / Preview)
 */
export async function getPageById(
  id: number,
  isPreview = false,
): Promise<ResolvedPage | null> {
  try {
    const page = await directus.request(
      readItem("pages", id, {
        ...(isPreview ? { version: "draft" } : {}),
        fields: [...PAGE_DETAIL_FIELDS],
      }),
    );

    if (!page) return null;
    if (!isPreview && page.status !== "published") return null;

    return normalizeSlug(page as Page);
  } catch (error: unknown) {
    const status = (error as { response?: { status?: number } })?.response
      ?.status;
    if (status === 403 || status === 404) {
      return null;
    }
    console.error(`[Directus] Failed to fetch page id=${id}:`, error);
    throw error;
  }
}

/**
 * Сборка дерева с защитой от циклических ссылок и корректным fullPath для главной
 */
export function buildPageTree<T extends PageListItem>(
  pages: T[],
): TreeNode<T>[] {
  const map = new Map<number, TreeNode<T>>();
  const roots: TreeNode<T>[] = [];

  for (const page of pages) {
    map.set(page.id, {
      ...page,
      children: [],
      fullPath: page.slug === "index" ? "/" : `/${page.slug}`,
    });
  }

  function createsCycle(nodeId: number, parentId: number): boolean {
    let current: number | null = parentId;
    const seen = new Set<number>([nodeId]);
    while (current !== null) {
      if (seen.has(current)) return true;
      seen.add(current);
      current = map.get(current)?.parent ?? null;
    }
    return false;
  }

  for (const node of map.values()) {
    if (node.parent !== null && map.has(node.parent)) {
      if (createsCycle(node.id, node.parent)) {
        console.warn(
          `[PageTree] Обнаружена циклическая ссылка у страницы id=${node.id} (parent=${node.parent}). Узел перенесен в корень.`,
        );
        roots.push(node);
      } else {
        map.get(node.parent)!.children.push(node);
      }
    } else {
      roots.push(node);
    }
  }

  function assignPaths(nodes: TreeNode<T>[], parentPath = "") {
    for (const node of nodes) {
      if (parentPath === "" && node.slug === "index") {
        node.fullPath = "/";
      } else {
        const base = parentPath === "/" ? "" : parentPath;
        node.fullPath = `${base}/${node.slug}`;
      }

      if (node.children.length > 0) {
        assignPaths(node.children, node.fullPath);
      }
    }
  }

  assignPaths(roots);
  return roots;
}

/**
 * Развертывание дерева в плоский список с сохранением всех полей T
 */
export function flattenPageTree<T>(nodes: TreeNode<T>[]): TreeNode<T>[] {
  const result: TreeNode<T>[] = [];
  for (const node of nodes) {
    result.push(node);
    if (node.children.length > 0) {
      result.push(...flattenPageTree(node.children));
    }
  }
  return result;
}

const LAYOUT_FIELDS = [
  "id",
  "sort",
  "tenant",
  "status",
  "name",
  "description",
  "style",
  "pid",
  "code",
] as const satisfies QueryFields<DirectusSchema, Layout>;

const SECTION_FIELDS = [
  "id",
  "sort",
  "tenant",
  "status",
  "payload",
  "code",
  "style",
  "name",
  "page",
  "layout",
  "description",
  "pid",
] as const satisfies QueryFields<DirectusSchema, Section>;

/**
 * Загружает опубликованные секции layout плоским списком
 */
async function getSectionsByLayout(layoutId: number): Promise<Section[]> {
  const sections = await directus.request(
    readItems("section", {
      limit: -1,
      filter: {
        status: { _eq: "published" },
        layout: { _eq: layoutId },
      },
      fields: [...SECTION_FIELDS],
      sort: ["sort", "id"],
    }),
  );

  return sections as Section[];
}

/**
 * Загружает опубликованный layout по ID вместе с секциями
 */
export async function getLayoutById(
  id: number,
): Promise<ResolvedLayout | null> {
  try {
    const layouts = await directus.request(
      readItems("layouts", {
        limit: 1,
        filter: {
          id: { _eq: id },
          status: { _eq: "published" },
        },
        fields: [...LAYOUT_FIELDS],
      }),
    );

    const layout = layouts[0];
    if (!layout) return null;

    return {
      ...(layout as Omit<ResolvedLayout, "sections">),
      sections: await getSectionsByLayout(layout.id),
    };
  } catch (error: unknown) {
    const status = (error as { response?: { status?: number } })?.response
      ?.status;
    if (status === 403 || status === 404) return null;
    console.error(`[Directus] Failed to fetch layout id=${id}:`, error);
    throw error;
  }
}

/**
 * Загружает layout с именем default (для страниц без page.layout)
 */
export async function getDefaultLayout(): Promise<ResolvedLayout | null> {
  const layouts = await directus.request(
    readItems("layouts", {
      limit: 1,
      filter: {
        name: { _eq: "default" },
        status: { _eq: "published" },
      },
      fields: [...LAYOUT_FIELDS],
    }),
  );

  const layout = layouts[0];
  if (!layout) return null;

  return {
    ...(layout as Omit<ResolvedLayout, "sections">),
    sections: await getSectionsByLayout(layout.id),
  };
}

/**
 * Возвращает layout для страницы: по page.layout или default
 */
export async function resolvePageLayout(
  layoutId: number | null,
): Promise<ResolvedLayout | null> {
  return layoutId === null ? getDefaultLayout() : getLayoutById(layoutId);
}

/**
 * Загружает метаданные файла Directus по ID (название, описание, размеры)
 */
export async function getFileById(id: string): Promise<CmsFile | null> {
  try {
    const file = await directus.request(
      readFile(id, {
        fields: ["id", "title", "description", "width", "height", "type"],
      }),
    );

    return file as CmsFile;
  } catch (error: unknown) {
    const status = (error as { response?: { status?: number } })?.response
      ?.status;
    if (status === 403 || status === 404) return null;
    console.error(`[Directus] Failed to fetch file id=${id}:`, error);
    throw error;
  }
}
