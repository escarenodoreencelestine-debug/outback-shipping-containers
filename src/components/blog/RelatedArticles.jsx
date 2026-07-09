import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import RevealSection from '@/components/RevealSection';

export default function RelatedArticles({ currentPost, allPosts = [] }) {
  if (!currentPost || allPosts.length === 0) return null;

  const currentTags = currentPost.tags || [];
  const scored = allPosts
    .filter(p => p.id !== currentPost.id && p.status === 'published')
    .map(p => {
      const sharedTags = (p.tags || []).filter(t => currentTags.includes(t)).length;
      const sameCategory = p.category === currentPost.category ? 2 : 0;
      return { ...p, score: sharedTags + sameCategory };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  if (scored.length === 0) return null;

  return (
    <section className="bg-outback-concrete py-12 md:py-16 border-t-2 border-outback-charcoal/10">
      <div className="max-w-4xl mx-auto px-4">
        <RevealSection className="text-center mb-10">
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Keep Reading</span>
          <h2 className="font-heading font-black text-2xl md:text-3xl uppercase text-outback-charcoal mt-2">You May Also Like</h2>
        </RevealSection>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {scored.map((post, i) => (
            <RevealSection key={post.id} delay={Math.min(i * 0.08, 0.24)}>
              <Link to={`/blog/${post.id}`} className="group block bg-white border-2 border-outback-charcoal/10 hover-lift overflow-hidden h-full">
                <div className="aspect-[16/10] overflow-hidden bg-outback-concrete">
                  {post.cover_image ? (
                    <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  ) : (
                    <div className="w-full h-full" />
                  )}
                </div>
                <div className="p-4">
                  {post.category && (
                    <span className="text-[10px] font-heading font-bold text-outback-red uppercase tracking-wider">{post.category}</span>
                  )}
                  <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mt-1.5 leading-tight group-hover:text-outback-red transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{post.excerpt}</p>
                  )}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-outback-charcoal/5">
                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      {post.read_time && <><Clock className="w-3 h-3" />{post.read_time} min</>}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-heading font-bold uppercase tracking-wider text-outback-red group-hover:gap-2 transition-all">
                      Read <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}