import React from 'react';
import RevealSection from '@/components/RevealSection';

export default function FeatureGrid({ badge, title, subtitle, features = [], dark = false, cols = 3 }) {
  const bg = dark ? 'bg-outback-charcoal' : 'bg-outback-concrete';
  const textColor = dark ? 'text-white' : 'text-outback-charcoal';
  const subText = dark ? 'text-white/60' : 'text-muted-foreground';
  const accent = dark ? 'text-[#FFD500]' : 'text-outback-red';
  const cardBg = dark ? 'bg-white/5 border border-white/10 hover:border-outback-red/30' : 'bg-white border-2 border-outback-charcoal/10 hover:border-outback-red/30';
  const iconBg = dark ? 'bg-white/8 group-hover:bg-outback-red' : 'bg-outback-red/10 group-hover:bg-outback-red';
  const iconColor = dark ? 'text-[#FFD500] group-hover:text-white' : 'text-outback-red group-hover:text-white';

  const colClass = cols === 4 ? 'md:grid-cols-2 lg:grid-cols-4' : cols === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3';

  return (
    <section className={`${bg} py-16 md:py-24`}>
      <div className="max-w-6xl mx-auto px-4">
        <RevealSection className="text-center mb-12">
          {badge && <span className={`font-mono text-xs ${accent} font-semibold tracking-widest uppercase`}>{badge}</span>}
          <h2 className={`font-heading font-black text-2xl md:text-4xl uppercase ${textColor} mt-3`}>{title}</h2>
          {subtitle && <p className={`${subText} mt-4 max-w-2xl mx-auto text-sm md:text-base`}>{subtitle}</p>}
        </RevealSection>
        <div className={`grid grid-cols-1 ${colClass} gap-4 md:gap-6`}>
          {features.map((f, i) => (
            <RevealSection key={i} delay={Math.min(i * 0.08, 0.32)}>
              <div className={`group ${cardBg} hover-lift shine p-6 h-full transition-all`}>
                <div className={`w-12 h-12 ${iconBg} flex items-center justify-center mb-4 transition-colors`}>
                  <f.icon className={`w-5 h-5 ${iconColor} transition-colors`} strokeWidth={1.5} />
                </div>
                <h3 className={`font-heading font-bold text-sm uppercase ${textColor} mb-2`}>{f.title}</h3>
                <p className={`${subText} text-sm leading-relaxed`}>{f.desc}</p>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}