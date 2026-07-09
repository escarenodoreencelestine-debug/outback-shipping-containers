import React from 'react';
import { COUNTRIES } from '@/lib/geoData';

// Phone number field with a country-code selector. The dial code is kept in
// sync with the selected country so customers get the right prefix by default.
export default function PhoneInput({ phone, dialCode, onPhoneChange, onDialChange, country, inputClass }) {
  const matched = COUNTRIES.find(c => c.code === (country || 'US')) || COUNTRIES[0];
  const dial = dialCode || matched.dial;

  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground mb-1 block">Phone *</label>
      <div className="flex gap-2">
        <select
          value={dial}
          onChange={e => onDialChange(e.target.value)}
          className={`${inputClass} flex-shrink-0 w-[88px] px-2`}
        >
          {COUNTRIES.map(c => <option key={c.code + c.dial} value={c.dial}>{c.code} {c.dial}</option>)}
        </select>
        <input
          type="tel"
          value={phone}
          onChange={e => onPhoneChange(e.target.value)}
          placeholder="555 123 4567"
          className={`${inputClass} flex-1 min-w-0`}
        />
      </div>
    </div>
  );
}