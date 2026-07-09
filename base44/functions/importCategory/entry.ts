import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

/* ---------- helpers ---------- */
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function stripTags(s) {
  return (s || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#\d+;/g, '')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ').trim();
}
function decodeEntities(s) {
  return (s || '')
    .replace(/&#\d+;/g, '')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
}
function htmlToText(s) { return stripTags(s); }

function normalizeImg(url) {
  return decodeEntities((url || '').replace(/-\d+x\d+(?=\.[a-z]+$)/i, '').replace(/-scaled(?=\.[a-z]+$)/i, '').replace(/-1024x768/i, '').replace(/-2048x1536/i, ''));
}
function imgBase(url) { return normalizeImg(url).replace(/\.[a-z]+$/i, ''); }

const SIZE_MAP = { '10': '10FT', '16': '16FT', '20': '20FT', '30': '30FT', '40': '40FT', '45': '45FT', '53': '53FT' };

function inferSizeFromTitle(title) {
  const m = title.match(/(\d+)\s*[′\']/);
  if (m && SIZE_MAP[m[1]]) return { size: SIZE_MAP[m[1]], sizeNum: m[1] };
  return { size: '20FT', sizeNum: '20' };
}
function inferCondition(tags, title) {
  const t = (tags || []).map((x) => x.toLowerCase()).join(' ');
  const n = (title || '').toLowerCase();
  if (t.includes('as-is') || t.includes('as is') || n.includes('as is')) return 'Used';
  if (t.includes('used') || n.includes('used')) return 'Used';
  if (t.includes('new-one-trip') || t.includes('one-trip') || n.includes('one trip') || n.includes('new')) return 'New';
  if (n.includes('like new')) return 'Like New';
  if (n.includes('refurb')) return 'Refurbished';
  return 'New';
}
function inferType(title, tags) {
  const n = (title || '').toLowerCase();
  const parts = [];
  if (n.includes('high cube') || n.includes('9.5') || n.includes("9'5") || tags.includes('high-cube')) parts.push('High Cube');
  if (n.includes('reefer') || n.includes('refriger')) parts.push('Reefer');
  if (n.includes('open side') || n.includes('side door')) parts.push('Open Side');
  if (n.includes('open top')) parts.push('Open Top');
  if (n.includes('double door')) parts.push('Double Door');
  if (n.includes('tri-door') || n.includes('tri door')) parts.push('Tri-Door');
  if (n.includes('roll door') || n.includes('roll-up')) parts.push('Roll-Up Door');
  if (n.includes('four side') || n.includes('4 side')) parts.push('Four-Side Door');
  if (n.includes('stiff hinge')) parts.push('Stiff Hinge Doors');
  return parts.length ? parts.join(' with ') : 'Standard';
}
function inferColor(title) {
  const n = (title || '').toLowerCase();
  const colors = ['beige', 'white', 'blue', 'green', 'gray', 'grey', 'red', 'tan', 'black', 'brown', 'cream', 'rust'];
  for (const c of colors) if (n.includes(c)) return c.toUpperCase();
  return '';
}
function extractBullets(shortDescHtml) {
  const bullets = [];
  const liRe = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let m;
  while ((m = liRe.exec(shortDescHtml || ''))) bullets.push(stripTags(m[1]));
  return bullets.filter((b) => b.length);
}
function buildFeatures(title, tags, bullets) {
  const n = (title || '').toLowerCase();
  const f = new Set();
  const cond = inferCondition(tags, title);
  const type = inferType(title, tags);
  const color = inferColor(title);
  const { size } = inferSizeFromTitle(title);
  f.add(`${size} Standard Length`);
  if (type.includes('High Cube')) f.add("High Cube (9.5' Tall)");
  else f.add("Standard Height (8.5' Tall)");
  if (cond === 'New') f.add('One-Trip (New) Condition');
  else if (cond === 'Used') f.add('Used — Wind & Watertight');
  if (type.includes('Reefer')) f.add('Reefer (Refrigerated) Unit');
  if (type.includes('Open Side')) f.add('Open Side Doors');
  if (type.includes('Open Top')) f.add('Open Top Configuration');
  if (type.includes('Double Door')) f.add('Double Doors (Both Ends)');
  if (type.includes('Tri-Door')) f.add('Tri-Door Configuration');
  if (type.includes('Roll-Up')) f.add('Roll-Up Door Installed');
  if (type.includes('Four-Side')) f.add('Four-Side Door Openings');
  if (color) f.add(`${color} Exterior`);
  f.add('Corten Steel Construction');
  f.add('Marine Plywood Floor');
  f.add('Cam-Lock Door Hardware');
  f.add('Wind & Watertight Guarantee');
  // include source bullets that look like feature facts
  for (const b of bullets) {
    const bl = b.toLowerCase();
    if (bl.length < 80 && !bl.includes('this container') && !bl.includes('once in the us')) {
      f.add(b.replace(/^[-•]\s*/, ''));
    }
  }
  return [...f];
}

// Compact standard specs by size (external L x W x H ft, weight lbs)
const STD_SPECS = {
  '10FT': { external_l: 10, external_w: 8, external_h: 8.5, internal_l: 9.4, internal_w: 7.7, internal_h: 7.8, weight_lbs: 2640 },
  '16FT': { external_l: 16, external_w: 8, external_h: 8.5, internal_l: 15.4, internal_w: 7.7, internal_h: 7.8, weight_lbs: 3000 },
  '20FT': { external_l: 20, external_w: 8, external_h: 8.5, internal_l: 19.4, internal_w: 7.7, internal_h: 7.8, weight_lbs: 4840 },
  '30FT': { external_l: 30, external_w: 8, external_h: 8.5, internal_l: 29.4, external_w2: 8, internal_w2: 7.7, internal_h: 7.8, weight_lbs: 6900 },
  '40FT': { external_l: 40, external_w: 8, external_h: 8.5, internal_l: 39.4, internal_w: 7.7, internal_h: 7.8, weight_lbs: 8160 },
  '45FT': { external_l: 45, external_w: 8, external_h: 9.5, internal_l: 44.4, internal_w: 7.7, internal_h: 8.8, weight_lbs: 9200 },
  '53FT': { external_l: 53, external_w: 8.5, external_h: 9.5, internal_l: 52.4, internal_w: 8.2, internal_h: 8.8, weight_lbs: 10500 },
};
function buildSpecifications(size, type, dims) {
  const base = STD_SPECS[size] || STD_SPECS['20FT'];
  const isHC = (type || '').toLowerCase().includes('high cube');
  const extH = isHC ? 9.5 : base.external_h;
  const intH = isHC ? 8.8 : base.internal_h;
  const spec = {
    external_dimensions: `${base.external_l}' L x ${base.external_w}' W x ${extH}' H`,
    internal_dimensions: `${base.internal_l}' L x ${base.internal_w}' W x ${intH}' H`,
    weight: `${base.weight_lbs} lbs`,
    floor_type: '27mm Marine Plywood',
    door_type: 'Cam-Lock Corten Steel',
    material: 'Corten Steel (CORTEN-A/B)',
    color: inferColor(dims?.title || ''),
  };
  return spec;
}
function cleanTitle(t) {
  return (t || '')
    .replace(/^\*+\s*UNIQUE\s*\*+\s*/i, '')
    .replace(/\*+/g, ' ')
    .replace(/\s*-\s*-/g, ' – ')
    .replace(/(\w)\s*[-–]\s*([A-Z(])/g, '$1 – $2')
    .replace(/\s+/g, ' ')
    .trim();
}
function parseDimensions(title) {
  const m = (title || '').match(/(\d+)\s*[′\']\s*x\s*(\d+)\s*[′\']\s*x\s*([\d.]+)\s*[′\']/i);
  if (!m) return null;
  return { length: m[1] + 'ft', width: m[2] + 'ft', height: m[3] + 'ft' };
}
function typeCode(type) {
  const t = (type || '').toLowerCase();
  if (t.includes('high cube')) return 'HC';
  if (t.includes('open side')) return 'OS';
  if (t.includes('open top')) return 'OT';
  if (t.includes('roll-up')) return 'RD';
  if (t.includes('double door')) return 'DD';
  if (t.includes('tri-door')) return 'TD';
  if (t.includes('four-side')) return 'FD';
  return 'GP';
}
function genSku(size, type, set) {
  const sizeNum = size.replace('FT', '');
  const prefix = `OC-${sizeNum}${typeCode(type)}`;
  let sku, a = 0;
  do { sku = `${prefix}-${String(100 + Math.floor(Math.random() * 900))}`; a++; } while (set.has(sku) && a < 100);
  set.add(sku);
  return sku;
}

/* ---------- page parsing ---------- */
function parseListingCards(html) {
  // unique product URLs in document order
  const urlAll = [...html.matchAll(/href="(https:\/\/outbackstoragecontainers\.com\/product\/[^"]+)"/g)].map((m) => decodeEntities(m[1]));
  const urls = [];
  urlAll.forEach((u) => { if (urls[urls.length - 1] !== u) urls.push(u); });

  // container IDs in order
  const cidRe = /Container ID[:\s]*(?:<[^>]+>\s*)*([A-Z]{3,5}\d{4,7}-\d)/g;
  const cids = [...html.matchAll(cidRe)].map((m) => m[1]);

  // prices in order — source uses &#36; entity inside a span, tags between symbol and digits
  const prices = [...html.matchAll(/(?:&#36;|\$)(?:<[^>]+>)*\s*([\d,]{3,})/g)].map((m) => parseInt(m[1].replace(/,/g, '')));

  // thumbnails in order (first product image per card)
  const thumbAll = [...html.matchAll(/src="(https:\/\/outbackstoragecontainers\.com\/wp-content\/uploads\/[^"]+\.(?:jpe?g|png|webp))"/g)]
    .map((m) => decodeEntities(m[1]))
    .filter((u) => !/logo|icon|payment|emoji|favicon|button|banner|badge|avatar|spinner|loader|credit/i.test(u));

  // sizes from product-category/containers/N links in order
  const sizeLinks = [...html.matchAll(/product-category\/containers\/(\d+)\//g)].map((m) => m[1]);

  // NOTE: listing-page tags are global (not per-card) and would contaminate every
  // product. Per-product tags are scraped from each detail page in parseDetail().
  const n = Math.min(urls.length, cids.length || urls.length, prices.length || urls.length);
  const cards = [];
  for (let i = 0; i < n; i++) {
    cards.push({ url: urls[i], containerId: cids[i] || '', price: prices[i] || 0, thumb: thumbAll[i] || '', sizeNum: sizeLinks[i] || '', tags: [] });
  }
  if (cards.length === 0 && urls.length) {
    for (let i = 0; i < urls.length; i++) cards.push({ url: urls[i], containerId: '', price: prices[i] || 0, thumb: thumbAll[i] || '', sizeNum: sizeLinks[i] || '', tags: [] });
  }
  return { cards, diag: { urlsLen: urls.length, cidsLen: cids.length, pricesLen: prices.length, thumbsLen: thumbAll.length, sizeLinksLen: sizeLinks.length, sampleCids: cids.slice(0, 5), samplePrices: prices.slice(0, 5) } };
}

function parseDetail(html) {
  // title
  let title = '';
  const titleM = html.match(/<h1[^>]*class="[^"]*product_title[^"]*"[^>]*>([\s\S]*?)<\/h1>/i);
  if (titleM) title = stripTags(titleM[1]);
  if (!title) { const tM = html.match(/<title>([^<]*)<\/title>/); if (tM) title = decodeEntities(tM[1].replace(/\s*[-–|]\s*Outback.*$/i, '').replace(/\s*\|\s*.*$/, '').trim()); }

  // short description (keep html + text)
  let shortHtml = '';
  const sdM = html.match(/woocommerce-product-details__short-description">([\s\S]*?)<\/div>/i);
  if (sdM) shortHtml = sdM[1].trim();
  const shortText = stripTags(shortHtml);

  // long description — try several containers
  let longHtml = '';
  const selectors = [
    /id="tab-description"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i,
    /woocommerce-Tabs-panel--description[\s\S]*?>([\s\S]*?)<\/div>\s*<\/div>/i,
    /woocommerce-product-description[\s\S]*?>([\s\S]*?)<\/div>/i,
    /class="[^"]*woocommerce-product-content[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
    /<div class="entry-content">([\s\S]*?)<\/div>/i,
  ];
  for (const re of selectors) { const m = html.match(re); if (m && stripTags(m[1]).length > 40) { longHtml = m[1].trim(); break; } }
  const longText = stripTags(longHtml);

  // gallery images
  let imgs = [];
  let m;
  const reLarge = /data-large_image="([^"]+)"/g;
  while ((m = reLarge.exec(html))) imgs.push(decodeEntities(m[1]));
  if (imgs.length === 0) { const reSrc = /data-src="([^"]+\/wp-content\/uploads\/[^"]+)"/g; while ((m = reSrc.exec(html))) imgs.push(decodeEntities(m[1])); }
  if (imgs.length === 0) { const reImg = /<img[^>]+src="([^"]+\/wp-content\/uploads\/[^"]+)"/g; while ((m = reImg.exec(html))) imgs.push(decodeEntities(m[1])); }
  imgs = imgs.map(normalizeImg).filter((u) => /\/uploads\//.test(u) && /\.(jpe?g|png|webp)$/i.test(u) && !/logo|icon|payment|emoji|favicon|button|banner|badge|avatar|spinner|loader|credit|recaptcha/i.test(u));
  const uniqueImgs = [...new Set(imgs)];

  // price — source uses &#36; entity for $
  let price = 0;
  let priceDebug = '';
  const pblk = html.match(/<p class="price">([\s\S]{0,500})/i) || html.match(/class="[^"]*woocommerce-Price-amount[^"]*"[\s\S]{0,300}/i) || html.match(/product-price[\s\S]{0,400}/i);
  if (pblk) {
    priceDebug = pblk[0].slice(0, 300);
    const ins = pblk[1] ? pblk[1].match(/<ins>[\s\S]*?(?:&#36;|\$)(?:<[^>]+>)*\s*([\d,]+)/i) : null;
    const pm = ins || (pblk[1] ? pblk[1].match(/(?:&#36;|\$)(?:<[^>]+>)*\s*([\d,]{3,})/i) : null) || pblk[0].match(/(?:&#36;|\$)(?:<[^>]+>)*\s*([\d,]{3,})/i);
    if (pm) price = parseInt(pm[1].replace(/,/g, ''));
  }
  if (!price) { const pm2 = html.match(/(?:&#36;|\$)(?:<[^>]+>)*\s*([\d,]{3,})/i); if (pm2) { price = parseInt(pm2[1].replace(/,/g, '')); priceDebug = (priceDebug || pm2[0].slice(0, 200)); } }
  if (!price) { const anyPrice = html.match(/[\s\S]{200}product-price[\s\S]{0,300}/i); if (anyPrice) priceDebug = (priceDebug || anyPrice[0].slice(0, 400)); }

  // container id
  let containerId = '';
  const cidM = html.match(/Container ID[:\s]*(?:<[^>]+>\s*)*([A-Z]{3,5}\d{4,7}-\d)/);
  if (cidM) containerId = cidM[1];

  // tags
  const tags = [...new Set([...html.matchAll(/product-tag\/([\w-]+)\//g)].map((m) => m[1]))];

  // size from category link or title
  const sizeCatM = html.match(/product-category\/containers\/(\d+)\//);
  const sizeNum = sizeCatM ? sizeCatM[1] : '';

  // shop_attributes table (additional info)
  const specs = {};
  const saM = html.match(/<table[^>]*class="[^"]*shop_attributes[^"]*"[\s\S]*?<\/table>/i);
  if (saM) {
    const rows = [...saM[0].matchAll(/<tr[\s\S]*?<th[^>]*>([\s\S]*?)<\/th>[\s\S]*?<td[^>]*>([\s\S]*?)<\/td>/gi)];
    for (const r of rows) { const k = stripTags(r[1]).toLowerCase().replace(/\s+/g, '_'); const v = stripTags(r[2]); if (k && v) specs[k] = v; }
  }

  return { title, shortHtml, shortText, longHtml, longText, images: uniqueImgs, price, containerId, tags, sizeNum, specs, priceDebug };
}

/* ---------- featured image selection ---------- */
const BAD_KW = ['detail', 'close', 'closeup', 'diagram', 'schematic', 'drawing', 'label', 'logo', 'icon', 'spec', 'chart', 'texture', 'weld', 'hinge', 'lock', 'vent', 'blueprint', 'floor-plan', 'floorplan'];
const GOOD_KW = ['hero', 'main', 'front', 'side', 'exterior', 'full', 'yard', 'port', 'overview', 'whole', 'angle', 'img'];

function orderGallery(images, listingThumb) {
  if (!images.length) return [];
  const thumbBase = listingThumb ? imgBase(listingThumb) : '';
  const scored = images.map((url, i) => {
    const u = url.toLowerCase();
    let score = i === 0 ? 3 : 0;
    if (thumbBase && imgBase(url) === thumbBase) score += 20;
    BAD_KW.forEach((k) => { if (u.includes(k)) score -= 40; });
    GOOD_KW.forEach((k) => { if (u.includes(k)) score += 4; });
    return { url, i, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.url);
}

/* ---------- main ---------- */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden — admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const url = body.url;
    if (!url) return Response.json({ error: 'Missing "url" (category URL)' }, { status: 400 });
    const dryRun = body.dryRun === true;
    const limit = body.limit || 50;
    const offset = body.offset || 0;
    const sleepMs = body.sleepMs || 1200;

    // pagination: fetch page 1..N until no new product URLs
    const allCards = []; const seenUrls = new Set(); const diagPages = [];
    for (let pg = 1; pg <= 20; pg++) {
      const pageUrl = pg === 1 ? url : (url + '&paged=' + pg);
      let html = '';
      try {
        const r = await fetch(pageUrl, { headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' } });
        if (!r.ok) { diagPages.push({ pg, status: r.status, cards: 0 }); break; }
        html = await r.text();
      } catch (e) { diagPages.push({ pg, error: String(e && e.message || e), cards: 0 }); break; }
      const { cards, diag } = parseListingCards(html);
      let newCount = 0;
      for (const c of cards) { if (!seenUrls.has(c.url)) { seenUrls.add(c.url); allCards.push(c); newCount++; } }
      diagPages.push({ pg, cards: cards.length, new: newCount, diag });
      if (cards.length === 0 || newCount === 0) break;
      await sleep(sleepMs);
    }

    const targets = allCards.slice(offset, offset + limit);
    const toCreate = []; const failures = []; const previews = [];

    // existing container_ids for dedup
    const dbAll = []; let s = 0;
    for (let iter = 0; iter < 20; iter++) { const b = await base44.asServiceRole.entities.Product.filter({}, '-created_date', 500, s); if (!b || !b.length) break; dbAll.push(...b); s += b.length; if (b.length < 500) break; }
    const dbSet = new Set(dbAll.map((p) => p.container_id).filter(Boolean));
    const skuSet = new Set(dbAll.map((p) => p.sku).filter(Boolean));

    for (const card of targets) {
      try {
        // Early dedup: skip the detail-page fetch entirely when the listing-page
        // container_id is already in the DB (major speedup for tag/overlap imports).
        if (card.containerId && dbSet.has(card.containerId)) {
          previews.push({ skipped: true, url: card.url, containerId: card.containerId, reason: 'already in DB (early)' });
          continue;
        }
        let det = { title: '', shortHtml: '', shortText: '', longHtml: '', longText: '', images: [], price: 0, containerId: '', tags: [], sizeNum: '', specs: {} };
        const r = await fetch(card.url, { headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' } });
        if (r.ok) { const dhtml = await r.text(); det = parseDetail(dhtml); }

        const title = cleanTitle(det.title || decodeURIComponent((card.url.split('/product/')[1] || '').replace(/\/$/, '')).replace(/-/g, ' '));
        const price = det.price || card.price || 0;
        const containerId = det.containerId || card.containerId || '';
        const tags = [...new Set([...(det.tags || []), ...(card.tags || [])])];
        const { size, sizeNum: tSizeNum } = inferSizeFromTitle(title);
        const sizeNum = det.sizeNum || card.sizeNum || tSizeNum;
        const sizeFinal = SIZE_MAP[sizeNum] || size;
        const condition = inferCondition(tags, title);
        const type = inferType(title, tags);
        const bullets = extractBullets(det.shortHtml);
        const features = buildFeatures(title, tags, bullets);
        const dims = parseDimensions(title);
        const specs = { ...buildSpecifications(sizeFinal, type, { title }), ...det.specs };
        const images = orderGallery(det.images, card.thumb);

        if (dbSet.has(containerId)) { previews.push({ skipped: true, url: card.url, containerId, reason: 'already in DB' }); continue; }

        const slug = decodeURIComponent((card.url.split('/product/')[1] || containerId || title.toLowerCase().replace(/\s+/g, '-')).replace(/\/$/, '')).slice(0, 200);
        const shortDesc = det.shortText || `${condition} ${sizeFinal} shipping container — wind & watertight, ready for nationwide delivery.`;
        const longDesc = det.longText || det.shortText || `${title}. ${condition} ${sizeFinal} ${type} shipping container. ${bullets.join('. ')}. Wind & watertight, Corten steel construction, marine plywood floor, cam-lock doors. Ready for nationwide tilt-bed or flatbed delivery.`;

        const record = {
          name: title,
          slug,
          sku: genSku(sizeFinal, type, skuSet),
          container_id: containerId,
          description: longDesc,
          short_description: shortDesc.slice(0, 400),
          price,
          category: `${sizeFinal} Containers`,
          condition,
          size: sizeFinal,
          container_type: type,
          images,
          features,
          specifications: specs,
          dimensions: dims || { length: sizeFinal, width: '8ft', height: type.toLowerCase().includes('high cube') ? '9.5ft' : '8.5ft' },
          weight: specs.weight || '',
          applications: ['Storage', 'Shipping', 'Workshop', 'On-Site Office', 'Equipment Housing'],
          status: 'active',
          featured: false,
          best_seller: false,
          new_arrival: condition === 'New',
          stock_quantity: 1,
          rating: 0,
          review_count: 0,
          warranty: '1-Year Wind & Watertight Guarantee',
          delivery_estimate: '5-10 business days',
        };
        toCreate.push(record);
        previews.push({ url: card.url, name: title.slice(0, 60), containerId, price, size: sizeFinal, condition, type, images: images.length, features: features.length, hasLongDesc: !!det.longText, hasShortDesc: !!det.shortText, priceDebug: (det.priceDebug || '').slice(0, 400) });
        await sleep(sleepMs);
      } catch (e) {
        failures.push({ url: card.url, error: String(e && e.message || e) });
      }
    }

    let created = [];
    if (!dryRun && toCreate.length) {
      try { created = await base44.asServiceRole.entities.Product.bulkCreate(toCreate); }
      catch (e) {
        for (const p of toCreate) { try { const c = await base44.asServiceRole.entities.Product.create(p); created.push(c); } catch (e2) { failures.push({ url: p.slug, error: String(e2 && e2.message || e2) }); } }
      }
    }

    // generate PDF documents for created products (best-effort)
    if (!dryRun && created.length) {
      try { await base44.asServiceRole.functions.invoke('generateProductDocuments', { productIds: created.map((p) => p.id) }); } catch (e) {}
    }

    return Response.json({
      url, dryRun, totalCards: allCards.length, processed: targets.length,
      createdCount: created.length, newIds: created.map((p) => p.id),
      failures,
      pages: diagPages,
      created: created.map((p) => ({ id: p.id, name: p.name, container_id: p.container_id, price: p.price, images: (p.images || []).length })),
      previews,
    });
  } catch (error) {
    return Response.json({ error: error.message, stack: error.stack }, { status: 500 });
  }
});