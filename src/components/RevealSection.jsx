import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function RevealSection({ children, delay = 0, y = 30, x = 0, className = '' }) {
  const reduceMotion = useReducedMotion();
  const yOffset = reduceMotion ? 0 : y;
  const xOffset = reduceMotion ? 0 : x;

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset, x: xOffset }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
      transition={{ duration: reduceMotion ? 0.3 : 0.6, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}