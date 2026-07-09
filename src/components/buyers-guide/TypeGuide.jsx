import React from 'react';
import GuideSection from './GuideSection';
import RevealSection from '@/components/RevealSection';
import { Link } from 'react-router-dom';
import { Package, Maximize, Snowflake, ArrowUp, LayoutGrid, DoorOpen, Copy, Home, Building2, Waves, ArrowRight } from 'lucide-react';

const TYPES = [
  { name: 'Standard Dry Van', desc: 'The classic shipping container — enclosed, secure, and weatherproof. Ideal for general storage, transport, and on-site security.', icon: Package },
  { name: 'High Cube', desc: "One foot taller than standard (9'6\"). Perfect for container homes, offices, and any conversion requiring extra headroom.", icon: Maximize },
  { name: 'Refrigerated (Reefer)', desc: 'Insulated and climate-controlled for temperature-sensitive cargo, cold storage, or mobile cooling units.', icon: Snowflake },
  { name: 'Open Top', desc: 'Removable tarp roof for top-loading oversized cargo. Great for machinery, equipment, and tall items.', icon: ArrowUp },
  { name: 'Flat Rack', desc: 'Open-sided platform with foldable ends for oversized, heavy, or awkwardly shaped cargo transport.', icon: LayoutGrid },
  { name: 'Open Side', desc: 'Full-length side doors for easy loading of wide items. Popular for workshops and equipment access.', icon: DoorOpen },
  { name: 'Double Door (Tunnel)', desc: 'Doors on both ends for drive-through access. Excellent for storage, tunnels, and partitioned spaces.', icon: Copy },
  { name: 'Container Homes', desc: 'Modified containers with windows, insulation, electrical, and finishes — ready for modern residential living.', icon: Home },
  { name: 'Container Offices', desc: 'Outfitted with electrical, insulation, HVAC, and windows for mobile office or workspace use.', icon: Building2 },
  { name: 'Container Pools', desc: 'Transformed into stunning above-ground or in-ground swimming pools with liner, filtration, and heating.', icon: Waves },
];

export default function TypeGuide() {
  return (
    <GuideSection id="types" badge="Step 3 · Pick a Type" title="Container Types & Configurations" subtitle="From standard dry vans to specialized container pools, we carry every type of shipping container to match your specific application and industry needs.">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {TYPES.map((t, i) => (
          <RevealSection key={t.name} delay={Math.min(i * 0.06, 0.36)}>
            <div className="bg-outback-concrete p-5 h-full hover-lift group">
              <div className="w-11 h-11 bg-outback-red/10 border border-outback-red/20 flex items-center justify-center mb-3 group-hover:bg-outback-red transition-colors">
                <t.icon className="w-5 h-5 text-outback-red group-hover:text-white transition-colors" strokeWidth={1.5} />
              </div>
              <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-1.5">{t.name}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{t.desc}</p>
            </div>
          </RevealSection>
        ))}
      </div>
      <RevealSection delay={0.2}>
        <Link to="/customization" className="inline-flex items-center gap-1.5 text-sm font-heading font-bold uppercase tracking-wider text-outback-red hover:gap-2.5 transition-all">
          Explore Custom Modifications <ArrowRight className="w-4 h-4" />
        </Link>
      </RevealSection>
    </GuideSection>
  );
}