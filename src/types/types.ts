export type PageStatus = "published" | "draft" | "archived";

export type LayoutStatus = PageStatus;
export type SectionStatus = PageStatus;

export interface Page {
  id: number;
  parent: number | null;
  layout: number | null;
  slug: string | null;

  sort: number | null;
  status: PageStatus;

  user_created: string;
  date_created: string;
  user_updated: string | null;
  date_updated: string | null;

  short: string | null;
  title: string | null;
  description: string | null;
  content: string | null;
  tags: string[] | null;
}

export interface Layout {
  id: number;
  sort: number | null;

  tenant: number | null;
  pid: number | null;

  status: LayoutStatus | null;

  name: string | null;
  description: string | null;

  code: string | null;
  style: string | null;

  /** Алиас o2m: section.layout → layouts.id */
  sections: number[] | Section[] | null;
}

export interface Section {
  id: number;
  sort: number | null;

  tenant: number | null;
  pid: number | null;

  layout: number | null;

  status: SectionStatus | null;

  name: string | null;
  description: string | null;

  payload: Record<string, unknown> | null;
  page: number | null;

  code: string | null;
  style: string | null;
}

export interface DirectusSchema {
  pages: Page[];
  layouts: Layout[];
  section: Section[];
}

/** Layout с загруженными опубликованными секциями */
export type ResolvedLayout = Omit<Layout, "sections"> & {
  sections: Section[];
};

/** Метаданные файла Directus для виджетов-карточек */
export interface CmsFile {
  id: string;
  title: string | null;
  description: string | null;
  width: number | null;
  height: number | null;
  type: string | null;
}
