import React from 'react';
import RevealSection from '@/components/RevealSection';

export default function GuideSection({ badge, title, subtitle, children, dark = false, id }) {
  return (
    <section id={id} className={dark ? 'bg-outback-charcoal text-white' : 'bg-white border-b-2 border-outback-charcoal/5'}>
      <div className="max-w-6xl mx-auto px-4 py-16 md:py-20">
        <RevealSection className="mb-10 max-w-3xl">
          <span className={`font-mono text-xs font-semibold tracking-widest uppercase ${dark ? 'text-[#FFD500]' : 'text-outback-red'}`}>{badge}</span>
          <h2 className="font-heading font-black text-2xl md:text-4xl uppercase mt-3 leading-tight">{title}</h2>
          {subtitle && <p className={`mt-4 text-sm md:text-base ${dark ? 'text-white/70' : 'text-muted-foreground'}`}>{subtitle}</p>}
        </RevealSection>
        {children}
      </div>
    </section>
  );
}