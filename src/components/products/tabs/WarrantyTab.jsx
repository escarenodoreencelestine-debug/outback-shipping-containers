import React from 'react';
import { Shield, Wrench, Palette, Cpu, AlertTriangle, Check } from 'lucide-react';

export default function WarrantyTab({ warranty }) {
  const sections = [
    { icon: Shield, label: 'Structural Warranty', value: warranty.structural },
    { icon: Wrench, label: 'Manufacturing Warranty', value: warranty.manufacturing },
    { icon: Palette, label: 'Paint Warranty', value: warranty.paint },
    { icon: Cpu, label: 'Equipment Warranty', value: warranty.equipment },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sections.map((s, i) => (
          <div key={i} className="bg-white border-2 border-outback-charcoal/10 p-4">
            <div className="flex items-center gap-2 mb-2">
              <s.icon className="w-5 h-5 text-outback-red" />
              <span className="font-heading font-bold text-sm uppercase text-outback-charcoal">{s.label}</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-outback-concrete border-l-4 border-outback-red p-4">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-5 h-5 text-outback-red" />
          <span className="font-heading font-bold text-sm uppercase text-outback-charcoal">Warranty Exclusions</span>
        </div>
        <ul className="space-y-2">
          {warranty.exclusions.map((ex, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <Check className="w-4 h-4 text-outback-red/60 shrink-0 mt-0.5" />{ex}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}