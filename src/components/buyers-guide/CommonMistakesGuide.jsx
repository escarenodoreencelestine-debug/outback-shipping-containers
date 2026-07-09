import React from 'react';
import GuideSection from './GuideSection';
import RevealSection from '@/components/RevealSection';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Check } from 'lucide-react';

const MISTAKES = [
  {
    mistake: 'Buying the wrong size',
    problem: 'Choosing a container that\'s too small for your needs or too large for your site.',
    solution: 'Measure your available space and delivery access first. A 20ft container fits most residential driveways, while 40ft needs 40ft of placement plus 75ft of truck approach. When in doubt, go one size up.',
  },
  {
    mistake: 'Ignoring site preparation',
    problem: 'Placing a container directly on grass or uneven ground causes settling, door misalignment, and moisture damage.',
    solution: 'Prepare a level foundation — gravel pad, railroad ties, or concrete — before delivery. Ensure the ground is firm and slopes away for drainage. See our Delivery & Site Prep guide.',
  },
  {
    mistake: 'Overlooking delivery access',
    problem: 'Trucks need 12ft wide access and 75ft of straight approach. Narrow roads, low power lines, or tight turns can prevent delivery.',
    solution: 'Walk the delivery path before ordering. Check for overhead obstructions, gate widths, and turning radius. If access is tight, request flatbed with crane delivery.',
  },
  {
    mistake: 'Not checking local permits',
    problem: 'Many areas require permits for permanent container placement, especially for homes and offices. Fines and removal orders can result.',
    solution: 'Contact your local zoning and building department before purchase. Ask about setback requirements, maximum size, and whether container structures are allowed in your zone.',
  },
  {
    mistake: 'Choosing condition blindly',
    problem: 'Buying a used container without understanding condition grades leads to disappointment about cosmetic appearance.',
    solution: 'Used containers have surface rust, dents, and faded paint — this is normal and doesn\'t affect functionality. If appearance matters, choose new (one-trip) or refurbished containers.',
  },
  {
    mistake: 'Forgetting about ventilation',
    problem: 'Sealed containers build up condensation, causing mold, mildew, and rust on stored items.',
    solution: 'Install static vents on opposite ends for cross-ventilation. For humid climates, add a dehumidifier or solar-powered exhaust fan. This is critical for storage and living spaces.',
  },
  {
    mistake: 'Skipping insurance for high-value items',
    problem: 'Assuming your container contents are covered by homeowners or business insurance.',
    solution: 'Check with your insurance provider. You may need a rider or separate policy for container-stored items, especially for commercial equipment or high-value goods.',
  },
  {
    mistake: 'Not planning for modifications',
    problem: ' Ordering a standard container then realizing you need windows, doors, or electrical — modifications after delivery cost more.',
    solution: 'Plan modifications before purchase. Use our Container Customization tool to configure doors, windows, insulation, and electrical upfront. We build it before delivery.',
  },
];

export default function CommonMistakesGuide() {
  return (
    <GuideSection
      id="mistakes"
      badge="Expert Advice"
      title="Common Mistakes to Avoid"
      subtitle="Learn from the experiences of other container buyers. These are the most frequent pitfalls — and how to avoid them — so your purchase and project go smoothly from start to finish."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
        {MISTAKES.map((m, i) => (
          <RevealSection key={i} delay={Math.min(i * 0.06, 0.3)}>
            <div className="bg-outback-concrete p-5 h-full border-l-4 border-[#FFD500]">
              <div className="flex items-start gap-3 mb-3">
                <AlertTriangle className="w-5 h-5 text-[#FFD500] shrink-0 mt-0.5" strokeWidth={1.5} />
                <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal leading-tight">{m.mistake}</h3>
              </div>
              <div className="space-y-2.5">
                <div>
                  <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">The Problem</span>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{m.problem}</p>
                </div>
                <div className="pt-2 border-t border-outback-charcoal/10">
                  <div className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-outback-red shrink-0 mt-0.5" strokeWidth={2} />
                    <div>
                      <span className="font-mono text-[10px] text-outback-red uppercase tracking-wider">The Solution</span>
                      <p className="text-xs text-outback-charcoal leading-relaxed mt-0.5 font-medium">{m.solution}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </RevealSection>
        ))}
      </div>

      <RevealSection delay={0.2}>
        <div className="bg-outback-charcoal p-6 md:p-8 text-center">
          <h3 className="font-heading font-black text-base md:text-lg uppercase text-white mb-3">Avoid These Mistakes with Expert Help</h3>
          <p className="text-white/60 text-sm mb-5 max-w-xl mx-auto">Our container specialists guide you through every step — sizing, site prep, permits, and modifications — so you get it right the first time.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="tel:+18001234567" className="inline-flex items-center gap-2 h-11 px-6 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors">
              Call 1-800-123-4567
            </a>
            <Link to="/contact" className="inline-flex items-center gap-2 h-11 px-6 border-2 border-white/20 hover:border-[#FFD500] text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors">
              Get Expert Advice <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </RevealSection>
    </GuideSection>
  );
}