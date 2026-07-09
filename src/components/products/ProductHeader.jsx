import React from 'react';
import { Star, Box, Barcode, CheckCircle2 } from 'lucide-react';
import { BADGE_STYLES } from '@/utils/productBadges';

export default function ProductHeader({ product, badges }) {
  const inStock = product.stock_quantity > 0;
  const containerId = product.container_id || (product.id ? product.id.slice(-8).toUpperCase() : 'N/A');
  const price = product.sale_price || product.price || 0;

  return (
    <div>
      <div className="flex items-center gap-2 flex-wrap mb-2">
        <span className="text-xs font-medium text-outback-red uppercase tracking-wider">{product.category}</span>
        {product.condition && (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-outback-charcoal text-white px-2 py-0.5">{product.condition}</span>
        )}
      </div>

      <h1 className="font-heading font-black text-2xl md:text-3xl uppercase text-outback-charcoal leading-tight">{product.name}</h1>

      {/* Price — directly under the product name */}
      <div className="flex items-baseline gap-3 mt-3">
        <span className="font-heading font-black text-3xl md:text-4xl text-outback-red">${price.toLocaleString()}</span>
        {product.sale_price && product.sale_price < product.price && (
          <span className="text-lg text-muted-foreground line-through">${product.price?.toLocaleString()}</span>
        )}
      </div>

      {badges?.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap mt-3">
          {badges.slice(0, 6).map((b, i) => (
            <span key={i} className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-none ${BADGE_STYLES[b.style]}`}>{b.label}</span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 mt-3 flex-wrap">
        {product.rating > 0 ? (
          <div className="flex items-center gap-2">
            <div className="flex">{[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-4 h-4 ${i < Math.round(product.rating) ? 'text-[#FFD500] fill-[#FFD500]' : 'text-gray-200 fill-gray-200'}`} />
            ))}</div>
            <span className="text-sm text-muted-foreground">{product.rating.toFixed(1)} ({product.review_count || 0} reviews)</span>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">No Reviews Yet</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Box className="w-3.5 h-3.5 text-outback-red" />
          <span>Container ID: <span className="font-mono font-bold text-outback-charcoal">{containerId}</span></span>
        </div>
        {product.sku && (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Barcode className="w-3.5 h-3.5 text-outback-red" />
            <span>SKU: <span className="font-mono font-bold text-outback-charcoal">{product.sku}</span></span>
          </div>
        )}
        <div className="flex items-center gap-1.5 col-span-2">
          <CheckCircle2 className={`w-3.5 h-3.5 ${inStock ? 'text-green-600' : 'text-outback-red'}`} />
          <span className={`font-bold ${inStock ? 'text-green-600' : 'text-outback-red'}`}>{inStock ? 'In Stock · Ready to be shipped' : 'Out of Stock'}</span>
        </div>
      </div>
    </div>
  );
}