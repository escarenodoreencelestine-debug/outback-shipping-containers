import { base44 } from '@/api/base44Client';

function extractProductIdFromUrl(text) {
  if (!text) return null;
  const m = text.match(/\/product\/([a-f0-9]{24})/i);
  return m ? m[1] : null;
}

function extractKeywords(text) {
  if (!text) return [];
  const stop = new Set(['the', 'a', 'an', 'with', 'and', 'for', 'to', 'of', 'in', 'on', 'at', 'by', 'from', 'is', 'it', 'this', 'that', 'container', 'shipping', 'need', 'want', 'looking', 'please', 'send', 'quote']);
  return text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2 && !stop.has(w));
}

export async function findMatchingProduct(extracted) {
  const productName = (extracted.product_name || '').toLowerCase().trim();
  const size = (extracted.product_size || extracted.size || '').toUpperCase().trim();
  const category = (extracted.product_category || '').toLowerCase().trim();
  const condition = (extracted.condition || '').toLowerCase().trim();
  const rawText = extracted._raw_text || extracted.full_text || extracted.product_name || '';
  const productId = extractProductIdFromUrl(rawText);

  if (!productName && !size && !category && !productId && !rawText) {
    return { match: null, matchType: 'none', allProducts: [], candidates: [] };
  }

  let allProducts = [];
  try {
    allProducts = await base44.entities.Product.filter({ status: 'active' }, '-created_date', 200);
  } catch {
    return { match: null, matchType: 'none', allProducts: [], candidates: [] };
  }
  if (!allProducts || allProducts.length === 0) {
    return { match: null, matchType: 'none', allProducts: [], candidates: [] };
  }

  let match = null;
  let matchType = 'none';
  let candidates = [];

  const scoreProducts = (scorer) => {
    return allProducts.map(p => ({ p, score: scorer(p) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score);
  };

  // Phase 1: Direct ID match from URL
  if (productId) {
    match = allProducts.find(p => p.id === productId);
    if (match) matchType = 'exact';
  }

  // Phase 2: Exact name/SKU/slug match
  if (!match && productName) {
    match = allProducts.find(p => {
      const pN = (p.name || '').toLowerCase().trim();
      const pS = (p.sku || '').toLowerCase().trim();
      const pSl = (p.slug || '').toLowerCase().trim();
      return pN === productName || pS === productName || pSl === productName;
    });
    if (match) matchType = 'exact';
  }

  // Phase 3: Partial name/SKU match (one contains the other)
  if (!match && productName) {
    match = allProducts.find(p => {
      const pN = (p.name || '').toLowerCase();
      const pS = (p.sku || '').toLowerCase();
      return pN.includes(productName) || productName.includes(pN) || pS.includes(productName);
    });
    if (match) matchType = 'similar';
  }

  // Phase 4: Keyword fuzzy match against all product text fields
  if (!match) {
    const searchTerms = [productName, size, category, condition, rawText].filter(Boolean).join(' ');
    const keywords = extractKeywords(searchTerms);
    if (keywords.length > 0) {
      const scored = scoreProducts(p => {
        let s = 0;
        const pName = (p.name || '').toLowerCase();
        const pType = (p.container_type || '').toLowerCase();
        const pCat = (p.category || '').toLowerCase();
        const pShort = (p.short_description || '').toLowerCase();
        const pDesc = (p.description || '').toLowerCase();
        const pFeatures = (p.features || []).join(' ').toLowerCase();
        const pApps = (p.applications || []).join(' ').toLowerCase();
        const pSpecs = JSON.stringify(p.specifications || {}).toLowerCase();
        const haystack = `${pName} ${pDesc} ${pShort} ${pCat} ${pFeatures} ${pApps} ${pType} ${pSpecs}`;
        keywords.forEach(kw => {
          if (pName.includes(kw)) s += 3;
          if (pType.includes(kw)) s += 2;
          if (pCat.includes(kw)) s += 2;
          if (pShort.includes(kw)) s += 2;
          if (pDesc.includes(kw)) s += 1;
          if (pFeatures.includes(kw)) s += 1;
          if (pApps.includes(kw)) s += 1;
          if (pSpecs.includes(kw)) s += 1;
        });
        if (size && (p.size || '').toUpperCase() === size) s += 3;
        if (size && (p.size || '').toUpperCase().includes(size)) s += 1;
        return s;
      }).filter(x => x.score >= 3);

      if (scored.length > 0) {
        match = scored[0].p;
        matchType = 'similar';
        candidates = scored.slice(0, 4).map(x => x.p);
      }
    }
  }

  // Phase 5: Size + category + condition scored match
  if (!match && (size || category || condition)) {
    const scored = scoreProducts(p => {
      let s = 0;
      if (size && (p.size || '').toUpperCase() === size) s += 3;
      if (category && (p.category || '').toLowerCase().includes(category)) s += 2;
      if (condition && (p.condition || '').toLowerCase().includes(condition)) s += 1;
      return s;
    }).filter(x => x.score >= 2);

    if (scored.length > 0) {
      match = scored[0].p;
      matchType = 'similar';
      candidates = scored.slice(0, 4).map(x => x.p);
    }
  }

  // Phase 6: Size-only fallback
  if (!match && size) {
    match = allProducts.find(p => (p.size || '').toUpperCase() === size);
    if (match) matchType = 'similar';
  }

  candidates = candidates
    .filter((v, i, self) => self.findIndex(x => x.id === v.id) === i)
    .filter(p => !match || p.id !== match.id)
    .slice(0, 3);

  return { match: match || null, matchType: match ? matchType : 'none', allProducts, candidates };
}

export async function enrichWithProductData(extracted) {
  try {
    const { match, matchType, allProducts, candidates } = await findMatchingProduct(extracted);

    if (!match) {
      return {
        ...extracted,
        matched_product: null,
        product_match_type: 'none',
        product_catalog: allProducts.slice(0, 8).map(p => ({
          name: p.name, sku: p.sku, price: p.price, size: p.size, category: p.category, condition: p.condition,
        })),
      };
    }

    // Build comprehensive product data object with ALL fields from the database
    const productData = {
      id: match.id,
      name: match.name,
      sku: match.sku || '',
      slug: match.slug || '',
      price: match.price || 0,
      sale_price: match.sale_price || match.price || 0,
      category: match.category || '',
      condition: match.condition || '',
      size: match.size || '',
      container_type: match.container_type || '',
      images: match.images || [],
      short_description: match.short_description || '',
      description: match.description || '',
      features: match.features || [],
      applications: match.applications || [],
      specifications: match.specifications || {},
      dimensions: match.dimensions || {},
      weight: match.weight || '',
      warranty: match.warranty || '',
      delivery_estimate: match.delivery_estimate || '',
      stock_quantity: match.stock_quantity || 0,
      documents: match.documents || {},
      uploaded_documents: match.uploaded_documents || [],
      product_url: typeof window !== 'undefined' ? `${window.location.origin}/product/${match.id}` : `/product/${match.id}`,
    };

    const enriched = {
      ...extracted,
      matched_product: match,
      product_data: productData,
      product_match_type: matchType,
      product_candidates: candidates.map(p => ({
        id: p.id, name: p.name, sku: p.sku, size: p.size,
        price: p.sale_price || p.price, condition: p.condition,
      })),
      product_name: extracted.product_name || match.name,
      product_size: extracted.product_size || match.size || '',
      product_category: extracted.product_category || match.category || '',
      condition: extracted.condition || match.condition || '',
      features: (extracted.features && extracted.features.length > 0) ? extracted.features : (match.features || []),
    };

    // For quotes: if no price discussed in chat, use real catalog price
    if (extracted.document_type === 'quote' || !extracted.document_type) {
      const hasChatPrice = (extracted.items || []).some(i => Number(i.unit_price) > 0) || Number(extracted.total) > 0;
      if (!hasChatPrice && (match.price || match.sale_price)) {
        if (!enriched.items || enriched.items.length === 0) {
          enriched.items = [{
            name: match.name,
            description: match.short_description || match.description || '',
            qty: 1,
            unit_price: match.sale_price || match.price || 0,
          }];
        } else if (!Number(enriched.items[0]?.unit_price)) {
          enriched.items[0].unit_price = match.sale_price || match.price || 0;
          enriched.items[0].name = match.name;
        }
      }
    }

    // For proposals: enrich with real features/applications
    if (extracted.document_type === 'proposal') {
      if (!enriched.features || enriched.features.length === 0) enriched.features = match.features || [];
      if (!enriched.project_summary) enriched.project_summary = match.description || match.short_description || '';
    }

    // Build comprehensive match note
    let matchNote = matchType === 'exact'
      ? `✅ **Product identified from your catalog:** ${match.name}${match.sku ? ` (SKU: ${match.sku})` : ''}`
      : `📋 **Closest matching product:** ${match.name} (${match.size || ''} ${match.condition || ''}). Specs and features adapted — review if needed.`;

    if (candidates.length > 0) {
      matchNote += `\n\n⚠️ **Other possible matches — confirm if correct:**\n${candidates.map(c => `• ${c.name} — $${(c.sale_price || c.price || 0).toLocaleString()} (${c.size || ''} ${c.condition || ''})`).join('\n')}`;
    }

    if (match.price) {
      const priceNote = match.sale_price && match.sale_price < match.price
        ? `💰 **Catalog price:** ~~$${match.price.toLocaleString()}~~ → **$${match.sale_price.toLocaleString()}** (sale)`
        : `💰 **Catalog price:** $${match.price.toLocaleString()}`;
      matchNote += `\n${priceNote}`;
    }
    if (match.warranty) matchNote += `\n🛡️ **Warranty:** ${match.warranty}`;
    if (match.delivery_estimate) matchNote += `\n🚚 **Delivery:** ${match.delivery_estimate}`;
    if (match.features && match.features.length > 0) matchNote += `\n📦 **Features:** ${match.features.slice(0, 5).join(', ')}`;
    if (match.applications && match.applications.length > 0) matchNote += `\n💡 **Key uses:** ${match.applications.slice(0, 3).join(', ')}`;

    enriched.response_message = (extracted.response_message || '') + '\n\n' + matchNote;
    return enriched;
  } catch (e) {
    return extracted;
  }
}