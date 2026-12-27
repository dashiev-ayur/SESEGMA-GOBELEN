import { Liquid } from "liquidjs";

const CMS_URL = (import.meta.env.PUBLIC_DIRECTUS_URL ?? "").replace(/\/$/, "");

export const liquidEngine = new Liquid({
  strictFilters: false,
  strictVariables: false,
});

liquidEngine.registerFilter(
  "asset_url",
  (id: unknown, width = 640, format = "webp"): string => {
    if (!id || typeof id !== "string") return "";
    if (id.startsWith("http://") || id.startsWith("https://")) return id;

    const cleanId = id.split("/").pop();
    return `${CMS_URL}/assets/${cleanId}?width=${width}&format=${format}&quality=80`;
  },
);

liquidEngine.registerFilter("json", (value: unknown): string => {
  return JSON.stringify(value ?? null);
});
