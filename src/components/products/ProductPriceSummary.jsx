import React from 'react';
import { isContainerHome } from '@/utils/productIntelligence';

export default function ProductPriceSummary({ product }) {
  const price = product.sale_price || product.price || 0;
  const homeFinancing = isContainerHome(product);

  return (
    <div className="space-y-4 pt-4 mt-4 border-t border-outback-charcoal/10">
      {homeFinancing && (
        <div className="bg-outback-concrete border-l-4 border-[#FFD500] p-3">
          <p className="text-xs text-muted-foreground">Financing available from</p>
          <p className="font-heading font-black text-lg text-outback-charcoal">
            ${Math.round(price / 60).toLocaleString()}/mo <span className="text-xs font-normal text-muted-foreground">· 60 months</span>
          </p>
        </div>
      )}

      {product.short_description && (
        <p className="text-muted-foreground text-sm leading-relaxed">{product.short_description}</p>
      )}
    </div>
  );
}