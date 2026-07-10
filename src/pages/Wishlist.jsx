import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useWishlist } from '@/lib/cartStore';
import ProductCard from '@/components/products/ProductCard';

export default function Wishlist() {
  const { items } = useWishlist();

  return (
    <div className="bg-outback-concrete min-h-screen">
      <div className="bg-white border-b-2 border-outback-charcoal/10">
        <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
          <h1 className="font-heading font-black text-3xl md:text-4xl uppercase text-outback-charcoal">Wishlist ({items.length})</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {items.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
            <h2 className="font-heading font-bold text-xl uppercase text-outback-charcoal mb-2">Your Wishlist is Empty</h2>
            <p className="text-muted-foreground mb-6">Save containers you love for later.</p>
            <Link to="/shop" className="inline-flex items-center gap-2 h-12 px-8 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider rounded-none transition-colors">
              Browse Containers <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}
          </div>
        )}
      </div>
    </div>
  );
}