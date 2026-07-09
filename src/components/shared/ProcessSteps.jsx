import React from 'react';
import RevealSection from '@/components/RevealSection';

export default function ProcessSteps({ badge, title, subtitle, steps = [], dark = false }) {
  const bg = dark ? 'bg-outback-charcoal' : 'bg-white';
  const textColor = dark ? 'text-white' : 'text-outback-charcoal';
  const subText = dark ? 'text-white/60' : 'text-muted-foreground';
  const accent = dark ? 'text-[#FFD500]' : 'text-outback-red';
  const cardBg = dark ? 'bg-white/5 border border-white/10' : 'bg-outback-concrete border-2 border-outback-charcoal/10';

  return (
    <section className={`${bg} py-16 md:py-24`}>
      <div className="max-w-6xl mx-auto px-4">
        <RevealSection className="text-center mb-12">
          {badge && <span className={`font-mono text-xs ${accent} font-semibold tracking-widest uppercase`}>{badge}</span>}
          <h2 className={`font-heading font-black text-2xl md:text-4xl uppercase ${textColor} mt-3`}>{title}</h2>
          {subtitle && <p className={`${subText} mt-4 max-w-2xl mx-auto text-sm md:text-base`}>{subtitle}</p>}
        </RevealSection>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
          {steps.map((s, i) => (
            <RevealSection key={i} delay={Math.min(i * 0.1, 0.4)}>
              <div className={`relative ${cardBg} p-6 h-full`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-outback-red flex items-center justify-center shrink-0">
                    <s.icon className="w-5 h-5 text-white" strokeWidth={1.5} />
                  </div>
                  <span className="font-mono font-bold text-3xl text-outback-red/20">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className={`font-heading font-bold text-sm uppercase ${textColor} mb-2`}>{s.title}</h3>
                <p className={`${subText} text-sm leading-relaxed`}>{s.desc}</p>
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-0.5 bg-outback-red/20" />
                )}
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}