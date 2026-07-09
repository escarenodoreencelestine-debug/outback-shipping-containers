import React from 'react';
import { COUNTRIES, STATE_GROUPS } from '@/lib/geoData';

// Country selector + dependent state/province selector. The US (and CA, AU)
// get a dropdown of states; every other country falls back to a free-text field.
export default function CountryStateSelect({ country, state, onCountryChange, onStateChange, inputClass }) {
  const code = country || 'US';
  const stateOptions = STATE_GROUPS[code];

  return (
    <>
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1 block">Country *</label>
        <select
          value={code}
          onChange={e => { onCountryChange(e.target.value); onStateChange(''); }}
          className={inputClass}
        >
          {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1 block">{code === 'US' ? 'State *' : 'State / Province *'}</label>
        {stateOptions ? (
          <select value={state} onChange={e => onStateChange(e.target.value)} className={inputClass}>
            <option value="">Select…</option>
            {stateOptions.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}
          </select>
        ) : (
          <input value={state} onChange={e => onStateChange(e.target.value)} className={inputClass} placeholder="State / Province" />
        )}
      </div>
    </>
  );
}