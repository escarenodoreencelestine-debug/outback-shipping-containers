import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import ProductCard from '@/components/products/ProductCard';
import { selectFeaturedProducts, selectBestSellers, selectNewArrivals } from '@/utils/merchandising';

const TABS = [
  { key: 'featured', label: 'Featured' },
  { key: 'best_seller', label: 'Best Sellers' },
  { key: 'new_arrival', label: 'New Arrivals' },
];

export default function FeaturedProducts() {
  const [activeTab, setActiveTab] = useState('featured');
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all active products once — selection happens client-side
  useEffect(() => {
    base44.entities.Product.filter({ status: 'active' }, '-created_date', 300)
      .then(setAllProducts)
      .catch(() => setAllProducts([]))
      .finally(() => setLoading(false));
  }, []);

  // Intelligently select products for the active tab.
  // Manual admin flags take priority; daily rotation ensures variety.
  const products = useMemo(() => {
    if (!allProducts.length) return [];
    switch (activeTab) {
      case 'best_seller': return selectBestSellers(allProducts, 8);
      case 'new_arrival': return selectNewArrivals(allProducts, 8);
      default: return selectFeaturedProducts(allProducts, 8);
    }
  }, [allProducts, activeTab]);

  return (
    <section className="py-16 md:py-24 bg-white border-t-2 border-outback-charcoal/10">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          className="flex flex-col md:flex-row md:items-end md:justify-between mb-10"
        >
          <div>
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Featured Selection</span>
            <h2 className="font-heading font-black text-3xl md:text-5xl uppercase text-outback-charcoal mt-3">Featured Containers</h2>
          </div>
          <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-heading font-bold uppercase text-outback-red hover:text-red-700 mt-4 md:mt-0 transition-colors">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 overflow-x-auto pb-2">
          {TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-2.5 text-sm font-heading font-bold uppercase tracking-wider rounded-none whitespace-nowrap transition-colors ${
                activeTab === tab.key
                  ? 'bg-outback-charcoal text-white'
                  : 'bg-outback-concrete text-outback-charcoal hover:bg-outback-charcoal/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-outback-concrete rounded-none h-96 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-lg">No products found in this category yet.</p>
            <Link to="/shop" className="text-outback-red font-medium mt-2 inline-block">Browse all containers →</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}