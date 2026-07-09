import React from 'react';
import { MapPin, Truck, Ruler, HardHat, Wrench, Info } from 'lucide-react';

export default function SitePrepTab({ sitePrep }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 bg-outback-concrete border-l-4 border-outback-red p-4">
        <Info className="w-5 h-5 text-outback-red shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground leading-relaxed">{sitePrep.intro}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sitePrep.requirements.map((req, i) => (
          <div key={i} className="bg-white border-2 border-outback-charcoal/10 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-outback-red mb-1">{req.label}</div>
            <div className="text-sm text-outback-charcoal font-medium">{req.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-outback-charcoal text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <HardHat className="w-4 h-4 text-[#FFD500]" />
          <span className="font-heading font-bold text-xs uppercase tracking-wider">Important Notes</span>
        </div>
        <p className="text-sm text-white/70 leading-relaxed">{sitePrep.notes}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <a href="/delivery" className="inline-flex items-center gap-2 text-sm font-medium text-outback-red hover:underline">
          <Truck className="w-4 h-4" /> Full Delivery Guide
        </a>
        <a href="/customization" className="inline-flex items-center gap-2 text-sm font-medium text-outback-red hover:underline">
          <Wrench className="w-4 h-4" /> Customization Options
        </a>
      </div>
    </div>
  );
}