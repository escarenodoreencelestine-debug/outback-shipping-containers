import React from 'react';
import { Award, BadgeCheck, ShieldCheck, Ship, Anchor, Globe, Truck, FileCheck, Wind } from 'lucide-react';
import RevealSection from '@/components/RevealSection';

const CERTS = [
  { icon: ShieldCheck, name: 'CSC Plate Certified', desc: 'International Convention for Safe Containers on every unit.' },
  { icon: Award, name: 'ISO 9001:2015', desc: 'Certified quality management across all operations.' },
  { icon: FileCheck, name: 'IICL Certified', desc: 'Institute of International Container Lessors inspection standards.' },
  { icon: Truck, name: 'DOT Compliant', desc: 'Department of Transportation transport & logistics compliance.' },
  { icon: Globe, name: 'ISPM-15 / USDA', desc: 'Heat-treated timber, pest-control certified for global shipping.' },
  { icon: Anchor, name: 'MARPOL Compliant', desc: 'Marine pollution prevention for port & coastal deliveries.' },
  { icon: Ship, name: 'Tier-1 Carrier Network', desc: 'Vetted, insured carriers delivering to all 50 states.' },
  { icon: Wind, name: 'Wind & Watertight Guarantee', desc: 'Every container passes a 12-point structural inspection.' },
];

export default function CertificationsTrustBar() {
  return (
    <section className="relative bg-white border-t-2 border-outback-charcoal/10 overflow-hidden">
      {/* Blueprint grid backdrop */}
      <div
        className="absolute inset-0 opacity-[0.025] pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(#151515 1px, transparent 1px), linear-gradient(90deg, #151515 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
      <div className="relative max-w-7xl mx-auto px-4 py-14 md:py-20">
        <RevealSection className="text-center max-w-3xl mx-auto mb-10 md:mb-14">
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Certified &amp; Compliant</span>
          <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3 leading-tight">
            Shipping Certifications &amp; Compliance
          </h2>
          <p className="text-muted-foreground mt-4 text-sm md:text-base leading-relaxed">
            Every container we sell meets international safety, structural, and environmental standards — with full documentation shipped with each unit.
          </p>
        </RevealSection>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {CERTS.map(({ icon: Icon, name, desc }) => (
            <div
              key={name}
              className="group relative bg-white border-2 border-outback-charcoal/10 p-5 md:p-6 hover-lift hover:border-outback-red/40 transition-colors"
            >
              <div className="flex items-center justify-center w-12 h-12 bg-outback-charcoal mb-4 group-hover:bg-outback-red transition-colors">
                <Icon className="w-6 h-6 text-[#FFD500]" strokeWidth={1.75} />
              </div>
              <h3 className="font-heading font-black text-sm uppercase text-outback-charcoal leading-tight">{name}</h3>
              <p className="text-muted-foreground text-xs mt-2 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <RevealSection className="mt-10 md:mt-12">
          <div className="bg-outback-charcoal px-6 py-5 flex flex-col sm:flex-row items-center justify-center gap-2.5 text-center">
            <BadgeCheck className="w-5 h-5 text-[#FFD500] shrink-0" />
            <span className="font-heading font-bold text-xs md:text-sm uppercase tracking-wider text-white">
              Full Certification &amp; Inspection Documentation Included With Every Purchase
            </span>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}