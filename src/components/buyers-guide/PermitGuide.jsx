import React from 'react';
import GuideSection from './GuideSection';
import RevealSection from '@/components/RevealSection';
import { FileText, MapPin, Home, FileCheck } from 'lucide-react';

const PERMITS = [
  { icon: MapPin, title: 'Zoning Requirements', desc: 'Most areas allow containers for temporary storage without permits. Permanent placements — especially container homes or offices — typically require zoning approval. Check with your local zoning department for setback, placement, and use regulations.' },
  { icon: FileText, title: 'Building Permits', desc: 'Modified containers with electrical, plumbing, or structural changes usually need building permits. Container homes and offices almost always require permits. Your local building department can provide specific requirements for your project.' },
  { icon: Home, title: 'HOA Restrictions', desc: 'Homeowners associations may have rules about container placement, visibility, and duration. Review your HOA bylaws before delivery. We can paint or screen containers to meet aesthetic requirements.' },
  { icon: FileCheck, title: 'We Provide Documentation', desc: 'Our team supplies specification sheets, engineering documents, site plans, and condition certificates to support your permit applications. Contact us with your jurisdiction\'s requirements and we\'ll help you get what you need.' },
];

export default function PermitGuide() {
  return (
    <GuideSection id="permits" badge="Step 6 · Stay Compliant" title="Permits & Regulations Guide" subtitle="Permit requirements vary by location and intended use. This guide covers the basics — but always verify with your local authorities before placing a container on your property." dark>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PERMITS.map((p, i) => (
          <RevealSection key={p.title} delay={Math.min(i * 0.08, 0.32)}>
            <div className="bg-white/5 border border-white/10 p-6 h-full flex items-start gap-4">
              <div className="w-11 h-11 bg-outback-red/20 border border-outback-red/30 flex items-center justify-center shrink-0">
                <p.icon className="w-5 h-5 text-[#FFD500]" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm uppercase text-white mb-2">{p.title}</h3>
                <p className="text-xs text-white/70 leading-relaxed">{p.desc}</p>
              </div>
            </div>
          </RevealSection>
        ))}
      </div>
    </GuideSection>
  );
}