import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

type Tag = "div" | "section" | "article" | "li";

interface Props {
  children?: ReactNode;
  /** Тег-обёртка, чтобы не ломать семантику списков и секций */
  as?: Tag;
  className?: string;
  /** Задержка появления, сек — для мягкого каскада этапов ремесла */
  delay?: number;
}

// Спокойное проявление: 16px по Y, easeOut, один раз при попадании в кадр.
export default function FadeInSection({
  children,
  as = "div",
  className,
  delay = 0,
}: Props) {
  const reduceMotion = useReducedMotion();

  const MotionTag = motion[as] as typeof motion.div;

  const classes = ["fade-in", className].filter(Boolean).join(" ");

  // Пользователь просил меньше движения — контент виден сразу, без сдвига
  if (reduceMotion) {
    const StaticTag = as;
    return <StaticTag className={classes}>{children}</StaticTag>;
  }

  return (
    <MotionTag
      className={classes}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: "easeOut", delay }}
    >
      {children}
    </MotionTag>
  );
}
