import React from 'react';
import { ShieldCheck, ClipboardCheck, FileText, BadgeCheck, Check } from 'lucide-react';

const ITEMS = [
  { icon: ShieldCheck, label: 'Certification Documentation' },
  { icon: ClipboardCheck, label: 'Inspection Documentation' },
  { icon: FileText, label: 'Product Specifications' },
  { icon: BadgeCheck, label: 'Warranty Information' },
];

export default function PurchaseDocsBanner({ compact = false }) {
  return (
    <div className="bg-outback-charcoal p-4 md:p-5">
      <div className="flex items-center gap-2 mb-3">
        <ShieldCheck className="w-4 h-4 text-[#FFD500]" />
        <span className="font-heading font-bold text-xs uppercase tracking-wider text-white">Included With Your Purchase</span>
      </div>
      <div className={compact ? 'grid grid-cols-1 gap-2' : 'grid grid-cols-1 sm:grid-cols-2 gap-2'}>
        {ITEMS.map((it) => {
          const Icon = it.icon;
          return (
            <div key={it.label} className="flex items-center gap-2">
              <Icon className="w-4 h-4 text-[#FFD500] shrink-0" strokeWidth={1.75} />
              <span className="text-xs text-white/90 flex-1">{it.label}</span>
              <span className="text-[9px] font-bold uppercase tracking-wider bg-green-600/20 text-green-400 px-1.5 py-0.5 flex items-center gap-0.5 shrink-0">
                <Check className="w-2.5 h-2.5" /> Free
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}