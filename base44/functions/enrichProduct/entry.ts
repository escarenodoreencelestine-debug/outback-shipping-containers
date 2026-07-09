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
  if (t.includes('high cube') || t.includes('hc')) return 'HC';
  if (t.includes('reefer') || t.includes('refriger')) return 'RF';
  if (t.includes('open side')) return 'OS';
  if (t.includes('open top')) return 'OT';
  if (t.includes('flat rack')) return 'FR';
  if (t.includes('double door')) return 'DD';
  return 'GP';
}

function cidPrefix(p) {
  const kind = getProductKind(p);
  const size = SIZE_CODE[p.size] || '20';
  if (kind === 'pool') return 'OCP-POOL';
  if (kind === 'home') return 'OCH-HOME';
  if (kind === 'office') return 'OCO-OFFICE';
  if (kind === 'custom') return 'OCX-CUST';
  return `OSC-${size}${typeCode(p)}`;
}

function skuPrefix(p) {
  const kind = getProductKind(p);
  const size = SIZE_CODE[p.size] || '20';
  if (kind === 'pool') return `OC-POOL-${size}`;
  if (kind === 'home') return `OC-HOME-${size}`;
  if (kind === 'office') return `OC-OFFICE-${size}`;
  if (kind === 'custom') return `OC-CUST-${size}`;
  return `OC-${size}${typeCode(p)}`;
}

function rand6() { return String(Math.floor(100000 + Math.random() * 900000)); }
function rand3() { return String(Math.floor(100 + Math.random() * 900)); }

function genContainerId(p, set) {
  const prefix = cidPrefix(p);
  let id, a = 0;
  do { id = `${prefix}-${rand6()}`; a++; } while (set.has(id) && a < 100);
  return id;
}

function genSku(p, set) {
  const prefix = skuPrefix(p);
  let sku, a = 0;
  do { sku = `${prefix}-${rand3()}`; a++; } while (set.has(sku) && a < 100);
  return sku;
}

const BAD_KW = ['detail', 'close-up', 'closeup', 'diagram', 'schematic', 'floor-plan', 'floorplan', 'drawing', 'label', 'logo', 'spec-sheet', 'specsheet', 'datasheet', 'chart', 'icon', 'texture', 'weld', 'hinge', 'lock', 'vent', 'blueprint', 'side-20', 'highcube-1', 'highcube-2', '20-standard', '40-standard', 'dimension', 'measurement', 'size-chart', 'cross-section', 'plan', 'spec'];
const GOOD_KW = ['hero', 'main', 'front', 'exterior', 'full', 'yard', 'port', 'overview', 'whole', 'complete', 'angle'];
const PAGE_CHROME_KW = ['koala', 'area-of-service', 'delivery', 'offground', 'tocabtoback', 'logo', 'icon', 'marker', 'favicon', 'avatar', 'badge', 'payment', 'credit-card', 'trust'];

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