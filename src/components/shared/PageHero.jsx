import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function PageHero({ badge, title, subtitle, bgImage }) {
  const reduceMotion = useReducedMotion();
  return (
    <div className="relative bg-outback-charcoal py-16 md:py-28 overflow-hidden">
      {bgImage && (
        <>
          <img src={bgImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-outback-charcoal/85" />
        </>
      )}
      {/* Decorative grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-outback-red z-10" />
      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative max-w-5xl mx-auto px-4 text-center"
      >
        <span className="font-mono text-xs text-[#FFD500] font-semibold tracking-widest uppercase">{badge}</span>
        <h1 className="font-heading font-black text-4xl md:text-6xl lg:text-7xl uppercase text-white mt-4 leading-tight">{title}</h1>
        {subtitle && <p className="text-white/60 mt-6 max-w-2xl mx-auto text-base md:text-lg leading-relaxed">{subtitle}</p>}
      </motion.div>
    </div>
  );
}