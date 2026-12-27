import { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import "./scrolljacking.scss";

// Демо-карточки, которые показываются по очереди
const CARDS = [
  {
    title: "Карточка 1",
    text: "Вертикальная прокрутка управляет горизонтальным перемещением контента.",
  },
  {
    title: "Карточка 2",
    text: "Пока секция закреплена на экране, скролл двигает ленту вбок.",
  },
  {
    title: "Карточка 3",
    text: "Каждая следующая карточка въезжает плавно, без рывков.",
  },
  {
    title: "Карточка 4",
    text: "После последней карточки страница продолжает скроллиться вниз.",
  },
];

// Одна карточка: яркость зависит от того, насколько она в центре
function Card({
  index,
  title,
  text,
  progress,
}: {
  index: number;
  title: string;
  text: string;
  progress: MotionValue<number>;
}) {
  const center = (index + 0.5) / CARDS.length;
  const opacity = useTransform(
    progress,
    [center - 0.18, center, center + 0.18],
    [0.35, 1, 0.35],
  );
  const scale = useTransform(
    progress,
    [center - 0.18, center, center + 0.18],
    [0.94, 1, 0.94],
  );

  return (
    <div className="scrolljack__slide">
      <motion.article className="scrolljack__card" style={{ opacity, scale }}>
        <h3>{title}</h3>
        <p>{text}</p>
      </motion.article>
    </div>
  );
}

export function Scrolljacking() {
  const pinRef = useRef<HTMLDivElement>(null);

  // Прогресс прокрутки закреплённой секции: 0 — начало, 1 — конец
  const { scrollYProgress } = useScroll({
    target: pinRef,
    offset: ["start start", "end end"],
  });

  // Пружина сглаживает движение при инерционном скролле
  const progress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 30,
    mass: 0.4,
  });

  // Сдвиг ленты: 4 слайда по 25% ширины ленты → -75% показывает последний
  const x = useTransform(progress, [0, 1], ["0%", "-75%"]);

  return (
    <div className="scrolljack" ref={pinRef}>
      <div className="scrolljack__sticky">
        <header className="scrolljack__head container">
          <p className="shorttitle">Scrolljacking</p>
          <h2>Скролл управляет горизонтальным движением</h2>
        </header>

        <div className="scrolljack__viewport">
          <motion.div className="scrolljack__track" style={{ x }}>
            {CARDS.map((card, i) => (
              <Card key={card.title} index={i} {...card} progress={progress} />
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Scrolljacking;
