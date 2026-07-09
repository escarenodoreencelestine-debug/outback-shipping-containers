import React from 'react';
import { Check } from 'lucide-react';
import RevealSection from '@/components/RevealSection';

export default function ImageTextSection({ image, badge, title, paragraphs = [], bullets = [], reverse = false, dark = false, imageAlt = '' }) {
  const bg = dark ? 'bg-outback-charcoal' : 'bg-white';
  const textColor = dark ? 'text-white' : 'text-outback-charcoal';
  const subText = dark ? 'text-white/60' : 'text-muted-foreground';
  const accent = dark ? 'text-[#FFD500]' : 'text-outback-red';

  return (
    <section className={`${bg} py-16 md:py-24`}>
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
          <RevealSection x={reverse ? 60 : -60} className={reverse ? 'md:order-2' : ''}>
            <div className="relative overflow-hidden group">
              <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-outback-red to-[#FFD500] z-10" />
              <img
                src={image}
                alt={imageAlt || title}
                className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-outback-charcoal/10 group-hover:bg-outback-charcoal/0 transition-colors duration-500" />
            </div>
          </RevealSection>
          <RevealSection x={reverse ? -60 : 60} delay={0.15} className={reverse ? 'md:order-1' : ''}>
            <div>
              {badge && <span className={`font-mono text-xs ${accent} font-semibold tracking-widest uppercase`}>{badge}</span>}
              <h2 className={`font-heading font-black text-2xl md:text-3xl lg:text-4xl uppercase ${textColor} mt-3 leading-tight`}>{title}</h2>
              {paragraphs.map((p, i) => (
                <p key={i} className={`${subText} mt-4 leading-relaxed text-sm md:text-base`}>{p}</p>
              ))}
              {bullets.length > 0 && (
                <ul className="mt-5 space-y-2.5">
                  {bullets.map((b, i) => (
                    <li key={i} className={`flex items-start gap-2.5 ${subText} text-sm`}>
                      <Check className="w-4 h-4 text-outback-red shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}