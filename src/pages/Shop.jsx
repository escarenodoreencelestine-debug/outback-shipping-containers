import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { SlidersHorizontal, X, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '@/components/products/ProductCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ShopFilterPanel, { FILTER_GROUPS, matchProduct, getAvailableFilterOptions } from '@/components/shop/ShopFilterPanel';
import { getProductKind } from '@/utils/productIntelligence';

// Deterministic daily seed — stable within the same calendar day, changes at midnight
function getDailySeed() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

function seededShuffle(arr, seed) {
  const result = [...arr];
  let s = seed;
  for (let i = result.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Interleave products by kind so the shop feels mixed and balanced.
// Featured / best-seller / new-arrival products get slight priority within
// their kind group, but the overall order remains varied.
function dailyShuffle(products) {
  const seed = getDailySeed();
  const groups = {};
  products.forEach(p => {
    const kind = getProductKind(p);
    if (!groups[kind]) groups[kind] = [];
    groups[kind].push(p);
  });
  Object.keys(groups).forEach((k, idx) => {
    const arr = groups[k];
    const priority = arr.filter(p => p.featured || p.best_seller || p.new_arrival);
    const regular = arr.filter(p => !p.featured && !p.best_seller && !p.new_arrival);
    groups[k] = [...seededShuffle(priority, seed + idx * 100), ...seededShuffle(regular, seed + idx * 100 + 50)];
  });
  const groupKeys = Object.keys(groups);
  const result = [];
  const maxLen = Math.max(...groupKeys.map(k => groups[k].length));
  for (let i = 0; i < maxLen; i++) {
    for (const k of groupKeys) {
      if (i < groups[k].length) result.push(groups[k][i]);
    }
  }
  return result;
}

export default function Shop() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [filters, setFilters] = useState({});
  const [sortBy, setSortBy] = useState('recommended');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 50000]);

  useEffect(() => {
    setLoading(true);
    base44.entities.Product.filter({ status: 'active' }, '-created_date', 200)
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const catSlug = searchParams.get('category');
    if (catSlug) {
      // Check all filter groups so homepage category links (including door
      // types like "open-side") resolve to the correct filter.
      for (const group of FILTER_GROUPS) {
        const matchedValue = group.options.find(opt =>
          opt.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === catSlug
        );
        if (matchedValue) {
          setFilters(prev => ({ ...prev, [group.key]: matchedValue }));
          break;
        }
      }
    }
  }, [searchParams]);

  const priceBounds = useMemo(() => {
    if (products.length === 0) return [0, 50000];
    const prices = products.map(p => p.sale_price || p.price || 0);
    const max = Math.max(...prices, 5000);
    return [0, Math.ceil(max / 1000) * 1000];
  }, [products]);

  useEffect(() => {
    setPriceRange(priceBounds);
  }, [priceBounds]);

  const toggleFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: prev[key] === value ? '' : value }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchQuery('');
    setPriceRange(priceBounds);
    setSortBy('recommended');
  };

  const availableOptions = useMemo(() => getAvailableFilterOptions(products), [products]);

  const filtered = useMemo(() => {
    let result = products.filter(p => matchProduct(p, filters, priceRange, searchQuery));
    switch (sortBy) {
      case 'price-asc': result.sort((a, b) => (a.sale_price || a.price) - (b.sale_price || b.price)); break;
      case 'price-desc': result.sort((a, b) => (b.sale_price || b.price) - (a.sale_price || a.price)); break;
      case 'newest': result.sort((a, b) => new Date(b.created_date) - new Date(a.created_date)); break;
      case 'best-sellers': result.sort((a, b) => (b.best_seller ? 1 : 0) - (a.best_seller ? 1 : 0)); break;
      case 'featured': result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)); break;
      default: result = dailyShuffle(result);
    }
    return result;
  }, [products, filters, priceRange, searchQuery, sortBy]);

  const activeChips = useMemo(() => {
    const chips = [];
    if (searchQuery) chips.push({ key: 'search', label: `"${searchQuery}"` });
    Object.entries(filters).forEach(([key, value]) => {
      if (value) chips.push({ key, label: value });
    });
    if (priceRange[0] > priceBounds[0] || priceRange[1] < priceBounds[1]) {
      chips.push({ key: 'price', label: `$${priceRange[0].toLocaleString()} – $${priceRange[1].toLocaleString()}` });
    }
    return chips;
  }, [searchQuery, filters, priceRange, priceBounds]);

  const removeChip = (chip) => {
    if (chip.key === 'search') setSearchQuery('');
    else if (chip.key === 'price') setPriceRange(priceBounds);
    else setFilters(prev => ({ ...prev, [chip.key]: '' }));
  };

  const hasActiveFilters = activeChips.length > 0;

  return (
    <div className="bg-outback-concrete min-h-screen">
      {/* Breadcrumbs */}
      <div className="bg-white border-b-2 border-outback-charcoal/10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-outback-red transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-outback-charcoal font-medium">Shop</span>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="bg-white border-b-2 border-outback-charcoal/10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="max-w-7xl mx-auto px-4 py-8 md:py-12"
        >
          <h1 className="font-heading font-black text-3xl md:text-5xl uppercase text-outback-charcoal">Shop Containers</h1>
          <p className="text-muted-foreground mt-2">Browse our complete inventory of premium shipping containers.</p>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Toolbar */}
        <div className="mb-4">
          {/* Mobile — two rows: filters + count, then full-width sort */}
          <div className="lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className="h-11 px-4 bg-white border-2 border-outback-charcoal/15 rounded-none flex items-center gap-2 text-sm font-heading font-bold uppercase tracking-wider whitespace-nowrap press transition-colors hover:border-outback-charcoal/40"
              >
                <SlidersHorizontal className="w-4 h-4" /> Filters
                {hasActiveFilters && <span className="bg-outback-red text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">{activeChips.length}</span>}
              </button>
              <span className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                Showing <span className="font-bold text-outback-charcoal">{loading ? '...' : filtered.length}</span> {filtered.length === 1 ? 'Product' : 'Products'}
              </span>
            </div>
            <div className="mt-3">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full h-11 bg-white border-2 border-outback-charcoal/15 rounded-none">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recommended">Recommended</SelectItem>
