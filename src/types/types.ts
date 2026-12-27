export type PageStatus = "published" | "draft" | "archived";

export interface Page {
  id: number;
  parent: number | null;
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

export interface DirectusSchema {
  pages: Page[];
}
