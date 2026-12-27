import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/store";
import "./theme-toggle.scss";

// Переключатель светлой/тёмной темы: состояние в shared/model, ключ localStorage
// 'theme' — его же читает инлайн-скрипт в Base.astro (тема до первой отрисовки)
export default function ThemeToggle() {
  const { currentTheme, toggleTheme } = useTheme();
  const isDark = currentTheme === "dark";

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={isDark ? "Включить светлую тему" : "Включить тёмную тему"}
      title={isDark ? "Светлая тема" : "Тёмная тема"}
      onClick={toggleTheme}
    >
      {isDark ? (
        <Sun size={18} aria-hidden="true" />
      ) : (
        <Moon size={18} aria-hidden="true" />
      )}
    </button>
  );
}
