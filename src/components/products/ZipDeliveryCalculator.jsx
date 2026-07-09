import React, { useState } from 'react';
import { Truck, Calendar, MapPin, Receipt, Globe } from 'lucide-react';
import { getDeliveryMethod, addBusinessDays, DELIVERY_TIMELINE } from '@/lib/deliveryUtils';

export default function ZipDeliveryCalculator({ zipCode, setZipCode, price = 0 }) {
  const [result, setResult] = useState(null);
  const [checked, setChecked] = useState(false);
  const [international, setInternational] = useState(false);

  const handleCheck = () => {
    if (!zipCode) return;
    if (!/^\d{5}$/.test(zipCode)) {
      setInternational(true);
      setChecked(true);
      setResult(null);
      return;
    }
    setInternational(false);
    const method = getDeliveryMethod(zipCode);
    if (!method) return;
    setResult({ ...method, earliest: addBusinessDays(5), latest: addBusinessDays(10) });
    setChecked(true);
  };

  const handleChange = (val) => {
    setZipCode(val.slice(0, 10));
    setChecked(false);
    setResult(null);
    setInternational(false);
  };

  const salesTax = price > 0 ? Math.round(price * 0.0825) : 0;

  return (
    <div className="bg-outback-concrete p-4 border-2 border-outback-charcoal/10">
      <label className="font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal mb-2 flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-outback-red" /> ZIP Code Delivery Calculator
      </label>
      <div className="flex gap-2 w-full">
        <input
          type="text"
          inputMode="numeric"
          value={zipCode}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
          placeholder="Enter U.S. ZIP"
          className="flex-1 min-w-0 h-11 px-3 border-2 border-outback-charcoal/10 rounded-none font-mono text-sm outline-none focus:border-outback-red transition-colors"
        />
        <button
          onClick={handleCheck}
          disabled={!zipCode}
          className="h-11 px-4 sm:px-5 shrink-0 whitespace-nowrap bg-outback-charcoal text-white text-sm font-heading font-bold uppercase tracking-wider rounded-none hover:bg-outback-red transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Check
        </button>
      </div>

      {checked && international && (
        <div className="mt-3 border-t border-outback-charcoal/10 pt-3">
          <div className="flex items-center gap-2 bg-outback-charcoal text-white p-3">
            <Globe className="w-4 h-4 text-[#FFD500]" />
            <span className="font-heading font-bold text-sm">International shipping available by quotation.</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Contact our logistics team for a custom international delivery quote.</p>
        </div>
      )}

      {checked && result && (
        <div className="mt-3 border-t border-outback-charcoal/10 pt-3 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-outback-red" />
              <span className="font-heading font-bold text-sm text-outback-charcoal">{result.method}</span>
            </div>
            <span className="font-mono font-bold text-sm text-outback-red">${result.cost}</span>
          </div>
          <p className="text-xs text-muted-foreground">{result.desc}</p>

          <div className="bg-green-50 border border-green-200 p-3">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-4 h-4 text-green-600" />
              <span className="font-heading font-bold text-sm text-green-700">Estimated Delivery</span>
            </div>
            <div className="font-heading font-black text-base text-green-600">
              {result.earliest.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
            <div className="text-xs text-green-600 font-medium mt-0.5">{DELIVERY_TIMELINE.estimated}</div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-white p-2 text-center border border-outback-charcoal/10">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Handling</div>
              <div className="font-heading font-bold text-xs text-outback-charcoal mt-0.5">{DELIVERY_TIMELINE.handling}</div>
            </div>
            <div className="bg-white p-2 text-center border border-outback-charcoal/10">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Transit</div>
              <div className="font-heading font-bold text-xs text-outback-charcoal mt-0.5">{DELIVERY_TIMELINE.transit}</div>
            </div>
          </div>

          {salesTax > 0 && (
            <div className="bg-white border border-outback-charcoal/10 p-3">
              <div className="flex items-center gap-2 mb-1">
                <Receipt className="w-3.5 h-3.5 text-outback-red" />
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Sales Tax (8.25%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm text-muted-foreground line-through">${salesTax.toLocaleString()}</span>
                <span className="font-heading font-bold text-xs text-green-700 bg-green-50 px-2 py-0.5 border border-green-200">Taxes Paid by Outback Shipping Containers</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}