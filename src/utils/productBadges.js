import { getProductKind } from '@/utils/productKind';

export const BADGE_STYLES = {
  red: 'bg-outback-red text-white',
  dark: 'bg-outback-charcoal text-white',
  light: 'bg-white/90 text-outback-charcoal',
  yellow: 'bg-[#FFD500] text-black',
};

const KIND_BADGES = {
  home: { label: 'Container Home', style: 'yellow' },
  office: { label: 'Container Office', style: 'yellow' },
  pool: { label: 'Pool', style: 'yellow' },
  custom: { label: 'Custom Build', style: 'yellow' },
};

export function getProductBadges(product) {
  const badges = [];
  const text = [
    product.name, product.description, product.short_description,
    product.category, product.container_type, product.condition, product.size,
    ...(product.features || []),
  ].filter(Boolean).join(' ').toLowerCase();

  // 1. Condition
  if (product.condition === 'New' || text.includes('one-trip') || text.includes('one trip')) {
    badges.push({ label: 'New One-Trip', style: 'red' });
  } else if (product.condition === 'Used' || text.includes('used')) {
    badges.push({ label: 'Used', style: 'dark' });
  } else if (product.condition === 'Refurbished' || text.includes('refurbished')) {
    badges.push({ label: 'Refurbished', style: 'dark' });
  } else if (product.condition === 'Like New' || text.includes('like new')) {
    badges.push({ label: 'Like New', style: 'dark' });
  }

  // 2. Special flags
  if (product.best_seller) badges.push({ label: 'Best Seller', style: 'red' });
  if (product.featured) badges.push({ label: 'Featured', style: 'red' });
  if (product.new_arrival) badges.push({ label: 'New Arrival', style: 'red' });

  // 3. Size
  if (product.size) badges.push({ label: product.size, style: 'light' });

  // 4. Container type
  if (text.includes('high cube')) badges.push({ label: 'High Cube', style: 'yellow' });
  if (text.includes('open side')) badges.push({ label: 'Open Side', style: 'yellow' });
  if (text.includes('double door')) badges.push({ label: 'Double Door', style: 'yellow' });
  if (text.includes('reefer') || text.includes('refrigerated')) badges.push({ label: 'Refrigerated', style: 'yellow' });
  if (text.includes('open top')) badges.push({ label: 'Open Top', style: 'yellow' });
  if (text.includes('flat rack') || text.includes('flat pack')) badges.push({ label: 'Flat Rack', style: 'yellow' });
  if (text.includes('tunnel')) badges.push({ label: 'Tunnel', style: 'yellow' });

  // 5. Category — single badge based on getProductKind (not keyword matching)
  const kind = getProductKind(product);
  if (KIND_BADGES[kind]) badges.push(KIND_BADGES[kind]);

  // 6. Stock / availability
  const stock = product.stock_quantity || 0;
  if (stock === 0) {
    badges.push({ label: 'Out of Stock', style: 'red', category: 'stock' });
  } else if (stock <= 5) {
    badges.push({ label: 'Low Stock', style: 'yellow', category: 'stock' });
  } else {
    badges.push({ label: 'In Stock', style: 'yellow', category: 'stock' });
  }
  if (stock > 0 && !text.includes('custom')) {
    badges.push({ label: 'Ready to Ship', style: 'yellow', category: 'stock' });
  }

  return badges;
}

export function getCardBadges(product) {
  const all = getProductBadges(product);
  const stockBadges = all.filter(b => b.category === 'stock');
  const topBadges = all.filter(b => b.category !== 'stock').slice(0, 4);

  let bottomBadge = null;
  const outOfStock = stockBadges.find(b => b.label === 'Out of Stock');
  const lowStock = stockBadges.find(b => b.label === 'Low Stock');
  const readyToShip = stockBadges.find(b => b.label === 'Ready to Ship');

  if (outOfStock) bottomBadge = outOfStock;
  else if (lowStock) bottomBadge = lowStock;
  else if (readyToShip) bottomBadge = readyToShip;

  return { topBadges, bottomBadge };
}