import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Heart,
  Mail,
  MapPin,
  Menu,
  Minus,
  Moon,
  Phone,
  Plus,
  Search,
  Send,
  Star,
  Sun,
  User,
  X,
  type LucideIcon,
} from "lucide-react";

// Явный whitelist иконок: CMS не может запросить произвольный экспорт lucide
const ICONS: Record<string, LucideIcon> = {
  "arrow-up": ArrowUp,
  "arrow-up-right": ArrowUpRight,
  "arrow-right": ArrowRight,
  "arrow-left": ArrowLeft,
  "arrow-down": ArrowDown,
  check: Check,
  "chevron-down": ChevronDown,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  copy: Copy,
  "external-link": ExternalLink,
  heart: Heart,
  mail: Mail,
  "map-pin": MapPin,
  menu: Menu,
  minus: Minus,
  moon: Moon,
  phone: Phone,
  plus: Plus,
  search: Search,
  send: Send,
  star: Star,
  sun: Sun,
  user: User,
  x: X,
};

export interface IconWidgetProps {
  /** Имя иконки из whitelist: arrow-up, phone, mail и т.д. */
  name?: string;
  size?: number | string;
  strokeWidth?: number | string;
  color?: string;
  class?: string;
  className?: string;
  ariaLabel?: string;
}

// size/stroke-width из CMS приходят строками или числами — приводим к числу
function toNumber(value: number | string | undefined, fallback: number): number {
  if (value === undefined || value === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function IconWidget({
  name,
  size = 18,
  strokeWidth = 1.5,
  color,
  class: legacyClass,
  className,
  ariaLabel,
}: IconWidgetProps) {
  const Icon = name ? ICONS[name.toLowerCase()] : undefined;

  if (!Icon) {
    if (import.meta.env.DEV) {
      return (
        <span style={{ color: "#b91c1c", fontSize: 12 }}>
          Неизвестная иконка: {name ?? "без name"}
        </span>
      );
    }
    return null;
  }

  const isDecorative = !ariaLabel;

  return (
    <Icon
      size={toNumber(size, 18)}
      strokeWidth={toNumber(strokeWidth, 1.5)}
      color={color}
      className={className ?? legacyClass}
      aria-label={ariaLabel}
      aria-hidden={isDecorative ? true : undefined}
    />
  );
}
