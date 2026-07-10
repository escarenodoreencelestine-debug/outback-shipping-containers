import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { jsPDF } from 'npm:jspdf@4.2.1';

const LEASE_LANE_LOGO_URL = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/7030c76dc_lease-lane-containers-favicon-512.png';

async function loadImageData(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const ab = await blob.arrayBuffer();
    const bytes = new Uint8Array(ab);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const base64 = btoa(binary);
    const isPng = (blob.type || '').includes('png') || (url || '').includes('.png');
    return { data: 'data:' + (isPng ? 'image/png' : 'image/jpeg') + ';base64,' + base64, format: isPng ? 'PNG' : 'JPEG' };
  } catch { return null; }
}

function getBrandColors(brandKey) {
  if (brandKey === 'leaselane') {
    return { CHARCOAL: [30, 30, 30], RED: [226, 11, 19], YELLOW: [255, 213, 0] };
  }
  return { CHARCOAL: [21, 21, 21], RED: [193, 18, 31], YELLOW: [255, 213, 0] };
}

function drawOutbackBadge(doc, x, y, w, h, RED) {
  const YELLOW = [255, 213, 0];
  doc.setFillColor(...RED); doc.rect(x, y, w, h, 'F');
  const inset = Math.max(0.8, w * 0.09);
  doc.setDrawColor(...YELLOW); doc.setLineWidth(0.3);
  doc.rect(x + inset, y + inset, w - 2 * inset, h - 2 * inset);
  doc.setFillColor(...YELLOW); doc.rect(x, y + h - Math.max(0.5, h * 0.06), w, Math.max(0.5, h * 0.06), 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(w * 0.8);
  doc.text('OC', x + w / 2, y + h * 0.65, { align: 'center' });
}

const LIGHT_GRAY = [248, 249, 250];
const MUTED = [108, 117, 125];
const WHITE = [255, 255, 255];

function addWatermark(doc, text) {
  try {
    doc.setGState(new doc.GState({ opacity: 0.06 }));
    doc.setTextColor(120, 120, 120);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(72);
    doc.text(text, 105, 175, { align: 'center', angle: 45 });
    doc.setGState(new doc.GState({ opacity: 1 }));
  } catch {}
}

function header(doc, company, brandKey, proposalNum) {
  addWatermark(doc, 'OFFICIAL PROPOSAL');
  const c = getBrandColors(brandKey);
  const isLL = brandKey === 'leaselane';
  const logoText = company.logo_text || (isLL ? 'LL' : 'OC');
  const companyName = (company.company_name || (isLL ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC')).toUpperCase();
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  // Top red accent stripe
  doc.setFillColor(...c.RED); doc.rect(0, 0, 210, 3, 'F');
  // Main charcoal header band
  doc.setFillColor(...c.CHARCOAL); doc.rect(0, 3, 210, 36, 'F');

  // Logo block with yellow border accent
  if (company._logoData) {
    try { doc.addImage(company._logoData.data, company._logoData.format, 16, 9, 20, 20); } catch {}
  } else {
    drawOutbackBadge(doc, 16, 11, 18, 18, c.RED);
  }

  // Company name
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(isLL ? 12 : 13);
  doc.text(companyName, 40, 17);
  // Contact info under company name
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(165, 165, 165);
  if (company.address) doc.text(company.address, 40, 22);
  const contactParts = [company.phone, company.email, company.website].filter(Boolean);
  if (contactParts.length) doc.text(contactParts.join('   |   '), 40, 26);

  // Right side - PROPOSAL label
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(15);
  doc.text('PROPOSAL', 194, 17, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(165, 165, 165);
  doc.text('No. ' + proposalNum, 194, 22, { align: 'right' });
  doc.text(today, 194, 26, { align: 'right' });

  // Yellow accent line at bottom of header
  doc.setFillColor(...c.YELLOW); doc.rect(0, 39, 210, 1.2, 'F');
}

function footer(doc, page, company, brandKey, proposalNum) {
  const c = getBrandColors(brandKey);
  const isLL = brandKey === 'leaselane';
  const logoText = company.logo_text || (isLL ? 'LL' : 'OC');

  // Footer charcoal band
  doc.setFillColor(...c.CHARCOAL); doc.rect(0, 277, 210, 20, 'F');
  // Red top accent on footer
  doc.setFillColor(...c.RED); doc.rect(0, 277, 210, 0.8, 'F');

  // Left section - mini logo + company name
  if (company._logoData) {
    try { doc.addImage(company._logoData.data, company._logoData.format, 16, 281, 9, 9); } catch {}
  } else {
    drawOutbackBadge(doc, 16, 283, 7, 7, c.RED);
  }
  doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(...WHITE);
  doc.text((company.company_name || '').toUpperCase(), 26, 285);
  if (company.address) {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(5.5); doc.setTextColor(150, 150, 150);
    doc.text(company.address, 26, 290);
  }

  // Center section - contact details
  doc.setFont('helvetica', 'normal'); doc.setFontSize(5.5); doc.setTextColor(150, 150, 150);
  if (company.phone) doc.text(company.phone, 105, 284, { align: 'center' });
  if (company.email) doc.text(company.email, 105, 288, { align: 'center' });
  if (company.website) doc.text(company.website, 105, 292, { align: 'center' });

  // Right section - doc number + page
  doc.setFont('helvetica', 'bold'); doc.setFontSize(6); doc.setTextColor(180, 180, 180);
  doc.text('PROPOSAL ' + proposalNum + '  |  REV 1.0', 194, 285, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(5.5); doc.setTextColor(130, 130, 130);
  doc.text('Page ' + page, 194, 290, { align: 'right' });

  // Bottom red stripe
  doc.setFillColor(...c.RED); doc.rect(0, 296, 210, 1, 'F');
}

function makePager(doc, company, brandKey, proposalNum, startPage) {
  let page = startPage || 1;
  return {
    page: () => page,
    ensure: (y, need) => {
      if (y + need > 274) {
        footer(doc, page, company, brandKey, proposalNum);
        doc.addPage();
        page++;
        header(doc, company, brandKey, proposalNum);
        return 46;
      }
      return y;
    },
  };
}

function sectionTitle(doc, y, text, brandKey) {
  const c = getBrandColors(brandKey);
  doc.setFillColor(...c.RED); doc.rect(14, y - 3.5, 3, 3.5, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...c.CHARCOAL);
  doc.text(text, 20, y);
  return y + 6;
}

function paragraph(doc, y, text, pager) {
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(60, 60, 60);
  const lines = doc.splitTextToSize(text, 182);
  lines.forEach(line => { y = pager.ensure(y, 5); doc.text(line, 14, y); y += 4.5; });
  return y + 2;
}

function keyValue(doc, y, label, value, pager) {
  y = pager.ensure(y, 6);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text(label, 16, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(30, 30, 30);
  const lines = doc.splitTextToSize(String(value || '-'), 120);
  lines.forEach((line, i) => {
    if (i > 0) { y = pager.ensure(y, 5); y += 4.5; }
    doc.text(line, 70, y);
  });
  return y + 6;
}

function coverPage(doc, company, data, brandKey, proposalNumber, today, validUntil, aiContent) {
  const c = getBrandColors(brandKey);
  const YELLOW = c.YELLOW;
  const WHITE = [255, 255, 255];
  doc.setFillColor(...c.CHARCOAL); doc.rect(0, 0, 210, 297, 'F');
  doc.setFillColor(...c.RED); doc.rect(0, 0, 210, 5, 'F');
  doc.setFillColor(...YELLOW); doc.rect(0, 5, 210, 1.5, 'F');
  if (company._logoData) {
    try { doc.addImage(company._logoData.data, company._logoData.format, 14, 16, 16, 16); } catch {}
  } else {
    drawOutbackBadge(doc, 14, 16, 16, 16, c.RED);
  }
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
  doc.text((company.company_name || '').toUpperCase(), 34, 22);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(160, 160, 160);
  doc.text(company.address || '', 34, 27);
  doc.text((company.phone || '') + '  |  ' + (company.email || ''), 34, 31);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(42); doc.setTextColor(...WHITE);
  doc.text('PROPOSAL', 14, 70);
  doc.setFillColor(...c.RED); doc.rect(14, 74, 50, 1.5, 'F');
  doc.setFont('helvetica', 'normal'); doc.setFontSize(16); doc.setTextColor(...YELLOW);
  doc.text('Prepared for', 14, 88);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.setTextColor(...WHITE);
  doc.text(data.client_name || 'Valued Client', 14, 96);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(180, 180, 180);
  const prodLines = doc.splitTextToSize(data.product_name || 'Custom Container Solution', 150);
  prodLines.forEach((line, i) => { doc.text(line, 14, 104 + i * 5); });
  if (aiContent && aiContent.executive_summary) {
    const msgY = 104 + prodLines.length * 5 + 8;
    doc.setFont('helvetica', 'italic'); doc.setFontSize(9.5); doc.setTextColor(200, 200, 200);
    const msgLines = doc.splitTextToSize(aiContent.executive_summary, 182);
    msgLines.slice(0, 3).forEach((line, i) => { if (msgY + i * 5 < 245) doc.text(line, 14, msgY + i * 5); });
  }
  doc.setFillColor(...c.RED); doc.rect(0, 250, 210, 47, 'F');
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  doc.text('PROPOSAL NUMBER', 14, 262);
  doc.text('DATE ISSUED', 80, 262);
  doc.text('VALID UNTIL', 140, 262);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
  doc.text(proposalNumber, 14, 268);
  doc.text(today, 80, 268);
  doc.text(validUntil, 140, 268);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(255, 220, 220);
  doc.text((company.company_name || '') + '  |  ' + (company.website || ''), 14, 285);
  if (company.duns) doc.text('D-U-N-S: ' + company.duns + '  |  EIN: ' + (company.ein || ''), 14, 290);
}

function buildProposalPDF({ data, company, brandKey, proposalNumber, aiContent }) {
  const c = getBrandColors(brandKey);
  const CHARCOAL = c.CHARCOAL;
  const RED = c.RED;

  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const validUntil = new Date(Date.now() + 30 * 86400000).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  coverPage(doc, company, data, brandKey, proposalNumber, today, validUntil, aiContent);
  doc.addPage();
  header(doc, company, brandKey, proposalNumber);
  const pager = makePager(doc, company, brandKey, proposalNumber, 2);

  let y = 46;

  // PROPOSAL title
  doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.setTextColor(...CHARCOAL);
  doc.text('PROPOSAL', 14, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text('Date: ' + today, 196, y - 4, { align: 'right' });
  doc.text('Valid Until: ' + validUntil, 196, y + 1, { align: 'right' });
  y += 12;

  // Prepared For / Prepared By
  y = pager.ensure(y, 34);
  doc.setFillColor(...LIGHT_GRAY); doc.rect(14, y - 4, 88, 30, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...RED);
  doc.text('PREPARED FOR', 18, y);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...CHARCOAL);
  doc.text(data.client_name || '-', 18, y + 5);
  if (data.client_company) {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...MUTED);
    doc.text(data.client_company, 18, y + 10);
  }
  if (data.client_address) {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
    const al = doc.splitTextToSize(data.client_address, 80);
    al.forEach((line, i) => { if (i < 3) doc.text(line, 18, y + 14 + i * 3.5); });
  }
  if (data.client_email) {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
    doc.text(data.client_email, 18, y + 25);
  }

  doc.setFillColor(...LIGHT_GRAY); doc.rect(108, y - 4, 88, 30, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...RED);
  doc.text('PREPARED BY', 112, y);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...CHARCOAL);
  doc.text(company.company_name || '-', 112, y + 5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  if (company.founder_name) {
    doc.text(company.founder_name + (company.founder_title ? ', ' + company.founder_title : ''), 112, y + 10);
  }
  if (company.address) {
    const al = doc.splitTextToSize(company.address, 80);
    al.forEach((line, i) => { if (i < 2) doc.text(line, 112, y + 14 + i * 3.5); });
  }
  if (company.phone) doc.text(company.phone, 112, y + 21);
  if (company.email) doc.text(company.email, 112, y + 25);
  y += 36;

  // Executive Summary (AI-powered)
  y = sectionTitle(doc, y, 'EXECUTIVE SUMMARY', brandKey);
  y = paragraph(doc, y, (aiContent && aiContent.executive_summary) || data.project_summary || ('This proposal outlines the specifications, features, and scope of work for the ' + (data.product_name || 'custom container solution') + ' as discussed with the client. All features listed below are included in the customized estimate.'), pager);
  y += 2;

  // Model Suitability (AI-powered)
  if (aiContent && aiContent.model_suitability) {
    y = sectionTitle(doc, y, 'WHY THIS MODEL IS RIGHT FOR YOU', brandKey);
    y = paragraph(doc, y, aiContent.model_suitability, pager);
    y += 2;
  }

  // Product / Project Details
  y = sectionTitle(doc, y, 'PRODUCT SPECIFICATIONS', brandKey);
  y = keyValue(doc, y, 'Product', data.product_name || '-', pager);
  if (data.product_size) y = keyValue(doc, y, 'Size', data.product_size, pager);
  if (data.product_category) y = keyValue(doc, y, 'Category', data.product_category, pager);
  if (data.condition) y = keyValue(doc, y, 'Condition', data.condition, pager);
  y += 2;

  // Included Features
  y = sectionTitle(doc, y, 'INCLUDED FEATURES & CUSTOMIZATIONS', brandKey);
  const features = data.features || [];
  features.forEach((feature) => {
    y = pager.ensure(y, 6);
    doc.setFillColor(...RED); doc.rect(15.5, y - 2.5, 2.4, 2.4, 'F');
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
    const lines = doc.splitTextToSize(feature, 172);
    lines.forEach((line, i) => {
      if (i > 0) { y = pager.ensure(y, 5); y += 4.5; }
      doc.text(line, 20, y);
    });
    y += 5.5;
  });
  y += 2;

  // Delivery & Logistics
  if (data.delivery_address || data.delivery_notes) {
    y = sectionTitle(doc, y, 'DELIVERY & LOGISTICS', brandKey);
    if (data.delivery_address) y = keyValue(doc, y, 'Delivery Address', data.delivery_address, pager);
    if (data.delivery_notes) y = paragraph(doc, y, data.delivery_notes, pager);
    if (data.delivery_included) {
      y = pager.ensure(y, 6);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(26, 122, 26);
      doc.text('Delivery costs are included in this proposal.', 16, y);
      y += 6;
    }
    y += 2;
  }

  // Installation Process (AI-powered)
  if (aiContent && aiContent.installation_process) {
    y = sectionTitle(doc, y, 'INSTALLATION PROCESS', brandKey);
    y = paragraph(doc, y, aiContent.installation_process, pager);
    y += 2;
  }

  // Manufacturing Timeline (AI-powered)
  if (aiContent && aiContent.manufacturing_timeline) {
    y = sectionTitle(doc, y, 'MANUFACTURING TIMELINE', brandKey);
    y = paragraph(doc, y, aiContent.manufacturing_timeline, pager);
    y += 2;
  }

  // Engineering & Permit Documentation (AI-powered)
  if (aiContent && aiContent.permit_and_engineering) {
    y = sectionTitle(doc, y, 'ENGINEERING & PERMIT DOCUMENTATION', brandKey);
    y = paragraph(doc, y, aiContent.permit_and_engineering, pager);
    y += 2;
  }

  // Utility Planning (AI-powered)
  if (aiContent && aiContent.utility_planning) {
    y = sectionTitle(doc, y, 'UTILITY PLANNING', brandKey);
    y = paragraph(doc, y, aiContent.utility_planning, pager);
    y += 2;
  }

  // Warranty & Post-Delivery Support (AI-powered)
  if (aiContent && aiContent.warranty_support) {
    y = sectionTitle(doc, y, 'WARRANTY & POST-DELIVERY SUPPORT', brandKey);
    y = paragraph(doc, y, aiContent.warranty_support, pager);
    y += 2;
  }

  // Scope of Work (fallback when no AI)
  if (!aiContent || !aiContent.installation_process) {
    y = sectionTitle(doc, y, 'SCOPE OF WORK', brandKey);
    y = paragraph(doc, y, data.scope_of_work || 'The scope of work includes the fabrication, customization, and delivery of the product specified above with all listed features. The container will be manufactured to specification, inspected for quality assurance, and transported to the delivery address. Installation guidance and operational instructions will be provided upon delivery.', pager);
    y += 2;
  }

  // Pricing Summary
  y = sectionTitle(doc, y, 'PRICING SUMMARY', brandKey);
  if (data.line_items && data.line_items.length > 0) {
    y = pager.ensure(y, 8);
    doc.setFillColor(...CHARCOAL); doc.rect(14, y - 4, 182, 8, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...WHITE);
    doc.text('DESCRIPTION', 18, y + 1);
    doc.text('AMOUNT', 192, y + 1, { align: 'right' });
    y += 8;
    data.line_items.forEach((item, idx) => {
      const nameLines = doc.splitTextToSize((idx + 1) + '. ' + (item.name || 'Item'), 150);
      const blockHeight = Math.max(8, 6 + nameLines.length * 4.5);
      y = pager.ensure(y, blockHeight);
      if (idx % 2 === 1) { doc.setFillColor(...LIGHT_GRAY); doc.rect(14, y - 4, 182, blockHeight, 'F'); }
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
      nameLines.forEach((line, i) => { doc.text(line, 18, y + 1 + i * 4.5); });
      const amt = Number(item.amount) || 0;
      doc.setFont('helvetica', 'bold'); doc.setTextColor(...RED);
      doc.text(amt > 0 ? '$' + amt.toLocaleString() : 'Included', 192, y + 1, { align: 'right' });
      y += blockHeight;
    });
    if (data.total && Number(data.total) > 0) {
      y = pager.ensure(y, 12);
      doc.setFillColor(...RED); doc.rect(120, y - 4, 76, 10, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...WHITE);
      doc.text('TOTAL', 124, y + 2);
      doc.setFontSize(13);
      doc.text('$' + Number(data.total).toLocaleString(), 192, y + 2, { align: 'right' });
      y += 14;
    }
  } else {
    y = paragraph(doc, y, 'A detailed customized estimate has been provided as discussed. All features listed above are included in the pricing. Please refer to the attached estimate or contact us for the full pricing breakdown.', pager);
  }
  y += 2;

  // Persuasive closing (AI-powered)
  if (aiContent && aiContent.persuasive_closing) {
    y = pager.ensure(y, 14);
    doc.setFillColor(...LIGHT_GRAY); doc.rect(14, y - 4, 182, 14, 'F');
    doc.setFillColor(...RED); doc.rect(14, y - 4, 3, 14, 'F');
    doc.setFont('helvetica', 'italic'); doc.setFontSize(9.5); doc.setTextColor(...CHARCOAL);
    const closingLines = doc.splitTextToSize(aiContent.persuasive_closing, 172);
    closingLines.forEach((line, i) => { y = pager.ensure(y, 5); doc.text(line, 20, y); y += 4.5; });
    y += 4;
  }

  // Next Steps
  y = sectionTitle(doc, y, 'NEXT STEPS', brandKey);
  const steps = [
    'Review this proposal and confirm the specifications meet your requirements.',
    'Contact us with any questions or requested modifications.',
    'Upon approval, a formal invoice will be issued and production will be scheduled.',
    'Delivery will be coordinated once payment and scheduling are confirmed.',
  ];
  steps.forEach((step, idx) => {
    y = pager.ensure(y, 7);
    doc.setFillColor(...RED); doc.rect(16, y - 3, 4, 4, 'F');
    doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(7);
    doc.text(String(idx + 1), 18, y, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(60, 60, 60);
    const lines = doc.splitTextToSize(step, 168);
    lines.forEach((line, i) => {
      if (i > 0) { y = pager.ensure(y, 5); y += 4.5; }
      doc.text(line, 24, y);
    });
    y += 6;
  });
  y += 2;

  // Terms
  y = sectionTitle(doc, y, 'TERMS & CONDITIONS', brandKey);
  y = paragraph(doc, y, 'This proposal is valid for 30 days from the date issued. Pricing is subject to change after the validity period. A formal invoice will be issued upon proposal acceptance. Production lead times will be confirmed at the time of order. All products carry a manufacturer warranty as specified in the final invoice. Delivery & Site Responsibilities: The customer is responsible for preparing the site, foundation, and ensuring adequate access for delivery vehicles. ' + (company.company_name || 'The Company') + ' will coordinate transportation, provide the required offloading equipment, unload the unit, and position it at the agreed accessible location. Installation and setup services are provided according to the purchased product and project scope. Additional charges apply only if extraordinary site conditions require specialized equipment beyond normal delivery requirements, and must be approved by the customer before delivery. ' + (company.company_name || 'The Company') + ' reserves the right to adjust specifications based on material availability and engineering requirements.', pager);
  y += 4;

  // Signature block
  y = pager.ensure(y, 24);
  doc.setDrawColor(...MUTED); doc.setLineWidth(0.3);
  doc.line(14, y, 90, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...MUTED);
  doc.text('Client Signature & Date', 14, y + 4);
  doc.text(data.client_name || 'Client', 14, y + 8);
  doc.line(116, y, 196, y);
  doc.text('Authorized Signature & Date', 116, y + 4);
  doc.text(company.founder_name || '', 116, y + 8);
  if (company.founder_title) doc.text(company.founder_title, 116, y + 12);

  // Thank you
  y = pager.ensure(y + 8, 8);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...RED);
  doc.text('Thank you for choosing ' + (company.company_name || 'us') + '!', 105, y, { align: 'center' });

  footer(doc, pager.page(), company, brandKey, proposalNumber);
  return doc;
}

function proposalEmailHtml({ data, company, brandKey, proposalNumber, downloadUrl }) {
  const isLL = brandKey === 'leaselane';
  const darkHex = isLL ? '#1E1E1E' : '#151515';
  const redHex = isLL ? '#E20B13' : '#C1121F';

  return '<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">' +
    '<div style="background:' + darkHex + ';padding:20px;text-align:left;">' +
    '<div style="display:inline-block;background:' + redHex + ';color:#fff;font-weight:bold;font-size:13px;padding:6px 10px;">' + (company.logo_text || (isLL ? 'LL' : 'OC')) + '</div>' +
    '<span style="color:#fff;font-weight:bold;font-size:14px;margin-left:10px;vertical-align:middle;">' + (company.company_name || '') + '</span>' +
    '</div>' +
    '<div style="height:3px;background:' + redHex + ';"></div>' +
    '<div style="padding:24px;background:#ffffff;">' +
    '<h1 style="font-size:20px;color:' + darkHex + ';margin:0 0 8px;text-transform:uppercase;">Proposal ' + proposalNumber + '</h1>' +
    '<p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">Hello ' + (data.client_name || 'Client') + ',<br><br>' +
    'Please find your customized proposal attached for the ' + (data.product_name || 'container solution') + '. This proposal includes all the features we discussed' + (data.delivery_included ? ' along with delivery costs to your location' : '') + '.</p>' +
    '<div style="text-align:center;margin:24px 0;">' +
    '<a href="' + downloadUrl + '" style="background:' + redHex + ';color:#fff;text-decoration:none;padding:14px 32px;font-family:Arial,sans-serif;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;display:inline-block;">Download Proposal (PDF)</a>' +
    '</div>' +
    '<p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">Please let me know if you have any questions or if you would like to move forward with the next steps.</p>' +
    '<p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">Best regards,<br><strong>' + (company.founder_name || '') + '</strong><br>' + (company.founder_title || '') + ' | ' + (company.company_name || '') + '</p>' +
    '<p style="color:#888;font-size:11px;line-height:1.5;margin:18px 0 0;">' + (company.company_name || '') + ' &nbsp;|&nbsp; ' + (company.address || '') + '<br>' + (company.phone || '') + ' &nbsp;|&nbsp; ' + (company.email || '') + ' &nbsp;|&nbsp; ' + (company.website || '') + '</p>' +
    '</div></div>';
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    // Support workflow calls via quote_record_id (no auth — service role)
    let user = null;
    let createdBy = 'Admin';

    if (body.quote_record_id) {
      const quote = await base44.asServiceRole.entities.QuoteRecord.get(body.quote_record_id);
      if (!quote) return Response.json({ error: 'Quote record not found' }, { status: 404 });
      const ps = quote.product_snapshot || {};
      const qItems = quote.items || [];
      body.data = {
        client_name: quote.client_name || '',
        client_email: quote.client_email || '',
        client_phone: quote.client_phone || '',
        client_address: quote.client_address || '',
        product_name: quote.product_name || (qItems[0] && qItems[0].name) || 'Container Solution',
        product_size: ps.size || '',
        product_category: ps.category || '',
        condition: ps.condition || '',
        features: ps.features || [],
        total: quote.total || 0,
        line_items: qItems.map(i => ({ name: i.name, amount: (i.unit_price || 0) * (i.qty || 1) })),
        delivery_address: quote.client_address || '',
        delivery_notes: quote.delivery ? (quote.delivery.method || '') : '',
        delivery_included: true,
        project_summary: quote.notes || '',
      };
      body.brand_key = quote.brand_key || 'outback';
      body.send_email = false;
      body.client_email = null;
      createdBy = 'Workflow Auto-Generation';
    } else {
      user = await base44.auth.me();
      if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
      if (user.role !== 'admin') return Response.json({ error: 'Forbidden - admin only' }, { status: 403 });
      createdBy = user.full_name || user.email || 'Admin';
    }

    const { brand_key, send_email, client_email } = body;
    const data = body.data || body;

    if (!data.client_name) return Response.json({ error: 'client_name is required' }, { status: 400 });
    const brandKey = brand_key || data.brand_key || 'leaselane';

    // Fetch company profile
    const profiles = await base44.asServiceRole.entities.CompanyProfile.filter({ brand_key: brandKey });
    const company = profiles[0] || { company_name: brandKey === 'leaselane' ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC' };

    // Generate proposal number
    const prefix = brandKey === 'leaselane' ? 'LL-PROP-' : 'OSC-PROP-';
    const proposalNumber = prefix + Date.now().toString().slice(-6);

    // Build AI prompt
    const aiPrompt = `You are the AI intelligence behind a premium container company's proposal generation system. Write intelligent, persuasive, professional content for a construction/architectural proposal. This is NOT a template — write specific, personalized content.

CLIENT: ${data.client_name}
CLIENT COMPANY: ${data.client_company || 'N/A'}
DELIVERY ADDRESS: ${data.delivery_address || 'Not specified'}
PRODUCT: ${data.product_name || 'Container solution'}
PRODUCT SIZE: ${data.product_size || 'N/A'}
PRODUCT CATEGORY: ${data.product_category || 'N/A'}
FEATURES INCLUDED: ${(data.features || []).join(', ')}
TOTAL INVESTMENT: $${(data.total || 0).toLocaleString()}
DELIVERY INCLUDED: ${data.delivery_included ? 'Yes' : 'Not specified'}
COMPANY: ${company.company_name || 'Lease Lane Containers LLC'}

Generate the following content for a premium construction proposal. Be persuasive, professional, and natural. Adapt your tone for a premium container home/building project. Sell the project while remaining professional.

1. executive_summary: A 3-4 sentence project overview framing the proposal as a premium solution tailored to the client's needs.
2. model_suitability: A 4-5 sentence explanation of why this specific model/product is the right choice. Reference the product name, size, and key features. Explain practical benefits.
3. installation_process: A 4-5 sentence narrative describing the delivery and installation process. Mention that Outback Shipping Containers coordinates transportation, provides all required offloading equipment, unloads the unit, and positions it at the agreed accessible location. Note that the customer is responsible for site preparation and adequate access. For container homes and modular buildings, mention that assembly and installation are handled according to the purchased package.
4. manufacturing_timeline: A 3-4 sentence description of the manufacturing/fabrication timeline. Mention quality control, customization, and estimated production duration.
5. permit_and_engineering: A 3-4 sentence description of the engineering documents and permit documentation included. Mention blueprints, floor plans, structural drawings, and permit-ready packages.
6. utility_planning: A 3-4 sentence description of utility planning considerations. Mention electrical, plumbing, and HVAC connections.
7. warranty_support: A 3-4 sentence description of the warranty and post-delivery support. Mention the manufacturer warranty and ongoing customer support.
8. persuasive_closing: A 3-4 sentence persuasive closing that encourages the client to proceed. Be warm, confident, and professional.`;
    const aiSchema = {
      type: 'object',
      properties: {
        executive_summary: { type: 'string' },
        model_suitability: { type: 'string' },
        installation_process: { type: 'string' },
        manufacturing_timeline: { type: 'string' },
        permit_and_engineering: { type: 'string' },
        utility_planning: { type: 'string' },
        warranty_support: { type: 'string' },
        persuasive_closing: { type: 'string' }
      }
    };

    // Load logo and generate AI content in parallel for speed
    const [logoData, aiContent] = await Promise.all([
      brandKey === 'leaselane' ? loadImageData(LEASE_LANE_LOGO_URL) : Promise.resolve(null),
      base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: aiPrompt,
        response_json_schema: aiSchema,
      }).catch(() => null),
    ]);
    if (logoData) company._logoData = logoData;

    const doc = buildProposalPDF({ data, company, brandKey, proposalNumber, aiContent });
    const pdfBytes = doc.output('arraybuffer');
    const fileName = proposalNumber + '.pdf';
    const file = new File([new Uint8Array(pdfBytes)], fileName, { type: 'application/pdf' });
    const upRes = await base44.asServiceRole.integrations.Core.UploadFile({ file });
    const fileUrl = upRes.file_url;

    // Always build email template for resend capability
    const emailSubject = 'Proposal ' + proposalNumber + ' - ' + (data.product_name || 'Container Solution') + ' - ' + (company.company_name || '');
    const emailBody = proposalEmailHtml({ data, company, brandKey, proposalNumber, downloadUrl: fileUrl });

    let emailed = false;
    const emailTo = (send_email && client_email) ? client_email : (send_email ? data.client_email : null);
    if (emailTo) {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: emailTo,
        subject: emailSubject,
        body: emailBody,
        from_name: company.company_name || 'Lease Lane Containers',
      });
      emailed = true;
    }

    // Save document record for history log
    let generatedDocId = null;
    try {
      const genDoc = await base44.asServiceRole.entities.GeneratedDocument.create({
        document_type: 'proposal',
        document_number: proposalNumber,
        brand_key: brandKey,
        client_name: data.client_name || '',
        client_email: emailTo || data.client_email || '',
        product_name: data.product_name || '',
        total: Number(data.total) || 0,
        pdf_url: fileUrl,
        emailed,
        email_sent_date: emailed ? new Date().toISOString() : '',
        email_subject: emailSubject,
        email_body: emailBody,
        created_by_name: createdBy,
      });
      generatedDocId = genDoc.id;
    } catch (e) {}

    // If called from workflow, update QuoteRecord with proposal info
    if (body.quote_record_id) {
      try {
        await base44.asServiceRole.entities.QuoteRecord.update(body.quote_record_id, {
          proposal_number: proposalNumber,
          proposal_pdf_url: fileUrl,
          proposal_document_id: generatedDocId,
          proposal_status: 'generated',
        });
      } catch (e) {}
    }

    return Response.json({
      success: true,
      file_url: fileUrl,
      emailed,
      proposal_number: proposalNumber,
      brand: brandKey,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});