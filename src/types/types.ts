export interface Tenant {
  id: number;
  // добавьте остальные поля коллекции tenants при необходимости
}

export interface Page {
  id: number;
  sort: number | null;
  user_created: string;
  date_created: string;
  user_updated: string | null;
  date_updated: string | null;
  tenant: number | Tenant;
  slug: string;
  short: string | null;
  title: string;
  description: string | null;
  content: string | null;
  tags: string[] | null;
}

export interface DirectusSchema {
  pages: Page[];
  tenants: Tenant[];
}
