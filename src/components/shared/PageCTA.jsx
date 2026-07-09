import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function PageCTA({ title, subtitle, buttons = [], dark = false }) {
  const reduceMotion = useReducedMotion();
  const bg = dark ? 'bg-outback-charcoal' : 'bg-outback-concrete';

  return (
    <section className={`${bg} py-16 md:py-24`}>
      <div className="max-w-4xl mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative bg-gradient-to-br from-outback-red/15 via-transparent to-[#FFD500]/5 border border-outback-charcoal/10 p-8 md:p-12 overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-outback-red" />
          <h2 className={`font-heading font-black text-2xl md:text-4xl uppercase ${dark ? 'text-white' : 'text-outback-charcoal'}`}>{title}</h2>
          {subtitle && <p className={`${dark ? 'text-white/60' : 'text-muted-foreground'} mt-4 max-w-xl mx-auto text-sm md:text-base`}>{subtitle}</p>}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            {buttons.map((btn, i) => {
              const variantClass = btn.variant === 'primary'
                ? 'bg-outback-red hover:bg-red-700 text-white'
                : btn.variant === 'yellow'
                ? 'border-2 border-[#FFD500] text-[#FFD500] hover:bg-[#FFD500] hover:text-outback-charcoal'
                : 'border-2 border-outback-charcoal text-outback-charcoal hover:bg-outback-charcoal hover:text-white';
              const content = (
                <>
                  {btn.label} {btn.icon && <btn.icon className="w-4 h-4" />}
                </>
              );
              const className = `shine press inline-flex items-center justify-center gap-2 h-12 px-8 font-heading font-bold uppercase text-sm tracking-wider rounded-none transition-colors w-full sm:w-auto ${variantClass}`;
              return btn.external ? (
                <a key={i} href={btn.to} className={className}>{content}</a>
              ) : (
                <Link key={i} to={btn.to} className={className}>{content}</Link>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}