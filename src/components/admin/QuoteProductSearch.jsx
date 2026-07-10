import React, { useState, useRef, useEffect } from 'react';
import { Search, Loader2, X, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function QuoteProductSearch({ onSelect, disabled }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selectedName, setSelectedName] = useState('');
  const debounceRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const doSearch = async (q) => {
    if (!q || q.length < 2) { setResults([]); return; }
    setLoading(true);
    try {
      const all = await base44.entities.Product.filter({ status: 'active' }, '-created_date', 200);
      const lower = q.toLowerCase();
      const matched = all.filter(p =>
        (p.name || '').toLowerCase().includes(lower) ||
        (p.sku || '').toLowerCase().includes(lower) ||
        (p.category || '').toLowerCase().includes(lower) ||
        (p.container_type || '').toLowerCase().includes(lower)
      ).slice(0, 10);
      setResults(matched);
      setShowResults(true);
    } catch {
      setResults([]);
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    setSelectedName('');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(val), 350);
  };

  const handleSelect = (product) => {
    setSelectedName(product.name);
    setQuery(product.name);
    setShowResults(false);
    onSelect(product);
  };

  const handleClear = () => {
    setQuery('');
    setSelectedName('');
    setResults([]);
    onSelect(null);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          disabled={disabled}
          value={query}
          onChange={handleChange}
          onFocus={() => results.length && setShowResults(true)}
          placeholder="Start typing a product name to auto-fill..."
          className="w-full h-10 pl-10 pr-10 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white disabled:opacity-50"
        />
        {loading && <Loader2 className="absolute right-9 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-outback-red" />}
        {selectedName && !loading && (
          <button onClick={handleClear} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-outback-red">
            <X className="w-4 h-4" />
          </button>
        )}
        {!selectedName && !loading && query && (
          <button onClick={handleClear} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-outback-red">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {showResults && !loading && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border-2 border-outback-charcoal/15 shadow-lg max-h-72 overflow-y-auto">
          {results.length === 0 ? (
            <div className="px-4 py-3 text-sm text-muted-foreground">No products found. Try a different search term.</div>
          ) : (
            results.map(p => (
              <button
                key={p.id}
                onClick={() => handleSelect(p)}
                className="w-full text-left px-4 py-2.5 hover:bg-outback-concrete border-b border-outback-charcoal/5 last:border-0 flex items-center gap-3 transition-colors"
              >
                {p.images?.[0] ? (
                  <img src={p.images[0]} alt="" className="w-10 h-10 object-cover shrink-0" />
                ) : (
                  <div className="w-10 h-10 bg-outback-concrete shrink-0 flex items-center justify-center">
                    <Search className="w-4 h-4 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-outback-charcoal truncate">{p.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {p.sku && <span>SKU: {p.sku} · </span>}
                    {p.category && <span>{p.category}</span>}
                    {p.size && <span> · {p.size}</span>}
                  </div>
                </div>
                <div className="text-sm font-bold text-outback-red shrink-0">
                  ${(p.sale_price || p.price || 0).toLocaleString()}
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {selectedName && (
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-green-600 font-medium">
          <Check className="w-3.5 h-3.5" /> Product auto-filled — adjust price and details below
        </div>
      )}
    </div>
  );
}