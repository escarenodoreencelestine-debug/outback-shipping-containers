import React from 'react';
import { useReducedMotion } from 'framer-motion';
import RevealSection from '@/components/RevealSection';

export default function CompanyTimeline({ badge, title, subtitle, milestones = [], dark = false }) {
  const reduceMotion = useReducedMotion();
  const bg = dark ? 'bg-outback-charcoal' : 'bg-white';
  const textColor = dark ? 'text-white' : 'text-outback-charcoal';
  const subText = dark ? 'text-white/60' : 'text-muted-foreground';
  const accent = dark ? 'text-[#FFD500]' : 'text-outback-red';
  const cardBg = dark ? 'bg-white/5 border border-white/10' : 'bg-outback-concrete border-2 border-outback-charcoal/10';
  const divider = dark ? 'bg-white/10' : 'bg-outback-charcoal/10';

  return (
    <section className={`${bg} py-16 md:py-24`}>
      <div className="max-w-3xl mx-auto px-4">
        <RevealSection className="text-center mb-14">
          {badge && <span className={`font-mono text-xs ${accent} font-semibold tracking-widest uppercase`}>{badge}</span>}
          <h2 className={`font-heading font-black text-2xl md:text-4xl uppercase ${textColor} mt-3`}>{title}</h2>
          {subtitle && <p className={`${subText} mt-4 max-w-2xl mx-auto text-sm md:text-base`}>{subtitle}</p>}
        </RevealSection>

        <div className="relative">
          {/* Vertical rail */}
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-outback-red via-outback-red/40 to-transparent" />

          <div className="space-y-8">
            {milestones.map((m, i) => (
              <RevealSection key={i} delay={Math.min(i * 0.08, 0.4)} x={reduceMotion ? 0 : -30}>
                <div className="relative pl-14">
                  {/* Node */}
                  <div className="absolute left-2.5 top-1 w-5 h-5 bg-[#FFD500] border-2 border-outback-red rounded-full z-10 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 bg-outback-charcoal rounded-full" />
                  </div>
                  <div className={`${cardBg} p-5 md:p-6`}>
                    <div className="flex items-center gap-3 mb-1.5">
                      <span className={`font-mono text-sm font-bold ${accent}`}>{m.year}</span>
                      <div className={`h-px flex-1 ${divider}`} />
                    </div>
                    <h3 className={`font-heading font-bold text-base uppercase ${textColor}`}>{m.title}</h3>
                    <p className={`${subText} text-sm leading-relaxed mt-2`}>{m.desc}</p>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}