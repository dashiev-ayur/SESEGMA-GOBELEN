import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import "./SiteFooter.scss";

// Вязкая кривая — как у ScrollToTop и FadeInSection
const EASE = [0.22, 1, 0.36, 1] as const;

const contacts = [
  { label: "Телефон", value: "+7 000 000 000", href: "tel:+7000000000" },
  {
    label: "Почта",
    value: "sesegma@gobelen-buryatia.com",
    href: "mailto:sesegma@gobelen-buryatia.com",
  },
  {
    label: "Telegram",
    value: "@sesegma-gobelen",
    href: "https://t.me",
    external: true,
  },
];

interface Props {
  /** Показывать блок контактов; на главной он уже есть в секции #contact */
  showContacts?: boolean;
}

// Подвал страницы: резюме бренда + контакты мастера, деликатное появление
export default function SiteFooter({ showContacts = true }: Props) {
  const reduceMotion = useReducedMotion();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <motion.div
        className="container site-footer__inner"
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <div className="site-footer__brand">
          <p className="site-footer__copy">
            © {year} Мастерская авторского гобелена
          </p>
        </div>

        {showContacts && (
          <dl className="site-footer__contacts">
            <div className="site-footer__item">
              <dt className="site-footer__label">Мастерская</dt>
              <dd className="site-footer__value">Бурятия, Улан-Удэ</dd>
            </div>

            {contacts.map((item) => (
              <div className="site-footer__item" key={item.label}>
                <dt className="site-footer__label">{item.label}</dt>
                <dd className="site-footer__value">
                  <a
                    className="site-footer__link"
                    href={item.href}
                    {...(item.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    <span>{item.value}</span>
                    {item.external && (
                      <span className="site-footer__arrow" aria-hidden="true">
                        <ArrowUpRight size={14} strokeWidth={1.5} />
                      </span>
                    )}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </motion.div>
    </footer>
  );
}
