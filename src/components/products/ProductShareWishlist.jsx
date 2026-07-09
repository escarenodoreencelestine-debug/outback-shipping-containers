import React from 'react';
import { Share2, Heart } from 'lucide-react';
import { useWishlist } from '@/lib/cartStore';

export default function ProductShareWishlist({ product }) {
  const { toggleItem: toggleWishlist, isInWishlist } = useWishlist();
  const wishlisted = isInWishlist(product.id);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: product.name, url }); } catch {}
    } else {
      navigator.clipboard?.writeText(url);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        onClick={handleShare}
        className="h-11 border-2 border-outback-charcoal/15 text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider rounded-none flex items-center justify-center gap-1.5 hover:border-outback-charcoal/40 hover:bg-outback-concrete transition-colors press"
      >
        <Share2 className="w-4 h-4 text-outback-red shrink-0" /> Share
      </button>
      <button
        onClick={() => toggleWishlist(product)}
        className={`h-11 border-2 font-heading font-bold uppercase text-[10px] tracking-wider rounded-none flex items-center justify-center gap-1.5 transition-colors press ${wishlisted ? 'border-outback-red text-outback-red bg-outback-red/5' : 'border-outback-charcoal/15 text-outback-charcoal hover:border-outback-charcoal/40 hover:bg-outback-concrete'}`}
      >
        <Heart className="w-4 h-4 text-outback-red shrink-0" fill={wishlisted ? 'currentColor' : 'none'} /> {wishlisted ? 'Wishlisted' : 'Wishlist'}
      </button>
    </div>
  );
}