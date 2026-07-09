import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RevealSection from '@/components/RevealSection';
import { ArrowRight, Clock, Tag, Package } from 'lucide-react';

function formatReadTime(minutes) {
  if (!minutes) return '5 min read';
  return `${minutes} min read`;
}

export default function RelatedContent() {
  const [posts, setPosts] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.BlogPost.filter({ status: 'published' }, '-created_date', 3).catch(() => []),
      base44.entities.Product.filter({ status: 'active', featured: true }, '-created_date', 3).catch(() => []),
    ]).then(([blogPosts, featuredProducts]) => {
      setPosts(blogPosts || []);
      setProducts(featuredProducts || []);
      setLoading(false);
    });
  }, []);

  return (
    <section className="bg-white border-t-2 border-outback-charcoal/10">
      <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
        {/* Related Blog Posts */}
        <RevealSection className="mb-12">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Keep Learning</span>
              <h2 className="font-heading font-black text-2xl md:text-3xl uppercase text-outback-charcoal mt-2">Related Articles from Our Blog</h2>
            </div>
            <Link to="/blog" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-heading font-bold uppercase tracking-wider text-outback-red hover:gap-2.5 transition-all whitespace-nowrap">
              All Articles <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[0, 1, 2].map(i => (
                <div key={i} className="bg-outback-concrete h-64 animate-pulse" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-outback-concrete p-8 text-center">
              <p className="text-muted-foreground text-sm">New articles coming soon. <Link to="/blog" className="text-outback-red font-medium hover:underline">Visit our blog</Link> to see what's available.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {posts.map((post, i) => (
                <RevealSection key={post.id} delay={Math.min(i * 0.1, 0.3)}>
                  <Link to={`/blog/${post.id}`} className="block bg-outback-concrete h-full hover-lift group">
                    {post.cover_image && (
                      <div className="aspect-[16/10] overflow-hidden bg-outback-charcoal/10">
                        <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                      </div>
                    )}
                    <div className="p-5">
                      {post.category && (
                        <span className="font-mono text-[10px] text-outback-red font-semibold uppercase tracking-wider">{post.category}</span>
                      )}
                      <h3 className="font-heading font-bold text-sm text-outback-charcoal mt-1.5 mb-2 line-clamp-2 leading-tight">{post.title}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3">{post.excerpt}</p>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-mono">
                        {post.read_time && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatReadTime(post.read_time)}</span>}
                        {post.tags?.[0] && <span className="flex items-center gap-1"><Tag className="w-3 h-3" /> {post.tags[0]}</span>}
                      </div>
                    </div>
                  </Link>
                </RevealSection>
              ))}
            </div>
          )}
        </RevealSection>

        {/* Recommended Products */}
        <RevealSection delay={0.1}>
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Top Picks</span>
              <h2 className="font-heading font-black text-2xl md:text-3xl uppercase text-outback-charcoal mt-2">Recommended Containers</h2>
            </div>
            <Link to="/shop" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-heading font-bold uppercase tracking-wider text-outback-red hover:gap-2.5 transition-all whitespace-nowrap">
              Shop All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[0, 1, 2].map(i => (
                <div key={i} className="bg-outback-concrete h-64 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-outback-concrete p-8 text-center">
              <p className="text-muted-foreground text-sm">Browse our full inventory for the right container. <Link to="/shop" className="text-outback-red font-medium hover:underline">Shop now</Link>.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {products.map((product, i) => (
                <RevealSection key={product.id} delay={Math.min(i * 0.1, 0.3)}>
                  <Link to={`/product/${product.id}`} className="block bg-outback-concrete h-full hover-lift group">
                    {product.images?.[0] && (
                      <div className="aspect-[16/10] overflow-hidden bg-outback-charcoal/10">
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-1.5">
                        {product.size && <span className="font-mono text-[10px] bg-outback-charcoal text-white px-2 py-0.5 uppercase">{product.size}</span>}
                        {product.condition && <span className="font-mono text-[10px] text-muted-foreground uppercase">{product.condition}</span>}
                      </div>
                      <h3 className="font-heading font-bold text-sm text-outback-charcoal mb-2 line-clamp-1">{product.name}</h3>
                      <div className="flex items-center justify-between">
                        <span className="font-heading font-black text-lg text-outback-red">
                          ${product.sale_price || product.price?.toLocaleString()}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-heading font-bold uppercase tracking-wider text-outback-charcoal group-hover:text-outback-red transition-colors">
                          View <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </RevealSection>
              ))}
            </div>
          )}
        </RevealSection>

        {/* Mobile links */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-10 sm:hidden">
          <Link to="/blog" className="inline-flex items-center gap-2 h-11 px-6 bg-outback-charcoal text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors">
            All Articles <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/shop" className="inline-flex items-center gap-2 h-11 px-6 bg-outback-red text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors">
            <Package className="w-4 h-4" /> Shop All
          </Link>
        </div>
      </div>
    </section>
  );
}