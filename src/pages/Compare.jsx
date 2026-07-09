import React from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, X, ArrowRight, ShoppingCart } from 'lucide-react';
import { useCompare, useCart } from '@/lib/cartStore';
import CompareDocs from '@/components/products/CompareDocs';

const SECTIONS = [
  {
    title: 'Overview',
    rows: [
      { label: 'Category', key: 'category' },
      { label: 'Condition', key: 'condition' },
      { label: 'Size', key: 'size' },
      { label: 'Container Type', key: 'container_type' },
      { label: 'Weight', key: 'weight' },
    ],
  },
  {
    title: 'Pricing & Availability',
    rows: [
      { label: 'Price', render: p => `$${((p.sale_price || p.price) || 0).toLocaleString()}` },
      { label: 'List Price', render: p => (p.sale_price ? `$${(p.price || 0).toLocaleString()}` : '—') },
      { label: 'Stock', render: p => (p.stock_quantity > 0 ? `${p.stock_quantity} in stock` : 'Sold out') },
      { label: 'Delivery', key: 'delivery_estimate' },
    ],
  },
  {
    title: 'Warranty & Trust',
    rows: [
      { label: 'Warranty', key: 'warranty' },
      { label: 'Rating', render: p => (p.rating ? `${Number(p.rating).toFixed(1)} / 5 (${p.review_count || 0})` : 'No reviews') },
    ],
  },
];

function SectionRow({ label, span }) {
  return (
    <tr>
      <td colSpan={span} className="bg-outback-charcoal px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="w-1 h-3.5 bg-outback-red" />
          <span className="font-heading font-bold text-[11px] uppercase tracking-wider text-white">{label}</span>
        </div>
      </td>
    </tr>
  );
}

export default function Compare() {
  const { items, toggleItem, clearCompare } = useCompare();
  const { addItem } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-outback-concrete flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-outback-charcoal mx-auto mb-5 flex items-center justify-center">
            <GitCompare className="w-8 h-8 text-outback-red" />
          </div>
          <h1 className="font-heading font-black text-2xl uppercase text-outback-charcoal mb-2">No Items to Compare</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Add containers from the shop to compare their specifications, pricing, warranty, and product documentation side-by-side on one screen.
          </p>
          <Link to="/shop" className="inline-flex items-center gap-2 h-12 px-8 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors press">
            Browse Containers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const specKeys = [...new Set(items.flatMap(p => Object.keys(p.specifications || {})))];
  const span = items.length + 1;

  return (
    <div className="bg-outback-concrete min-h-screen">
      {/* Header */}
      <div className="bg-outback-charcoal text-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <span className="w-9 h-9 bg-outback-red flex items-center justify-center">
              <GitCompare className="w-5 h-5" />
            </span>
            <h1 className="font-heading font-black text-2xl sm:text-3xl uppercase tracking-tight">Container Comparison</h1>
            <span className="ml-auto text-sm text-white/60">{items.length} selected</span>
          </div>
          <p className="text-sm text-white/70 max-w-2xl">
            Compare specifications, pricing, warranty, and product-specific documentation side-by-side to make an informed buying decision.
          </p>
          <div className="flex gap-3 mt-4 flex-wrap">
            <Link to="/shop" className="inline-flex items-center gap-2 h-10 px-5 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-xs tracking-wider transition-colors press">
              Add More <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button onClick={clearCompare} className="h-10 px-5 border-2 border-white/20 hover:border-white/50 text-white font-heading font-bold uppercase text-xs tracking-wider transition-colors">
              Clear All
            </button>
          </div>
        </div>
      </div>

      {/* Comparison table */}
      <div className="max-w-7xl mx-auto px-4 py-8 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr>
              <th className="w-44 p-3 align-top"></th>
              {items.map(item => (
                <th key={item.id} className="p-3 align-top w-64">
                  <div className="bg-white border-2 border-outback-charcoal/10 hover-lift relative">
                    <button
                      onClick={() => toggleItem(item)}
                      className="absolute top-2 right-2 w-6 h-6 bg-outback-concrete hover:bg-outback-red hover:text-white flex items-center justify-center transition-colors z-10 press"
                      aria-label="Remove from comparison"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    {item.images?.[0] && (
                      <div className="aspect-[4/3] bg-outback-concrete overflow-hidden">
                        <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-4">
                      <div className="text-[10px] font-heading font-bold uppercase tracking-wider text-outback-red mb-1">
                        {item.condition}
                      </div>
                      <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal leading-tight line-clamp-2 min-h-[2.5em]">
                        {item.name}
                      </h3>
                      <div className="font-heading font-black text-xl text-outback-charcoal mt-2">
                        ${((item.sale_price || item.price) || 0).toLocaleString()}
                      </div>
                      <button
                        onClick={() => addItem(item)}
                        className="w-full h-9 mt-3 bg-outback-charcoal hover:bg-outback-red text-white text-[10px] font-heading font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors press"
                      >
                        <ShoppingCart className="w-3 h-3" /> Add to Cart
                      </button>
                      <Link
                        to={`/product/${item.id}`}
                        className="block text-center text-[10px] font-heading font-bold uppercase tracking-wider text-outback-charcoal hover:text-outback-red mt-2 transition-colors"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SECTIONS.map(sec => (
              <React.Fragment key={sec.title}>
                <SectionRow label={sec.title} span={span} />
                {sec.rows.map(row => (
                  <tr key={row.label} className="border-t border-outback-charcoal/10">
                    <td className="p-4 font-heading font-bold text-[11px] uppercase tracking-wider text-outback-charcoal bg-white align-top">
                      {row.label}
                    </td>
                    {items.map(item => (
                      <td key={item.id} className="p-4 text-center text-sm text-muted-foreground font-technical align-top">
                        {row.render ? row.render(item) : (item[row.key] || '—')}
                      </td>
                    ))}
                  </tr>
                ))}
              </React.Fragment>
            ))}

            {specKeys.length > 0 && (
              <React.Fragment>
                <SectionRow label="Technical Specifications" span={span} />
                {specKeys.map(key => (
                  <tr key={key} className="border-t border-outback-charcoal/10">
                    <td className="p-4 font-heading font-bold text-[11px] uppercase tracking-wider text-outback-charcoal bg-white capitalize align-top">
                      {key.replace(/_/g, ' ')}
                    </td>
                    {items.map(item => (
                      <td key={item.id} className="p-4 text-center text-sm text-muted-foreground font-technical align-top">
                        {item.specifications?.[key] || '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </React.Fragment>
            )}

            <SectionRow label="Product Documentation" span={span} />
            <tr className="border-t border-outback-charcoal/10">
              <td className="p-4 font-heading font-bold text-[11px] uppercase tracking-wider text-outback-charcoal bg-white align-top">
                Downloads
              </td>
              {items.map(item => (
                <td key={item.id} className="p-4 align-top">
                  <CompareDocs product={item} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>

        <p className="text-center text-xs text-muted-foreground mt-8">
          All product documents (spec sheets, warranties, certifications, and inspection reports) are uniquely generated per container and signed by the Outback Certified Inspection Team.
        </p>
      </div>
    </div>
  );
}