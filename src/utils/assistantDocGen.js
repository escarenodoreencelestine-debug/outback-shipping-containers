import { base44 } from '@/api/base44Client';
import { enrichWithProductData } from '@/utils/assistantProductMatch';

const EXTRACTION_PROMPT = `You are an expert analyst for a premium shipping container company (Outback Shipping Containers / Lease Lane Containers). Analyze the attached client conversation screenshots AND/OR the admin's text request and extract ALL information needed to generate a professional document.

CRITICAL RULES:
- Extract EVERY detail visible in the images: names, phone numbers, emails, addresses, product names, sizes, conditions, quantities, prices, delivery info, special requests, deadlines, company names.
- If a field is NOT mentioned in the images, leave it empty string or 0 — NEVER fabricate values.
- For pricing: only extract prices explicitly discussed in the conversation. If no prices mentioned, set all to 0.
- Brand: use "leaselane" ONLY if "Lease Lane" is explicitly mentioned. Otherwise "outback".
- For QUOTES: extract individual line items with quantities and unit prices. A quote is a pricing document.
- For PROPOSALS: extract features list and line items with amounts. A proposal is a detailed project document — include project summary, delivery details, and all customization features discussed.
- Always write a thorough response_message summarizing everything you extracted, organized clearly (Client Info, Product Details, Pricing, Delivery, Special Requests). Note any missing critical info.
- Look for product URLs (e.g. /product/xxx) and extract the product name/ID.
- Look for approximate product references — e.g. "20ft container pool with staircase" should be captured as product_name with all descriptive details, product_size as "20FT", product_category as "pool".

Determine document_type:
- "quote" if the user asks for a quote, estimate, pricing, or cost breakdown
- "proposal" if the user asks for a proposal, project plan, or detailed offering
- Default to "quote" if unclear.`;

const EXTRACTION_SCHEMA = {
  type: 'object',
  properties: {
    document_type: { type: 'string', enum: ['quote', 'proposal'] },
    response_message: { type: 'string' },
    brand_key: { type: 'string', enum: ['outback', 'leaselane'] },
    client_name: { type: 'string' },
    client_email: { type: 'string' },
    client_phone: { type: 'string' },
    client_address: { type: 'string' },
    client_company: { type: 'string' },
    product_name: { type: 'string' },
    product_size: { type: 'string' },
    product_category: { type: 'string' },
    condition: { type: 'string' },
    features: { type: 'array', items: { type: 'string' } },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          qty: { type: 'number' },
          unit_price: { type: 'number' }
        }
      }
    },
    line_items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          amount: { type: 'number' }
        }
      }
    },
    shipping_cost: { type: 'number' },
    discount: { type: 'number' },
    tax: { type: 'number' },
    total: { type: 'number' },
    delivery_method: { type: 'string' },
    estimated_arrival: { type: 'string' },
    delivery_address: { type: 'string' },
    delivery_notes: { type: 'string' },
    delivery_included: { type: 'boolean' },
    notes: { type: 'string' },
    project_summary: { type: 'string' },
    validity_days: { type: 'number' }
  }
};

const DOC_VERBS = ['generate', 'create', 'make', 'build', 'prepare', 'produce'];
const DOC_TYPES = ['quote', 'proposal', 'estimate', 'offering', 'project plan'];

export function isDocumentRequest(message) {
  const lower = message.toLowerCase().trim();
  // Exclude questions about how/what/why to generate — those are regular chat
  if (lower.startsWith('how ') || lower.startsWith('what ') || lower.startsWith('why ') ||
      lower.startsWith('can you explain') || lower.startsWith('tell me about') ||
      lower.includes('how do i') || lower.includes('how to') || lower.includes('what is') ||
      lower.includes('should i') || lower.includes('difference between')) {
    return false;
  }
  const hasVerb = DOC_VERBS.some(v => lower.includes(v));
  const hasType = DOC_TYPES.some(t => lower.includes(t)) || lower.includes('document') || lower.includes('pdf');
  return hasVerb && hasType;
}

export async function extractDocumentData(userMessage, imageUrls) {
  const res = await base44.integrations.Core.InvokeLLM({
    prompt: `${EXTRACTION_PROMPT}\n\nUSER REQUEST: ${userMessage}`,
    file_urls: imageUrls && imageUrls.length > 0 ? imageUrls : undefined,
    model: 'claude_sonnet_4_6',
    response_json_schema: EXTRACTION_SCHEMA,
  });
  // Enrich with real product data from the database (pass raw text for URL matching)
  return await enrichWithProductData({ ...res, _raw_text: userMessage });
}

