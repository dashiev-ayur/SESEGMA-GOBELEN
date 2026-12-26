export interface SectionData {
  id: number | string;
  code?: string | null;
  style?: string | Record<string, unknown> | null;
  page?: Record<string, unknown>;
  payload?: Record<string, unknown>;
}

export type WidgetProps = Record<string, unknown>;
