import { base44 } from '@/api/base44Client';
import { extractDocumentData, generateQuoteFromExtracted, generateProposalFromExtracted } from '@/utils/assistantDocGen';
import { findMatchingProduct } from '@/utils/assistantProductMatch';

const STRUCTURED_DOC_PROMPT = `You are a professional document generator for a shipping container company. Based on the uploaded document and the user's instructions, generate a comprehensive, detailed, professional {DOC_TYPE_UPPER}.

The uploaded document is a SOURCE of information — extract all relevant info from it. Do NOT fabricate values. If info is missing, leave fields empty and flag in unverified_info.

BRAND: {BRAND_KEY}
COMPANY: {COMPANY_NAME}
TARGET DOCUMENT TYPE: {DOC_TYPE}

{PRODUCT_CONTEXT}

CRITICAL: You MUST use the real product data provided above for ALL product-related fields — name, price, specifications, features, warranty, dimensions, etc. Do NOT invent specifications, prices, warranties, delivery promises, or features that are not in the product data. If a field is not available, leave it empty and add a note to unverified_info.

The document MUST include ALL of the following sections where relevant:
1. Product overview — detailed description from the product data
2. Technical specifications — from product data
3. Features and included equipment — from product data
4. Key benefits and recommended uses — from product applications
5. Customizations and optional upgrades — if mentioned in source
6. Itemized pricing — use real catalog prices
7. Delivery and estimated timeline — from product data or standard terms
8. Site preparation and accessibility requirements
9. Installation, setup, and assembly responsibilities
10. What is included — comprehensive list
11. What is not included — comprehensive list
12. Warranty information — from product data
13. Payment options and terms — from company profile
14. Additional notes and product-specific terms
15. Clear next steps for approving and securing the order

DELIVERY POLICY (standard for all documents):
- {COMPANY_NAME} handles transportation, provides all offloading equipment (cranes, forklifts), unloads the unit, and positions it at the agreed accessible location.
- The customer is responsible for site preparation, adequate access, permits, and ensuring utilities are available for final connection.

Generate a "document_number" appropriate for the type.
Set "document_date" to today's date and "validity_date" to 30 days from today (for quotes/proposals).
Set "product_image" to the Product Image URL from the product data.`;

const STRUCTURED_DOC_SCHEMA = {
  type: 'object',
  properties: {
    document_type: { type: 'string' },
    document_number: { type: 'string' },
    document_date: { type: 'string' },
    validity_date: { type: 'string' },
    client_name: { type: 'string' },
    client_email: { type: 'string' },
    client_phone: { type: 'string' },
    client_address: { type: 'string' },
    product_image: { type: 'string', description: 'URL of the product image from the product data' },
    product_overview: { type: 'string', description: 'Detailed product description' },
    sections: { type: 'array', items: { type: 'object', properties: { title: { type: 'string' }, content: { type: 'string' } } } },
    items: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, description: { type: 'string' }, qty: { type: 'number' }, unit_price: { type: 'number' }, amount: { type: 'number' } } } },
    subtotal: { type: 'number' },
    shipping_cost: { type: 'number' },
    discount: { type: 'number' },
    tax: { type: 'number' },
    total: { type: 'number' },
    specifications: { type: 'array', items: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'string' } } } },
    features: { type: 'array', items: { type: 'string' } },
    key_benefits: { type: 'array', items: { type: 'string' } },
    whats_included: { type: 'array', items: { type: 'string' } },
    whats_not_included: { type: 'array', items: { type: 'string' } },
    customizations: { type: 'array', items: { type: 'string' } },
    delivery_info: { type: 'string' },
    site_preparation: { type: 'string' },
    installation: { type: 'string' },
    warranty_info: { type: 'string' },
    payment_info: { type: 'string' },
    payment_terms: { type: 'string' },
    terms: { type: 'string' },
    next_steps: { type: 'string' },
    summary: { type: 'string' },
    unverified_info: { type: 'array', items: { type: 'string' } },
  },
};

const DOC_LABELS = {
  quote: 'Quote', proposal: 'Proposal', invoice: 'Invoice', brochure: 'Brochure',
  contract: 'Contract', work_order: 'Work Order', report: 'Report',
  spec_sheet: 'Spec Sheet', bill_of_sale: 'Bill of Sale', other: 'Document',
};

function buildProductContext(product) {
  if (!product) return 'No matching product found in the catalog. Extract product info from the uploaded document only. Do NOT fabricate specs.';
  const specs = [];
  if (product.sku) specs.push(`SKU: ${product.sku}`);
  if (product.size) specs.push(`Size: ${product.size}`);
  if (product.condition) specs.push(`Condition: ${product.condition}`);
  if (product.category) specs.push(`Category: ${product.category}`);
  if (product.container_type) specs.push(`Type: ${product.container_type}`);
  if (product.weight) specs.push(`Weight: ${product.weight}`);
  if (product.warranty) specs.push(`Warranty: ${product.warranty}`);
  if (product.delivery_estimate) specs.push(`Delivery Estimate: ${product.delivery_estimate}`);
  if (product.price) specs.push(`Price: $${product.price.toLocaleString()}`);
  if (product.sale_price) specs.push(`Sale Price: $${product.sale_price.toLocaleString()}`);
  if (product.dimensions) Object.entries(product.dimensions).forEach(([k, v]) => { if (v != null) specs.push(`${k}: ${v}`); });
  if (product.specifications) Object.entries(product.specifications).forEach(([k, v]) => { if (v != null) specs.push(`${k}: ${v}`); });

  return `MATCHED PRODUCT FROM CATALOG (use this data for ALL product fields — do NOT invent):
Name: ${product.name}
${specs.join('\n')}
Short Description: ${product.short_description || 'N/A'}
Full Description: ${product.description || 'N/A'}
Features: ${(product.features || []).join('; ') || 'N/A'}
Applications/Key Benefits: ${(product.applications || []).join('; ') || 'N/A'}
Product Image URL: ${product.images?.[0] || 'N/A'}
Product URL: ${product.product_url || `/product/${product.id}`}`;
}

