import React, { useState, useMemo } from 'react';
import { Calculator, AlertCircle, Check } from 'lucide-react';
import { getFinancingEstimates, MIN_FINANCE_PRICE } from '@/utils/financingData';

const PRESET_PRICES = [120000, 185000, 295000];

export default function FinancingCalculator() {
  const [price, setPrice] = useState(120000);

  const estimates = useMemo(() => getFinancingEstimates(price), [price]);
  const belowMinimum = price < MIN_FINANCE_PRICE;

  const fmtMoney = (n) => '$' + n.toLocaleString('en-US');

  return (
    <div className="bg-white border-2 border-outback-charcoal/10">
      {/* Header */}
      <div className="bg-outback-charcoal px-6 py-4 flex items-center gap-3">
        <Calculator className="w-5 h-5 text-[#FFD500]" />
        <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-white">Financing Calculator</h3>
      </div>

      <div className="p-6 md:p-8">
        {/* Price input */}
        <div className="mb-6">
          <label className="block font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal mb-3">
            Container Home Price
          </label>
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-heading font-black text-lg text-outback-charcoal">$</span>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-14 pl-9 pr-4 bg-outback-concrete border-2 border-outback-charcoal/10 focus:border-outback-red outline-none font-heading font-black text-lg text-outback-charcoal transition-colors"
                placeholder="120000"
              />
            </div>
          </div>

          {/* Preset buttons */}
          <div className="flex flex-wrap gap-2 mt-3">
            {PRESET_PRICES.map(p => (
              <button
                key={p}
                onClick={() => setPrice(p)}
                className={`px-4 py-2 text-xs font-heading font-bold uppercase tracking-wider transition-colors press ${
                  price === p
                    ? 'bg-outback-red text-white'
                    : 'bg-outback-concrete text-outback-charcoal hover:bg-outback-charcoal hover:text-white'
                }`}
              >
                {fmtMoney(p)}
              </button>
            ))}
          </div>
        </div>

        {/* Results grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {estimates.map(est => (
            <div
              key={est.term}
              className={`relative p-4 border-2 transition-colors ${
                est.term === 84
                  ? 'border-outback-red bg-outback-red/5'
                  : 'border-outback-charcoal/10 bg-outback-concrete'
              }`}
            >
              {est.term === 84 && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-outback-red text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 whitespace-nowrap">
                  Lowest Payment
                </span>
              )}
              <div className="font-heading font-bold text-xs uppercase text-muted-foreground mb-1">
                {est.term} Months
              </div>
              <div className="font-heading font-black text-xl text-outback-charcoal">
                {fmtMoney(est.monthly)}
                <span className="text-xs text-muted-foreground font-body font-normal">/mo</span>
              </div>
              {est.term === 12 && (
                <div className="text-[10px] text-outback-red font-bold uppercase mt-1">0% Promotional</div>
              )}
              {est.term !== 12 && (
                <div className="text-[10px] text-muted-foreground mt-1">Subject to approval</div>
              )}
            </div>
          ))}
        </div>

        {/* Below minimum warning */}
        {belowMinimum && (
          <div className="flex items-start gap-2 mt-4 p-4 bg-[#FFD500]/10 border-l-4 border-[#FFD500]">
            <AlertCircle className="w-4 h-4 text-[#b8a000] shrink-0 mt-0.5" />
            <p className="text-xs text-outback-charcoal leading-relaxed">
              Financing is available for container home purchases of ${MIN_FINANCE_PRICE.toLocaleString('en-US')} or more.
              Enter a higher price to see financing estimates for your project.
            </p>
          </div>
        )}

        {/* Disclaimer */}
        <div className="flex items-start gap-2 mt-4 pt-4 border-t border-outback-charcoal/10">
          <AlertCircle className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            These estimates are illustrative only and not a guarantee of credit. Actual rate, term, and monthly payment
            depend on your credit profile, down payment, and final lender terms. Financing is subject to credit approval.
          </p>
        </div>
      </div>
    </div>
  );
}