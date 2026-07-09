import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

function stripTags(s) { return (s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); }
function decodeEntities(s) {
  return (s || '')
    .replace(/&#\d+;/g, '')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
}

const SIZE_MAP = { '10': '10FT', '16': '16FT', '20': '20FT', '30': '30FT', '40': '40FT', '45': '45FT', '53': '53FT' };

function inferSize(name) {
  const m = name.match(/(\d+)\s*[′']/);
  return m ? (SIZE_MAP[m[1]] || '20FT') : '20FT';
}
function inferCondition(name) {
  const n = name.toLowerCase();
  if (n.includes('like new')) return 'Like New';
  if (n.includes('refurb')) return 'Refurbished';
  if (n.includes('one trip') || n.includes('new')) return 'New';
  if (n.includes('used')) return 'Used';
  return 'New';
}
function inferType(name) {
  const n = name.toLowerCase(); const parts = [];
  if (n.includes('high cube') || n.includes('9.5')) parts.push('High Cube');
  if (n.includes('open side')) parts.push('Open Side');
  if (n.includes('open top')) parts.push('Open Top');
  if (n.includes('tri-door') || n.includes('tri door')) parts.push('Tri-Door');
  if (n.includes('double door')) parts.push('Double Door');
  if (n.includes('roll door')) parts.push('Roll Door');
  if (n.includes('side door')) parts.push('Side Door');
  if (n.includes('reefer') || n.includes('refriger')) parts.push('Reefer');
  return parts.length ? parts.join(' with ') : 'Standard';
}
function inferFeatures(name) {
  const n = name.toLowerCase(); const f = [];
  if (n.includes('high cube') || n.includes('9.5')) f.push("High Cube (9.5' Tall)");
  if (n.includes('one trip') || n.includes('new')) f.push('One-Trip (New) Condition');
  f.push('Wind & Watertight');
  if (n.includes('tri-door') || n.includes('tri door')) f.push('Tri-Door Configuration');
  if (n.includes('roll door')) f.push('Roll-Up Door Installed');
  if (n.includes('open side')) f.push('Open Side Doors');
  if (n.includes('double door')) f.push('Double Doors (Both Ends)');
  ['beige', 'white', 'blue', 'green', 'gray', 'grey', 'red', 'tan', 'black'].forEach(c => {
    if (n.includes(c)) f.push(`${c.toUpperCase()} Exterior`);
  });
  f.push('Corten Steel Construction', 'Marine Plywood Floor', 'Cam-Lock Doors');
  return f;
}
function isAccessory(name) {
  const n = name.toLowerCase();
  return ['ramp', 'vent', 'window', 'door kit', 'man door', 't-bar', 'stabiliz', 'wedge', 'punch plate', 'louver', 'kit', 'bar'].some(k => n.includes(k));
}

function slugFromUrl(url) {
  const m = url.split('/product/')[1];
  return m ? decodeURIComponent(m.replace(/\/$/, '')) : '';
}

function parseListing(html) {
  const items = [];
  const chunks = html.split(/<li class="product\b/);
  for (let i = 1; i < chunks.length; i++) {
    const c = chunks[i];
    const skuM = c.match(/data-product_sku="([^"]*)"/);
    const idM = c.match(/data-product_id="(\d+)"/);
    const urlM = c.match(/href="([^"]+\/product\/[^"]+)"/);
    const titleM = c.match(/woocommerce-loop-product__title">([^<]*)</);
    const thumbM = c.match(/<img[^>]+(?:data-src|src)="([^"]+\/wp-content\/uploads\/[^"]+)"/);
    if (!urlM) continue;
    let price = 0;
    const insM = c.match(/<ins>[\s\S]*?\$([\d,]+)/);
    if (insM) price = parseInt(insM[1].replace(/,/g, ''));
    else { const pm = c.match(/\$([\d,]+)/); if (pm) price = parseInt(pm[1].replace(/,/g, '')); }
    items.push({
      sku: skuM ? skuM[1] : '',
      productId: idM ? idM[1] : '',
      url: decodeEntities(urlM[1]),
      name: titleM ? decodeEntities(titleM[1]) : '',
      price, thumb: thumbM ? decodeEntities(thumbM[1]) : '',
    });
  }
  return items;
}

function parseDetail(html) {
  let imgs = []; let m;
  const reLarge = /data-large_image="([^"]+)"/g;
  while ((m = reLarge.exec(html))) imgs.push(m[1]);
  if (imgs.length === 0) { const reSrc = /data-src="([^"]+\/wp-content\/uploads\/[^"]+)"/g; while ((m = reSrc.exec(html))) imgs.push(m[1]); }
  if (imgs.length === 0) { const reImg = /<img[^>]+src="([^"]+\/wp-content\/uploads\/[^"]+)"/g; while ((m = reImg.exec(html))) imgs.push(m[1]); }
  const norm = imgs.map(u => u.replace(/-\d+x\d+(?=\.[a-z]+$)/i, '').replace(/-scaled(?=\.[a-z]+$)/i, ''));
  const filtered = norm.filter(u => /\/uploads\//.test(u) && /\.(jpe?g|png|webp)$/i.test(u) && !/logo|icon|payment|emoji|favicon|button|banner|badge/i.test(u));
  const unique = [...new Set(filtered)];
  let desc = '';
  const sdM = html.match(/woocommerce-product-details__short-description">([\s\S]*?)<\/div>/);
  if (sdM) desc = stripTags(sdM[1]);
  if (!desc) { const mdM = html.match(/<meta name="description" content="([^"]*)"/); if (mdM) desc = decodeEntities(mdM[1]); }
  if (!desc) { const ogM = html.match(/<meta property="og:description" content="([^"]*)"/); if (ogM) desc = decodeEntities(ogM[1]); }
  let price = 0;
  const pblk = html.match(/<p class="price">([\s\S]{0,400})/);
  if (pblk) {
    const ins = pblk[1].match(/<ins>[\s\S]*?\$([\d,]+)/);
    const pm = ins || pblk[1].match(/\$([\d,]+)/);
    if (pm) price = parseInt(pm[1].replace(/,/g, ''));
  }
  return { images: unique, description: desc, price };
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden — admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

    // Mode: scrape the custom /shipping-containers-for-sale/ container grid (page 12)
    if (body.mode === 'containers') {
      const r = await fetch('https://outbackstoragecontainers.com/shipping-containers-for-sale/', { headers: { 'User-Agent': UA, 'Accept': 'text/html' } });
      const html = await r.text();
      const urlAll = [...html.matchAll(/href="(https:\/\/outbackstoragecontainers\.com\/product\/[^"]+)"/g)].map(m => m[1]);
      const urls = []; urlAll.forEach(u => { if (urls[urls.length - 1] !== u) urls.push(u); });
      const cidsRaw = [...html.matchAll(/Container ID:\s*(?:<[^>]+>\s*)*([A-Z0-9]{4,12}-[A-Z0-9-]+)/g)].map(m => m[1]);
      const cids = cidsRaw.length ? cidsRaw : [...html.matchAll(/\b([A-Z]{3,5}\d{5,7}-\d)\b/g)].map(m => m[1]);
      const prices = [...html.matchAll(/\$([\d,]+)/g)].map(m => parseInt(m[1].replace(/,/g, '')));
      const imgAll = [...html.matchAll(/src="(https:\/\/outbackstoragecontainers\.com\/wp-content\/uploads\/[^"]+\.(?:jpe?g|png|webp))"/g)].map(m => m[1]).filter(u => !/logo|icon|payment|emoji|favicon|button|banner|badge/i.test(u));
      const imgs = []; imgAll.forEach(u => { if (imgs[imgs.length - 1] !== u) imgs.push(u); });
      const n = Math.min(urls.length, cids.length);
      const items = [];
      for (let i = 0; i < n; i++) items.push({ url: urls[i], cid: cids[i], price: prices[i] || 0, thumb: imgs[i] || '' });

      const dbAll = []; let s = 0;
      for (let iter = 0; iter < 20; iter++) { const b = await base44.asServiceRole.entities.Product.filter({}, '-created_date', 500, s); if (!b || !b.length) break; dbAll.push(...b); s += b.length; if (b.length < 500) break; }
      const dbSet = new Set(dbAll.map(p => p.container_id).filter(Boolean));
      const missing = items.filter(it => !dbSet.has(it.cid));

      const toCreate = []; const failures = [];
      for (const it of missing) {
        try {
          const dr = await fetch(it.url, { headers: { 'User-Agent': UA, 'Accept': 'text/html' } }); const dhtml = await dr.text();
          let imgs2 = []; let m;
          const reL = /data-large_image="([^"]+)"/g; while ((m = reL.exec(dhtml))) imgs2.push(m[1]);
          if (!imgs2.length) { const reS = /data-src="([^"]+\/wp-content\/uploads\/[^"]+)"/g; while ((m = reS.exec(dhtml))) imgs2.push(m[1]); }
          const norm = imgs2.map(u => u.replace(/-\d+x\d+(?=\.[a-z]+$)/i, '').replace(/-scaled(?=\.[a-z]+$)/i, ''));
          const filt = [...new Set(norm.filter(u => /\/uploads\//.test(u) && /\.(jpe?g|png|webp)$/i.test(u) && !/logo|icon|payment|emoji|favicon|button|banner|badge/i.test(u)))];
          const images = filt.length ? filt : (it.thumb ? [it.thumb] : []);
          let desc = '';
          const sdM = dhtml.match(/woocommerce-product-details__short-description">([\s\S]*?)<\/div>/); if (sdM) desc = stripTags(sdM[1]);
          if (!desc) { const mdM = dhtml.match(/<meta name="description" content="([^"]*)"/); if (mdM) desc = decodeEntities(mdM[1]); }
          const titleM = dhtml.match(/<title>([^<]*)<\/title>/);
          const pname = titleM ? decodeEntities(titleM[1].replace(/\s*[-–|]\s*Outback.*$/i, '').replace(/\s*\|\s*.*$/, '').trim()) : decodeURIComponent(it.url.split('/product/')[1] || '').replace(/\/$/, '');
          const size = inferSize(pname); const condition = inferCondition(pname); const type = inferType(pname);
          toCreate.push({
            name: pname, slug: decodeURIComponent((it.url.split('/product/')[1] || it.cid).replace(/\/$/, '')).slice(0, 200),
            container_id: it.cid, sku: '',
            description: desc || `${pname}. ${condition} ${size} shipping container — wind & watertight, ready for nationwide delivery.`,
            short_description: desc ? desc.slice(0, 300) : `${condition} ${size} shipping container.`,
            price: it.price, category: `${size} Containers`, condition, size, container_type: type,
            images, features: inferFeatures(pname), stock_quantity: 1, status: 'active',
            warranty: '1-Year Wind & Watertight Guarantee', delivery_estimate: '5-10 business days',
          });
        } catch (e) { failures.push({ cid: it.cid, error: String(e && e.message || e) }); }
      }
      let created = [];
      if (toCreate.length) {
        try { created = await base44.asServiceRole.entities.Product.bulkCreate(toCreate); }
        catch (e) { for (const p of toCreate) { try { const c = await base44.asServiceRole.entities.Product.create(p); created.push(c); } catch (e2) { failures.push({ cid: p.container_id, error: String(e2 && e2.message || e2) }); } } }
      }
      return Response.json({
        mode: 'containers', htmlLen: html.length, totalOnPage: items.length,
        missingCount: missing.length, createdCount: created.length,
        newIds: created.map(p => p.id),
        created: created.map(p => ({ id: p.id, name: p.name, container_id: p.container_id, price: p.price, images: (p.images || []).length })),
        failures,
        diag: { urlsLen: urls.length, cidsLen: cids.length, pricesLen: prices.length, imgsLen: imgs.length, sampleCids: cids.slice(0, 5), sampleUrls: urls.slice(0, 3) },
        allItems: items.map(it => ({ cid: it.cid, price: it.price, inDb: dbSet.has(it.cid) })),
      });
    }

    const limit = body.limit || 25;
    const offset = body.offset || 0;

    // 1. Scrape all listing pages
    const allItems = []; const seen = new Set();
    const pageStats = [];
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    for (let pg = 1; pg <= 16; pg++) {
      const url = pg === 1 ? 'https://outbackstoragecontainers.com/shop/' : `https://outbackstoragecontainers.com/shop/page/${pg}/`;
      let html = '';
      try {
        const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' } });
        if (!r.ok) { if (pg > 1) break; continue; }
        html = await r.text();
      } catch (e) { if (pg > 1) break; continue; }
      let items = parseListing(html);
      if (items.length === 0 && pg > 1) {
        await sleep(2500);
        try { const r2 = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'text/html' } }); html = await r2.text(); items = parseListing(html); } catch (e) {}
      }
      const liCount = (html.match(/<li class="product\b/g) || []).length;
      pageStats.push({ pg, liCount, parsed: items.length });
      if (items.length === 0 && pg > 1) break;
      for (const it of items) {
        if (!seen.has(it.url)) { seen.add(it.url); allItems.push(it); }
      }
      await sleep(900);
    }
    allItems.forEach(it => { it.container_id = it.sku || slugFromUrl(it.url); });

    // 2. DB products by container_id
    const dbProducts = []; let skip = 0;
    for (let iter = 0; iter < 20; iter++) {
      const batch = await base44.asServiceRole.entities.Product.filter({}, '-created_date', 500, skip);
      if (!batch || !batch.length) break;
      dbProducts.push(...batch); skip += batch.length;
      if (batch.length < 500) break;
    }
    const dbMap = new Map();
    dbProducts.forEach(p => { if (p.container_id) dbMap.set(p.container_id, p); });

    // 3. Missing + zero-price patches
    const missing = allItems.filter(it => !dbMap.has(it.container_id));
    const zeroPrice = allItems.filter(it => {
      const p = dbMap.get(it.container_id);
      return p && (!p.price || p.price === 0) && it.price > 0;
    });

    // 4. Create missing (sliced)
    const slice = missing.slice(offset, offset + limit);
    const toCreate = []; const failures = [];
    for (const it of slice) {
      try {
        let det = { images: [], description: '', price: 0 };
        if (it.price === 0 || it.thumb) {
          const r = await fetch(it.url); const html = await r.text(); det = parseDetail(html);
        }
        const accessory = isAccessory(it.name);
        const size = accessory ? '20FT' : inferSize(it.name);
        const condition = accessory ? 'New' : inferCondition(it.name);
        const type = accessory ? 'Accessory' : inferType(it.name);
        const images = det.images.length ? det.images : (it.thumb ? [it.thumb] : []);
        const price = it.price || det.price || 0;
        toCreate.push({
          name: it.name,
          slug: (slugFromUrl(it.url) || it.container_id).slice(0, 200),
          container_id: it.container_id,
          sku: '',
          description: det.description || `${it.name}. ${condition} ${accessory ? 'container accessory' : size + ' shipping container'} — ready for nationwide delivery.`,
          short_description: det.description ? det.description.slice(0, 300) : `${condition} ${accessory ? 'accessory' : size + ' container'}.`,
          price,
          category: accessory ? 'Accessories' : `${size} Containers`,
          condition, size, container_type: type,
          images, features: accessory ? ['Container Accessory', 'Installation Available'] : inferFeatures(it.name),
          stock_quantity: 1, status: 'active',
          warranty: accessory ? 'Manufacturer Warranty' : '1-Year Wind & Watertight Guarantee',
          delivery_estimate: accessory ? '3-7 business days' : '5-10 business days',
        });
      } catch (e) { failures.push({ sku: it.container_id, name: it.name, error: String(e && e.message || e) }); }
    }
    let created = [];
    if (toCreate.length) {
      try { created = await base44.asServiceRole.entities.Product.bulkCreate(toCreate); }
      catch (e) {
        for (const p of toCreate) {
          try { const c = await base44.asServiceRole.entities.Product.create(p); created.push(c); }
          catch (e2) { failures.push({ sku: p.container_id, error: String(e2 && e2.message || e2) }); }
        }
      }
    }

    // 5. Patch zero-price existing (cap 30)
    const patched = [];
    const patchSlice = zeroPrice.slice(0, 30);
    for (const it of patchSlice) {
      const p = dbMap.get(it.container_id);
      try {
        const updates = { price: it.price };
        if ((!p.images || p.images.length === 0) && it.thumb) updates.images = [it.thumb];
        await base44.asServiceRole.entities.Product.update(p.id, updates);
        patched.push({ id: p.id, container_id: it.container_id, price: it.price });
      } catch (e) { failures.push({ sku: it.container_id, patch: true, error: String(e && e.message || e) }); }
    }

    return Response.json({
      totalListing: allItems.length,
      pageStats,
      dbCount: dbProducts.length,
      totalMissing: missing.length,
      zeroPriceCount: zeroPrice.length,
      processedThisCall: toCreate.length,
      createdCount: created.length,
      patchedCount: patched.length,
      newIds: created.map(p => p.id),
      nextOffset: offset + limit < missing.length ? offset + limit : null,
      created: created.map(p => ({ id: p.id, name: p.name, container_id: p.container_id, price: p.price, images: (p.images || []).length })),
      patched,
      failures,
    });
  } catch (error) {
    return Response.json({ error: error.message, stack: error.stack }, { status: 500 });
  }
});