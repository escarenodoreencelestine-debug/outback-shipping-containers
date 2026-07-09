import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ArrowRight, Clock, Phone, Mail, FileText } from 'lucide-react';
import RevealSection from '@/components/RevealSection';

export default function BlogSection() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.BlogPost.filter({ status: 'published' }, '-created_date', 3)
      .then(setPosts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="bg-outback-concrete py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <RevealSection className="text-center mb-12">
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Latest From Our Blog</span>
          <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3">
            Shipping Container Insights &amp; Trends
          </h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-sm md:text-base">
            Expert guides, industry trends, and creative ideas for shipping containers, container homes, and custom builds — updated daily with fresh, trending content.
          </p>
        </RevealSection>

        {/* Posts grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-outback-charcoal/20 border-t-outback-red rounded-full animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
            <p className="text-muted-foreground">Blog posts coming soon. Check back for fresh content!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.map((post, i) => (
              <RevealSection key={post.id} delay={Math.min(i * 0.1, 0.3)}>
                <Link to={`/blog/${post.id}`} className="group block bg-white border-2 border-outback-charcoal/10 hover-lift overflow-hidden h-full">
                  {/* Image */}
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
                  {/* Content */}
                  <div className="p-5">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                      {post.read_time && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{post.read_time} min</span>}
                      <span>{new Date(post.created_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <h3 className="font-heading font-bold text-base uppercase text-outback-charcoal leading-tight group-hover:text-outback-red transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed line-clamp-3">{post.excerpt}</p>
                    {/* Tags */}
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {post.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="text-[10px] font-mono text-muted-foreground bg-outback-concrete px-2 py-0.5">
                            #{tag}
                          </span>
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
        )}

        {/* View all + Contact */}
        <div className="mt-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <Link to="/blog" className="inline-flex items-center gap-2 h-12 px-8 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-sm tracking-wider rounded-lg transition-colors">
            View All Articles <ArrowRight className="w-4 h-4" />
          </Link>

          {/* Contact strip */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 bg-white border-2 border-outback-charcoal/10 px-6 py-4 rounded-lg">
            <span className="font-heading font-bold text-xs uppercase tracking-wider text-muted-foreground">Have Questions?</span>
            <a href="tel:+18001234567" className="flex items-center gap-2 text-sm font-medium text-outback-charcoal hover:text-outback-red transition-colors">
              <Phone className="w-4 h-4 text-outback-red" /> 1-800-123-4567
            </a>
            <a href="mailto:sales@outbackshippingcontainers.com" className="flex items-center gap-2 text-sm font-medium text-outback-charcoal hover:text-outback-red transition-colors">
              <Mail className="w-4 h-4 text-outback-red" /> Email Us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}