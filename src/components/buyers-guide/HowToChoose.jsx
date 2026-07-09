import React from 'react';
import GuideSection from './GuideSection';
import RevealSection from '@/components/RevealSection';
import { Link } from 'react-router-dom';
import { Ruler, ClipboardCheck, Package, Truck, Wrench, ArrowRight } from 'lucide-react';

const STEPS = [
  {
    icon: Ruler,
    step: '01',
    title: 'Determine Your Size',
    desc: 'Measure your available space and delivery access. 20ft fits most residential sites; 40ft maximizes capacity. Consider future needs — upsizing later costs more.',
    link: '#sizes',
    linkLabel: 'View Size Guide',
  },
  {
    icon: ClipboardCheck,
    step: '02',
    title: 'Choose a Condition',
    desc: 'New (one-trip) for best appearance and lifespan. Used (WWT) for value and functionality. Refurbished for a balance of both. Your budget and use case decide.',
    link: '#conditions',
    linkLabel: 'Compare Conditions',
  },
  {
    icon: Package,
    step: '03',
    title: 'Select a Type',
    desc: 'Standard for storage. High Cube for living spaces. Reefer for cold storage. Open Side/Top for special cargo. Custom modifications for homes and offices.',
    link: '#types',
    linkLabel: 'Explore Types',
  },
  {
    icon: Truck,
    step: '04',
    title: 'Plan Delivery',
    desc: 'Check site access: 12ft width, 75ft approach, no overhead lines. Choose tilt-bed (residential) or crane delivery (tight spaces). Confirm your foundation.',
    link: '#delivery',
    linkLabel: 'Delivery Guide',
  },
  {
    icon: Wrench,
    step: '05',
    title: 'Add Modifications',
    desc: 'Windows, doors, insulation, electrical, plumbing? Plan modifications before purchase — we build them in-house before delivery, saving time and money.',
    link: '/customization',
    linkLabel: 'Customization Tool',
  },
];

export default function HowToChoose() {
  return (
    <GuideSection
      id="how-to-choose"
      badge="Getting Started"
      title="How to Choose the Right Container"
      subtitle="Buying a shipping container doesn't have to be complicated. Follow these five steps to confidently select the perfect container for your project — from sizing through modifications."
    >
      {/* Step flow */}
      <div className="space-y-0 mb-10">
        {STEPS.map((s, i) => (
          <RevealSection key={s.step} delay={Math.min(i * 0.1, 0.4)}>
            <div className="flex flex-col md:flex-row gap-4 md:gap-6 group">
              {/* Step number */}
              <div className="flex md:flex-col items-center gap-3 md:gap-2 shrink-0">
                <div className="w-14 h-14 bg-outback-red text-white flex items-center justify-center font-heading font-black text-lg">
                  {s.step}
                </div>
                <div className="hidden md:block w-px h-full bg-outback-charcoal/10 min-h-[40px] group-last:hidden" />
                <s.icon className="md:hidden w-5 h-5 text-outback-red" strokeWidth={1.5} />
              </div>

              {/* Content */}
              <div className="flex-1 bg-outback-concrete p-5 md:p-6 mb-4 group-last:mb-0">
                <div className="flex items-center gap-3 mb-2">
                  <s.icon className="hidden md:block w-5 h-5 text-outback-red shrink-0" strokeWidth={1.5} />
                  <h3 className="font-heading font-bold text-sm md:text-base uppercase text-outback-charcoal">{s.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-3">{s.desc}</p>
                {s.link.startsWith('#') ? (
                  <a href={s.link} className="inline-flex items-center gap-1.5 text-xs font-heading font-bold uppercase tracking-wider text-outback-red hover:gap-2.5 transition-all">
                    {s.linkLabel} <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link to={s.link} className="inline-flex items-center gap-1.5 text-xs font-heading font-bold uppercase tracking-wider text-outback-red hover:gap-2.5 transition-all">
                    {s.linkLabel} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </RevealSection>
        ))}
      </div>

      {/* Bottom CTA */}
      <RevealSection delay={0.2}>
        <div className="bg-outback-concrete p-6 border-l-4 border-[#FFD500] flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-1">Not Sure Where to Start?</h3>
            <p className="text-sm text-muted-foreground">Use our Container Finder — answer a few questions and we\'ll match you with the perfect container.</p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 h-11 px-6 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors whitespace-nowrap"
          >
            Find My Container <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </RevealSection>
    </GuideSection>
  );
}