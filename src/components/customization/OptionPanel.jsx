import React from 'react';
import { Check } from 'lucide-react';
import { CATEGORY_OPTIONS, SIZES } from '@/utils/configuratorData';

const fmt = n => n.toLocaleString();
const SIZE_KEY = { container: 'size', office: 'officeSize', pool: 'poolSize' };

export default function OptionPanel({ category, config, updateConfig }) {
  const groups = CATEGORY_OPTIONS[category] || [];
  const sizes = SIZES[category];
  const sizeKey = SIZE_KEY[category];

  return (
    <div className="bg-white border-2 border-outback-charcoal/10">
      <div className="bg-outback-charcoal px-5 py-3 sticky top-0 z-10">
        <h3 className="font-heading font-black text-sm uppercase tracking-wider text-white">Configure Your Build</h3>
        <p className="text-[10px] text-white/50 mt-0.5">Options update the 3D model & price instantly</p>
      </div>
      <div className="max-h-[600px] lg:max-h-[640px] overflow-y-auto p-4 space-y-5">
        {sizes && (
          <Section title={category === 'container' ? 'Container Size' : category === 'office' ? 'Office Size' : 'Pool Size'}>
            <div className="grid grid-cols-1 gap-1.5">
              {sizes.map(s => (
                <OptionRow key={s.id} active={config[sizeKey] === s.id} onClick={() => updateConfig(sizeKey, s.id)}
                  label={s.label} price={`$${fmt(s.price)}`} />
              ))}
            </div>
          </Section>
        )}
        {groups.map(group => (
          <Section key={group.id} title={group.label}>
            {group.type === 'single' ? (
              <div className="grid grid-cols-1 gap-1.5">
                {group.options.map(opt => (
                  <OptionRow key={opt.id} active={config[group.id] === opt.id} onClick={() => updateConfig(group.id, opt.id)}
                    label={opt.label} price={opt.price === 0 ? 'Included' : `+$${fmt(opt.price)}`} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-1.5">
                {group.options.map(opt => {
                  const selected = (config[group.id] || []).includes(opt.id);
                  return (
                    <button key={opt.id} onClick={() => updateConfig(group.id, opt.id)}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 text-left text-xs transition-all border-2 ${selected ? 'border-outback-red bg-outback-red/5' : 'border-transparent hover:border-outback-charcoal/10 bg-outback-concrete'}`}>
                      <span className="flex items-center gap-2 min-w-0">
                        <span className={`w-4 h-4 flex items-center justify-center shrink-0 border ${selected ? 'bg-outback-red border-outback-red' : 'border-outback-charcoal/20'}`}>
                          {selected && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                        </span>
                        <span className={`font-medium ${selected ? 'text-outback-charcoal' : 'text-muted-foreground'}`}>{opt.label}</span>
                      </span>
                      <span className={`font-mono font-semibold shrink-0 ${selected ? 'text-outback-red' : 'text-muted-foreground'}`}>+${fmt(opt.price)}</span>
                    </button>
                  );
                })}
              </div>
            )}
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
    <button onClick={onClick}
      className={`flex items-center justify-between gap-2 px-3 py-2.5 text-left text-xs transition-all border-2 ${active ? 'border-outback-red bg-outback-red/5' : 'border-transparent hover:border-outback-charcoal/10 bg-outback-concrete'}`}>
      <span className="flex items-center gap-2 min-w-0">
        <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border-2 ${active ? 'bg-outback-red border-outback-red' : 'border-outback-charcoal/20'}`}>
          {active && <span className="w-1.5 h-1.5 bg-white rounded-full" />}
        </span>
        <span className={`font-medium ${active ? 'text-outback-charcoal' : 'text-muted-foreground'}`}>{label}</span>
      </span>
      <span className={`font-mono font-semibold shrink-0 ${active ? 'text-outback-red' : 'text-muted-foreground'}`}>{price}</span>
    </button>
  );
}