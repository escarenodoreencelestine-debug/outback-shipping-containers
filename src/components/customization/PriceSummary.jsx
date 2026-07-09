import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, TrendingUp } from 'lucide-react';
import { calculatePrice, buildQuoteMessage } from '@/utils/customizationData';

const fmt = n => n.toLocaleString();

export default function PriceSummary({ config }) {
  const navigate = useNavigate();
  const priceData = calculatePrice(config);

  const handleGetQuote = () => {
    const message = buildQuoteMessage(config, priceData);
    const params = new URLSearchParams({
      subject: 'Custom Container Quote Request',
      message,
    });
    navigate(`/contact?${params.toString()}`);
  };

  return (
    <div className="bg-outback-charcoal text-white border-2 border-outback-charcoal">
      <div className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-[#FFD500]" />
          <h3 className="font-heading font-black text-sm uppercase tracking-wider">Estimated Cost</h3>
        </div>

        {/* Base container */}
        <div className="space-y-2 mb-4 pb-4 border-b border-white/10">
          <div className="flex justify-between text-xs">
            <span className="text-white/60">{priceData.sizeData.label}</span>
            <span className="font-mono font-semibold">${fmt(priceData.sizeData.price)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-white/60">{priceData.conditionData.label}</span>
            <span className="font-mono font-semibold">
              {priceData.conditionData.priceModifier === 0 ? '—' : `${priceData.conditionData.priceModifier > 0 ? '+' : '-'}$${fmt(Math.abs(priceData.conditionData.priceModifier))}`}
            </span>
          </div>
        </div>

        {/* Modifications */}
        <div className="space-y-2 mb-4 pb-4 border-b border-white/10">
          <div className="text-[10px] uppercase tracking-wider text-[#FFD500] mb-1.5">Selected Modifications</div>
          {priceData.modifications.length === 0 ? (
            <p className="text-xs text-white/40 italic">None selected — standard container</p>
          ) : (
            priceData.modifications.map((m, i) => (
              <div key={i} className="flex justify-between text-xs gap-2">
                <span className="text-white/60 min-w-0 truncate">{m.category}: {m.label}</span>
                <span className="font-mono font-semibold shrink-0">+${fmt(m.price)}</span>
              </div>
            ))
          )}
        </div>

        {/* Total */}
        <div className="mb-5">
          <div className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Estimated Total</div>
          <div className="font-heading font-black text-3xl text-white">${fmt(priceData.total)}</div>
          <p className="text-[10px] text-white/40 mt-1.5 leading-relaxed">
            Estimate based on selected options. Final quote includes delivery, taxes, and site-specific factors. Contact us for an exact quote.
          </p>
        </div>

        {/* Get Quote button */}
        <button
          onClick={handleGetQuote}
          className="w-full h-12 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors flex items-center justify-center gap-2"
        >
          <FileText className="w-4 h-4" /> Get a Quote
        </button>
        <button
          onClick={() => navigate('/shop')}
          className="w-full h-10 mt-2 border-2 border-white/20 hover:border-[#FFD500] text-white/80 hover:text-[#FFD500] font-heading font-bold uppercase text-xs tracking-wider transition-colors flex items-center justify-center gap-1.5"
        >
          Browse Inventory <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}