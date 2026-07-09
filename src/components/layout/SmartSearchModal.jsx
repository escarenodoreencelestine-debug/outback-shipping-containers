import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight, Package, FileText, HelpCircle, FileBox, Layers, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const STATIC_PAGES = [
  { title: 'Home', path: '/', type: 'Page', desc: 'Homepage with featured containers and offers' },
  { title: 'Shop Containers', path: '/shop', type: 'Page', desc: 'Browse all shipping containers, offices, homes, and pools' },
  { title: 'About Us', path: '/about', type: 'Page', desc: 'Learn about Outback Shipping Containers' },
  { title: 'Financing', path: '/financing', type: 'Page', desc: 'Container home financing options and plans' },
  { title: "Buyer's Guide", path: '/faq', type: 'Page', desc: 'Complete guide to buying shipping containers' },
  { title: 'Blog', path: '/blog', type: 'Page', desc: 'Container guides, tips, and industry news' },
  { title: 'FAQ', path: '/faq', type: 'Page', desc: 'Frequently asked questions about containers' },
  { title: 'Contact Us', path: '/contact', type: 'Page', desc: 'Get a quote or contact our team' },
  { title: 'Container Customization', path: '/customization', type: 'Page', desc: 'Custom container modifications and conversions' },
  { title: 'Delivery Information', path: '/delivery', type: 'Page', desc: 'Nationwide delivery options and site preparation' },
  { title: 'Reviews', path: '/reviews', type: 'Page', desc: 'Customer reviews and testimonials' },
  { title: 'Container Homes', path: '/shop?category=container-homes', type: 'Category', desc: 'Container homes for residential living' },
  { title: 'Container Offices', path: '/shop?category=container-offices', type: 'Category', desc: 'Mobile and modular container offices' },
  { title: 'Container Pools', path: '/shop?category=container-pools', type: 'Category', desc: 'Shipping container swimming pools' },
  { title: '20ft Containers', path: '/shop?category=20ft-containers', type: 'Category', desc: '20ft standard and high cube containers' },
  { title: '40ft Containers', path: '/shop?category=40ft-containers', type: 'Category', desc: '40ft standard and high cube containers' },
  { title: 'Refrigerated Containers', path: '/shop?category=reefer', type: 'Category', desc: 'Reefer containers for cold storage' },
  { title: 'Open Side Containers', path: '/shop?category=open-side', type: 'Category', desc: 'Open side containers for easy loading' },
  { title: 'High Cube Containers', path: '/shop?category=high-cube', type: 'Category', desc: 'Extra-tall high cube containers' },
];

const TYPE_META = {
  Product: { icon: Package, color: '#C1121F' },
  Category: { icon: Layers, color: '#0f766e' },
  Blog: { icon: FileText, color: '#6d28d9' },
  FAQ: { icon: HelpCircle, color: '#c2410c' },
  Page: { icon: FileBox, color: '#151515' },
};

