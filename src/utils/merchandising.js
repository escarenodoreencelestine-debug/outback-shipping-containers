import { getProductKind } from '@/utils/productIntelligence';

/* === Product text extraction (mirrors ShopFilterPanel for consistent matching) === */
function productText(p) {
  const cat = (p.category || '').toLowerCase();
  const name = (p.name || '').toLowerCase();
  const type = (p.container_type || '').toLowerCase();
  const desc = (p.description || '').toLowerCase();
  const shortDesc = (p.short_description || '').toLowerCase();
  const apps = (p.applications || []).join(' ').toLowerCase();
  const features = (p.features || []).join(' ').toLowerCase();
  const specs = p.specifications || {};
  const specText = Object.values(specs).map(v => String(v).toLowerCase()).join(' ');
  return `${cat} ${name} ${type} ${desc} ${shortDesc} ${apps} ${features} ${specText}`;
}

function isSpecialType(text) {
  return text.includes('home') || text.includes('house') || text.includes('cabin') ||
         text.includes('office') || text.includes('canteen') ||
         text.includes('pool') || text.includes('swim') ||
         text.includes('reefer') || text.includes('refrig') ||
         text.includes('custom') || text.includes('modular') ||
         text.includes('flat pack') || text.includes('open top') || text.includes('tunnel');
}

/* === Homepage category definitions ===
   Slugs match shop filter option slugs so /shop?category=<slug> works. */
export const HOMEPAGE_CATEGORIES = [
  { name: 'Shipping Containers', slug: 'shipping-containers' },
  { name: 'Container Homes', slug: 'container-homes' },
  { name: 'Container Offices', slug: 'container-offices' },
  { name: 'Container Pools', slug: 'container-pools' },
  { name: 'Refrigerated Containers', slug: 'refrigerated-containers' },
  { name: 'Open Side Containers', slug: 'open-side' },
  { name: 'Double Door Containers', slug: 'double-door-containers' },
  { name: 'Custom Containers', slug: 'custom-containers' },
];

function matchesCategory(product, categoryName) {
  const text = productText(product);
  switch (categoryName) {
    case 'Shipping Containers':
      return (text.includes('shipping') || text.includes('storage')) && !isSpecialType(text);
    case 'Container Homes':
      return text.includes('home') || text.includes('house') || text.includes('cabin') || text.includes('dwelling') || text.includes('living');
    case 'Container Offices':
      return text.includes('office') || text.includes('canteen') || text.includes('workspace');
    case 'Container Pools':
      return text.includes('pool') || text.includes('swim');
    case 'Refrigerated Containers':
      return text.includes('reefer') || text.includes('refrig');
    case 'Open Side Containers':
      return text.includes('open side') || text.includes('side door');
    case 'Double Door Containers':
      return text.includes('double door');
    case 'Custom Containers':
      return text.includes('custom') || text.includes('modular');
    default:
      return false;
  }
}

/* === Merchandising kind (extended to include reefer) === */
function getMerchKind(p) {
  const text = [p.name, p.category, p.container_type, ...((p.features) || [])].join(' ').toLowerCase();
  if (text.includes('reefer') || text.includes('refrig')) return 'reefer';
  return getProductKind(p);
}

/* === Category stats: count + best representative image === */
function imageScore(p) {
  let score = 0;
  if (p.images?.length) score += 10;
  if (p.featured) score += 5;
  if (p.best_seller) score += 3;
  score += (p.rating || 0) * 2;
  score += Math.min(p.review_count || 0, 10);
  if (p.images?.length >= 3) score += 2;
  return score;
}

export function getCategoryStats(products) {
  return HOMEPAGE_CATEGORIES.map(cat => {
    const matching = products.filter(p => p.status === 'active' && matchesCategory(p, cat.name));
    if (matching.length === 0) {
      return { ...cat, count: 0, representativeImage: null, hidden: true };
    }
    const best = [...matching].sort((a, b) => imageScore(b) - imageScore(a))[0];
    return {
      ...cat,
      count: matching.length,
      representativeImage: best?.images?.[0] || null,
      hidden: false,
    };
  });
}

/* === Daily rotation seed (stable within a day, changes at midnight) === */
function getDailySeed(offset = 0) {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() + offset;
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

/* === Merchandising score (quality, popularity, uniqueness, photography) === */
function merchandisingScore(p) {
  let score = 0;
  score += (p.rating || 0) * 3;
  score += Math.min(p.review_count || 0, 20);
  if (p.images?.length >= 3) score += 5;
  if (p.images?.length >= 1) score += 3;
  if (p.featured) score += 8;
  if (p.best_seller) score += 6;
  if (p.new_arrival) score += 4;
  if ((p.stock_quantity || 0) > 0) score += 3;
  if (p.sale_price && p.price && p.sale_price < p.price) score += 2;
  return score;
}

/* === Diverse interleave: round-robin by kind, priority products first ===
   Ensures a balanced mix of product types. Daily seed rotates which products
   from each kind group appear, giving lower-visibility products exposure. */
function diverseInterleave(products, count, seed, prioritizeFn) {
  if (products.length === 0) return [];

  const priority = products.filter(prioritizeFn);
  const regular = products.filter(p => !prioritizeFn(p));

  // Group regular by kind
  const byKind = {};
  regular.forEach(p => {
    const kind = getMerchKind(p);
    if (!byKind[kind]) byKind[kind] = [];
    byKind[kind].push(p);
  });

  // Shuffle each kind group with seed (rotates exposure daily)
  const kinds = Object.keys(byKind);
  kinds.forEach((k, i) => {
    byKind[k] = seededShuffle(byKind[k], seed + i * 100);
  });
  const shuffledKinds = seededShuffle(kinds, seed);

  // Start with priority products (shuffled for rotation)
  const result = seededShuffle(priority, seed + 999);

  // Round-robin fill from regular pool
  const indices = {};
  shuffledKinds.forEach(k => (indices[k] = 0));

  while (result.length < count) {
    let added = false;
    for (const k of shuffledKinds) {
      if (indices[k] < byKind[k].length) {
        result.push(byKind[k][indices[k]++]);
        if (result.length >= count) break;
        added = true;
      }
    }
    if (!added) break;
  }

  return result.slice(0, count);
}

/* === Section selectors ===
   Each respects manual admin flags (featured / best_seller / new_arrival)
   as priority, then fills with intelligently scored products. */

export function selectFeaturedProducts(products, count = 8) {
  const active = products.filter(p => p.status === 'active' && p.images?.length > 0);
  const scored = [...active].sort((a, b) => merchandisingScore(b) - merchandisingScore(a));
  return diverseInterleave(scored, count, getDailySeed(0), p => p.featured);
}

export function selectBestSellers(products, count = 8) {
  const active = products.filter(p => p.status === 'active' && p.images?.length > 0);
  const scored = [...active].sort((a, b) => {
    const aPop = (a.rating || 0) * 5 + Math.min(a.review_count || 0, 30);
    const bPop = (b.rating || 0) * 5 + Math.min(b.review_count || 0, 30);
    return bPop - aPop;
  });
  return diverseInterleave(scored, count, getDailySeed(1), p => p.best_seller);
}

export function selectNewArrivals(products, count = 8) {
  const active = products.filter(p => p.status === 'active' && p.images?.length > 0);
  const sorted = [...active].sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
  return diverseInterleave(sorted, count, getDailySeed(2), p => p.new_arrival);
}