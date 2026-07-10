import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { getCategoryStats } from '@/utils/merchandising';

export default function CategoriesSection({ categoryImages }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Product.filter({ status: 'active' }, '-created_date', 300)
      .then(products => setCategories(getCategoryStats(products)))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  // Hide empty categories — only show those with active products
  const visible = categories.filter(c => !c.hidden && c.count > 0);

  return (
    <section className="py-16 md:py-24 bg-white border-t-2 border-outback-charcoal/10">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-80px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="text-center mb-10 md:mb-14"
        >
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Browse by Type</span>
          <h2 className="font-heading font-black text-3xl md:text-5xl uppercase text-outback-charcoal mt-3">Container Categories</h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-sm md:text-base">From standard storage to custom luxury homes, find the perfect container for your project.</p>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-[4/3] bg-outback-concrete animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
            {visible.map((cat, i) => {
              // Unique generated category cover takes priority; product image is fallback
              const image = categoryImages?.[cat.slug] || cat.representativeImage;
              return (
                <motion.div
                  key={cat.slug}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, margin: '-50px' }}
                  transition={{ duration: 0.6, delay: Math.min(i * 0.08, 0.4), ease: 'easeOut' }}
                >
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    className="group block relative aspect-[4/3] rounded-none overflow-hidden bg-outback-charcoal hover-lift"
                  >
                    {image ? (
                      <img src={image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-outback-charcoal to-outback-charcoal/80">
                        <span className="font-heading font-black text-white/10 text-3xl uppercase">{cat.name.split(' ')[0]}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent group-hover:from-black/90 transition-all duration-300" />
                    <div className="absolute left-0 bottom-0 w-1 h-0 group-hover:h-full bg-outback-red transition-all duration-500" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5">
                      <h3 className="font-heading font-bold text-sm md:text-base uppercase text-white tracking-wide">{cat.name}</h3>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="inline-block bg-outback-red text-white text-[10px] font-bold px-2 py-0.5 rounded-none uppercase tracking-wide">{cat.count} Products</span>
                        <ArrowRight className="w-4 h-4 text-white/60 group-hover:text-outback-red group-hover:translate-x-1 transition-all duration-300" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-60px' }}
          transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
          className="text-center mt-10"
        >
          <Link to="/shop" className="shine press inline-flex items-center gap-2 h-14 px-10 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-sm tracking-wider rounded-none transition-colors">
            Shop All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}