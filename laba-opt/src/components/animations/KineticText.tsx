'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function KineticText({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState(text);

  useEffect(() => {
    setDisplayed(text);
  }, [text]);

  return (
    <div className="kinetic-text text-3xl font-bold tracking-widest text-blue-300">
      <AnimatePresence mode="popLayout">
        {displayed.split('').map((char, i) => (
          <motion.span
            key={i + char}
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            transition={{ delay: i * 0.03, type: "spring", stiffness: 300, damping: 20 }}
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