export default function SmartSearchModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Fetch data on open
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    Promise.all([
      base44.entities.Product.filter({ status: 'active' }, '-created_date', 50).catch(() => []),
      base44.entities.BlogPost.filter({ status: 'published' }, '-created_date', 20).catch(() => []),
      base44.entities.FAQ.list().catch(() => []),
    ]).then(([p, b, f]) => {
      setProducts(p || []);
      setBlogPosts(b || []);
      setFaqs(f || []);
      setLoading(false);
    });
  }, [open]);

  // Focus input + lock scroll on open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = '';
      setQuery('');
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  // Escape to close
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    if (open) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // Build search index and filter
  const results = useMemo(() => {
    const q = query.toLowerCase().trim();

    const allItems = [
      ...products.map(p => ({
        title: p.name,
        type: 'Product',
        desc: p.short_description || (p.description || '').slice(0, 80),
        path: `/product/${p.id}`,
        image: p.images?.[0],
        price: p.sale_price || p.price,
        searchText: `${p.name} ${p.short_description || ''} ${p.description || ''} ${p.category || ''} ${p.size || ''} ${p.condition || ''} ${p.container_type || ''}`.toLowerCase(),
      })),
      ...blogPosts.map(b => ({
        title: b.title,
        type: 'Blog',
        desc: b.excerpt || (b.content || '').slice(0, 80),
        path: `/blog/${b.id}`,
        searchText: `${b.title} ${b.excerpt || ''} ${b.content || ''} ${b.category || ''} ${(b.tags || []).join(' ')}`.toLowerCase(),
      })),
      ...faqs.map(f => ({
        title: f.question,
        type: 'FAQ',
        desc: (f.answer || '').slice(0, 80),
        path: '/faq',
        searchText: `${f.question} ${f.answer || ''} ${f.category || ''}`.toLowerCase(),
      })),
      ...STATIC_PAGES.map(p => ({
        ...p,
        searchText: `${p.title} ${p.desc}`.toLowerCase(),
      })),
    ];

    if (!q) return allItems.slice(0, 6);
    return allItems.filter(item => item.searchText.includes(q)).slice(0, 12);
  }, [query, products, blogPosts, faqs]);

  const handleResultClick = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-outback-charcoal/80 backdrop-blur-sm flex items-start justify-center pt-[8vh] md:pt-[12vh] px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="bg-white w-full max-w-2xl max-h-[75vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-5 py-4 border-b-2 border-outback-charcoal/10">
              <Search className="w-5 h-5 text-outback-charcoal/40 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search products, pages, blog, FAQ..."
                className="flex-1 text-base font-body outline-none placeholder:text-outback-charcoal/30 bg-transparent"
                maxLength={100}
              />
              <button onClick={onClose} className="p-1.5 hover:bg-outback-concrete transition-colors shrink-0" aria-label="Close search">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Results */}
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 text-outback-red animate-spin" />
                </div>
              ) : results.length > 0 ? (
                <div className="py-2">
                  {!query && (
                    <div className="px-5 py-2 text-[10px] font-mono uppercase tracking-widest text-outback-charcoal/40">Popular Results</div>
                  )}
                  {results.map((r, i) => {
                    const meta = TYPE_META[r.type] || TYPE_META.Page;
                    const Icon = meta.icon;
                    return (
                      <button
                        key={i}
                        onClick={() => handleResultClick(r.path)}
                        className="w-full flex items-center gap-4 px-5 py-3 hover:bg-outback-concrete transition-colors text-left group"
                      >
                        {r.image ? (
                          <img src={r.image} alt={r.title} className="w-12 h-12 object-cover shrink-0" loading="lazy" />
                        ) : (
                          <div className="w-12 h-12 bg-outback-concrete flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5" style={{ color: meta.color }} strokeWidth={1.5} />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span
                              className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5"
                              style={{ color: meta.color, backgroundColor: meta.color + '18' }}
                            >
                              {r.type}
                            </span>
                            {r.price != null && (
                              <span className="text-xs font-bold text-outback-red">${r.price.toLocaleString()}</span>
                            )}
                          </div>
                          <div className="font-heading font-bold text-sm text-outback-charcoal truncate">{r.title}</div>
                          {r.desc && <div className="text-xs text-muted-foreground truncate">{r.desc}</div>}
                        </div>
                        <ArrowRight className="w-4 h-4 text-outback-charcoal/20 group-hover:text-outback-red transition-colors shrink-0" />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 px-4">
                  <Search className="w-10 h-10 mx-auto mb-3 text-outback-charcoal/15" />
                  <p className="text-sm font-heading font-bold text-outback-charcoal">No results found</p>
                  <p className="text-xs text-muted-foreground mt-1">Try searching for "container", "delivery", or "financing"</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-outback-charcoal/10 bg-outback-concrete flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Search className="w-3 h-3" /> Search across products, pages, blog & FAQ
              </span>
              <span className="hidden sm:flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-white border border-outback-charcoal/10 text-[10px] font-mono">ESC</kbd> to close
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}