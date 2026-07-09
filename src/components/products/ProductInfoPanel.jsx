import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Minus, Plus, Zap, FileText, Wrench } from 'lucide-react';
import { useCart } from '@/lib/cartStore';

export default function ProductInfoPanel({ product }) {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const inStock = product.stock_quantity > 0;

  return (
    <div className="bg-white border-2 border-outback-charcoal/10 p-5 md:p-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center border-2 border-outback-charcoal/15 rounded-none">
          <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-12 flex items-center justify-center hover:bg-outback-concrete transition-colors" aria-label="Decrease quantity">
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-12 text-center font-mono font-bold">{qty}</span>
          <button onClick={() => setQty(qty + 1)} className="w-10 h-12 flex items-center justify-center hover:bg-outback-concrete transition-colors" aria-label="Increase quantity">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <button
          onClick={() => addItem(product, qty)}
          disabled={!inStock}
          className="flex-1 h-12 bg-outback-red hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-heading font-bold uppercase text-sm tracking-wider rounded-none flex items-center justify-center gap-2 transition-colors shine"
        >
          <ShoppingCart className="w-4 h-4" /> Add to Cart
        </button>
      </div>

      <button
        onClick={() => { addItem(product, qty); navigate('/checkout'); }}
        disabled={!inStock}
        className="w-full h-12 mt-2 bg-outback-charcoal hover:bg-black disabled:opacity-40 disabled:cursor-not-allowed text-white font-heading font-bold uppercase text-sm tracking-wider rounded-none flex items-center justify-center gap-2 transition-colors"
      >
        <Zap className="w-4 h-4 text-[#FFD500]" /> Buy Now
      </button>

      <a
        href={`/contact?subject=Quote for ${encodeURIComponent(product.name)}`}
        className="w-full h-11 mt-2 border-2 border-outback-charcoal text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider rounded-none flex items-center justify-center gap-2 hover:bg-outback-charcoal hover:text-white transition-colors"
      >
        <FileText className="w-4 h-4" /> Request a Quote
      </a>

      <a href="/customization" className="mt-3 flex items-center gap-2 text-xs text-muted-foreground hover:text-outback-red transition-colors">
        <Wrench className="w-3.5 h-3.5" /> Need custom modifications? Explore options →
      </a>
    </div>
  );
}