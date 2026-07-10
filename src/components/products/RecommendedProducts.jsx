import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ProductCard from '@/components/products/ProductCard';
import { useRecentlyViewed } from '@/lib/cartStore';

export default function RecommendedProducts({ product, related, similar, frequentlyBought }) {
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const { items: viewed } = useRecentlyViewed();

  useEffect(() => {
    // Re-fetch fresh product data by ID so stale localStorage snapshots
    // (e.g. old fake ratings) don't show up in the Recently Viewed section.
    const ids = viewed.filter(p => p.id && p.id !== product.id).map(p => p.id).slice(0, 4);
    if (ids.length === 0) { setRecentlyViewed([]); return; }
    base44.entities.Product.filter({ id: { $in: ids } }, '-created_date', 4)
      .then(fresh => {
        // Preserve the user's browsing order from localStorage
        const ordered = ids.map(id => fresh.find(p => p.id === id)).filter(Boolean);
        setRecentlyViewed(ordered);
      })
      .catch(() => setRecentlyViewed(viewed.filter(p => p.id !== product.id).slice(0, 4)));
  }, [viewed, product.id]);

  const sections = [
    { title: 'Related Products', items: related, empty: 'No related products available.' },
    { title: 'Similar Containers', items: similar, empty: 'No similar containers found.' },
    { title: 'Frequently Bought Together', items: frequentlyBought, empty: 'No bundle suggestions available.' },
    { title: 'Recently Viewed', items: recentlyViewed, empty: 'No recently viewed products yet.' },
  ].filter(s => s.items && s.items.length > 0);

  if (sections.length === 0) return null;

  return (
    <div className="space-y-10">
      {sections.map((section) => (
        <div key={section.title}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-black text-xl md:text-2xl uppercase text-outback-charcoal">{section.title}</h2>
            <Link to="/shop" className="text-xs font-heading font-bold uppercase tracking-wider text-outback-red hover:underline">View All →</Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {section.items.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}