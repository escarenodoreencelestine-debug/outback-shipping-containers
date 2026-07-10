/**
 * Shared product kind detection — used by productBadges, productIntelligence, and ShopFilterPanel.
 * Pool is checked BEFORE home because pool products may mention "home" in their text
 * (e.g. "Swimming Pool with Luxury Home") and must not be misclassified as homes.
 */
export function getProductKind(product) {
  const category = (product.category || '').toLowerCase();
  const type = (product.container_type || '').toLowerCase();
  const name = (product.name || '').toLowerCase();
  const features = (product.features || []).join(' ').toLowerCase();

  // 1. Category — authoritative when it unambiguously indicates one type
  if (category.includes('pool') || category.includes('swim')) return 'pool';
  // "Container Homes & Offices" is ambiguous — skip, fall through to type/name
  if ((category.includes('home') || category.includes('house')) && !category.includes('office')) return 'home';
  if (category.includes('office') && !category.includes('home')) return 'office';
  if (category.includes('custom') && !category.includes('container')) return 'custom';

  // 2. container_type — pool before home
  if (type.includes('pool') || type.includes('swim')) return 'pool';
  if (type.includes('home') || type.includes('house') || type.includes('cabin') || type.includes('dwelling')) return 'home';
  if (type.includes('office') || type.includes('canteen') || type.includes('workspace')) return 'office';
  if (type.includes('custom') || type.includes('modular')) return 'custom';

  // 3. name + features — pool before home
  const text = `${name} ${features}`;
  if (text.includes('pool') || text.includes('swim')) return 'pool';
  if (text.includes('home') || text.includes('house') || text.includes('dwelling') || text.includes('cabin')) return 'home';
  if (text.includes('office') || text.includes('workspace')) return 'office';
  if (text.includes('custom') || text.includes('modular')) return 'custom';

  return 'container';
}