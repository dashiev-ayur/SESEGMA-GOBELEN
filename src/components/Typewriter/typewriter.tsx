import { useEffect, useState } from "react";
import { motion } from "motion/react";

// <Typewriter text="Привет, это печатная машинка!" speed={60} client:only />

interface TypewriterProps {
  text: string;
  speed?: number;
}

function Typewriter({ text, speed = 50 }: TypewriterProps) {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    setDisplayed("");
    let i = 0;
    const id = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);

  return (
    <span>
      {displayed}
      <motion.span
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
      >
        |
      </motion.span>
    </span>
  );
}

export default Typewriter;
