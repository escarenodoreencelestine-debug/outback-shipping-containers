import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, GitCompare, ShoppingCart } from 'lucide-react';
import { useCart, useWishlist, useCompare } from '@/lib/cartStore';
import { getCardBadges, BADGE_STYLES } from '@/utils/productBadges';
import { motion } from 'framer-motion';
import StarDisplay from '@/components/products/StarDisplay';

export default function ProductCard({ product, index = 0 }) {
  const { addItem } = useCart();
  const { toggleItem: toggleWishlist, isInWishlist } = useWishlist();
  const { toggleItem: toggleCompare, isInCompare } = useCompare();

  const wishlisted = isInWishlist(product.id);
  const compared = isInCompare(product.id);
  const inStock = product.stock_quantity > 0;
  const { topBadges, bottomBadge } = getCardBadges(product);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.4 }}
      className="group bg-white rounded-none border border-gray-200 hover:border-outback-charcoal/30 hover-lift overflow-hidden flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-outback-concrete">
        {/* Badges top-left */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start max-w-[70%]">
          {topBadges.map((badge, i) => (
            <span key={i} className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-none ${BADGE_STYLES[badge.style]}`}>
              {badge.label}
            </span>
          ))}
        </div>
        {/* Action buttons top-right */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
          <button
            onClick={(e) => { e.preventDefault(); toggleWishlist(product); }}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${wishlisted ? 'bg-outback-red text-white' : 'bg-white/80 backdrop-blur-sm text-outback-charcoal hover:bg-outback-red hover:text-white'}`}
          >
            <Heart className="w-3.5 h-3.5" fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={(e) => { e.preventDefault(); toggleCompare(product); }}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${compared ? 'bg-outback-red text-white' : 'bg-white/80 backdrop-blur-sm text-outback-charcoal hover:bg-outback-red hover:text-white'}`}
          >
            <GitCompare className="w-3.5 h-3.5" />
          </button>
        </div>
        {/* Stock badge bottom-left */}
        {bottomBadge && (
          <span className={`absolute bottom-3 left-3 z-10 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-none ${BADGE_STYLES[bottomBadge.style]}`}>
            {bottomBadge.label}
          </span>
        )}
        <Link to={`/product/${product.id}`}>
          {product.images?.[0] ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <ShoppingCart className="w-12 h-12 opacity-20" />
            </div>
          )}
        </Link>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <Link to={`/product/${product.id}`}>
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">{product.category}</div>
          <h3 className="font-heading font-bold text-outback-charcoal text-sm leading-tight mb-2 group-hover:text-outback-red transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        {/* Rating — only shown when there are actual reviews */}
        {(product.review_count || 0) > 0 ? (
          <div className="flex items-center gap-1.5 mb-3">
            <StarDisplay rating={product.rating || 0} size="w-3.5 h-3.5" />
            <span className="text-xs font-semibold text-outback-charcoal">{(product.rating || 0).toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({product.review_count || 0})</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 mb-3">
            <StarDisplay rating={0} size="w-3.5 h-3.5" />
            <span className="text-xs text-muted-foreground">No reviews</span>
          </div>
        )}
        {/* Price */}
        <div className="flex items-baseline gap-2 mb-3">
          <span className="font-heading font-bold text-xl text-outback-charcoal">${(product.sale_price || product.price)?.toLocaleString()}</span>
          {product.sale_price && product.sale_price < product.price && (
            <span className="text-sm text-muted-foreground line-through">${product.price?.toLocaleString()}</span>
          )}
        </div>
        {/* Buttons */}
        <div className="flex gap-2 mt-auto">
          <button
            onClick={() => addItem(product)}
            disabled={!inStock}
            className="flex-1 h-10 bg-outback-charcoal hover:bg-outback-red disabled:opacity-40 disabled:cursor-not-allowed text-white font-heading font-bold uppercase text-xs tracking-wider rounded-none flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
          </button>
          <Link
            to={`/contact?subject=Quote for ${encodeURIComponent(product.name)}`}
            className="flex-1 h-10 border-2 border-outback-charcoal hover:bg-outback-charcoal hover:text-white text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider rounded-none flex items-center justify-center transition-colors"
          >
            Get Quote
          </Link>
        </div>
      </div>
    </motion.div>
  );
}