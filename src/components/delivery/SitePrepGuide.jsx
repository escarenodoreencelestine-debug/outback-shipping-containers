import React from 'react';
import { Layers, Package, Building2, Check, Ruler, Truck, FileText, Wrench } from 'lucide-react';
import RevealSection from '@/components/RevealSection';

const FOUNDATIONS = [
  { icon: Layers, title: 'Concrete Pad', desc: 'Most permanent and stable option. Best for long-term or permanent placement. Requires pouring concrete in advance.', prep: 'Pour 4–6" reinforced concrete pad, slightly larger than the container footprint.' },
  { icon: Package, title: 'Gravel Bed', desc: 'Cost-effective with excellent drainage. Good for semi-permanent placement. Quick to prepare.', prep: 'Lay 4–6" of compacted 3/4" minus gravel on level ground.' },
  { icon: Building2, title: 'Railroad Ties', desc: 'Elevates container off the ground, preventing moisture damage. Durable and long-lasting.', prep: 'Place treated railroad ties at each corner and every 8ft along the length.' },
  { icon: Check, title: 'Concrete Blocks', desc: 'Quick, adjustable, and budget-friendly. Ideal for temporary placement or leveling uneven ground.', prep: 'Place solid concrete blocks at corners and mid-points; level with shims.' },
];

const PREP_STEPS = [
  { step: '01', title: 'Choose Location', desc: 'Select a level area with adequate access for the delivery truck.' },
  { step: '02', title: 'Clear Site', desc: 'Remove debris, vegetation, rocks, and any overhead obstructions.' },
  { step: '03', title: 'Level Ground', desc: 'Ensure the surface is level using a spirit or laser level for accuracy.' },
  { step: '04', title: 'Compact Soil', desc: 'Compact the soil to prevent settling. Add gravel or pour concrete as needed.' },
  { step: '05', title: 'Install Foundation', desc: 'Place your chosen foundation — concrete pad, gravel, ties, or blocks.' },
  { step: '06', title: 'Final Check', desc: 'Verify access path, clearance, and overall site readiness for delivery.' },
];

const ACCESS_REQS = [
  'Minimum 12ft wide access path for truck entry',
  'Minimum 75ft straight approach for tilt-bed trailer',
  'No overhead obstructions (power lines, branches, awnings)',
  'Adequate turning radius for truck and trailer (60ft min)',
  'Firm, stable surface supporting 40,000+ lbs truck weight',
  'No steep grades or ditches in the delivery path',
  'Clear line of sight for the driver during placement',
  'Gates or fences opened wide enough for truck passage',
];

const CLEARANCE = [
  { label: '20ft Container', footprint: "20' × 8'", clearance: "Allow 25' × 13' total area" },
  { label: '40ft Container', footprint: "40' × 8'", clearance: "Allow 45' × 13' total area" },
  { label: '40ft High Cube', footprint: "40' × 8' (9'6\" tall)", clearance: "Allow 11' overhead clearance" },
];

const PERMITS = [
  'Check local zoning requirements for container placement',
  'Building permits may be required for permanent structures',
  'Review HOA restrictions and CC&Rs if applicable',
  'Verify setback requirements from property lines',
  'Check for utility easements on your property',
  'Some areas require engineering stamps for container structures',
  'Contact your local building department for specific requirements',
];

export default function SitePrepGuide() {
  return (
    <div className="space-y-12">
      {/* Foundation Options */}
      <div>
        <RevealSection className="mb-8">
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Foundation Options</span>
          <h3 className="font-heading font-black text-xl md:text-2xl uppercase text-outback-charcoal mt-2">Choose the Right Foundation</h3>
          <p className="text-muted-foreground mt-3 text-sm max-w-2xl">A proper foundation prevents settling, moisture damage, and door misalignment. Choose based on your intended use and placement duration.</p>
        </RevealSection>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {FOUNDATIONS.map((f, i) => (
            <RevealSection key={f.title} delay={Math.min(i * 0.08, 0.32)}>
              <div className="bg-white border-2 border-outback-charcoal/10 p-6 h-full hover-lift">
                <div className="w-12 h-12 bg-outback-red/10 border border-outback-red/20 flex items-center justify-center mb-4">
                  <f.icon className="w-6 h-6 text-outback-red" strokeWidth={1.5} />
                </div>
                <h4 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-2">{f.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">{f.desc}</p>
                <div className="bg-outback-concrete p-3 border-l-2 border-outback-red">
                  <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Preparation</div>
                  <p className="text-xs text-outback-charcoal leading-snug">{f.prep}</p>
                </div>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>

      {/* Preparation Steps */}
      <div className="bg-white border-2 border-outback-charcoal/10 p-6 md:p-8">
        <RevealSection className="mb-8">
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Step by Step</span>
          <h3 className="font-heading font-black text-xl md:text-2xl uppercase text-outback-charcoal mt-2">Site Preparation Steps</h3>
        </RevealSection>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PREP_STEPS.map((s, i) => (
            <RevealSection key={s.step} delay={Math.min(i * 0.06, 0.3)}>
              <div className="flex items-start gap-4">
                <div className="font-mono font-black text-2xl text-outback-red/20 shrink-0">{s.step}</div>
                <div>
                  <h4 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-1">{s.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>

      {/* Access Requirements + Clearance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Access */}
        <RevealSection x={-20}>
          <div className="bg-outback-charcoal p-6 md:p-8 h-full">
            <div className="flex items-center gap-3 mb-6">
              <Truck className="w-6 h-6 text-[#FFD500]" strokeWidth={1.5} />
              <h3 className="font-heading font-black text-lg uppercase text-white">Access Requirements</h3>
            </div>
            <div className="space-y-3">
              {ACCESS_REQS.map(req => (
                <div key={req} className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-outback-red shrink-0 mt-0.5" />
                  <span className="text-white/70 text-sm">{req}</span>
                </div>
              ))}
            </div>
          </div>
        </RevealSection>

        {/* Clearance */}
        <RevealSection x={20} delay={0.1}>
          <div className="bg-white border-2 border-outback-charcoal/10 p-6 md:p-8 h-full">
            <div className="flex items-center gap-3 mb-6">
              <Ruler className="w-6 h-6 text-outback-red" strokeWidth={1.5} />
              <h3 className="font-heading font-black text-lg uppercase text-outback-charcoal">Site Clearance Guide</h3>
            </div>
            <div className="space-y-3">
              {CLEARANCE.map(c => (
                <div key={c.label} className="bg-outback-concrete p-4 border-l-2 border-outback-red">
                  <div className="font-heading font-bold text-sm uppercase text-outback-charcoal">{c.label}</div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div>
                      <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">Footprint</div>
                      <div className="font-mono text-sm font-semibold text-outback-charcoal">{c.footprint}</div>
                    </div>
                    <div>
                      <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">Clearance</div>
                      <div className="font-mono text-sm font-semibold text-outback-red">{c.clearance}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
              Always allow 3–5ft clearance on all sides for maintenance access and door swing.
            </p>
          </div>
        </RevealSection>
      </div>

      {/* Permit Checklist */}
      <RevealSection>
        <div className="bg-outback-concrete border-2 border-outback-charcoal/10 p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-6 h-6 text-outback-red" strokeWidth={1.5} />
            <h3 className="font-heading font-black text-lg uppercase text-outback-charcoal">Permit & Compliance Checklist</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PERMITS.map(p => (
              <div key={p} className="flex items-start gap-3">
                <Wrench className="w-4 h-4 text-outback-red shrink-0 mt-0.5" strokeWidth={1.5} />
                <span className="text-sm text-muted-foreground">{p}</span>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>
    </div>
  );
}