import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { jsPDF } from 'npm:jspdf@4.2.1';

function getBrandColors(brandKey) {
  if (brandKey === 'leaselane') {
    return { CHARCOAL: [30, 30, 30], RED: [226, 11, 19], YELLOW: [255, 213, 0] };
  }
  return { CHARCOAL: [21, 21, 21], RED: [193, 18, 31], YELLOW: [255, 213, 0] };
}

const LIGHT_GRAY = [248, 249, 250];
const MUTED = [108, 117, 125];
const WHITE = [255, 255, 255];
const GREEN = [26, 122, 26];

// === EXTRACT: Reads full content from uploaded document ===
async function extractDocumentContent(base44, fileUrl, fileType) {
  const extractSchema = {
    type: 'object',
    properties: {
      full_text: { type: 'string' },
      document_type: { type: 'string', enum: ['quote', 'quotation', 'invoice', 'proposal', 'bill_of_sale', 'brochure', 'spec_sheet', 'specification_sheet', 'contract', 'warranty', 'certification', 'inspection_report', 'other'] },
      detected_company: { type: 'string' },
      document_number: { type: 'string' },
      document_date: { type: 'string' },
      page_count: { type: 'number' },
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
    }
  };

  // For images and PDFs: try ExtractDataFromUploadedFile first
  if (fileType === 'pdf' || fileType === 'png' || fileType === 'jpg' || fileType === 'jpeg') {
    try {
      const result = await base44.asServiceRole.integrations.Core.ExtractDataFromUploadedFile({
        file_url: fileUrl,
        json_schema: extractSchema,
      });
      if (result.status === 'success' && result.output) {
        return result.output;
      }
    } catch (e) {}
  }

  // Fallback / DOCX: use InvokeLLM with vision/document reading
  try {
    const visionResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Analyze this document and extract ALL content. Identify the document type (quote, invoice, proposal, bill of sale, brochure, spec sheet, contract, warranty, certification, inspection report, or other). Extract ALL text, client information, line items with quantities and prices, pricing breakdown (subtotal, shipping, discount, tax, total), terms and conditions, delivery information, payment information, features, and specifications. Be thorough — extract every piece of visible text and data. For scanned documents, read all text including handwriting. If the document has a company name, extract it in detected_company.`,
      file_urls: [fileUrl],
      response_json_schema: extractSchema,
      model: 'claude_sonnet_4_6',
    });
    if (visionResult && visionResult.response && typeof visionResult.response === 'object' && visionResult.response.full_text !== undefined) {
      return visionResult.response;
    }
    return visionResult;
  } catch (e) {
    return null;
  }
}

// === EDIT: Applies targeted edits via LLM ===
async function applyEdits(base44, extractedContent, instructions, brandKey, previousAnalysis) {
  const companyName = brandKey === 'leaselane' ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC';

  const editPrompt = `You are a professional document editor performing SURGICAL edits. Think of this as a precision find-and-replace operation on a document — not a rewrite.

CRITICAL PRINCIPLE: The admin uploaded a document that has a specific issue. They want you to fix ONLY that issue and regenerate the same document — without the issue, but otherwise identical. No extra additions. No rewrites of unaffected sections. The same document, just fixed. Think of it like a surgeon: make the smallest possible incision to fix the problem, then close up. No cosmetic changes.

EXTRACTED DOCUMENT CONTENT:
${JSON.stringify(extractedContent, null, 2)}

${previousAnalysis ? `\nPREVIOUS CORRECTIONS (build on top of these — these are already applied, only apply NEW changes from the instructions below):\n${JSON.stringify(previousAnalysis, null, 2)}\n` : ''}

EDIT INSTRUCTIONS FROM ADMIN:
"${instructions}"

RULES:
1. Apply ONLY the exact changes requested in the instructions. Nothing more, nothing less. If the instruction says "fix the delivery policy" — change ONLY the delivery policy text and leave everything else byte-for-byte identical.
2. Do NOT rewrite, rephrase, or "improve" any section, sentence, or value that was not explicitly mentioned in the instructions. Unchanged content must remain exactly as it was.
3. Do NOT add any new sections, items, text, clauses, or content that was not in the original document. The output should have the same sections and items as the input — only the targeted changes differ.
4. Do NOT remove any content unless the instructions explicitly ask for its removal.
5. Preserve the exact same structure, ordering, field names, and formatting of all unchanged sections.
6. If the instructions say "change the customer name" — change ONLY the customer name field. Leave every other field untouched.
7. If the instructions say "fix the pricing" — change ONLY the pricing values mentioned. Leave descriptions, terms, and other items untouched.
8. Recalculate totals/subtotals ONLY if a changed line item price or quantity affects them. If the edit doesn't touch pricing, keep all numbers exactly as they were.
9. If the edit mentions delivery policy, ensure the corrected policy follows:
   - ${companyName} handles transportation, provides all offloading equipment (cranes, forklifts), unloads the unit, and positions it at the agreed accessible location.
   - The customer is responsible for site preparation, adequate access, permits, and ensuring utilities are available for final connection.
   - NEVER state that offloading equipment, cranes, forklifts, or unloading is the customer's responsibility.
10. Company separation: The selected company is ${companyName} (brand_key: ${brandKey}).
   - If the document contains information from a different company, set company_mismatch to true and explain in company_mismatch_warning.
   - Do NOT mix company identities. Use only ${companyName} branding, contact details, and policies.
11. If you cannot confidently preserve an element (signature, complex blueprint, embedded form, unusual font), add a warning string to the warnings array.
12. If you cannot confidently verify certain information (unclear handwriting, ambiguous pricing, missing dates, illegible text), list each item in the unverified_info array.
13. Return the full corrected content with a precise summary of what was changed. The changes_list should contain specific, surgical items like "Changed client_name from 'John' to 'John Smith'" — not vague summaries.

Return the corrected content preserving the same structure, with additional fields for changes and warnings.`;

  const editSchema = {
    type: 'object',
    properties: {
      document_type: { type: 'string' },
      detected_company: { type: 'string' },
      company_mismatch: { type: 'boolean' },
      company_mismatch_warning: { type: 'string' },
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
      product_image: { type: 'string' },
      product_overview: { type: 'string' },
      key_benefits: { type: 'array', items: { type: 'string' } },
      whats_included: { type: 'array', items: { type: 'string' } },
      whats_not_included: { type: 'array', items: { type: 'string' } },
      customizations: { type: 'array', items: { type: 'string' } },
      site_preparation: { type: 'string' },
      installation: { type: 'string' },
      warranty_info: { type: 'string' },
      payment_terms: { type: 'string' },
      next_steps: { type: 'string' },
      validity_date: { type: 'string' },
      changes_summary: { type: 'string' },
      changes_list: { type: 'array', items: { type: 'string' } },
      warnings: { type: 'array', items: { type: 'string' } },
      unverified_info: { type: 'array', items: { type: 'string' } },
      pages_affected: { type: 'string' },
    }
  };

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: editPrompt,
    response_json_schema: editSchema,
    model: 'claude_sonnet_4_6',
  });

  // Unwrap if LLM nests the response inside a "response" key
  if (result && result.response && typeof result.response === 'object' && result.response.document_type) {
    return result.response;
  }
  return result;
}

// === PDF GENERATION: Builds professional corrected PDF ===
async function loadImageBase64(url) {
  try {
    const resp = await fetch(url);
    const blob = await resp.blob();
    const buffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const base64 = btoa(binary);
    const mime = blob.type || 'image/jpeg';
    return `data:${mime};base64,${base64}`;
  } catch { return null; }
}

async function buildCorrectedPDF({ edited, company, brandKey }) {
  const c = getBrandColors(brandKey);
  const CHARCOAL = c.CHARCOAL;
  const RED = c.RED;
  const YELLOW = c.YELLOW;
  const isLL = brandKey === 'leaselane';
  const companyName = company.company_name || (isLL ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC');
  const docType = (edited.document_type || 'document').replace(/_/g, ' ').toUpperCase();
  const docNum = edited.document_number || '';
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  // Header
  doc.setFillColor(...CHARCOAL); doc.rect(0, 0, 210, 36, 'F');
  doc.setFillColor(...RED); doc.rect(0, 0, 210, 4, 'F');
  doc.setFillColor(...YELLOW); doc.rect(0, 4, 80, 1.5, 'F');
  doc.setFillColor(...RED); doc.rect(14, 10, 14, 14, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
  doc.text(isLL ? 'LL' : 'OC', 21, 19, { align: 'center' });
  doc.setFontSize(13); doc.text(companyName.toUpperCase(), 32, 16);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(180, 180, 180);
  doc.text(company.address || '', 32, 21);
  doc.text((company.phone || '') + '  |  ' + (company.email || ''), 32, 25);
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
  doc.text(docType, 196, 16, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(180, 180, 180);
  if (docNum) doc.text('Ref: ' + docNum, 196, 22, { align: 'right' });
  doc.text('Date: ' + today, 196, 26, { align: 'right' });
  if (edited.validity_date) doc.text('Valid Until: ' + edited.validity_date, 196, 30, { align: 'right' });

  let page = 1;
  let y = 44;

  const ensure = (need) => {
    if (y + need > 276) {
      doc.setDrawColor(200, 200, 200); doc.setLineWidth(0.2); doc.line(14, 282, 196, 282);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(...MUTED);
      doc.text(companyName + '  |  ' + (company.address || '') + '  |  ' + (company.phone || ''), 105, 287, { align: 'center' });
      doc.text(docType + '  |  Page ' + page, 196, 287, { align: 'right' });
      doc.addPage(); page++;
      doc.setFillColor(...CHARCOAL); doc.rect(0, 0, 210, 28, 'F');
      doc.setFillColor(...RED); doc.rect(0, 0, 210, 3, 'F');
      doc.setFillColor(...RED); doc.rect(14, 8, 10, 10, 'F');
      doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
      doc.text(isLL ? 'LL' : 'OC', 19, 14, { align: 'center' });
      doc.setFontSize(9); doc.text(companyName.toUpperCase(), 26, 13);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(6); doc.setTextColor(180, 180, 180);
      doc.text(docType + ' (continued)', 26, 17);
      y = 38;
    }
  };

  const sectionTitle = (text) => {
    ensure(8);
    doc.setFillColor(...RED); doc.rect(14, y - 3.5, 3, 3.5, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...CHARCOAL);
    doc.text(text.toUpperCase(), 20, y);
    y += 6;
  };

  const paragraph = (text) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(60, 60, 60);
    const lines = doc.splitTextToSize(text, 182);
    lines.forEach(line => { ensure(5); doc.text(line, 14, y); y += 4.5; });
    y += 2;
  };

  // Title
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...CHARCOAL);
  doc.text(docType, 14, y); y += 10;

  // Product image
  if (edited.product_image) {
    const imgData = await loadImageBase64(edited.product_image);
    if (imgData) {
      try {
        doc.addImage(imgData, 'JPEG', 14, y, 80, 50);
        y += 56;
      } catch {}
    }
  }

  // Product overview
  if (edited.product_overview) {
    sectionTitle('Product Overview');
    paragraph(edited.product_overview);
  }

  // Client info
  if (edited.client_name || edited.client_email || edited.client_phone) {
    sectionTitle('Client Information');
    [['Name', edited.client_name], ['Email', edited.client_email], ['Phone', edited.client_phone], ['Address', edited.client_address]]
      .filter(([_, v]) => v).forEach(([label, val]) => {
        ensure(6);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED); doc.text(label, 16, y);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
        const lines = doc.splitTextToSize(String(val), 116);
        lines.forEach((line, i) => { if (i > 0) { y += 4.5; ensure(5); } doc.text(line, 50, y); });
        y += 5.5;
      });
    y += 3;
  }

  // Items table
  if (edited.items && edited.items.length) {
    sectionTitle('Items');
    ensure(8);
    doc.setFillColor(...CHARCOAL); doc.rect(14, y - 4, 182, 8, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...WHITE);
    doc.text('DESCRIPTION', 18, y + 1);
    doc.text('QTY', 140, y + 1, { align: 'center' });
    doc.text('UNIT PRICE', 165, y + 1, { align: 'right' });
    doc.text('AMOUNT', 192, y + 1, { align: 'right' });
    y += 8;
    edited.items.forEach((item, idx) => {
      const qty = Number(item.qty) || 1;
      const unitPrice = Number(item.unit_price) || 0;
      const amount = Number(item.amount) || (unitPrice * qty);
      const nameLines = doc.splitTextToSize((idx + 1) + '. ' + (item.name || 'Item'), 115);
      const blockHeight = Math.max(8, 6 + nameLines.length * 4.5);
      ensure(blockHeight);
      if (idx % 2 === 1) { doc.setFillColor(...LIGHT_GRAY); doc.rect(14, y - 4, 182, blockHeight, 'F'); }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
      nameLines.forEach((line, i) => { doc.text(line, 18, y + 1 + i * 4.5); });
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
      doc.text(String(qty), 140, y + 1, { align: 'center' });
      doc.text('$' + unitPrice.toLocaleString(), 165, y + 1, { align: 'right' });
      doc.setTextColor(...RED);
      doc.text('$' + amount.toLocaleString(), 192, y + 1, { align: 'right' });
      y += blockHeight;
    });
    y += 3;
  }

  // Pricing summary
  if (edited.total != null || edited.subtotal != null) {
    ensure(16);
    const tx = 120;
    if (edited.subtotal != null) { doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...MUTED); doc.text('Subtotal', tx, y); doc.setTextColor(...CHARCOAL); doc.text('$' + Number(edited.subtotal).toLocaleString(), 192, y, { align: 'right' }); y += 5; }
    if (edited.shipping_cost != null) { doc.setTextColor(...MUTED); doc.text('Shipping', tx, y); doc.setTextColor(...CHARCOAL); doc.text(Number(edited.shipping_cost) > 0 ? '$' + Number(edited.shipping_cost).toLocaleString() : 'FREE', 192, y, { align: 'right' }); y += 5; }
    if (edited.discount && Number(edited.discount) > 0) { doc.setTextColor(...MUTED); doc.text('Discount', tx, y); doc.setTextColor(...GREEN); doc.text('-$' + Number(edited.discount).toLocaleString(), 192, y, { align: 'right' }); y += 5; }
    if (edited.tax && Number(edited.tax) > 0) { doc.setTextColor(...MUTED); doc.text('Tax', tx, y); doc.setTextColor(...CHARCOAL); doc.text('$' + Number(edited.tax).toLocaleString(), 192, y, { align: 'right' }); y += 5; }
    ensure(12);
    doc.setFillColor(...RED); doc.rect(120, y - 4, 76, 10, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...WHITE);
    doc.text('TOTAL', 124, y + 2);
    doc.setFontSize(13);
    doc.text('$' + Number(edited.total || 0).toLocaleString(), 192, y + 2, { align: 'right' });
    y += 14;
  }

  // Specifications
  if (edited.specifications && edited.specifications.length) {
    sectionTitle('Specifications');
    edited.specifications.forEach(spec => {
      ensure(6);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED); doc.text(spec.label || '', 16, y);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL); doc.text(String(spec.value || ''), 70, y); y += 5.5;
    });
    y += 3;
  }

  // Features
  if (edited.features && edited.features.length) {
    sectionTitle('Features');
    edited.features.forEach(feat => {
      const lines = doc.splitTextToSize(String(feat), 172);
      lines.forEach(line => { ensure(5); doc.setFillColor(...RED); doc.circle(16, y - 1.2, 0.7, 'F'); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...CHARCOAL); doc.text(line, 20, y); y += 4.5; });
      y += 1;
    });
    y += 2;
  }

  // Key benefits
  if (edited.key_benefits && edited.key_benefits.length) {
    sectionTitle('Key Benefits');
    edited.key_benefits.forEach(b => {
      const lines = doc.splitTextToSize(String(b), 172);
      lines.forEach(line => { ensure(5); doc.setFillColor(...RED); doc.circle(16, y - 1.2, 0.7, 'F'); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...CHARCOAL); doc.text(line, 20, y); y += 4.5; });
      y += 1;
    });
    y += 2;
  }

  // What's included
  if (edited.whats_included && edited.whats_included.length) {
    sectionTitle("What's Included");
    edited.whats_included.forEach(item => {
      const lines = doc.splitTextToSize(String(item), 170);
      lines.forEach(line => { ensure(5); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...GREEN); doc.text('✓', 16, y); doc.setFont('helvetica', 'normal'); doc.setTextColor(...CHARCOAL); doc.text(line, 22, y); y += 4.5; });
      y += 1;
    });
    y += 2;
  }

  // What's not included
  if (edited.whats_not_included && edited.whats_not_included.length) {
    sectionTitle("What's Not Included");
    edited.whats_not_included.forEach(item => {
      const lines = doc.splitTextToSize(String(item), 170);
      lines.forEach(line => { ensure(5); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...RED); doc.text('✗', 16, y); doc.setFont('helvetica', 'normal'); doc.setTextColor(...CHARCOAL); doc.text(line, 22, y); y += 4.5; });
      y += 1;
    });
    y += 2;
  }

  // Customizations
  if (edited.customizations && edited.customizations.length) {
    sectionTitle('Customizations & Optional Upgrades');
    edited.customizations.forEach(c => {
      const lines = doc.splitTextToSize(String(c), 172);
      lines.forEach(line => { ensure(5); doc.setFillColor(...YELLOW); doc.circle(16, y - 1.2, 0.7, 'F'); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...CHARCOAL); doc.text(line, 20, y); y += 4.5; });
      y += 1;
    });
    y += 2;
  }

  // General sections
  if (edited.sections && edited.sections.length) {
    edited.sections.forEach(section => {
      sectionTitle(section.title || 'Section');
      paragraph(section.content || '');
      y += 2;
    });
  }

  // Delivery
  if (edited.delivery_info) { sectionTitle('Delivery & Timeline'); paragraph(edited.delivery_info); y += 2; }
  // Site preparation
  if (edited.site_preparation) { sectionTitle('Site Preparation & Access'); paragraph(edited.site_preparation); y += 2; }
  // Installation
  if (edited.installation) { sectionTitle('Installation & Setup'); paragraph(edited.installation); y += 2; }
  // Payment
  if (edited.payment_info) { sectionTitle('Payment Information'); paragraph(edited.payment_info); y += 2; }
  // Warranty
  if (edited.warranty_info) { sectionTitle('Warranty'); paragraph(edited.warranty_info); y += 2; }
  // Payment terms
  if (edited.payment_terms) { sectionTitle('Payment Terms & Options'); paragraph(edited.payment_terms); y += 2; }
  // Terms
  if (edited.terms) { sectionTitle('Terms & Conditions'); paragraph(edited.terms); y += 2; }
  // Next steps
  if (edited.next_steps) { sectionTitle('Next Steps'); paragraph(edited.next_steps); y += 2; }

  // Footer
  doc.setDrawColor(200, 200, 200); doc.setLineWidth(0.2); doc.line(14, 282, 196, 282);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(...MUTED);
  doc.text(companyName + '  |  ' + (company.address || '') + '  |  ' + (company.phone || '') + '  |  ' + (company.email || ''), 105, 287, { align: 'center' });
  doc.text(docType + '  |  ' + docNum + '  |  Page ' + page, 196, 287, { align: 'right' });

  return doc;
}

function buildSummary(extracted) {
  const parts = [];
  if (extracted.document_type) parts.push('Type: ' + extracted.document_type.replace(/_/g, ' '));
  if (extracted.document_number) parts.push('Ref: ' + extracted.document_number);
  if (extracted.client_name) parts.push('Client: ' + extracted.client_name);
  if (extracted.total != null) parts.push('Total: $' + Number(extracted.total).toLocaleString());
  if (extracted.sections && extracted.sections.length) parts.push(extracted.sections.length + ' section(s)');
  if (extracted.items && extracted.items.length) parts.push(extracted.items.length + ' line item(s)');
  return parts.join(' · ') || 'Document content extracted successfully.';
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden — admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { mode, file_url, file_name, file_type, instructions, brand_key, previous_analysis } = body;

    // Generate mode only needs edited_data, not file_url
    if (!file_url && mode !== 'generate') return Response.json({ error: 'file_url is required' }, { status: 400 });
    const brandKey = brand_key || 'outback';

    // Validate file type (generate mode doesn't need a file)
    const ft = (file_type || '').toLowerCase();
    if (mode !== 'generate') {
      const allowed = ['pdf', 'docx', 'png', 'jpg', 'jpeg', 'image'];
      if (!allowed.some(t => ft.includes(t))) {
        return Response.json({ error: 'Unsupported file type. Supported: PDF, DOCX, PNG, JPG, JPEG.' }, { status: 400 });
      }
    }

    // Fetch company profile
    const profiles = await base44.asServiceRole.entities.CompanyProfile.filter({ brand_key: brandKey });
    const company = profiles[0] || { company_name: brandKey === 'leaselane' ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC' };

    // === ANALYZE MODE ===
    if (mode === 'analyze' || (!mode && !instructions && !previous_analysis)) {
      const extracted = await extractDocumentContent(base44, file_url, ft);
      if (!extracted) {
        return Response.json({
          error: 'Could not read the document. The file may be corrupted, password-protected, or incomplete. Please upload a clearer or unlocked copy.',
        }, { status: 422 });
      }

      const detectedCompany = (extracted.detected_company || '').toLowerCase();
      const otherCompany = brandKey === 'outback' ? 'leaselane' : 'outback';
      const companyName = brandKey === 'leaselane' ? 'Lease Lane Containers' : 'Outback Shipping Containers';
      const otherCompanyName = brandKey === 'leaselane' ? 'Outback Shipping Containers' : 'Lease Lane Containers';
      const companyMismatch = detectedCompany.includes(otherCompany) && !detectedCompany.includes(brandKey);

      return Response.json({
        success: true,
        mode: 'analyze',
        document_type: extracted.document_type || 'other',
        detected_company: extracted.detected_company || '',
        company_mismatch: companyMismatch,
        company_mismatch_warning: companyMismatch
          ? 'Warning: This document appears to contain ' + otherCompanyName + ' information, but you have selected ' + companyName + '. Company information will be replaced with ' + companyName + ' branding, contact details, and policies. Please confirm this is intended.'
          : '',
        content_summary: buildSummary(extracted),
        page_count: extracted.page_count || 1,
        extracted_data: extracted,
      });
    }

    // === PREVIEW MODE — LLM analyzes edits WITHOUT generating PDF ===
    if (mode === 'preview') {
      if (!instructions) return Response.json({ error: 'instructions are required for preview mode' }, { status: 400 });

      let extractedContent = previous_analysis || null;
      if (!extractedContent) {
        extractedContent = await extractDocumentContent(base44, file_url, ft);
      }
      if (!extractedContent) {
        return Response.json({
          error: 'Could not read the document for editing. The file may be corrupted, password-protected, or unreadable. Please upload a clearer or unlocked copy.',
        }, { status: 422 });
      }

      const edited = await applyEdits(base44, extractedContent, instructions, brandKey, previous_analysis);
      if (!edited) return Response.json({ error: 'Failed to analyze edit instructions. Please try rephrasing.' }, { status: 500 });

      return Response.json({
        success: true,
        mode: 'preview',
        document_type: edited.document_type || 'other',
        detected_company: edited.detected_company || '',
        company_mismatch: edited.company_mismatch || false,
        company_mismatch_warning: edited.company_mismatch_warning || '',
        changes_summary: edited.changes_summary || 'Changes will be applied.',
        changes_list: edited.changes_list || [],
        pages_affected: edited.pages_affected || '1',
        unverified_info: edited.unverified_info || [],
        warnings: edited.warnings || [],
        edited_data: edited,
      });
    }

    // === GENERATE MODE — builds PDF from already-analyzed edit data ===
    if (mode === 'generate') {
      if (!body.edited_data) return Response.json({ error: 'edited_data is required for generate mode' }, { status: 400 });

      const edited = body.edited_data;
      const doc = await buildCorrectedPDF({ edited, company, brandKey });
      const pdfBytes = doc.output('arraybuffer');
      const baseName = (file_name || 'document').replace(/\.[^/.]+$/, '');
      const fileName = baseName + '-' + Date.now().toString().slice(-6) + '.pdf';
      const file = new File([new Uint8Array(pdfBytes)], fileName, { type: 'application/pdf' });
      const upRes = await base44.asServiceRole.integrations.Core.UploadFile({ file });
      const fileUrl = upRes.file_url;

      return Response.json({
        success: true,
        mode: 'generate',
        pdf_url: fileUrl,
        pdf_file_name: fileName,
        changes_summary: edited.changes_summary || 'Changes applied successfully.',
        changes_list: edited.changes_list || [],
        document_type: edited.document_type || 'other',
        pages_affected: edited.pages_affected || '1',
        warnings: edited.warnings || [],
        unverified_info: edited.unverified_info || [],
        company_mismatch: edited.company_mismatch || false,
        company_mismatch_warning: edited.company_mismatch_warning || '',
        edited_data: edited,
      });
    }

    // === EDIT MODE (legacy — preview + generate combined) ===
    if (!instructions) return Response.json({ error: 'instructions are required for edit mode' }, { status: 400 });

    let extractedContent = previous_analysis || null;
    if (!extractedContent) {
      extractedContent = await extractDocumentContent(base44, file_url, ft);
    }
    if (!extractedContent) {
      return Response.json({
        error: 'Could not read the document for editing. The file may be corrupted, password-protected, or unreadable. Please upload a clearer or unlocked copy.',
      }, { status: 422 });
    }

    const edited = await applyEdits(base44, extractedContent, instructions, brandKey, previous_analysis);
    if (!edited) return Response.json({ error: 'Failed to apply edits. Please try rephrasing your instructions.' }, { status: 500 });

    const doc = await buildCorrectedPDF({ edited, company, brandKey });
    const pdfBytes = doc.output('arraybuffer');
    const baseName = (file_name || 'document').replace(/\.[^/.]+$/, '');
    const fileName = baseName + '-' + Date.now().toString().slice(-6) + '.pdf';
    const file = new File([new Uint8Array(pdfBytes)], fileName, { type: 'application/pdf' });
    const upRes = await base44.asServiceRole.integrations.Core.UploadFile({ file });
    const fileUrl = upRes.file_url;

    return Response.json({
      success: true,
      mode: 'edit',
      pdf_url: fileUrl,
      pdf_file_name: fileName,
      changes_summary: edited.changes_summary || 'Changes applied successfully.',
      changes_list: edited.changes_list || [],
      document_type: edited.document_type || 'other',
      pages_affected: edited.pages_affected || '1',
      warnings: edited.warnings || [],
      unverified_info: edited.unverified_info || [],
      company_mismatch: edited.company_mismatch || false,
      company_mismatch_warning: edited.company_mismatch_warning || '',
      edited_data: edited,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});