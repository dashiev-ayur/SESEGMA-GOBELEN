import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { Menu, X } from "lucide-react";
import "./MobileMenu.scss";

const LINKS = [
  { href: "#collection", label: "Коллекция" },
  { href: "#philosophy", label: "Философия" },
  { href: "#craft", label: "Процесс" },
  { href: "#interior", label: "В интерьере" },
  { href: "#about", label: "О мастере" },
  { href: "#contact", label: "Контакты" },
];

// Вязкая кривая: шторка приходит и уходит без пружин и отскоков
const EASE = [0.22, 1, 0.36, 1] as const;

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  // Портал монтируем только на клиенте: при SSR document недоступен
  const [mounted, setMounted] = useState(false);
  const reduceMotion = useReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Esc, блокировка прокрутки фона и фокус внутри шторки
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      buttonRef.current?.focus();
    };
  }, [open]);

  // Якорь: закрыть шторку, затем плавно прокрутить к секции
  function handleNavigate(
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) {
    event.preventDefault();
    setOpen(false);

    const target = document.querySelector(href);
    requestAnimationFrame(() => {
      target?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  const panelVariants: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : -12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.45,
        ease: EASE,
        delayChildren: reduceMotion ? 0 : 0.05,
        staggerChildren: reduceMotion ? 0 : 0.05,
      },
    },
    exit: {
      opacity: 0,
      y: reduceMotion ? 0 : -8,
      transition: { duration: 0.25, ease: "easeOut" as const },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: EASE },
    },
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="menu-button"
        aria-label={open ? "Закрыть меню" : "Открыть меню"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <Menu size={20} aria-hidden="true" />
      </button>

      {mounted &&
        createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              key="mobile-menu"
              id="mobile-menu"
              className="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Разделы страницы"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              onClick={(event) => {
                // Клик по фону вне панели закрывает шторку
                if (event.target === event.currentTarget) setOpen(false);
              }}
            >
              <motion.div
                ref={panelRef}
                className="mobile-menu__panel"
                variants={panelVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div className="mobile-menu__bar">
                  <span className="mobile-menu__brand">Конский волос</span>
                  <button
                    ref={closeRef}
                    type="button"
                    className="menu-button"
                    aria-label="Закрыть меню"
                    onClick={() => setOpen(false)}
                  >
                    <X size={20} aria-hidden="true" />
                  </button>
                </div>

                <nav className="mobile-menu__nav" aria-label="Разделы страницы">
                  {LINKS.map(({ href, label }) => (
                    <motion.a
                      key={href}
                      className="mobile-menu__link"
                      href={href}
                      variants={itemVariants}
                      onClick={(event) => handleNavigate(event, href)}
                    >
                      {label}
                    </motion.a>
                  ))}
                </nav>

                <motion.div
                  className="mobile-menu__footer"
                  variants={itemVariants}
                >
                  <p className="mobile-menu__note">
                    Единственный экземпляр 1/1 · Без потоковых заказов
                  </p>
                  <a
                    className="mobile-menu__cta"
                    href="#contact"
                    onClick={(event) => handleNavigate(event, "#contact")}
                  >
                    Написать мастеру
                  </a>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
