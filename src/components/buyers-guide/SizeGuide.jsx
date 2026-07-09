import React from 'react';
import GuideSection from './GuideSection';
import RevealSection from '@/components/RevealSection';
import { Link } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';

const SIZES = [
  { size: '10ft', ext: "10' × 8' × 8'6\"", int: "9'4\" × 7'8\" × 7'10\"", weight: '2,645 lbs', capacity: '560 cu ft', best: 'Tight spaces, small residential storage, tool sheds' },
  { size: '20ft', ext: "20' × 8' × 8'6\"", int: "19'4\" × 7'8\" × 7'10\"", weight: '5,071 lbs', capacity: '1,172 cu ft', best: 'Most popular — construction sites, homes, storage' },
  { size: '40ft', ext: "40' × 8' × 8'6\"", int: "39'5\" × 7'8\" × 7'10\"", weight: '8,160 lbs', capacity: '2,390 cu ft', best: 'Maximum capacity — large storage, commercial use' },
  { size: '40ft HC', ext: "40' × 8' × 9'6\"", int: "39'5\" × 7'8\" × 8'10\"", weight: '8,748 lbs', capacity: '2,694 cu ft', best: 'Extra height — container homes, offices, workshops' },
  { size: '45ft HC', ext: "45' × 8' × 9'6\"", int: "44'5\" × 7'8\" × 8'10\"", weight: '10,580 lbs', capacity: '3,033 cu ft', best: 'Extended length — large builds, industrial storage' },
];

const TIPS = [
  'Measure your available space including delivery access (12ft wide minimum)',
  'High Cube containers add 1 foot of height — essential for living spaces',
  '20ft containers are easier to deliver to residential sites than 40ft',
  'Consider future needs — upsizing later costs more than buying bigger now',
];

export default function SizeGuide() {
  return (
    <GuideSection id="sizes" badge="Step 1 · Choose Your Size" title="Container Sizes & Dimensions Guide" subtitle="Shipping containers come in standardized ISO sizes to fit any project — from compact 10-foot storage units to 45-foot high cubes. Use this guide to find the right dimensions for your needs.">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        {SIZES.map((s, i) => (
          <RevealSection key={s.size} delay={Math.min(i * 0.08, 0.32)}>
            <div className="bg-outback-concrete p-5 h-full hover-lift">
              <div className="flex items-center justify-between mb-3">
                <span className="font-heading font-black text-2xl uppercase text-outback-red">{s.size}</span>
                <span className="font-mono text-xs text-muted-foreground">{s.weight}</span>
              </div>
              <div className="space-y-1.5 mb-3">
                <div className="flex justify-between text-xs"><span className="text-muted-foreground">External</span><span className="font-mono font-semibold text-outback-charcoal">{s.ext}</span></div>
                <div className="flex justify-between text-xs"><span className="text-muted-foreground">Internal</span><span className="font-mono font-semibold text-outback-charcoal">{s.int}</span></div>
                <div className="flex justify-between text-xs"><span className="text-muted-foreground">Volume</span><span className="font-mono font-semibold text-outback-charcoal">{s.capacity}</span></div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed pt-3 border-t border-outback-charcoal/10">{s.best}</p>
            </div>
          </RevealSection>
        ))}
      </div>
      <RevealSection delay={0.2}>
        <div className="bg-outback-concrete p-6">
          <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-4">Pro Tips for Choosing a Size</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {TIPS.map(tip => (
              <div key={tip} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-outback-red shrink-0 mt-0.5" />
                <span className="text-sm text-muted-foreground">{tip}</span>
              </div>
            ))}
          </div>
          <Link to="/shop" className="inline-flex items-center gap-1.5 mt-5 text-sm font-heading font-bold uppercase tracking-wider text-outback-red hover:gap-2.5 transition-all">
            Browse All Sizes <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </RevealSection>
    </GuideSection>
  );
}