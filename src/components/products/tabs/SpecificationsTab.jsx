import React from 'react';
import { BadgeCheck } from 'lucide-react';
import { getContainerSpecs } from '@/utils/containerSpecs';

export default function SpecificationsTab({ product, specGroups }) {
  const specs = getContainerSpecs(product);
  return (
    <div className="space-y-6">
      {specs.conditionInfo && (
        <div className="bg-outback-concrete p-4 border-l-4 border-outback-red">
          <div className="flex items-center gap-2 mb-1">
            <BadgeCheck className="w-5 h-5 text-outback-red" />
            <span className="font-heading font-black text-sm uppercase text-outback-charcoal">{specs.conditionInfo.grade}</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{specs.conditionInfo.desc}</p>
        </div>
      )}

      {specGroups.map((group, i) => (
        <div key={i}>
          <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-3">{group.group}</h3>
          <div className="divide-y border-y border-outback-charcoal/10">
            {group.items.map((item, j) => (
              <div key={j} className="flex justify-between py-2.5 px-1 gap-4">
                <span className="text-sm text-muted-foreground shrink-0">{item.label}</span>
                <span className="font-mono text-sm font-semibold text-outback-charcoal text-right">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}