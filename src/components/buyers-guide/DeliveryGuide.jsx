import React from 'react';
import GuideSection from './GuideSection';
import RevealSection from '@/components/RevealSection';
import { Link } from 'react-router-dom';
import { Ruler, Truck, MapPin, AlertCircle, Check, ArrowRight } from 'lucide-react';

const SITE_REQS = [
  { icon: Ruler, label: 'Access Width', value: '12 ft minimum' },
  { icon: Truck, label: 'Approach Length', value: '75 ft straight clearance' },
  { icon: MapPin, label: 'Ground Surface', value: 'Level and firm' },
  { icon: AlertCircle, label: 'Overhead Clearance', value: 'No wires or branches' },
];

const METHODS = [
  { name: 'Tilt-Bed Trailer', desc: 'Container slides off the tilted bed — no crane needed. Ideal for residential deliveries with level ground access.' },
  { name: 'Flatbed + Crane', desc: 'Outback Shipping Containers coordinates crane service to lift and place the container onto your site. Used for uneven terrain, tight spaces, or elevated placement.' },
  { name: 'Step-Deck Trailer', desc: 'Lowered deck for taller containers (high cube). Ensures clearance under bridges and overhead obstacles during transport.' },
];

export default function DeliveryGuide() {
  return (
    <GuideSection id="delivery" badge="Step 4 · Plan Delivery" title="Delivery & Site Preparation Guide" subtitle="Our nationwide logistics network delivers to all 50 states. Proper site preparation ensures a smooth, safe delivery — use this checklist to get your site ready." dark>
      {/* Site requirements */}
      <RevealSection className="mb-10">
        <h3 className="font-heading font-bold text-sm uppercase text-[#FFD500] mb-4">Site Requirements Checklist</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {SITE_REQS.map(r => (
            <div key={r.label} className="bg-white/5 border border-white/10 p-4 text-center">
              <r.icon className="w-6 h-6 text-[#FFD500] mx-auto mb-2" strokeWidth={1.5} />
              <div className="text-[10px] uppercase tracking-wider text-white/40 mb-1">{r.label}</div>
              <div className="font-mono text-xs font-semibold text-white">{r.value}</div>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* Delivery methods */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {METHODS.map((m, i) => (
          <RevealSection key={m.name} delay={Math.min(i * 0.08, 0.24)}>
            <div className="bg-white/5 border border-white/10 p-5 h-full">
              <h4 className="font-heading font-bold text-sm uppercase text-white mb-2">{m.name}</h4>
              <p className="text-xs text-white/70 leading-relaxed">{m.desc}</p>
            </div>
          </RevealSection>
        ))}
      </div>

      {/* Timeline */}
      <RevealSection delay={0.2}>
        <div className="bg-white/5 border border-white/10 p-6">
          <h3 className="font-heading font-bold text-sm uppercase text-[#FFD500] mb-4">Delivery Timeline</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: '1', title: 'Order Placed', detail: '1-3 business days handling time. Our team confirms your order and schedules delivery.' },
              { step: '2', title: 'In Transit', detail: '4-7 business days transit time. Real-time updates from our logistics team.' },
              { step: '3', title: 'Site Placement', detail: 'Container delivered and positioned exactly where you need it on your property.' },
            ].map(s => (
              <div key={s.step} className="flex items-start gap-3">
                <span className="w-8 h-8 bg-outback-red flex items-center justify-center font-heading font-black text-sm text-white shrink-0">{s.step}</span>
                <div>
                  <div className="font-heading font-bold text-xs uppercase text-white mb-1">{s.title}</div>
                  <p className="text-xs text-white/70 leading-relaxed">{s.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <Link to="/delivery" className="inline-flex items-center gap-1.5 mt-5 text-sm font-heading font-bold uppercase tracking-wider text-[#FFD500] hover:gap-2.5 transition-all">
            Full Delivery Information <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </RevealSection>
    </GuideSection>
  );
}