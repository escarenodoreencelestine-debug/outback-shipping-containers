import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Clock, ArrowRight, Search, FileText, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import SEO from '@/components/SEO';
import PageHero from '@/components/shared/PageHero';
import RevealSection from '@/components/RevealSection';

const HERO_BG = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/141271bf7_generated_39935489.png';

const CATEGORIES = ['All', 'Container Homes', 'Container Offices', 'Container Pools', 'Storage Solutions', 'Custom Builds', 'Industry News', 'Buying Guide', 'Delivery Guide', 'Maintenance', 'DIY & Ideas'];

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    base44.entities.BlogPost.filter({ status: 'published' }, '-created_date', 50)
      .then(setPosts)
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let result = posts;
    if (activeCategory !== 'All') {
      result = result.filter(p => p.category === activeCategory);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.title?.toLowerCase().includes(q) ||
        p.excerpt?.toLowerCase().includes(q) ||
        p.tags?.some(t => t.toLowerCase().includes(q))
      );
    }
    return result;
  }, [posts, activeCategory, searchQuery]);

  // Auto-rotate the featured article every 24 hours — cycles through all published posts by day
  const featuredPost = useMemo(() => {
    if (posts.length === 0) return undefined;
    const now = new Date();
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    return posts[dayOfYear % posts.length];
  }, [posts]);
  const regularPosts = filtered.filter(p => p.id !== featuredPost?.id);

  return (
    <div className="bg-outback-concrete">
      <SEO
        title="Shipping Container Blog | Guides, Tips & Industry News | Outback"
        description="Expert guides on shipping containers, container homes, offices, pools, modifications, delivery, and more. Fresh SEO-optimized content published daily by Outback Shipping Containers."
        canonical="/blog"
        image={HERO_BG}
        type="website"
        keywords={['shipping container blog', 'container home guides', 'container modification tips', 'container delivery guide', 'container buying guide']}
      />

      <PageHero
        badge="Industry Insights & Guides"
        title="Shipping Container Blog"
        subtitle="Expert guides, buying tips, project inspiration, and industry trends for shipping containers, container homes, offices, pools, and custom builds — fresh content published daily."
        bgImage={HERO_BG}
      />

      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        {/* Featured Post */}
        {!loading && featuredPost && activeCategory === 'All' && !searchQuery && (
          <RevealSection className="mb-12">
            <Link to={`/blog/${featuredPost.id}`} className="group block bg-white border-2 border-outback-charcoal/10 hover-lift overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="aspect-[16/10] md:aspect-auto overflow-hidden bg-outback-concrete">
                  {featuredPost.cover_image && (
                    <img src={featuredPost.cover_image} alt={featuredPost.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                  )}
                </div>
                <div className="p-6 md:p-8 flex flex-col justify-center">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                    <span className="bg-outback-red text-white font-heading font-bold uppercase tracking-wider px-3 py-1">Featured</span>
                    {featuredPost.category && <span className="font-heading font-bold text-outback-red uppercase tracking-wider">{featuredPost.category}</span>}
                  </div>
                  <h2 className="font-heading font-black text-xl md:text-2xl uppercase text-outback-charcoal leading-tight mb-3 group-hover:text-outback-red transition-colors">
                    {featuredPost.title}
                  </h2>
                  {featuredPost.excerpt && <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-3">{featuredPost.excerpt}</p>}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                    {featuredPost.read_time && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{featuredPost.read_time} min read</span>}
                    <span>{new Date(featuredPost.created_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                  <span className="inline-flex items-center gap-2 text-sm font-heading font-bold uppercase tracking-wider text-outback-red group-hover:gap-3 transition-all">
                    Read Article <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </Link>
          </RevealSection>
        )}

        {/* Search + Categories */}
        <div className="mb-10 space-y-4">
          <RevealSection className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="w-full h-12 pl-11 pr-4 bg-white border-2 border-outback-charcoal/10 rounded-none text-sm focus:border-outback-red outline-none transition-colors"
            />
          </RevealSection>

          <RevealSection delay={0.1}>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 text-xs font-heading font-bold uppercase tracking-wider transition-colors border-2 ${
                    activeCategory === cat
                      ? 'bg-outback-red text-white border-outback-red'
                      : 'bg-white text-outback-charcoal border-outback-charcoal/10 hover:border-outback-red'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </RevealSection>
        </div>

        {/* Posts Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <div key={i} className="bg-white border-2 border-outback-charcoal/10 h-80 animate-pulse" />)}
          </div>
        ) : regularPosts.length === 0 && !featuredPost ? (
          <div className="text-center py-16">
            <FileText className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
            <h2 className="font-heading font-bold text-xl text-outback-charcoal uppercase mb-2">
              {posts.length === 0 ? 'No Blog Posts Yet' : 'No Results Found'}
            </h2>
            <p className="text-muted-foreground">
              {posts.length === 0 ? 'Check back soon for industry insights and container guides.' : 'Try a different search term or category.'}
            </p>
          </div>
        ) : (
          <>
            {regularPosts.length === 0 && (searchQuery || activeCategory !== 'All') && (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-sm">No posts match your filters. Try clearing your search.</p>
                <button onClick={() => { setSearchQuery(''); setActiveCategory('All'); }} className="mt-3 text-sm font-heading font-bold uppercase text-outback-red hover:underline">
                  Clear Filters
                </button>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {regularPosts.map((post, i) => (
                <RevealSection key={post.id} delay={Math.min(i * 0.06, 0.3)}>
                  <Link to={`/blog/${post.id}`} className="group block bg-white border-2 border-outback-charcoal/10 hover-lift overflow-hidden h-full">
                    <div className="aspect-[16/10] relative overflow-hidden bg-outback-concrete">
                      {post.cover_image ? (
                        <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FileText className="w-10 h-10 text-muted-foreground/20" />
                        </div>
                      )}
                      {post.category && (
                        <span className="absolute top-3 left-3 bg-outback-red text-white text-[10px] font-heading font-bold uppercase tracking-wider px-2.5 py-1">
                          {post.category}
                        </span>
                      )}
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                        {post.read_time && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{post.read_time} min</span>}
                        <span>{new Date(post.created_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      </div>
                      <h3 className="font-heading font-bold text-base uppercase text-outback-charcoal leading-tight group-hover:text-outback-red transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      {post.excerpt && <p className="text-sm text-muted-foreground mt-2 leading-relaxed line-clamp-2">{post.excerpt}</p>}
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {post.tags.slice(0, 3).map(tag => (
                            <span key={tag} className="text-[10px] font-mono text-muted-foreground bg-outback-concrete px-2 py-0.5">#{tag}</span>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 mt-4 text-xs font-heading font-bold uppercase tracking-wider text-outback-red group-hover:gap-2.5 transition-all">
                        Read More <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </Link>
                </RevealSection>
              ))}
            </div>
          </>
        )}

        {/* Breadcrumb / Home link */}
        {!loading && posts.length > 0 && (
          <div className="mt-12 text-center">
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Link to="/" className="hover:text-outback-red transition-colors">Home</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-outback-charcoal font-medium">Blog</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}