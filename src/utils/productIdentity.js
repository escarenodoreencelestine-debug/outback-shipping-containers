import { getProductKind } from '@/utils/productIntelligence';

export { getProductKind };

const SIZE_CODE = { '10FT': '10', '16FT': '16', '20FT': '20', '30FT': '30', '40FT': '40', '45FT': '45', '53FT': '53' };

function typeCode(product) {
  const t = (product.container_type || '').toLowerCase();
  const n = (product.name || '').toLowerCase();
  const kind = getProductKind(product);
  if (t.includes('high cube') || n.includes('high cube') || t.includes('9.5')) return 'HC';
  if (t.includes('reefer') || n.includes('reefer') || n.includes('refriger')) return 'RF';
  if (t.includes('open side')) return 'OS';
  if (t.includes('open top')) return 'OT';
  if (t.includes('flat rack')) return 'FR';
  if (t.includes('double door')) return 'DD';
  if (kind === 'pool') return 'PL';
  if (kind === 'home') return 'HM';
  if (kind === 'office') return 'OF';
  if (kind === 'custom') return 'CU';
  return 'ST';
}

const ISO_LETTER_VALUES = { A: 10, B: 12, C: 13, D: 14, E: 15, F: 16, G: 17, H: 18, I: 19, J: 20, K: 21, L: 23, M: 24, N: 25, O: 26, P: 27, Q: 28, R: 29, S: 30, T: 31, U: 32, V: 34, W: 35, X: 36, Y: 37, Z: 38 };

function isoCheckDigit(code10) {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const c = code10[i];
    const val = /\d/.test(c) ? parseInt(c) : (ISO_LETTER_VALUES[c] || 0);
    sum += val * Math.pow(2, i);
  }
  const r = sum % 11;
  return r === 10 ? 0 : r;
}

export function containerIdPrefix(product) {
  const kind = getProductKind(product);
  const text = [product.name, product.container_type].join(' ').toLowerCase();
  if (text.includes('reefer') || text.includes('refriger')) return 'OCRU';
  if (kind === 'pool') return 'OCPU';
  if (kind === 'home') return 'OCHU';
  if (kind === 'office') return 'OCOU';
  if (kind === 'custom') return 'OCXU';
  const owners = ['LNXU', 'GESU', 'CRSU', 'MMPU', 'DSZU', 'BBUU', 'ZXJU', 'TCLU', 'CXNU', 'MSCU', 'CMAU', 'ONEU'];
  return owners[Math.floor(Math.random() * owners.length)];
}

export function skuPrefix(product) {
  const size = SIZE_CODE[product.size] || '20';
  return `OC-${size}${typeCode(product)}`;
}

function rand6() { return String(Math.floor(Math.random() * 1000000)).padStart(6, '0'); }
function rand3() { return String(Math.floor(Math.random() * 900) + 100); }

export function generateContainerId(product, existing = []) {
  const prefix = containerIdPrefix(product);
  const set = new Set(existing);
  let id, attempts = 0;
  do {
    const digits = rand6();
    const code = prefix + digits;
    id = `${code}-${isoCheckDigit(code)}`;
    attempts++;
  } while (set.has(id) && attempts < 200);
  return id;
}

export function generateSku(product, existing = []) {
  const prefix = skuPrefix(product);
  const set = new Set(existing);
  let sku, attempts = 0;
  do { sku = `${prefix}-${rand3()}`; attempts++; } while (set.has(sku) && attempts < 200);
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