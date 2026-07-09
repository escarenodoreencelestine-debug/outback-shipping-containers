import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Clock, ArrowLeft, User, Calendar, Tag } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import SEO, { SITE_URL } from '@/components/SEO';
import ReadingProgress from '@/components/blog/ReadingProgress';
import BlogTOC from '@/components/blog/BlogTOC';
import SocialShare from '@/components/blog/SocialShare';
import BlogContentRenderer, { slugify } from '@/components/blog/BlogContentRenderer';
import BlogContactCTA from '@/components/blog/BlogContactCTA';
import RelatedArticles from '@/components/blog/RelatedArticles';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export default function BlogPost() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [allPosts, setAllPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      base44.entities.BlogPost.get(id),
      base44.entities.BlogPost.filter({ status: 'published' }, '-created_date', 30),
    ])
      .then(([p, posts]) => { setPost(p); setAllPosts(posts || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const tocSections = useMemo(() => {
    if (!post?.content_blocks) return [];
    return post.content_blocks
      .filter(b => b.type === 'heading' && b.level === 2)
      .map(b => ({ id: b.id || slugify(b.text), text: b.text }));
  }, [post]);

  const seoData = useMemo(() => {
    if (!post) return {};
    const canonical = `/blog/${post.id}`;
    const keywords = [post.focus_keyword, ...(post.secondary_keywords || []), ...(post.tags || [])].filter(Boolean);

    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.seo_title || post.title,
      description: post.meta_description || post.excerpt,
      image: post.cover_image ? [post.cover_image] : undefined,
      author: { '@type': 'Organization', name: post.author || 'Outback Shipping Containers' },
      publisher: {
        '@type': 'Organization',
        name: 'Outback Shipping Containers LLC',
        logo: { '@type': 'ImageObject', url: 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9d50fcaa1_generated_image.png' },
      },
      datePublished: post.created_date,
      dateModified: post.updated_date || post.created_date,
      mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}${canonical}` },
      keywords: keywords.join(', '),
    };

    const faqData = post.faq_items && post.faq_items.length > 0 ? {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: post.faq_items.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    } : null;

    const breadcrumbData = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
        { '@type': 'ListItem', position: 3, name: post.title, item: `${SITE_URL}${canonical}` },
      ],
    };

    return {
      title: post.seo_title ? `${post.seo_title} | Outback Shipping Containers` : post.title,
      description: post.meta_description || post.excerpt || '',
      canonical,
      image: post.cover_image,
      type: 'article',
      keywords,
      articleData: articleSchema,
      faqData,
      breadcrumbData,
    };
  }, [post]);

  if (loading) {
    return (
      <div className="min-h-screen bg-outback-concrete flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-outback-charcoal/20 border-t-outback-red rounded-full animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-outback-concrete flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-heading font-black text-2xl uppercase mb-2">Post Not Found</h2>
          <Link to="/blog" className="text-outback-red font-medium hover:underline">Back to Blog</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-outback-concrete min-h-screen">
      <SEO {...seoData} />
      <ReadingProgress />

      {/* Breadcrumb */}
      <div className="bg-white border-b-2 border-outback-charcoal/10">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground overflow-hidden">
            <Link to="/" className="hover:text-outback-red transition-colors shrink-0">Home</Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <Link to="/blog" className="hover:text-outback-red transition-colors shrink-0">Blog</Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <span className="text-outback-charcoal font-medium truncate">{post.title}</span>
          </div>
        </div>
      </div>

      {/* Hero + Meta */}
      <div className="max-w-4xl mx-auto px-4 pt-8 md:pt-12">
        <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-outback-red mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Link>

        {post.cover_image && (
          <div className="aspect-[16/9] overflow-hidden mb-8 border-2 border-outback-charcoal/10">
            <img src={post.cover_image} alt={post.focus_keyword ? `${post.title} — ${post.focus_keyword}` : post.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4 flex-wrap">
          {post.category && (
            <span className="bg-outback-red text-white font-heading font-bold uppercase tracking-wider px-3 py-1">{post.category}</span>
          )}
          {post.read_time && (
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.read_time} min read</span>
          )}
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {new Date(post.created_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          <span className="flex items-center gap-1">
            <User className="w-3.5 h-3.5" />{post.author || 'Outback Shipping Containers'}
          </span>
        </div>

        <h1 className="font-heading font-black text-3xl md:text-5xl text-outback-charcoal leading-tight mb-4">{post.title}</h1>

        {post.excerpt && (
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-6">{post.excerpt}</p>
        )}

        <div className="flex items-center justify-between gap-4 flex-wrap pb-6 mb-8 border-b-2 border-outback-charcoal/10">
          <SocialShare title={post.title} />
          {post.focus_keyword && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Tag className="w-3.5 h-3.5 text-outback-red" />
              <span className="font-mono uppercase tracking-wider">{post.focus_keyword}</span>
            </div>
          )}
        </div>
      </div>

      {/* Article + TOC */}
      <div className="max-w-6xl mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-3 order-2 lg:order-1">
            <BlogTOC sections={tocSections} />
          </aside>

          <div className="lg:col-span-9 order-1 lg:order-2">
            <article className="bg-white border-2 border-outback-charcoal/10 p-6 md:p-10">
              {post.content_blocks && post.content_blocks.length > 0 ? (
                <BlogContentRenderer blocks={post.content_blocks} />
              ) : (
                <div className="prose prose-sm max-w-none text-muted-foreground">
                  <ReactMarkdown>{post.content}</ReactMarkdown>
                </div>
              )}
            </article>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {post.tags.map(tag => (
                  <span key={tag} className="text-xs font-mono text-muted-foreground bg-white border border-outback-charcoal/10 px-3 py-1.5">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* FAQ Section */}
            {post.faq_items && post.faq_items.length > 0 && (
              <div className="mt-8 bg-white border-2 border-outback-charcoal/10 p-6 md:p-8">
                <h2 className="font-heading font-black text-xl uppercase text-outback-charcoal mb-6 pb-3 border-b-2 border-outback-red/20">
                  Frequently Asked Questions
                </h2>
                <Accordion type="single" collapsible className="space-y-3">
                  {post.faq_items.map((faq, i) => (
                    <AccordionItem key={i} value={`faq-${i}`} className="border-b-0 bg-outback-concrete border border-outback-charcoal/10 px-5">
                      <AccordionTrigger className="hover:no-underline text-left font-heading font-bold text-sm text-outback-charcoal py-4">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}

            {/* Contact CTA */}
            <div className="mt-8">
              <BlogContactCTA />
            </div>
          </div>
        </div>
      </div>

      {/* Related Articles */}
      <RelatedArticles currentPost={post} allPosts={allPosts} />
    </div>
  );
}