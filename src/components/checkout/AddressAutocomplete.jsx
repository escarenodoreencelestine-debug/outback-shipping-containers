import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2, Search } from 'lucide-react';
import { base44 } from '@/api/base44Client';

// Delivery address autocomplete. Uses the platform LLM with web-search context
// to return real address suggestions as the customer types. Selecting a
// suggestion auto-fills street, city, state, ZIP, and country via onSelect.
export default function AddressAutocomplete({ value, onChange, onSelect, country, inputClass }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const reqId = useRef(0);

  useEffect(() => {
    const handler = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (!value || value.length < 4) { setSuggestions([]); setOpen(false); return; }
    const id = ++reqId.current;
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `Suggest up to 5 real street addresses matching this query: "${value}". Return only valid, complete US delivery addresses with street, city, state (2-letter), ZIP, and country. If the query is not a real address, return an empty list.`,
          add_context_from_internet: true,
          response_json_schema: {
            type: 'object',
            properties: {
              suggestions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string' },
                    street: { type: 'string' },
                    city: { type: 'string' },
                    state: { type: 'string' },
                    zip: { type: 'string' },
                    country: { type: 'string' },
                  },
                },
              },
            },
          },
        });
        if (id !== reqId.current) return;
        const list = (res && res.suggestions) || [];
        setSuggestions(list);
        setOpen(list.length > 0);
      } catch {
        if (id === reqId.current) { setSuggestions([]); setOpen(false); }
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    }, 650);
    return () => clearTimeout(t);
  }, [value]);

  const pick = (s) => {
    onSelect(s);
    setOpen(false);
    setSuggestions([]);
  };

  return (
    <div className="md:col-span-2 relative" ref={boxRef}>
      <label className="text-xs font-medium text-muted-foreground mb-1 block">Delivery Address *</label>
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outback-red pointer-events-none" />
        <input
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => suggestions.length && setOpen(true)}
          placeholder="Start typing your street address…"
          className={`${inputClass} pl-9`}
        />
        {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outback-red animate-spin" />}
      </div>
      {open && suggestions.length > 0 && (
        <div className="absolute z-20 left-0 right-0 mt-1 bg-white border-2 border-outback-charcoal/15 rounded-none shadow-xl max-h-64 overflow-y-auto">
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => pick(s)}
              className="w-full text-left px-3 py-2.5 hover:bg-outback-concrete border-b border-outback-charcoal/5 last:border-0 flex items-start gap-2 transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-outback-red mt-0.5 shrink-0" />
              <span className="text-sm text-outback-charcoal min-w-0">
                <span className="font-medium block truncate">{s.label || s.street}</span>
                <span className="text-xs text-muted-foreground">{s.city}{s.city && s.state ? ', ' : ''}{s.state} {s.zip}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}