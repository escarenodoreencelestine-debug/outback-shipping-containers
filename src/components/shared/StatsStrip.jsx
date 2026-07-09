import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function StatsStrip({ stats = [], dark = true }) {
  const reduceMotion = useReducedMotion();
  return (
    <section className={dark ? 'bg-outback-charcoal border-y border-white/10' : 'bg-white border-y-2 border-outback-charcoal/10'}>
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: 'easeOut' }}
              className="text-center"
            >
              {stat.icon && (
                <div className={`w-10 h-10 mx-auto mb-3 ${dark ? 'bg-white/8' : 'bg-outback-red/10'} flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${dark ? 'text-[#FFD500]' : 'text-outback-red'}`} strokeWidth={1.5} />
                </div>
              )}
              <div className={`font-heading font-black text-3xl md:text-4xl ${dark ? 'text-white' : 'text-outback-red'}`}>{stat.value}</div>
              <div className={`font-heading font-bold text-xs uppercase tracking-wider mt-1 ${dark ? 'text-white/50' : 'text-muted-foreground'}`}>{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}