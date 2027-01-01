import path from "node:path";
import { compileString } from "sass";

// Кэш скомпилированного CSS по исходной SCSS-строке из CMS
const cssCache = new Map<string, string>();

// Папка со SCSS-файлами проекта: отсюда резолвится @use "tokens"
const STYLES_DIR = path.resolve(process.cwd(), "src/styles");

// Подключаем брейкпоинты и миксины, чтобы стили из CMS могли использовать @include up(...)
const PRELUDE = '@use "tokens" as *;\n';

export interface CompiledStyle {
  css: string;
  error: string | null;
}

/**
 * Компилирует SCSS из CMS и оборачивает готовый CSS в @scope.
 * При ошибке возвращает пустой CSS и текст ошибки — рендер страницы не падает.
 */
export function compileScopedScss(
  style: unknown,
  scopeSelector: string,
): CompiledStyle {
  if (typeof style !== "string" || !style.trim()) {
    return { css: "", error: null };
  }

  const cached = cssCache.get(style);
  if (cached !== undefined) {
    return {
      css: `@scope (${scopeSelector}) { ${cached} }`,
      error: null,
    };
  }

  try {
    const compiled = compileString(`${PRELUDE}${style}`, {
      loadPaths: [STYLES_DIR],
    }).css;

    cssCache.set(style, compiled);

    return {
      css: `@scope (${scopeSelector}) { ${compiled} }`,
      error: null,
    };
  } catch (err) {
    return {
      css: "",
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
