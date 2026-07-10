import { base44 } from '@/api/base44Client';
import { extractDocumentData, generateQuoteFromExtracted, generateProposalFromExtracted } from '@/utils/assistantDocGen';

const STRUCTURED_DOC_PROMPT = `You are a professional document generator for a shipping container company. Based on the uploaded document (which has been analyzed) and the user's instructions, generate the content for a professional {DOC_TYPE_UPPER}.

The uploaded document is a SOURCE of information — extract all relevant info from it. Do NOT fabricate values. If info is missing, leave fields empty.

BRAND: {BRAND_KEY}
COMPANY: {COMPANY_NAME}
TARGET DOCUMENT TYPE: {DOC_TYPE}

Fill in all fields relevant to the document type:
- For contracts: use "sections" for clauses and terms, "items" for deliverables, include comprehensive "terms"
- For reports: use "sections" for findings and recommendations
- For work orders: use "items" for tasks, "sections" for instructions
- For invoices: use "items" for billable items, include all pricing fields
- For spec sheets: use "specifications" and "features"
- For bill of sale: use "items" for sold items, include "terms"
- For general/other: use "sections" for content blocks

Include "terms", "delivery_info", and "payment_info" when relevant to the document type.
Generate a "document_number" appropriate for the type (e.g. CONTRACT-XXXXXX, REPORT-XXXXXX, WO-XXXXXX).
Set "document_date" to today's date.`;

const STRUCTURED_DOC_SCHEMA = {
  type: 'object',
  properties: {
    document_type: { type: 'string' },
    document_number: { type: 'string' },
    document_date: { type: 'string' },
    client_name: { type: 'string' },
    client_email: { type: 'string' },
    client_phone: { type: 'string' },
    client_address: { type: 'string' },
    sections: { type: 'array', items: { type: 'object', properties: { title: { type: 'string' }, content: { type: 'string' } } } },
    items: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, description: { type: 'string' }, qty: { type: 'number' }, unit_price: { type: 'number' }, amount: { type: 'number' } } } },
    subtotal: { type: 'number' },
    shipping_cost: { type: 'number' },
    discount: { type: 'number' },
    tax: { type: 'number' },
    total: { type: 'number' },
    terms: { type: 'string' },
    delivery_info: { type: 'string' },
    payment_info: { type: 'string' },
    features: { type: 'array', items: { type: 'string' } },
    specifications: { type: 'array', items: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'string' } } } },
    summary: { type: 'string' },
  },
};

const DOC_LABELS = {
  quote: 'Quote',
  proposal: 'Proposal',
  invoice: 'Invoice',
  brochure: 'Brochure',
  contract: 'Contract',
  work_order: 'Work Order',
  report: 'Report',
  spec_sheet: 'Spec Sheet',
  bill_of_sale: 'Bill of Sale',
  other: 'Document',
};

export async function generateNewDocumentFromUpload(userMessage, docAnalysis, fileUrl, brandKey, documentType) {
  const dtype = documentType || 'other';

  // Quotes and proposals: reuse the existing extraction + generation pipeline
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

  // All other document types: LLM generates structured content, then editUploadedDocument builds the PDF
  const companyName = brandKey === 'leaselane' ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC';
  const profiles = await base44.entities.CompanyProfile.filter({ brand_key: brandKey });
  const company = profiles[0] || { company_name: companyName };

  const docContent = docAnalysis?.extracted_data?.full_text
    || JSON.stringify(docAnalysis?.extracted_data || {}, null, 2)
    || 'No content extracted';

  const prompt = STRUCTURED_DOC_PROMPT
    .replace('{DOC_TYPE_UPPER}', (DOC_LABELS[dtype] || 'Document').toUpperCase())
    .replace('{BRAND_KEY}', brandKey)
    .replace('{COMPANY_NAME}', company.company_name || companyName)
    .replace('{DOC_TYPE}', dtype)
    + `\n\nUPLOADED DOCUMENT CONTENT:\n${docContent.slice(0, 8000)}\n\nUSER INSTRUCTIONS:\n${userMessage}`;

  const res = await base44.integrations.Core.InvokeLLM({
    prompt,
    file_urls: fileUrl ? [fileUrl] : undefined,
    model: 'claude_sonnet_4_6',
    response_json_schema: STRUCTURED_DOC_SCHEMA,
  });

  const editedData = (res && res.response && typeof res.response === 'object' && res.response.document_type)
    ? res.response : res;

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