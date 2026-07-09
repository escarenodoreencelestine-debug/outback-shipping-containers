import React from 'react';
import { PackageCheck, Truck, ShieldCheck, Receipt, HardHat, BadgeCheck, CreditCard, Droplets } from 'lucide-react';

const ICON_MAP = {
  PackageCheck, Truck, ShieldCheck, Receipt, HardHat, BadgeCheck, CreditCard, Droplets,
};

export default function TrustCards({ cards }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((card, i) => {
        const Icon = ICON_MAP[card.icon] || ShieldCheck;
        return (
          <div key={i} className="bg-white border-2 border-outback-charcoal/10 p-4 hover-lift hover:border-outback-red/30 transition-colors">
            <div className="w-9 h-9 bg-outback-concrete flex items-center justify-center mb-2">
              <Icon className="w-5 h-5 text-outback-red" />
            </div>
            <h3 className="font-heading font-bold text-xs uppercase text-outback-charcoal leading-tight">{card.title}</h3>
            <p className="text-[11px] text-muted-foreground mt-1 leading-snug">{card.desc}</p>
          </div>
        );
      })}
    </div>
  );
}