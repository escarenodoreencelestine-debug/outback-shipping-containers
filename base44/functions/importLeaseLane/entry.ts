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
function normalizeImg(url) {
  return decodeEntities((url || '').replace(/-\d+x\d+(?=\.[a-z]+$)/i, '').replace(/-scaled(?=\.[a-z]+$)/i, '').replace(/-300x300/i, ''));
}
function imgBase(url) { return normalizeImg(url).replace(/\.[a-z]+$/i, ''); }

const SIZE_MAP = { '10': '10FT', '16': '16FT', '20': '20FT', '21': '20FT', '24': '20FT', '30': '30FT', '40': '40FT', '45': '45FT', '48': '40FT', '53': '53FT' };

function inferSize(title) {
  const t = (title || '');
  const m = t.match(/(\d+)\s*(?:ft|FT|′|')/i);
  if (m && SIZE_MAP[m[1]]) return SIZE_MAP[m[1]];
  const m2 = t.match(/(\d+)\s*m\b/i);
  if (m2) { const mVal = parseInt(m2[1]); if (mVal >= 12) return '40FT'; if (mVal >= 6) return '20FT'; }
  if (t.match(/4\s*bedroom|2\s*story|villa/i)) return '40FT';
  return '20FT';
}
function inferKind(title, tags) {
  const n = (title || '').toLowerCase();
  const t = (tags || []).join(' ').toLowerCase();
  if (n.includes('pool') || n.includes('swim')) return 'pool';
  if (n.includes('office') || n.includes('canteen') || n.includes('cabin office')) return 'office';
  if (n.includes('bar') || n.includes('kitchen')) return 'commercial';
  if (n.includes('reefer') || n.includes('refriger')) return 'reefer';
  return 'home';
}
function inferType(title, tags) {
  const n = (title || '').toLowerCase();
  const t = (tags || []).join(' ').toLowerCase();
  const parts = [];
  if (n.includes('bar')) parts.push('Container Bar');
  if (n.includes('villa') || n.includes('modular') || n.includes('2 story') || n.includes('4 bedroom')) parts.push('Modular Villa');
  if (n.includes('cabin')) parts.push('Cabin');
  if (n.includes('office') || n.includes('canteen')) parts.push('Office');
  if (n.includes('luxury') || n.includes('premium')) parts.push('Luxury Home');
  if (n.includes('tiny') || n.includes('turnkey')) parts.push('Tiny Home');
  if (n.includes('adu') || t.includes('adu')) parts.push('ADU');
  if (n.includes('reefer') || n.includes('refriger')) parts.unshift('Reefer');
  if (n.includes('pool') || n.includes('swim')) parts.unshift('Swimming Pool');
  if (n.includes('high cube') || n.includes('9.5')) parts.push('High Cube');
  if (parts.length === 0) parts.push('Container Home');
  return parts.join(' with ');
}
function inferCondition(title) {
  const n = (title || '').toLowerCase();
  if (n.includes('one-trip') || n.includes('one trip') || n.includes('new')) return 'New';
  if (n.includes('used')) return 'Used';
  if (n.includes('like new')) return 'Like New';
  return 'New';
}

function cleanTitle(t) {
  return (t || '')
    .replace(/\*+/g, ' ')
    .replace(/\s*[-–]\s*-/g, ' – ')
    .replace(/(\w)\s*[-–]\s*([A-Z(])/g, '$1 – $2')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePrice(text) {
  const m = text.match(/\$([\d,]+(?:\.\d+)?)/);
  return m ? parseFloat(m[1].replace(/,/g, '')) : 0;
}

function buildFeatures(description, title) {
  const f = new Set();
  const n = (title || '').toLowerCase();
  // Extract from "Features" section bullet list
  const featMatch = description.match(/Features[\s\S]*?(?=Specifications|Optional Upgrades|Perfect For|Shipping|$)/i);
  const sectionText = featMatch ? featMatch[0] : description;
  const bullets = [...sectionText.matchAll(/^[-•]\s*(.+)$/gm)].map(m => m[1].trim());
  for (const b of bullets) {
    if (b.length > 5 && b.length < 80) f.add(b);
  }
  // Fallback inferred features
  if (f.size === 0) {
    if (n.includes('reefer') || n.includes('refriger')) {
      f.add('Reefer (Refrigerated) Unit');
      f.add('Temperature-Controlled Storage');
      f.add('Insulated Steel Construction');
      f.add('Refrigeration Compressor System');
      f.add('Corten Steel Construction');
      f.add('Marine Plywood / T-Bar Floor');
      f.add('Wind & Watertight');
      f.add('Double Doors (Both Ends)');
      if (description.toLowerCase().includes('high cube') || n.includes('high cube')) f.add("High Cube (9.5' Tall)");
      if (n.includes('used')) f.add('Used — Wind & Watertight');
      else f.add('One-Trip (New) Condition');
    }
    if (n.includes('pool') || n.includes('swim')) {
      f.add('Corten Steel Construction', 'Internal Liner System', 'Filtration System Included', 'Pool Pump & Equipment', 'Stairs / Entry Ladder', 'Rust-Resistant Coating');
      if (description.toLowerCase().includes('glass')) f.add('Glass Viewing Window');
      if (description.toLowerCase().includes('heater') || description.toLowerCase().includes('heat pump')) f.add('Pool Heater');
      if (description.toLowerCase().includes('led') || description.toLowerCase().includes('light')) f.add('LED Lighting');
      if (description.toLowerCase().includes('cover')) f.add('Pool Cover');
    }
    if (n.includes('insulat') || description.toLowerCase().includes('insulat')) f.add('Fully Insulated');
    if (n.includes('hvac') || description.toLowerCase().includes('mini-split') || description.toLowerCase().includes('hvac')) f.add('HVAC / Mini-Split');
    if (description.toLowerCase().includes('plumbing')) f.add('Plumbing System');
    if (description.toLowerCase().includes('electrical')) f.add('Electrical Package');
    if (description.toLowerCase().includes('kitchen')) f.add('Kitchen / Kitchenette');
    if (description.toLowerCase().includes('bathroom')) f.add('Bathroom');
    if (description.toLowerCase().includes('spray foam')) f.add('Spray Foam Insulation');
    if (description.toLowerCase().includes('free delivery') || description.toLowerCase().includes('free shipping')) f.add('Free Nationwide Delivery');
  }
  return [...f];
}

function buildSpecifications(description, size, type) {
  const isReefer = (type || '').toLowerCase().includes('reefer');
  if (isReefer) {
    const spec = {
      size: size,
      construction: 'Corten Steel Refrigerated Container (Reefer)',
      insulation: 'Polyurethane Foam Insulation',
      floor_type: 'T-Bar Aluminum Floor',
      refrigeration_unit: 'Carrier / Thermo King',
    };
    const extM = description.match(/External Dimensions[^:]*:\s*([\d,.]+)\s*x\s*([\d,.]+)\s*x\s*([\d,.]+)\s*mm/i);
    if (extM) spec.external_dimensions_mm = `${extM[1]} x ${extM[2]} x ${extM[3]} mm`;
    const intM = description.match(/Internal Dimensions[^:]*:\s*([\d,.]+)\s*x\s*([\d,.]+)\s*x\s*([\d,.]+)\s*mm/i);
    if (intM) spec.internal_dimensions_mm = `${intM[1]} x ${intM[2]} x ${intM[3]} mm`;
    const volM = description.match(/Volume:\s*([\d.]+)\s*m/i);
    if (volM) spec.volume = `${volM[1]} m³`;
    const wtM = description.match(/Tare Weight:\s*([\d,.]+)\s*kg/i);
    if (wtM) spec.tare_weight = `${wtM[1]} kgs`;
    return spec;
  }
  const spec = {
    size: size,
    construction: 'One-Trip Corten Steel Shipping Container',
    insulation: 'Spray Foam Insulation',
    floor_type: 'Luxury Vinyl / Marine Plywood',
  };
  // Try to extract dimensions from description
  const dimMatch = description.match(/Length:\s*(\d+)\s*ft[\s\S]*?Width:\s*(\d+)\s*ft[\s\S]*?Height:\s*([\d′'"]+)/i);
  if (dimMatch) {
    spec.external_dimensions = `${dimMatch[1]}' L x ${dimMatch[2]}' W x ${dimMatch[3]}' H`;
  }
  if (description.toLowerCase().includes('mini-split') || description.toLowerCase().includes('hvac')) {
    const hvacMatch = description.match(/(\d[\d,]*)\s*BTU/i);
    spec.hvac = hvacMatch ? `${hvacMatch[1]} BTU Mini-Split` : 'Mini-Split HVAC';
  }
  if (description.toLowerCase().includes('tankless')) spec.water_heater = 'Tankless Water Heater';
  if (description.toLowerCase().includes('pex')) spec.plumbing = 'PEX Plumbing System';
  if (description.toLowerCase().includes('quartz')) spec.countertops = 'Quartz Countertops';
  return spec;
}

/* ---------- listing page parsing ---------- */
function parseListing(html) {
  const items = [];
  // Product URLs in order
  const urlRe = /href="(https:\/\/leaselanecontainers\.com\/product\/[^"]+)"/g;
  const urls = [];
  let m;
  while ((m = urlRe.exec(html))) {
    const u = decodeEntities(m[1]);
    if (urls[urls.length - 1] !== u) urls.push(u);
  }

  // Thumbnails in order
  const thumbRe = /src="(https:\/\/leaselanecontainers\.com\/wp-content\/uploads\/[^"]+\.(?:jpe?g|png|webp))"/g;
  const thumbs = [];
  while ((m = thumbRe.exec(html))) {
    const u = decodeEntities(m[1]);
    if (!/logo|icon|payment|emoji|favicon|button|banner|badge|avatar|spinner|loader|credit|visa|mastercard|amex|discover|paypal|apple/i.test(u)) {
      if (thumbs[thumbs.length - 1] !== u) thumbs.push(u);
    }
  }

  // Prices — sale price (ins) and regular price (del)
  const priceBlocks = [];
  const cardRe = /<li class="product\b[\s\S]*?<\/li>/gi;
  while ((m = cardRe.exec(html))) {
    const card = m[0];
    const delM = card.match(/<del[^>]*>[\s\S]*?(?:&#36;|\$)(?:<[^>]*>|\s)*([\d,]+(?:\.\d+)?)/i);
    const insM = card.match(/<ins[^>]*>[\s\S]*?(?:&#36;|\$)(?:<[^>]*>|\s)*([\d,]+(?:\.\d+)?)/i);
    const regM = card.match(/(?:class="[^"]*Price-amount[^"]*"|woocommerce-Price-amount)[\s\S]*?(?:&#36;|\$)(?:<[^>]*>|\s)*([\d,]+(?:\.\d+)?)/i);
    priceBlocks.push({
      regular: delM ? parseFloat(delM[1].replace(/,/g, '')) : 0,
      sale: insM ? parseFloat(insM[1].replace(/,/g, '')) : 0,
      any: regM ? parseFloat(regM[1].replace(/,/g, '')) : 0,
    });
  }

  // Ratings
  const ratingRe = /Rated\s*(?:<[^>]*>)?\s*<strong[^>]*>([\d.]+)<\/strong>[\s\S]*?out of 5/gi;
  const ratings = [];
  while ((m = ratingRe.exec(html))) ratings.push(parseFloat(m[1]));

  for (let i = 0; i < urls.length; i++) {
    const slug = decodeURIComponent((urls[i].split('/product/')[1] || '').replace(/\/$/, ''));
    const pb = priceBlocks[i] || {};
    items.push({
      url: urls[i],
      slug,
      thumb: thumbs[i] || '',
      regularPrice: pb.regular || 0,
      salePrice: pb.sale || 0,
      anyPrice: pb.any || 0,
      rating: ratings[i] || 0,
    });
  }
  return items;
}

/* ---------- detail page parsing ---------- */
function parseDetail(html) {
  // Title
  let title = '';
  const titleM = html.match(/<h1[^>]*class="[^"]*product_title[^"]*"[^>]*>([\s\S]*?)<\/h1>/i);
  if (titleM) title = stripTags(titleM[1]);
  if (!title) { const tM = html.match(/<title>([^<]*)<\/title>/); if (tM) title = decodeEntities(tM[1].replace(/\s*[-–|]\s*Lease Lane.*$/i, '').replace(/\s*\|\s*.*$/, '').trim()); }

  // SKU
  let sku = '';
  const skuM = html.match(/<span class="sku">([^<]+)<\/span>/i) || html.match(/SKU:\s*<\/span>\s*<span[^>]*>([^<]+)</i) || html.match(/SKU:\s*([A-Z0-9-]+)/i);
  if (skuM) sku = skuM[1].trim();

  // Gallery images — full size
  let imgs = [];
  const reLarge = /data-large_image="([^"]+)"/g;
  let m;
  while ((m = reLarge.exec(html))) imgs.push(decodeEntities(m[1]));
  if (imgs.length === 0) {
    const reSrc = /data-src="([^"]+\/wp-content\/uploads\/[^"]+)"/g;
    while ((m = reSrc.exec(html))) imgs.push(decodeEntities(m[1]));
  }
  if (imgs.length === 0) {
    const reImg = /<img[^>]+src="([^"]+\/wp-content\/uploads\/[^"]+)"/g;
    while ((m = reImg.exec(html))) imgs.push(decodeEntities(m[1]));
  }
  imgs = imgs.map(normalizeImg).filter((u) => /\/uploads\//.test(u) && /\.(jpe?g|png|webp|avif)$/i.test(u) && !/logo|icon|payment|emoji|favicon|button|banner|badge|avatar|spinner|loader|credit|visa|mastercard|amex|discover|paypal|apple|recaptcha|checkout/i.test(u));
  const uniqueImgs = [...new Set(imgs)];

  // Prices — source uses &#36; entity for $
  // Truncate at related/upsell products to avoid picking up their prices
  const mainHtml = html.split(/class="[^"]*\b(?:related|upsells|cross-sells)\b[^"]*"/i)[0];
  let regularPrice = 0, salePrice = 0;
  const delM = mainHtml.match(/<del[^>]*>[\s\S]*?(?:&#36;|\$)(?:<[^>]*>|\s)*([\d,]+(?:\.\d+)?)/i);
  const insM = mainHtml.match(/<ins[^>]*>[\s\S]*?(?:&#36;|\$)(?:<[^>]*>|\s)*([\d,]+(?:\.\d+)?)/i);
  if (delM) regularPrice = parseFloat(delM[1].replace(/,/g, ''));
  if (insM) salePrice = parseFloat(insM[1].replace(/,/g, ''));
  if (!salePrice && !regularPrice) {
    const pm = mainHtml.match(/woocommerce-Price-amount[\s\S]*?(?:&#36;|\$)(?:<[^>]*>|\s)*([\d,]+(?:\.\d+)?)/i);
    if (pm) regularPrice = parseFloat(pm[1].replace(/,/g, ''));
  }

  // Rating + review count
  let rating = 0, reviewCount = 0;
  const ratingM = html.match(/Rated\s*<strong[^>]*>([\d.]+)<\/strong>/i);
  if (ratingM) rating = parseFloat(ratingM[1]);
  const reviewM = html.match(/class="count">(\d+)<\/span>\s*customer reviews/i) || html.match(/based on\s*(?:<[^>]*>)?\s*(\d+)\s*customer/i);
  if (reviewM) reviewCount = parseInt(reviewM[1]);

  // Tags
  const tags = [...new Set([...html.matchAll(/product-tag\/([\w-]+)\//g)].map((m) => m[1]))];

  // Description
  let descHtml = '';
  const descM = html.match(/id="tab-description"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i) || html.match(/woocommerce-Tabs-panel--description[\s\S]*?>([\s\S]*?)<\/div>\s*<\/div>/i);
  if (descM) descHtml = descM[1];
  const descText = stripTags(descHtml);

  // Short description
  let shortHtml = '';
  const sdM = html.match(/woocommerce-product-details__short-description">([\s\S]*?)<\/div>/i) || html.match(/woocommerce-short-description[\s\S]*?>([\s\S]*?)<\/div>/i);
  if (sdM) shortHtml = sdM[1];
  const shortText = stripTags(shortHtml);

  // Additional info table
  const specs = {};
  const saM = html.match(/<table[^>]*class="[^"]*shop_attributes[^"]*"[\s\S]*?<\/table>/i) || html.match(/<table[^>]*class="[^"]*woocommerce-product-attributes[^"]*"[\s\S]*?<\/table>/i);
  if (saM) {
    const rows = [...saM[0].matchAll(/<tr[\s\S]*?<th[^>]*>([\s\S]*?)<\/th>[\s\S]*?<td[^>]*>([\s\S]*?)<\/td>/gi)];
    for (const r of rows) { const k = stripTags(r[1]).toLowerCase().replace(/\s+/g, '_'); const v = stripTags(r[2]); if (k && v) specs[k] = v; }
  }

  return { title, sku, images: uniqueImgs, regularPrice, salePrice, rating, reviewCount, tags, descText, shortText, specs };
}

/* ---------- featured image selection ---------- */
const BAD_KW = ['floorplan', 'floor-plan', 'cutaway', 'diagram', 'schematic', 'drawing', 'blueprint', 'label', 'logo', 'icon', 'spec', 'chart', 'texture'];
const GOOD_KW = ['hero', 'main', 'front', 'side', 'exterior', 'full', 'yard', 'overview', 'angle', 'img', 'dsc', 'dji'];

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

/* ---------- SKU generation ---------- */
function genSku(slug, set) {
  const prefix = 'LL';
  let sku, a = 0;
  do { sku = `${prefix}-${String(10000 + Math.floor(Math.random() * 90000))}`; a++; } while (set.has(sku) && a < 100);
  set.add(sku);
  return sku;
}

/* ---------- main ---------- */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden — admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const url = body.url || 'https://leaselanecontainers.com/product-category/container-home-office/';
    const dryRun = body.dryRun === true;
    const limit = body.limit || 40;
    const offset = body.offset || 0;
    const sleepMs = body.sleepMs || 1500;
    const categoryName = body.categoryName || 'Container Homes & Offices';

    // 1. Paginate listing pages
    const allItems = []; const seenUrls = new Set(); const pageStats = [];
    for (let pg = 1; pg <= 15; pg++) {
      const pageUrl = pg === 1 ? url : (url.replace(/\/$/, '') + '/page/' + pg + '/');
      let html = '';
      try {
        const r = await fetch(pageUrl, { headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' } });
        if (!r.ok) { pageStats.push({ pg, status: r.status, items: 0 }); if (pg > 1) break; continue; }
        html = await r.text();
      } catch (e) { pageStats.push({ pg, error: String(e && e.message || e), items: 0 }); if (pg > 1) break; continue; }
      const items = parseListing(html);
      let newCount = 0;
      for (const it of items) { if (!seenUrls.has(it.url)) { seenUrls.add(it.url); allItems.push(it); newCount++; } }
      pageStats.push({ pg, items: items.length, new: newCount });
      if (items.length === 0 || newCount === 0) break;
      await sleep(sleepMs);
    }

    // 2. DB dedup by slug
    const dbAll = []; let s = 0;
    for (let iter = 0; iter < 30; iter++) { const b = await base44.asServiceRole.entities.Product.filter({}, '-created_date', 500, s); if (!b || !b.length) break; dbAll.push(...b); s += b.length; if (b.length < 500) break; }
    const dbSlugSet = new Set(dbAll.map((p) => p.slug).filter(Boolean));
    const dbSkuSet = new Set(dbAll.map((p) => p.container_id).filter(Boolean));

    // 3. Process targets
    const targets = allItems.slice(offset, offset + limit);
    const toCreate = []; const failures = []; const previews = [];

    for (const item of targets) {
      try {
        // Early dedup by slug
        if (dbSlugSet.has(item.slug)) {
          previews.push({ skipped: true, slug: item.slug, reason: 'already in DB (slug)' });
          continue;
        }

        // Fetch detail page
        const r = await fetch(item.url, { headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' } });
        if (!r.ok) { failures.push({ url: item.url, status: r.status }); continue; }
        const dhtml = await r.text();
        const det = parseDetail(dhtml);

        const title = cleanTitle(det.title || decodeURIComponent(item.slug.replace(/-/g, ' ')));
        const size = inferSize(title);
        const condition = inferCondition(title);
        const type = inferType(title, det.tags);
        const kind = inferKind(title, det.tags);
        const sku = det.sku || genSku(item.slug, dbSkuSet);

        // Dedup by source SKU
        if (det.sku && dbSkuSet.has(det.sku)) {
          previews.push({ skipped: true, slug: item.slug, sku: det.sku, reason: 'already in DB (sku)' });
          continue;
        }

        const price = det.salePrice || det.regularPrice || item.salePrice || item.regularPrice || item.anyPrice || 0;
        const salePrice = det.salePrice || item.salePrice || 0;
        const regularPrice = det.regularPrice || item.regularPrice || 0;

        const images = orderGallery(det.images, item.thumb);
        const features = buildFeatures(det.descText, title);
        const specs = { ...buildSpecifications(det.descText, size, type), ...det.specs };

        const shortDesc = det.shortText || det.descText.slice(0, 300) || `${condition} ${size} ${type} — ${categoryName.toLowerCase()}. Ready for nationwide delivery.`;
        const longDesc = det.descText || shortDesc;

        const record = {
          name: title,
          slug: item.slug.slice(0, 200),
          sku,
          container_id: sku,
          description: longDesc,
          short_description: shortDesc.slice(0, 500),
          price,
          sale_price: salePrice || undefined,
          category: categoryName,
          condition,
          size,
          container_type: type,
          images,
          features,
          specifications: specs,
          dimensions: { length: size, width: '8ft', height: type.toLowerCase().includes('high cube') ? '9.5ft' : '8.5ft' },
          weight: '',
          applications: kind === 'pool' ? ['Swimming Pool', 'Backyard Pool', 'Above-Ground Pool', 'Plunge Pool', 'Events'] : kind === 'office' ? ['Office', 'Workspace', 'Canteen', 'Break Room', 'Site Office'] : kind === 'commercial' ? ['Bar', 'Restaurant', 'Events', 'Festivals', 'Hospitality'] : kind === 'reefer' ? ['Cold Storage', 'Food & Beverage Transport', 'Pharmaceuticals', 'Temperature-Sensitive Cargo', 'Commercial Refrigeration'] : ['Residential', 'Airbnb', 'ADU', 'Guest House', 'Vacation Home', 'Home Office'],
          status: 'active',
          featured: false,
          best_seller: (det.rating >= 4.8 && det.reviewCount >= 5),
          new_arrival: true,
          stock_quantity: 1,
          rating: det.rating || item.rating || 0,
          review_count: det.reviewCount || 0,
          warranty: '1-Year Manufacturer Warranty',
          delivery_estimate: '2-4 weeks (Free Nationwide Delivery)',
        };
        toCreate.push(record);
        previews.push({
          url: item.url, name: title.slice(0, 70), sku, size, condition, type, kind,
          price, salePrice, regularPrice, rating: det.rating, reviewCount: det.reviewCount,
          images: images.length, features: features.length, tags: det.tags.length,
          hasDesc: !!det.descText, hasShortDesc: !!det.shortText,
        });
        await sleep(sleepMs);
      } catch (e) {
        failures.push({ url: item.url, error: String(e && e.message || e) });
      }
    }

    // 4. Bulk create
    let created = [];
    if (!dryRun && toCreate.length) {
      try { created = await base44.asServiceRole.entities.Product.bulkCreate(toCreate); }
      catch (e) {
        for (const p of toCreate) { try { const c = await base44.asServiceRole.entities.Product.create(p); created.push(c); } catch (e2) { failures.push({ slug: p.slug, error: String(e2 && e2.message || e2) }); } }
      }
    }

    // 5. Generate PDFs (best-effort)
    if (!dryRun && created.length) {
      try { await base44.asServiceRole.functions.invoke('generateProductDocuments', { productIds: created.map((p) => p.id) }); } catch (e) {}
    }

    return Response.json({
      url, categoryName, dryRun,
      totalListing: allItems.length,
      pages: pageStats,
      processed: targets.length,
      createdCount: created.length,
      newIds: created.map((p) => p.id),
      failures,
      created: created.map((p) => ({ id: p.id, name: p.name, sku: p.sku, price: p.price, images: (p.images || []).length })),
      previews,
    });
  } catch (error) {
    return Response.json({ error: error.message, stack: error.stack }, { status: 500 });
  }
});