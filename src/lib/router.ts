import {
  getAllPagesWithContent,
  getPages,
  getPageById,
  buildPageTree,
  flattenPageTree,
  type ResolvedPage,
} from "./fetchers";

export const RESERVED_PATHS = new Set(["sitemap", "404", "api"]);

export interface StaticPageRoute {
  params: { slug: string | undefined };
  props: { page: ResolvedPage };
}

/**
 * Генерирует массив маршрутов и пропсов для getStaticPaths в Astro
 */
export async function getStaticPageRoutes(): Promise<StaticPageRoute[]> {
  const pages = await getAllPagesWithContent();
  const flatNodes = flattenPageTree(buildPageTree(pages));

  const seenPaths = new Set<string>();
  const routes: StaticPageRoute[] = [];

  for (const node of flatNodes) {
    const cleanPath = node.fullPath.replace(/^\/+|\/+$/g, "");

    if (RESERVED_PATHS.has(cleanPath)) {
      console.warn(
        `[Router] Страница id=${node.id} пропущена: путь "/${cleanPath}" зарезервирован.`,
      );
      continue;
    }

    if (seenPaths.has(cleanPath)) {
      console.warn(
        `[Router] Дубликат маршрута "/${cleanPath}" у страницы id=${node.id} пропущен.`,
      );
      continue;
    }
    seenPaths.add(cleanPath);

    const { children, fullPath, ...pageData } = node;

    routes.push({
      params: { slug: cleanPath === "" ? undefined : cleanPath },
      props: { page: pageData as ResolvedPage },
    });
  }

  return routes;
}

/**
 * Находит и загружает страницу по текущему URL (для SSR / режима Preview)
 */
export async function resolveDynamicPage(
  rawSlug: string | undefined,
  isPreview = false,
): Promise<ResolvedPage | null> {
  const cleanSlug = rawSlug?.replace(/^\/+|\/+$/g, "") ?? "";

  if (RESERVED_PATHS.has(cleanSlug)) {
    return null;
  }

  const pages = await getPages(isPreview);
  const flatNodes = flattenPageTree(buildPageTree(pages));

  const matchedNode = flatNodes.find(
    (node) => node.fullPath.replace(/^\/+|\/+$/g, "") === cleanSlug,
  );

  if (!matchedNode) {
    return null;
  }

  return getPageById(matchedNode.id, isPreview);
}
