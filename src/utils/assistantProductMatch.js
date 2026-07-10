import { base44 } from '@/api/base44Client';

/**
 * Finds the best matching product from the database based on info extracted from chat screenshots.
 * Phase 1: Exact name/SKU match
 * Phase 2: Partial name match (contains)
 * Phase 3: Size + category + condition scored match
 * Phase 4: Size-only fallback (closest similar)
 */
export async function findMatchingProduct(extracted) {
  const productName = (extracted.product_name || '').toLowerCase().trim();
  const size = (extracted.product_size || '').toUpperCase().trim();
  const category = (extracted.product_category || '').toLowerCase().trim();
  const condition = (extracted.condition || '').toLowerCase().trim();

  if (!productName && !size && !category) {
    return { match: null, matchType: 'none', allProducts: [] };
  }

  let allProducts = [];
  try {
    allProducts = await base44.entities.Product.filter({ status: 'active' }, '-created_date', 200);
  } catch {
    return { match: null, matchType: 'none', allProducts: [] };
  }

  if (!allProducts || allProducts.length === 0) {
    return { match: null, matchType: 'none', allProducts: [] };
  }

  // Phase 1: Exact name or SKU match
  let match = allProducts.find(p => {
    const pName = (p.name || '').toLowerCase().trim();
    const pSku = (p.sku || '').toLowerCase().trim();
    const pSlug = (p.slug || '').toLowerCase().trim();
    return pName === productName || pSku === productName || pSlug === productName;
  });

  let matchType = 'exact';

  // Phase 2: Partial name match (one contains the other)
  if (!match && productName) {
    match = allProducts.find(p => {
      const pName = (p.name || '').toLowerCase();
      const pSku = (p.sku || '').toLowerCase();
      return pName.includes(productName) || productName.includes(pName) || pSku.includes(productName);
    });
    if (match) matchType = 'similar';
  }

  // Phase 3: Size + category + condition scored match
  if (!match && (size || category || condition)) {
    const scored = allProducts
      .map(p => {
        let score = 0;
        if (size && (p.size || '').toUpperCase() === size) score += 3;
        if (category && (p.category || '').toLowerCase().includes(category)) score += 2;
        if (condition && (p.condition || '').toLowerCase().includes(condition)) score += 1;
        return { p, score };
      })
      .filter(x => x.score >= 2)
      .sort((a, b) => b.score - a.score);

    if (scored.length > 0) {
      match = scored[0].p;
      matchType = 'similar';
    }
  }

  // Phase 4: Size-only fallback
  if (!match && size) {
    match = allProducts.find(p => (p.size || '').toUpperCase() === size);
    if (match) matchType = 'similar';
  }

  return { match: match || null, matchType: match ? matchType : 'none', allProducts };
}

/**
 * Enriches LLM-extracted data with real product data from the database.
 * - Uses real product specs, pricing, features, images, warranty
 * - If no exact match, adapts the closest similar product
 * - Adds a product match note to the response message
 */
export async function enrichWithProductData(extracted) {
  try {
    const { match, matchType, allProducts } = await findMatchingProduct(extracted);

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

    // Merge: chat-extracted client data takes priority, DB product data fills gaps
    const enriched = {
      ...extracted,
      matched_product: match,
      product_match_type: matchType,
      product_name: extracted.product_name || match.name,
      product_size: extracted.product_size || match.size || '',
      product_category: extracted.product_category || match.category || '',
      condition: extracted.condition || match.condition || '',
      features: (extracted.features && extracted.features.length > 0) ? extracted.features : (match.features || []),
    };

    // For quotes: if no price was discussed in chat, use real catalog price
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

    // For proposals: enrich with real product features and applications
    if (extracted.document_type === 'proposal') {
      if (!enriched.features || enriched.features.length === 0) {
        enriched.features = match.features || [];
      }
      if (!enriched.project_summary) {
        enriched.project_summary = match.description || match.short_description || '';
      }
    }

    // Add product match note to response message
    const matchNote = matchType === 'exact'
      ? `✅ **Product identified from your catalog:** ${match.name}${match.sku ? ` (SKU: ${match.sku})` : ''}`
      : `📋 **Closest matching product from your catalog:** ${match.name} (${match.size || ''} ${match.condition || ''}). Specs and features adapted from this product — review and adjust if needed.`;

    enriched.response_message = (extracted.response_message || '') + '\n\n' + matchNote;

    if (match.price) {
      const priceNote = match.sale_price && match.sale_price < match.price
        ? `💰 **Catalog price:** ~~$${match.price.toLocaleString()}~~ → **$${match.sale_price.toLocaleString()}** (sale)`
        : `💰 **Catalog price:** $${match.price.toLocaleString()}`;
      enriched.response_message += `\n${priceNote}`;
    }
    if (match.warranty) {
      enriched.response_message += `\n🛡️ **Warranty:** ${match.warranty}`;
    }
    if (match.delivery_estimate) {
      enriched.response_message += `\n🚚 **Delivery estimate:** ${match.delivery_estimate}`;
    }

    return enriched;
  } catch (e) {
    // If enrichment fails, return original extracted data
    return extracted;
  }
}