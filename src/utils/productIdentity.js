import { getProductKind } from '@/utils/productIntelligence';

export { getProductKind };

const SIZE_CODE = { '10FT': '10', '20FT': '20', '40FT': '40', '45FT': '45', '53FT': '53' };

function typeCode(product) {
  const t = (product.container_type || '').toLowerCase();
  if (t.includes('high cube') || t.includes('hc')) return 'HC';
  if (t.includes('reefer') || t.includes('refriger')) return 'RF';
  if (t.includes('open side')) return 'OS';
  if (t.includes('open top')) return 'OT';
  if (t.includes('flat rack')) return 'FR';
  if (t.includes('double door')) return 'DD';
  return 'ST';
}

export function containerIdPrefix(product) {
  const kind = getProductKind(product);
  const size = SIZE_CODE[product.size] || '20';
  if (kind === 'pool') return 'OCP-POOL';
  if (kind === 'home') return 'OCH-HOME';
  if (kind === 'office') return 'OCO-OFFICE';
  if (kind === 'custom') return 'OCX-CUST';
  return `OSC-${size}${typeCode(product)}`;
}

export function skuPrefix(product) {
  const kind = getProductKind(product);
  const size = SIZE_CODE[product.size] || '20';
  if (kind === 'pool') return `OC-POOL-${size}`;
  if (kind === 'home') return `OC-HOME-${size}`;
  if (kind === 'office') return `OC-OFFICE-${size}`;
  if (kind === 'custom') return `OC-CUST-${size}`;
  return `OC-${size}${typeCode(product)}`;
}

const rand6 = () => String(Math.floor(100000 + Math.random() * 900000));
const rand3 = () => String(Math.floor(100 + Math.random() * 900));

export function generateContainerId(product, existing = []) {
  const prefix = containerIdPrefix(product);
  const set = new Set(existing);
  let id, attempts = 0;
  do { id = `${prefix}-${rand6()}`; attempts++; } while (set.has(id) && attempts < 100);
  return id;
}

export function generateSku(product, existing = []) {
  const prefix = skuPrefix(product);
  const set = new Set(existing);
  let sku, attempts = 0;
  do { sku = `${prefix}-${rand3()}`; attempts++; } while (set.has(sku) && attempts < 100);
  return sku;
}

export function getContainerId(product) {
  return product.container_id || (product.id ? product.id.slice(-8).toUpperCase() : 'N/A');
}

const BAD_KW = ['detail', 'close-up', 'closeup', 'diagram', 'schematic', 'floor-plan', 'floorplan', 'drawing', 'label', 'logo', 'spec-sheet', 'specsheet', 'datasheet', 'chart', 'icon', 'texture', 'weld', 'hinge', 'lock', 'vent', 'blueprint'];
const GOOD_KW = ['hero', 'main', 'front', 'side', 'exterior', 'full', 'yard', 'port', 'overview', 'whole', 'complete', 'angle'];

export function scoreImage(url) {
  if (!url) return -100;
  const u = url.toLowerCase();
  let score = 0;
  BAD_KW.forEach(k => { if (u.includes(k)) score -= 50; });
  GOOD_KW.forEach(k => { if (u.includes(k)) score += 10; });
  return score;
}

export function selectFeaturedImage(product) {
  const images = product.images || [];
  if (images.length <= 1) return images;
  const scored = images.map((url, i) => ({ url, i, score: scoreImage(url) + (i === 0 ? 2 : 0) }));
  scored.sort((a, b) => b.score - a.score);
  const best = scored[0];
  if (best.i === 0) return images;
  return [best.url, ...images.filter((_, i) => i !== best.i)];
}