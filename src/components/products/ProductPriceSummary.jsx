import React from 'react';

export default function ProductPriceSummary({ product }) {
  return (
    <div className="space-y-4 pt-4 mt-4 border-t border-outback-charcoal/10">
      {product.short_description && (
        <p className="text-muted-foreground text-sm leading-relaxed">{product.short_description}</p>
      )}
    </div>
  );
}