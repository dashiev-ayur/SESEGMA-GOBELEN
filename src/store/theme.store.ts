// src/shared/model/theme.store.ts
import { createStore, useSelector, useStore } from "@tanstack/react-store";
import { useEffect } from "react";

export type Theme = "light" | "dark";

export type ThemeState = {
  currentTheme: Theme;
};

const STORAGE_KEY = "theme"; // тот же ключ читает инлайн-скрипт

const initialState: ThemeState = { currentTheme: "light" };

// Стор создаётся с initialState — одинаковым на сервере и клиенте.
// Читать localStorage при создании нельзя: сервер отдаёт HTML со значением по
// умолчанию, клиент — с сохранённым → hydration mismatch.
export const themeStore = createStore<ThemeState>(initialState);

function applyTheme(theme: Theme): void {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = theme;
  }
}

function persist(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // localStorage недоступен или переполнен
  }
}

if (typeof window !== "undefined") {
  themeStore.subscribe((state) => {
    applyTheme(state.currentTheme);
    persist(state.currentTheme);
  });
}

export function setTheme(theme: Theme): void {
  themeStore.setState(() => ({ currentTheme: theme }));
}

export function toggleTheme(): void {
  themeStore.setState((state) => ({
    currentTheme: state.currentTheme === "dark" ? "light" : "dark",
  }));
}

/** Читает сохранённую тему. Вызывать после монтирования, не на импорте модуля. */
export function hydrateTheme(): void {
  if (typeof window === "undefined") return;
  const saved = localStorage.getItem(STORAGE_KEY);
  setTheme(saved === "dark" ? "dark" : "light");
}

/** Тема + синхронизация с localStorage после монтирования острова. */
export function useTheme() {
  const currentTheme = useSelector(themeStore, (s) => s.currentTheme);

  // Гидратация: до этого момента рендерим 'light', как и сервер
  useEffect(() => {
    hydrateTheme();
  }, []);

  return { currentTheme, setTheme, toggleTheme };
}
