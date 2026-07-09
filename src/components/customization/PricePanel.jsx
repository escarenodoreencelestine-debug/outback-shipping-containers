import React from 'react';
import { TrendingUp, FileText, Info } from 'lucide-react';
import { calculateConfigPrice } from '@/utils/configuratorData';

const fmt = n => n.toLocaleString();

export default function PricePanel({ category, config, onRequestQuote }) {
  const priceData = calculateConfigPrice(category, config);

  return (
    <div className="bg-outback-charcoal text-white border-2 border-outback-charcoal">
      <div className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-[#FFD500]" />
          <h3 className="font-heading font-black text-sm uppercase tracking-wider">Live Estimated Cost</h3>
        </div>

        <div className="space-y-2 mb-4 pb-4 border-b border-white/10">
          <div className="flex justify-between text-xs">
            <span className="text-white/60">Base Price ({priceData.category.label})</span>
            <span className="font-mono font-semibold">${fmt(priceData.basePrice)}</span>
          </div>
        </div>

        <div className="space-y-2 mb-4 pb-4 border-b border-white/10">
          <div className="text-[10px] uppercase tracking-wider text-[#FFD500] mb-1.5">Selected Options</div>
          {priceData.lineItems.length === 0 ? (
            <p className="text-xs text-white/40 italic">No upgrades selected</p>
          ) : (
            priceData.lineItems.map((li, i) => (
              <div key={i} className="flex justify-between text-xs gap-2">
                <span className="text-white/60 min-w-0 truncate">{li.label}</span>
                <span className="font-mono font-semibold shrink-0">{li.price >= 0 ? '+' : '-'}${fmt(Math.abs(li.price))}</span>
              </div>
            ))
          )}
        </div>

        <div className="mb-4">
          <div className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Estimated Total</div>
          <div className="font-heading font-black text-3xl text-white">${fmt(priceData.total)}</div>
        </div>

        <div className="flex items-start gap-2 bg-white/5 p-3 mb-4">
          <Info className="w-3.5 h-3.5 text-[#FFD500] shrink-0 mt-0.5" />
          <p className="text-[10px] text-white/50 leading-relaxed">
            This estimate is preliminary and will be confirmed after review by Outback Shipping Containers. Final quote includes delivery, site conditions, and material availability.
          </p>
        </div>

        <button onClick={onRequestQuote}
          className="w-full h-12 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors flex items-center justify-center gap-2 shine">
          <FileText className="w-4 h-4" /> Request a Quote
        </button>
      </div>
    </div>
  );
}