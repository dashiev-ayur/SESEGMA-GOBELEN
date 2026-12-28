import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  type Variants,
} from "motion/react";
import { X } from "lucide-react";
import "./TapestryGallery.scss";

export interface GalleryItem {
  title: string;
  img: string;
  price: string;
  sold?: boolean;
  size?: string;
  tones?: string;
}

interface Props {
  items: GalleryItem[];
}

type Tab = "available" | "archive";

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "available", label: "В наличии" },
  { id: "archive", label: "В частных коллекциях" },
];

// Галерейная ритмика: во второй и третьей позиции каждой четвёрки —
// широкие кадры (span 2), чтобы сетка не выглядела каталогом маркетплейса.
function isWide(index: number): boolean {
  const pos = index % 4;
  return pos === 1 || pos === 2;
}

// Спокойный музейный темп: короткий сдвиг, easeOut, без пружин и подскоков.
const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const mediaVariants: Variants = {
  rest: { scale: 1 },
  hover: {
    scale: 1.02,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

// Экспозиция: спокойная, музейная скорость раскрытия
const LIGHTBOX_EASE = [0.22, 1, 0.36, 1] as const;

export default function TapestryGallery({ items }: Props) {
  const [tab, setTab] = useState<Tab>("available");
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const visible = items.filter((item) =>
    tab === "archive" ? Boolean(item.sold) : !item.sold,
  );

  // Стрелки внутри tablist: переключение таба без выхода из него
  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
    };
    const step = keys[event.key];
    if (!step) return;

    event.preventDefault();
    const index = TABS.findIndex((t) => t.id === tab);
    const next = TABS[(index + step + TABS.length) % TABS.length];
    setTab(next.id);
    tabRefs.current[next.id]?.focus();
  }

  // Esc + блокировка прокрутки фона + фокус на кнопке закрытия
  useEffect(() => {
    if (!selected) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSelected(null);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      // Возврат фокуса на карточку, из которой открыли работу
      openerRef.current?.focus();
    };
  }, [selected]);

  // Фокус остаётся внутри окна: Tab и Shift+Tab идут по кругу
  function trapFocus(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button, a[href], [tabindex]:not([tabindex="-1"])',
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
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="gallery">
        <div
          className="gallery__tabs"
          role="tablist"
          aria-label="Работы мастера"
          onKeyDown={handleKeyDown}
        >
          {TABS.map(({ id, label }) => {
            const count = items.filter((i) =>
              id === "archive" ? Boolean(i.sold) : !i.sold,
            ).length;

            return (
              <button
                key={id}
                ref={(node) => {
                  tabRefs.current[id] = node;
                }}
                type="button"
                role="tab"
                id={`gallery-tab-${id}`}
                aria-selected={tab === id}
                aria-controls="gallery-panel"
                tabIndex={tab === id ? 0 : -1}
                className={`gallery__tab${tab === id ? " gallery__tab--active" : ""}`}
                onClick={() => setTab(id)}
              >
                {label}
                <span className="gallery__count" aria-hidden="true">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <motion.div
          layout
          className="gallery__grid"
          role="tabpanel"
          id="gallery-panel"
          aria-labelledby={`gallery-tab-${tab}`}
        >
          {visible.length === 0 && (
            <p className="gallery__empty">
              Пока здесь нет работ. Загляните во вкладку «В наличии» или напишите
              мастеру напрямую.
            </p>
          )}

          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((item, index) => (
              <motion.article
                key={item.title}
                layout
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                whileHover="hover"
                exit={{ opacity: 0, y: 8, transition: { duration: 0.25 } }}
                className={[
                  "gallery__card",
                  isWide(index) ? "gallery__card--wide" : "",
                  item.sold ? "gallery__card--sold" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span className="gallery__index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="gallery__head">
                  <h3 className="gallery__title">{item.title}</h3>
                  {item.size && (
                    <span className="gallery__size">{item.size}</span>
                  )}
                </div>

                <button
                  type="button"
                  className="gallery__media"
                  aria-label={`Открыть работу «${item.title}» крупнее`}
                  onClick={(event) => {
                    openerRef.current = event.currentTarget;
                    setSelected(item);
                  }}
                >
                  <motion.img
                    src={item.img}
                    alt={`Гобелен «${item.title}»`}
                    loading="lazy"
                    decoding="async"
                    layoutId={`work-${item.title}`}
                    variants={mediaVariants}
                  />
                </button>

                <div className="gallery__body">
                  {item.tones && <p className="gallery__meta">{item.tones}</p>}

                  <p className="gallery__status">
                    <span className="gallery__mark" aria-hidden="true" />
                    {item.sold
                      ? "В частной коллекции"
                      : "Единственный экземпляр 1/1 · сертификат подлинности"}
                  </p>

                  <div className="gallery__footer">
                    {/* У проданной работы статус уже сказан выше — цена не дублирует его */}
                    <span
                      className={`gallery__price${item.sold ? " gallery__price--sold" : ""}`}
                    >
                      {item.sold ? "Архив" : item.price}
                    </span>
                    <a
                      className="gallery__action"
                      href="#contact"
                      aria-label={
                        item.sold
                          ? `Обсудить вариацию работы «${item.title}»`
                          : `Забронировать работу «${item.title}»`
                      }
                    >
                      {item.sold ? "Обсудить вариацию" : "Забронировать"}
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={() => setSelected(null)}
            onKeyDown={trapFocus}
          >
            <motion.div
              ref={dialogRef}
              className="lightbox__panel"
              onClick={(event) => event.stopPropagation()}
            >
              <motion.img
                className="lightbox__image"
                src={selected.img}
                alt={`Гобелен «${selected.title}»`}
                layoutId={`work-${selected.title}`}
                transition={{ duration: 0.45, ease: LIGHTBOX_EASE }}
              />

              <div className="lightbox__caption">
                <p className="lightbox__label">Экспликация</p>
                <h2 className="lightbox__title" id="lightbox-title">
                  {selected.title}
                </h2>

                <dl className="lightbox__facts">
                  {selected.size && (
                    <div>
                      <dt>Размер</dt>
                      <dd>{selected.size}</dd>
                    </div>
                  )}
                  {selected.tones && (
                    <div>
                      <dt>Оттенки волоса</dt>
                      <dd>{selected.tones}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Статус</dt>
                    <dd>
                      {selected.sold
                        ? "1/1 · в частной коллекции"
                        : "Единственный экземпляр 1/1"}
                    </dd>
                  </div>
                  <div>
                    <dt>Подлинность</dt>
                    <dd>Сертификат мастера</dd>
                  </div>
                </dl>

                <div className="lightbox__footer">
                  <span
                    className={`lightbox__price${selected.sold ? " lightbox__price--sold" : ""}`}
                  >
                    {selected.sold ? "Архив" : selected.price}
                  </span>
                  <a
                    className="lightbox__action"
                    href="#contact"
                    onClick={() => setSelected(null)}
                  >
                    {selected.sold ? "Обсудить вариацию" : "Забронировать"}
                  </a>
                </div>
              </div>

              <button
                ref={closeRef}
                type="button"
                className="lightbox__close"
                aria-label="Закрыть просмотр"
                onClick={() => setSelected(null)}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
