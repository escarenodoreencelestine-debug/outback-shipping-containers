import React from 'react';
import { Check } from 'lucide-react';
import { SIZES, CONDITIONS, CATEGORIES } from '@/utils/customizationData';

const fmt = n => n.toLocaleString();

export default function CustomizationPanel({ config, updateConfig }) {
  return (
    <div className="bg-white border-2 border-outback-charcoal/10">
      <div className="bg-outback-charcoal px-5 py-3">
        <h3 className="font-heading font-black text-sm uppercase tracking-wider text-white">Build Your Container</h3>
        <p className="text-[10px] text-white/50 mt-0.5">Select options to customize</p>
      </div>
      <div className="max-h-[500px] lg:max-h-[600px] overflow-y-auto p-4 space-y-5">
        {/* Size */}
        <Section title="Container Size">
          <div className="grid grid-cols-1 gap-1.5">
            {SIZES.map(s => (
              <OptionRow key={s.id} active={config.size === s.id} onClick={() => updateConfig('size', s.id)}
                label={s.label} price={`$${fmt(s.price)}`} />
            ))}
          </div>
        </Section>

        {/* Condition */}
        <Section title="Condition">
          <div className="grid grid-cols-1 gap-1.5">
            {CONDITIONS.map(c => (
              <OptionRow key={c.id} active={config.condition === c.id} onClick={() => updateConfig('condition', c.id)}
                label={c.label} price={c.priceModifier === 0 ? 'Included' : `${c.priceModifier > 0 ? '+' : '-'}$${fmt(Math.abs(c.priceModifier))}`} />
            ))}
          </div>
        </Section>

        {/* Modification categories */}
        {CATEGORIES.map(cat => (
          <Section key={cat.id} title={cat.label}>
            <div className="grid grid-cols-1 gap-1.5">
              {cat.options.map(opt => (
                <OptionRow key={opt.id} active={config[cat.id] === opt.id} onClick={() => updateConfig(cat.id, opt.id)}
                  label={opt.label} price={opt.price === 0 ? 'Included' : `+$${fmt(opt.price)}`} />
              ))}
            </div>
          </Section>
        ))}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal mb-2 pb-1.5 border-b border-outback-charcoal/10">{title}</h4>
      {children}
    </div>
  );
}

function OptionRow({ active, onClick, label, price }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-between gap-2 px-3 py-2.5 text-left text-xs transition-all border-2 ${
        active ? 'border-outback-red bg-outback-red/5' : 'border-transparent hover:border-outback-charcoal/10 bg-outback-concrete'
      }`}
    >
      <span className="flex items-center gap-2 min-w-0">
        <span className={`w-4 h-4 flex items-center justify-center shrink-0 border ${active ? 'bg-outback-red border-outback-red' : 'border-outback-charcoal/20'}`}>
          {active && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
        </span>
        <span className={`font-medium ${active ? 'text-outback-charcoal' : 'text-muted-foreground'}`}>{label}</span>
      </span>
      <span className={`font-mono font-semibold shrink-0 ${active ? 'text-outback-red' : 'text-muted-foreground'}`}>{price}</span>
    </button>
  );
}