export async function generateQuoteFromExtracted(extracted) {
  const brandKey = extracted.brand_key || 'outback';
  const profiles = await base44.entities.CompanyProfile.filter({ brand_key: brandKey });
  const profile = profiles[0] || { company_name: 'Outback Shipping Containers LLC' };
  const product = extracted.matched_product;

  const items = (extracted.items || []).map(i => ({
    name: i.name || (product?.name || 'Item'),
    description: i.description || product?.short_description || '',
    qty: Number(i.qty) || 1,
    unit_price: Number(i.unit_price) || (product?.sale_price || product?.price || 0),
  }));

  if (items.length === 0) {
    items.push({
      name: extracted.product_name || product?.name || 'Custom Container Solution',
      description: extracted.product_size || product?.short_description || extracted.condition || '',
      qty: 1,
      unit_price: Number(extracted.total) || (product?.sale_price || product?.price || 0),
    });
  }

  // Enrich first item with real product specs/features/images from DB
  if (product && items.length > 0) {
    const specs = [];
    if (product.sku) specs.push(['SKU', product.sku]);
    if (product.condition) specs.push(['Condition', product.condition]);
    if (product.size) specs.push(['Size', product.size]);
    if (product.category) specs.push(['Category', product.category]);
    if (product.warranty) specs.push(['Warranty', product.warranty]);
    if (product.weight) specs.push(['Weight', product.weight]);
    if (product.specifications) Object.entries(product.specifications).forEach(([k, v]) => { if (v != null) specs.push([k, String(v)]); });
    if (product.dimensions) Object.entries(product.dimensions).forEach(([k, v]) => { if (v != null) specs.push([k.charAt(0).toUpperCase() + k.slice(1), String(v)]); });
    const url = typeof window !== 'undefined' ? `${window.location.origin}/product/${product.id}` : `/product/${product.id}`;
    specs.push(['Product Link', url]);

    items[0] = {
      ...items[0],
      name: product.name,
      description: product.short_description || product.description || items[0].description,
      specifications: specs,
      included_items: product.features || [],
      key_benefits: product.applications || [],
      image: product.images?.[0] || '',
      product_link: url,
    };
  }

  const subtotal = items.reduce((s, i) => s + (i.unit_price * i.qty), 0);
  const shipping = Number(extracted.shipping_cost) || 0;
  const discount = Number(extracted.discount) || 0;
  const tax = Number(extracted.tax) || 0;
  const total = Number(extracted.total) || (subtotal + shipping - discount + tax);

  const payload = {
    company: { ...profile, name: profile.company_name, brand_key: brandKey },
    client: {
      name: extracted.client_name || '',
      email: extracted.client_email || '',
      phone: extracted.client_phone || '',
      address: extracted.client_address || '',
    },
    items,
    shipping_cost: shipping,
    discount,
    tax,
    total,
    validity_days: Number(extracted.validity_days) || 30,
    delivery: {
      method: extracted.delivery_method || 'Tilt-Bed Truck (Standard Freight)',
      estimated_arrival: extracted.estimated_arrival || '4-10 Business Days',
    },
    notes: extracted.notes || '',
    send_email: false,
  };

  let res;
  try {
    res = await base44.functions.invoke('generateQuote', payload);
  } catch (e) {
    const detail = e.response?.data?.error || e.message;
    throw new Error(`Quote generation failed: ${detail}`);
  }
  const data = res.data || res;
  if (data.error) throw new Error(data.error);

  // Save to QuoteRecord
  try {
    await base44.entities.QuoteRecord.create({
      quote_number: data.quote_number,
      brand_key: brandKey,
      company_name: profile.company_name,
      status: 'generated',
      client_name: extracted.client_name || '',
      client_email: extracted.client_email || '',
      client_phone: extracted.client_phone || '',
      client_address: extracted.client_address || '',
      product_name: extracted.product_name || '',
      items,
      shipping_cost: shipping,
      discount,
      tax,
      total: data.total,
      validity_days: payload.validity_days,
      delivery: payload.delivery,
      notes: extracted.notes || '',
      pdf_url: data.file_url,
      created_by_name: 'AI Assistant',
    });
  } catch {}

  return {
    type: 'quote',
    pdf_url: data.file_url,
    document_number: data.quote_number,
    total: data.total,
    summary: extracted.response_message,
  };
}

export async function generateProposalFromExtracted(extracted) {
  const brandKey = extracted.brand_key || 'outback';

  const lineItems = (extracted.line_items || []).map(i => ({
    name: i.name || 'Item',
    amount: Number(i.amount) || 0,
  }));

  if (lineItems.length === 0 && extracted.product_name) {
    lineItems.push({ name: extracted.product_name, amount: Number(extracted.total) || 0 });
  }

  const product = extracted.matched_product;
  const data = {
    client_name: extracted.client_name || 'Valued Client',
    client_email: extracted.client_email || '',
    client_phone: extracted.client_phone || '',
    client_address: extracted.client_address || '',
    client_company: extracted.client_company || '',
    product_name: extracted.product_name || product?.name || 'Custom Container Solution',
    product_size: extracted.product_size || product?.size || '',
    product_category: extracted.product_category || product?.category || '',
    condition: extracted.condition || product?.condition || '',
    features: (extracted.features && extracted.features.length > 0) ? extracted.features : (product?.features || []),
    total: Number(extracted.total) || (product?.sale_price || product?.price || 0),
    line_items: lineItems,
    delivery_address: extracted.delivery_address || extracted.client_address || '',
    delivery_notes: extracted.delivery_notes || '',
    delivery_included: extracted.delivery_included !== false,
    project_summary: extracted.project_summary || product?.description || extracted.notes || '',
    matched_product: product || null,
    product_match_type: extracted.product_match_type || 'none',
    product_specs: product?.specifications || null,
    product_dimensions: product?.dimensions || null,
    product_warranty: product?.warranty || '',
    product_images: product?.images || [],
    product_applications: product?.applications || [],
  };

  let res;
  try {
    res = await base44.functions.invoke('generateProposal', {
      brand_key: brandKey,
      data,
      send_email: false,
    });
  } catch (e) {
    const detail = e.response?.data?.error || e.message;
    throw new Error(`Proposal generation failed: ${detail}`);
  }
  const result = res.data || res;
  if (result.error) throw new Error(result.error);

  return {
    type: 'proposal',
    pdf_url: result.file_url,
    document_number: result.proposal_number,
    total: Number(extracted.total) || 0,
    summary: extracted.response_message,
  };
}