export async function generateNewDocumentFromUpload(userMessage, docAnalysis, fileUrl, brandKey, documentType) {
  const dtype = documentType || 'other';

  // Quotes and proposals: reuse existing pipeline (which includes product enrichment)
  if (dtype === 'quote') {
    const extracted = await extractDocumentData(
      `${userMessage}\n\n(Source document already analyzed. Use its content to extract quote data.)`,
      [fileUrl]
    );
    const result = await generateQuoteFromExtracted(extracted);
    return { type: 'quote', label: 'Quote', pdf_url: result.pdf_url, document_number: result.document_number, total: result.total };
  }

  if (dtype === 'proposal') {
    const extracted = await extractDocumentData(
      `${userMessage}\n\n(Source document already analyzed. Use its content to extract proposal data.)`,
      [fileUrl]
    );
    const result = await generateProposalFromExtracted(extracted);
    return { type: 'proposal', label: 'Proposal', pdf_url: result.pdf_url, document_number: result.document_number, total: result.total };
  }

  // All other document types: match product from catalog, then generate structured content
  const companyName = brandKey === 'leaselane' ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC';
  const profiles = await base44.entities.CompanyProfile.filter({ brand_key: brandKey });
  const company = profiles[0] || { company_name: companyName };

  const docContent = docAnalysis?.extracted_data?.full_text
    || JSON.stringify(docAnalysis?.extracted_data || {}, null, 2)
    || 'No content extracted';

  // Try to match a product from the document content + user message
  let productContext = '';
  let matchedProduct = null;
  try {
    const { match, matchType, candidates } = await findMatchingProduct({
      product_name: docAnalysis?.extracted_data?.product_name || docAnalysis?.extracted_data?.client_name || '',
      _raw_text: `${userMessage}\n${docContent.slice(0, 2000)}`,
      product_size: docAnalysis?.extracted_data?.product_size || '',
      product_category: docAnalysis?.extracted_data?.product_category || '',
    });
    if (match) {
      matchedProduct = {
        ...match,
        matchType,
        product_url: typeof window !== 'undefined' ? `${window.location.origin}/product/${match.id}` : `/product/${match.id}`,
      };
      productContext = buildProductContext(matchedProduct);
      if (candidates && candidates.length > 0) {
        productContext += `\n\n⚠️ OTHER POSSIBLE MATCHES (select the best one):\n${candidates.map(c => `• ${c.name} — $${(c.sale_price || c.price || 0).toLocaleString()} (${c.size || ''} ${c.condition || ''})`).join('\n')}`;
      }
    }
  } catch {}

  const prompt = STRUCTURED_DOC_PROMPT
    .replace('{DOC_TYPE_UPPER}', (DOC_LABELS[dtype] || 'Document').toUpperCase())
    .replace('{BRAND_KEY}', brandKey)
    .replace(/{COMPANY_NAME}/g, company.company_name || companyName)
    .replace('{DOC_TYPE}', dtype)
    .replace('{PRODUCT_CONTEXT}', productContext)
    + `\n\nUPLOADED DOCUMENT CONTENT:\n${docContent.slice(0, 8000)}\n\nUSER INSTRUCTIONS:\n${userMessage}`;

  const res = await base44.integrations.Core.InvokeLLM({
    prompt,
    file_urls: fileUrl ? [fileUrl] : undefined,
    model: 'claude_sonnet_4_6',
    response_json_schema: STRUCTURED_DOC_SCHEMA,
  });

  const editedData = (res && res.response && typeof res.response === 'object' && res.response.document_type)
    ? res.response : res;

  // Ensure product image is set from matched product if LLM didn't include it
  if (matchedProduct && !editedData.product_image && matchedProduct.images?.[0]) {
    editedData.product_image = matchedProduct.images[0];
  }

  let genRes;
  try {
    genRes = await base44.functions.invoke('editUploadedDocument', {
      mode: 'generate',
      file_name: (DOC_LABELS[dtype] || 'document').toLowerCase().replace(/\s+/g, '-'),
      brand_key: brandKey,
      edited_data: editedData,
    });
  } catch (e) {
    const detail = e.response?.data?.error || e.message;
    throw new Error(`Document generation failed: ${detail}`);
  }

  const data = genRes.data || genRes;
  if (data.error) throw new Error(data.error);

  return {
    type: dtype,
    label: DOC_LABELS[dtype] || 'Document',
    pdf_url: data.pdf_url,
    document_number: editedData.document_number || `${dtype.toUpperCase()}-${Date.now().toString().slice(-6)}`,
    total: Number(editedData.total) || 0,
  };
}