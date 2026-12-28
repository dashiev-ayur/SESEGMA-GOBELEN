import { useRef, useState } from "react";
import "./gallery.scss";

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

export default function Gallery({ items }: Props) {
  const [tab, setTab] = useState<Tab>("available");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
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

  return (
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

      <div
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

        {visible.map((item, index) => (
          <article
            key={item.title}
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
              {item.size && <span className="gallery__size">{item.size}</span>}
            </div>

            <figure className="gallery__media">
              <img
                src={item.img}
                alt={`Гобелен «${item.title}»`}
                loading="lazy"
                decoding="async"
              />
            </figure>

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
          </article>
        ))}
      </div>
    </div>
  );
}
