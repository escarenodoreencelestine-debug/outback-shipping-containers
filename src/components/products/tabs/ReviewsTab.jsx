import React from 'react';
import ProductReviews from '@/components/products/ProductReviews';

export default function ReviewsTab({ product }) {
  return <ProductReviews productId={product.id} productName={product.name} />;
}