<SelectItem value="featured">Featured</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="best-sellers">Best Sellers</SelectItem>
                  <SelectItem value="price-asc">Price: Low-High</SelectItem>
                  <SelectItem value="price-desc">Price: High-Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Desktop — single row */}
          <div className="hidden lg:flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-muted-foreground whitespace-nowrap">
              Showing <span className="font-bold text-outback-charcoal">{loading ? '...' : filtered.length}</span> {filtered.length === 1 ? 'Product' : 'Products'}
            </span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-44 h-11 bg-white border-2 border-outback-charcoal/15 rounded-none">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recommended">Recommended</SelectItem>
<SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="best-sellers">Best Sellers</SelectItem>
                <SelectItem value="price-asc">Price: Low-High</SelectItem>
                <SelectItem value="price-desc">Price: High-Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Desktop filter panel */}
        <div className="bg-white border-2 border-outback-charcoal/10 p-4 lg:p-5 mb-4">
          <ShopFilterPanel
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filters={filters}
            toggleFilter={toggleFilter}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            priceBounds={priceBounds}
            availableOptions={availableOptions}
          />
        </div>

        {/* Active filter chips */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 flex-wrap mb-4">
            <AnimatePresence>
              {activeChips.map(chip => (
                <motion.span
                  key={chip.key}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex items-center gap-1.5 bg-white border-2 border-outback-charcoal/15 px-3 py-1.5 text-xs font-heading font-bold uppercase tracking-wider text-outback-charcoal"
                >
                  {chip.label}
                  <button onClick={() => removeChip(chip)} className="hover:text-outback-red transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>
            <button onClick={clearFilters} className="text-xs font-heading font-bold uppercase tracking-wider text-outback-red hover:underline ml-1">
              Clear All
            </button>
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-none h-96 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white border-2 border-outback-charcoal/10">
            <div className="font-heading font-black text-2xl text-outback-charcoal uppercase mb-2">No Containers Found</div>
            <p className="text-muted-foreground mb-4">Try adjusting your filters or search query.</p>
            <button onClick={clearFilters} className="text-outback-red font-medium hover:underline">Clear all filters</button>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((product, i) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                  <ProductCard product={product} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Mobile filter slide-in panel */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/50 lg:hidden"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
              className="fixed top-0 left-0 bottom-0 z-[101] w-[85%] max-w-sm bg-white lg:hidden flex flex-col"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b-2 border-outback-charcoal/10 shrink-0">
                <h2 className="font-heading font-black uppercase text-outback-charcoal flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" /> Filters
                </h2>
                <button onClick={() => setMobileFiltersOpen(false)} className="p-1.5 hover:bg-outback-concrete transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                <ShopFilterPanel
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  filters={filters}
                  toggleFilter={toggleFilter}
                  priceRange={priceRange}
                  setPriceRange={setPriceRange}
                  priceBounds={priceBounds}
                  availableOptions={availableOptions}
                />
              </div>
              <div className="shrink-0 px-5 py-4 border-t-2 border-outback-charcoal/10 bg-white flex gap-3">
                <button onClick={clearFilters} className="flex-1 h-11 border-2 border-outback-charcoal/15 text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider rounded-none press transition-colors hover:bg-outback-concrete">
                  Reset
                </button>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 h-11 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-xs tracking-wider rounded-none press transition-colors"
                >
                  Show {filtered.length} Results
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}