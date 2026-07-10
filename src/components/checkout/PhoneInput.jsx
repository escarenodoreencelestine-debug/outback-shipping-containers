import React from 'react';
import { COUNTRIES } from '@/lib/geoData';

// Modern phone field: compact country-code selector on the left, full-width
// phone input on the right — modeled after Stripe/Shopify checkout inputs.
export default function PhoneInput({ phone, dialCode, onPhoneChange, onDialChange, country }) {
  const matched = COUNTRIES.find(c => c.code === (country || 'US')) || COUNTRIES[0];
  const dial = dialCode || matched.dial;

  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground mb-1 block">Phone *</label>
      <div className="flex w-full">
        <div className="relative shrink-0">
          <select
            value={dial}
            onChange={e => onDialChange(e.target.value)}
            title={matched.name}
            className="h-12 w-[72px] sm:w-[80px] pl-2 pr-6 border-2 border-outback-charcoal/10 rounded-l-none rounded-r-none text-sm font-medium text-outback-charcoal bg-outback-concrete/50 outline-none focus:border-outback-red focus:z-10 transition-colors appearance-none cursor-pointer"
          >
            {COUNTRIES.map(c => <option key={c.code + c.dial} value={c.dial}>{c.dial}</option>)}
          </select>
          <svg className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <input
          type="tel"
          value={phone}
          onChange={e => onPhoneChange(e.target.value)}
          placeholder="(555) 123-4567"
          className="flex-1 min-w-0 h-12 px-3 border-2 border-l-0 border-outback-charcoal/10 rounded-r-none rounded-l-none text-sm text-outback-charcoal outline-none focus:border-outback-red focus:z-10 transition-colors bg-white"
        />
      </div>
    </div>
  );
}