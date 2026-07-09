import React from 'react';
import RevealSection from '@/components/RevealSection';
import { Link } from 'react-router-dom';
import { MapPin, Truck, ArrowRight, Check } from 'lucide-react';

const REGIONS = [
  {
    region: 'South & Southeast',
    states: 'TX, LA, OK, AR, MS, AL, GA, FL, TN, SC, NC',
    eta: '3–5 business days',
    note: 'Fastest delivery from our Houston hub',
  },
  {
    region: 'Midwest',
    states: 'MO, KS, NE, IA, IL, IN, OH, MI, WI, MN, KY',
    eta: '5–7 business days',
    note: 'Direct rail and truck routes',
  },
  {
    region: 'Northeast',
    states: 'NY, NJ, PA, CT, MA, RI, VT, NH, ME, DE, MD, VA, WV, DC',
    eta: '6–8 business days',
    note: 'Coordinated port-to-site delivery',
  },
  {
    region: 'Mountain & West',
    states: 'CO, WY, MT, ID, UT, NV, AZ, NM, ND, SD',
    eta: '6–9 business days',
    note: 'Specialized long-haul transport',
  },
  {
    region: 'Pacific Coast',
    states: 'CA, OR, WA',
    eta: '7–10 business days',
    note: 'Port-sourced inventory available',
  },
  {
    region: 'Pacific Northwest & Alaska',
    states: 'AK, HI (via port)',
    eta: '10–14 business days',
    note: 'Ocean freight coordination',
  },
];

const HUBS = [
  { city: 'Houston, TX', role: 'National Headquarters', primary: true },
  { city: 'Port of Houston', role: 'Primary Import Hub' },
  { city: 'Regional Depot Network', role: '50-State Delivery' },
];

export default function ContactServiceAreas() {
  return (
    <section className="bg-white border-y-2 border-outback-charcoal/10">
      <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
        <RevealSection className="text-center mb-12 max-w-2xl mx-auto">
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Nationwide Service</span>
          <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">Delivery to All 50 States</h2>
          <p className="text-muted-foreground mt-4 text-sm md:text-base">
            Headquartered in Houston, Texas near the Port of Houston, we coordinate nationwide container delivery through a network of regional depots, tilt-bed carriers, and crane services. No matter where you are, we get your container placed on-site.
          </p>
        </RevealSection>

        {/* Logistics Hubs */}
        <RevealSection className="mb-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HUBS.map((hub, i) => (
              <div
                key={hub.city}
                className={`p-5 flex items-center gap-4 ${hub.primary ? 'bg-outback-charcoal' : 'bg-outback-concrete'}`}
              >
                <div className={`w-11 h-11 flex items-center justify-center shrink-0 ${hub.primary ? 'bg-outback-red' : 'bg-outback-red/10 border border-outback-red/20'}`}>
                  <MapPin className={`w-5 h-5 ${hub.primary ? 'text-white' : 'text-outback-red'}`} strokeWidth={1.5} />
                </div>
                <div>
                  <div className={`font-heading font-bold text-sm ${hub.primary ? 'text-white' : 'text-outback-charcoal'}`}>{hub.city}</div>
                  <div className={`font-mono text-[10px] uppercase tracking-wider ${hub.primary ? 'text-[#FFD500]' : 'text-muted-foreground'}`}>{hub.role}</div>
                </div>
              </div>
            ))}
          </div>
        </RevealSection>

        {/* Regional Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {REGIONS.map((r, i) => (
            <RevealSection key={r.region} delay={Math.min(i * 0.08, 0.4)}>
              <div className="bg-outback-concrete p-5 h-full hover-lift">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal">{r.region}</h3>
                  <Truck className="w-4 h-4 text-outback-red" strokeWidth={1.5} />
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">{r.states}</p>
                <div className="flex items-center gap-2 pt-3 border-t border-outback-charcoal/10">
                  <Check className="w-3.5 h-3.5 text-outback-red shrink-0" strokeWidth={2} />
                  <div>
                    <div className="font-mono text-xs font-semibold text-outback-charcoal">{r.eta}</div>
                    <div className="text-[10px] text-muted-foreground">{r.note}</div>
                  </div>
                </div>
              </div>
            </RevealSection>
          ))}
        </div>

        <RevealSection delay={0.2} className="text-center mt-10">
          <Link
            to="/delivery"
            className="inline-flex items-center gap-2 h-11 px-6 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors"
          >
            View Full Delivery Guide <ArrowRight className="w-4 h-4" />
          </Link>
        </RevealSection>
      </div>
    </section>
  );
}