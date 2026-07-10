import React from 'react';
import { Check } from 'lucide-react';

const STEPS = [
  { num: 1, label: 'Company' },
  { num: 2, label: 'Product' },
  { num: 3, label: 'Conversation' },
  { num: 4, label: 'Review' },
  { num: 5, label: 'Complete' },
];

export default function QuoteStepper({ current, onStepClick }) {
  return (
    <div className="flex items-center gap-1 md:gap-1.5 overflow-x-auto pb-2 -mx-1 px-1">
      {STEPS.map((s, i) => (
        <React.Fragment key={s.num}>
          <button
            onClick={() => onStepClick && s.num < current && onStepClick(s.num)}
            disabled={s.num >= current}
            className={`flex items-center gap-2 px-2.5 md:px-3.5 py-2 shrink-0 transition-colors rounded-none border-2 ${
              s.num === current
                ? 'bg-outback-red text-white border-outback-red'
                : s.num < current
                ? 'bg-outback-charcoal text-white border-outback-charcoal hover:bg-outback-red hover:border-outback-red cursor-pointer'
                : 'bg-white text-muted-foreground border-outback-charcoal/10 cursor-not-allowed'
            }`}
          >
            <span className={`w-5 h-5 flex items-center justify-center text-[11px] font-bold rounded-full ${
              s.num === current ? 'bg-white text-outback-red' : s.num < current ? 'bg-white/20 text-white' : 'bg-outback-charcoal/5'
            }`}>
              {s.num < current ? <Check className="w-3 h-3" /> : s.num}
            </span>
            <span className="font-heading font-bold text-[10px] md:text-xs uppercase tracking-wider whitespace-nowrap">{s.label}</span>
          </button>
          {i < STEPS.length - 1 && (
            <div className={`h-0.5 w-3 md:w-6 shrink-0 ${s.num < current ? 'bg-outback-red' : 'bg-outback-charcoal/15'}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}