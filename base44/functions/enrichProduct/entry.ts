import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

function getProductKind(p) {
  const text = [p.name, p.category, p.container_type, ...((p.features) || [])].join(' ').toLowerCase();
  if (text.includes('home') || text.includes('house') || text.includes('dwelling') || text.includes('cabin')) return 'home';
  if (text.includes('office')) return 'office';
  if (text.includes('pool') || text.includes('swim')) return 'pool';
  if (text.includes('custom') || text.includes('modular') || text.includes('build-out') || text.includes('buildout')) return 'custom';
  return 'container';
}

const SIZE_CODE = { '10FT': '10', '16FT': '16', '20FT': '20', '30FT': '30', '40FT': '40', '45FT': '45', '53FT': '53' };

function typeCode(p) {
  const t = (p.container_type || '').toLowerCase();
  const n = (p.name || '').toLowerCase();
  const kind = getProductKind(p);
  if (t.includes('high cube') || n.includes('high cube')) return 'HC';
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

function cidPrefix(p) {
  const kind = getProductKind(p);
  const text = [p.name, p.container_type].join(' ').toLowerCase();
  if (text.includes('reefer') || text.includes('refriger')) return 'OCRU';
  if (kind === 'pool') return 'OCPU';
  if (kind === 'home') return 'OCHU';
  if (kind === 'office') return 'OCOU';
  if (kind === 'custom') return 'OCXU';
  const owners = ['LNXU', 'GESU', 'CRSU', 'MMPU', 'DSZU', 'BBUU', 'ZXJU', 'TCLU', 'CXNU', 'MSCU', 'CMAU', 'ONEU'];
  return owners[Math.floor(Math.random() * owners.length)];
}

function skuPrefix(p) {
  const size = SIZE_CODE[p.size] || '20';
  return `OC-${size}${typeCode(p)}`;
}

function rand6() { return String(Math.floor(Math.random() * 1000000)).padStart(6, '0'); }
function rand3() { return String(Math.floor(Math.random() * 900) + 100); }

const ISO_LV = { A:10,B:12,C:13,D:14,E:15,F:16,G:17,H:18,I:19,J:20,K:21,L:23,M:24,N:25,O:26,P:27,Q:28,R:29,S:30,T:31,U:32,V:34,W:35,X:36,Y:37,Z:38 };
function isoCheckDigit(code10) {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const c = code10[i];
    const val = /\d/.test(c) ? parseInt(c) : (ISO_LV[c] || 0);
    sum += val * Math.pow(2, i);
  }
  const r = sum % 11;
  return r === 10 ? 0 : r;
}

function genContainerId(p, set) {
  const prefix = cidPrefix(p);
  let id, a = 0;
  do {
    const digits = rand6();
    const code = prefix + digits;
    id = `${code}-${isoCheckDigit(code)}`;
    a++;
  } while (set.has(id) && a < 200);
  return id;
}

function genSku(p, set) {
  const prefix = skuPrefix(p);
  let sku, a = 0;
  do { sku = `${prefix}-${rand3()}`; a++; } while (set.has(sku) && a < 200);
  return sku;
}

const BAD_KW = ['detail', 'close-up', 'closeup', 'diagram', 'schematic', 'floor-plan', 'floorplan', 'drawing', 'label', 'logo', 'spec-sheet', 'specsheet', 'datasheet', 'chart', 'icon', 'texture', 'weld', 'hinge', 'lock', 'vent', 'blueprint'];
const GOOD_KW = ['hero', 'main', 'front', 'side', 'exterior', 'full', 'yard', 'port', 'overview', 'whole', 'complete', 'angle'];
const PAGE_CHROME_KW = ['logo', 'favicon', 'icon', 'button', 'banner', 'nav', 'header', 'footer', 'sprite', 'placeholder', 'marker', 'pin', 'arrow', 'social', 'payment', 'credit-card', 'ssl', 'trust', 'certif', 'badge-seal', 'outback-storage-containers-logo'];

function selectFeatured(p) {
  const images = (p.images || []).filter(url => {
    const u = (url || '').toLowerCase();
    return !PAGE_CHROME_KW.some(k => u.includes(k));
  });
  if (images.length <= 1) return images;
  const scored = images.map((url, i) => {
    const u = (url || '').toLowerCase();
    let score = i === 0 ? 2 : 0;
    BAD_KW.forEach(k => { if (u.includes(k)) score -= 50; });
    GOOD_KW.forEach(k => { if (u.includes(k)) score += 10; });
    return { url, i, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const best = scored[0];
  if (best.i === 0) return images;
  return [best.url, ...images.filter((_, i) => i !== best.i)];
}

function sameImages(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden — admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const enrichAll = body.all === true;
    const productId = body.productId;

    // Fetch all products (paginate defensively)
    const all = [];
    const seen = new Set();
    let skip = 0;
    for (let iter = 0; iter < 50; iter++) {
      const batch = await base44.asServiceRole.entities.Product.filter({}, '-created_date', 500, skip);
      if (!batch || batch.length === 0) break;
      let newCount = 0;
      for (const p of batch) {
        if (!seen.has(p.id)) { seen.add(p.id); all.push(p); newCount++; }
      }
      if (batch.length < 500) break;
      if (newCount === 0) break;
      skip += 500;
    }

    const existingContainerIds = new Set();
    const existingSkus = new Set();
    all.forEach(p => {
      if (p.container_id) existingContainerIds.add(p.container_id);
      if (p.sku) existingSkus.add(p.sku);
    });

    const targets = enrichAll ? all : all.filter(p => p.id === productId);
    if (targets.length === 0) {
      return Response.json({ error: 'No matching products found', total: 0, updated: 0, skipped: 0, results: [] });
    }

    let updated = 0;
    let skipped = 0;
    const results = [];
    const enrichedIds = [];

    for (const p of targets) {
      const updates = {};

      if (!p.container_id) {
        const id = genContainerId(p, existingContainerIds);
        existingContainerIds.add(id);
        updates.container_id = id;
      }

      if (!p.sku) {
        const sku = genSku(p, existingSkus);
        existingSkus.add(sku);
        updates.sku = sku;
      }

      const reordered = selectFeatured(p);
      if (!sameImages(reordered, p.images || [])) {
        updates.images = reordered;
      }

      if (Object.keys(updates).length === 0) { skipped++; continue; }

      try {
        await base44.asServiceRole.entities.Product.update(p.id, updates);
        enrichedIds.push(p.id);
        updated++;
        results.push({ id: p.id, name: p.name, ...updates });
      } catch (e) {
        results.push({ id: p.id, name: p.name, error: String(e && e.message ? e.message : e) });
      }
    }

    // Automation hook: generate product-specific PDFs (spec sheet, warranty,
    // certification, inspection) for every enriched product. Best-effort —
    // failures must not break enrichment.
    if (enrichedIds.length > 0) {
      try {
        await base44.asServiceRole.functions.invoke('generateProductDocuments', { productIds: enrichedIds });
      } catch (genErr) {
        results.push({ warning: 'PDF generation skipped: ' + String(genErr && genErr.message ? genErr.message : genErr) });
      }
    }

    return Response.json({ total: targets.length, updated, skipped, results: results.slice(0, 100) });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});