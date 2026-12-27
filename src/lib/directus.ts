import { createDirectus, rest, staticToken } from "@directus/sdk";
import type { DirectusSchema } from "@/types/types"; // Сгенерированные типы вашей схемы

const directusUrl = import.meta.env.PUBLIC_DIRECTUS_URL;
const serverToken = import.meta.env.DIRECTUS_SERVER_TOKEN;

if (!directusUrl) {
  throw new Error(
    "PUBLIC_DIRECTUS_URL is not defined in environment variables",
  );
}

// Базовый клиент с поддержкой REST
const baseClient = createDirectus<DirectusSchema>(directusUrl).with(rest());

// Серверный клиент с токеном (используется в SSR/SSG запросах для доступа к черновикам и закрытым полям)
export const directus = serverToken
  ? baseClient.with(staticToken(serverToken))
  : baseClient;
