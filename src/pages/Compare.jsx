import React from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, X, ArrowRight, ShoppingCart } from 'lucide-react';
import { useCompare, useCart } from '@/lib/cartStore';

export default function Compare() {
  const { items, toggleItem, clearCompare } = useCompare();
  const { addItem } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-outback-concrete flex items-center justify-center px-4">
        <div className="text-center">
          <GitCompare className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
          <h1 className="font-heading font-black text-2xl uppercase text-outback-charcoal mb-2">No Items to Compare</h1>
          <p className="text-muted-foreground mb-6">Add containers to compare their specifications side by side.</p>
          <Link to="/shop" className="inline-flex items-center gap-2 h-12 px-8 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider rounded-lg transition-colors">
            Browse Containers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const specKeys = [...new Set(items.flatMap(p => Object.keys(p.specifications || {})))];

  return (
    <div className="bg-outback-concrete min-h-screen">
      <div className="bg-white border-b-2 border-outback-charcoal/10">
        <div className="max-w-7xl mx-auto px-4 py-8 flex items-center justify-between">
          <h1 className="font-heading font-black text-3xl uppercase text-outback-charcoal">Compare ({items.length})</h1>
          <button onClick={clearCompare} className="text-sm text-muted-foreground hover:text-outback-red transition-colors">Clear All</button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr>
              <th className="w-40 p-4 text-left font-heading font-bold text-xs uppercase tracking-wider text-muted-foreground"></th>
              {items.map(item => (
                <th key={item.id} className="p-4 text-center">
                  <div className="bg-white rounded-xl border-2 border-outback-charcoal/10 p-4 relative">
                    <button onClick={() => toggleItem(item)} className="absolute top-2 right-2 w-6 h-6 rounded-full bg-outback-concrete flex items-center justify-center hover:bg-outback-red hover:text-white transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                    {item.images?.[0] && <img src={item.images[0]} alt={item.name} className="w-full aspect-[4/3] object-cover rounded-lg mb-3" />}
                    <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal">{item.name}</h3>
                    <div className="font-heading font-black text-lg text-outback-red mt-1">${(item.sale_price || item.price)?.toLocaleString()}</div>
                    <button onClick={() => addItem(item)} className="w-full h-10 bg-outback-charcoal hover:bg-outback-red text-white text-xs font-heading font-bold uppercase rounded-lg mt-3 flex items-center justify-center gap-2 transition-colors">
                      <ShoppingCart className="w-3 h-3" /> Add to Cart
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { label: 'Category', key: 'category' },
              { label: 'Condition', key: 'condition' },
              { label: 'Size', key: 'size' },
              { label: 'Weight', key: 'weight' },
              { label: 'Warranty', key: 'warranty' },
              { label: 'Delivery', key: 'delivery_estimate' },
            ].map(row => (
              <tr key={row.key} className="border-t border-outback-charcoal/10">
                <td className="p-4 font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal">{row.label}</td>
                {items.map(item => (
                  <td key={item.id} className="p-4 text-center text-sm text-muted-foreground font-mono">{item[row.key] || '—'}</td>
                ))}
              </tr>
            ))}
            {specKeys.map(key => (
              <tr key={key} className="border-t border-outback-charcoal/10">
                <td className="p-4 font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal capitalize">{key.replace(/_/g, ' ')}</td>
                {items.map(item => (
                  <td key={item.id} className="p-4 text-center text-sm text-muted-foreground font-mono">{item.specifications?.[key] || '—'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}