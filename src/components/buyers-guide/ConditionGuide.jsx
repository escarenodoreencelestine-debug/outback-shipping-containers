import React from 'react';
import GuideSection from './GuideSection';
import RevealSection from '@/components/RevealSection';
import { Check } from 'lucide-react';

const CONDITIONS = [
  { name: 'New (One-Trip)', grade: 'A+', desc: 'Used for a single cargo shipment from the manufacturer. Pristine condition with original paint, no structural damage, and minimal wear.', features: ['Like-new appearance', 'Original factory paint', 'No dents or rust', 'Full manufacturer warranty', 'Highest quality available'] },
  { name: 'Used (WWT)', grade: 'B', desc: 'Wind & watertight containers that have served multiple trips. Fully functional with intact floors, doors, and seals. May show cosmetic wear.', features: ['Certified wind & watertight', 'Functional doors and seals', 'Intact original flooring', 'Minor surface rust possible', 'Most popular value option'] },
  { name: 'Refurbished', grade: 'A-', desc: 'Used containers professionally restored to near-new condition. Repaired, repainted, and resealed for maximum performance and appearance.', features: ['Professionally restored', 'Fresh paint application', 'Repaired and resealed', 'Improved appearance', 'Extended service life'] },
  { name: 'Like New', grade: 'A', desc: 'Premium used containers with minimal signs of use. Excellent condition inside and out, nearly indistinguishable from new units.', features: ['Minimal wear and tear', 'Excellent interior condition', 'Clean, rust-free exterior', 'Premium grade container', 'Near-new quality at value price'] },
];

export default function ConditionGuide() {
  return (
    <GuideSection id="conditions" badge="Step 2 · Select Condition" title="Container Conditions Explained" subtitle="Understanding container grades helps you make the right choice for your budget and application. Every container we sell is inspected, graded, and certified before delivery." dark>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CONDITIONS.map((c, i) => (
          <RevealSection key={c.name} delay={Math.min(i * 0.08, 0.32)}>
            <div className="bg-white/5 border border-white/10 p-6 h-full hover:border-outback-red/40 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading font-bold text-base uppercase text-white">{c.name}</h3>
                <span className="w-10 h-10 bg-outback-red flex items-center justify-center font-heading font-black text-lg text-white shrink-0">{c.grade}</span>
              </div>
              <p className="text-sm text-white/70 leading-relaxed mb-4">{c.desc}</p>
              <ul className="space-y-2">
                {c.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-xs text-white/80">
                    <Check className="w-3.5 h-3.5 text-[#FFD500] shrink-0 mt-0.5" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          </RevealSection>
        ))}
      </div>
    </GuideSection>
  );
}