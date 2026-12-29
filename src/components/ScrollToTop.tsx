import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { ArrowUp } from "lucide-react";
import "./ScrollToTop.scss";

// Вязкая кривая для мягкого появления без отскоков
const EASE = [0.22, 1, 0.36, 1] as const;

// Кнопка возврата в начало страницы: появляется после первого экрана
export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();

  // Подписка на motion value: ре-рендер только при смене порога
  useMotionValueEvent(scrollY, "change", (value) => {
    setVisible(value > 500);
  });

  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="scroll-to-top"
          type="button"
          className="scroll-to-top"
          aria-label="Вернуться в начало страницы"
          onClick={handleClick}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
          onHoverStart={() => setHovered(true)}
          onHoverEnd={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <motion.span
            className="scroll-to-top__icon"
            aria-hidden="true"
            animate={{ y: hovered && !reduceMotion ? -2 : 0 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            <ArrowUp size={18} strokeWidth={1.5} />
          </motion.span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
