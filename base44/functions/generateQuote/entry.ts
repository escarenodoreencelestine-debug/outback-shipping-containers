import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { jsPDF } from 'npm:jspdf@4.2.1';

const LEASE_LANE_LOGO_URL = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/7030c76dc_lease-lane-containers-favicon-512.png';

let CHARCOAL = [21, 21, 21];
let RED = [193, 18, 31];
const LIGHT_GRAY = [248, 249, 250];
const MUTED = [108, 117, 125];
const WHITE = [255, 255, 255];
const GREEN = [26, 122, 26];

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
    const isPng = (blob.type || '').includes('png');
    return { data: 'data:' + (isPng ? 'image/png' : 'image/jpeg') + ';base64,' + base64, format: isPng ? 'PNG' : 'JPEG' };
  } catch { return null; }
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

function header(doc, company, quoteNum) {
  addWatermark(doc, 'OFFICIAL QUOTATION');
  doc.setFillColor(...CHARCOAL); doc.rect(0, 0, 210, 36, 'F');
  doc.setFillColor(...RED); doc.rect(0, 0, 210, 4, 'F');
  if (company._logoData) {
    try { doc.addImage(company._logoData.data, company._logoData.format, 13, 9, 18, 18); } catch {}
  } else {
    drawOutbackBadge(doc, 14, 10, 14, 14, RED);
  }
  doc.setFontSize(14); doc.text(company.name || 'LEASE LANE CONTAINERS LLC', 32, 16);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(180, 180, 180);
  doc.text(company.address || '', 32, 21);
  doc.text((company.phone || '') + '  |  ' + (company.email || ''), 32, 25);
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
  doc.text('QUOTATION', 196, 16, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(180, 180, 180);
  doc.text('Quote #: ' + quoteNum, 196, 22, { align: 'right' });
}

function footer(doc, page, company, quoteNum) {
  doc.setDrawColor(...CHARCOAL); doc.setLineWidth(0.2); doc.line(14, 282, 196, 282);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(...MUTED);
  doc.text((company.name || '') + '  |  ' + (company.address || '') + '  |  ' + (company.phone || '') + '  |  ' + (company.email || ''), 105, 287, { align: 'center' });
  doc.text('Quote ' + quoteNum + '  |  Rev 1.0  |  Page ' + page, 196, 287, { align: 'right' });
}

function makePager(doc, company, quoteNum, startPage) {
  let page = startPage || 1;
  return {
    page: () => page,
    ensure: (y, need) => {
      if (y + need > 276) {
        footer(doc, page, company, quoteNum);
        doc.addPage();
        page++;
        header(doc, company, quoteNum);
        return 42;
      }
      return y;
    },
  };
}

function sectionTitle(doc, y, text) {
  doc.setFillColor(...RED); doc.rect(14, y - 3.5, 3, 3.5, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...CHARCOAL);
  doc.text(text, 20, y);
  return y + 6;
}

function keyValue(doc, y, label, value, pager) {
  y = pager.ensure(y, 6);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text(label, 16, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  const lines = doc.splitTextToSize(String(value || '-'), 110);
  lines.forEach((line, i) => {
    if (i > 0) { y = pager.ensure(y, 5); y += 4.5; }
    doc.text(line, 70, y);
  });
  return y + 6;
}

function bulletList(doc, y, items, pager) {
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...CHARCOAL);
  items.forEach(it => {
    const lines = doc.splitTextToSize(String(it), 172);
    lines.forEach(line => {
      y = pager.ensure(y, 5);
      doc.setFillColor(...RED); doc.circle(16, y - 1.2, 0.7, 'F');
      doc.text(line, 20, y);
      y += 4.5;
    });
    y += 1.5;
  });
  return y;
}

function paragraph(doc, y, text, pager) {
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(60, 60, 60);
  const lines = doc.splitTextToSize(text, 182);
  lines.forEach(line => { y = pager.ensure(y, 5); doc.text(line, 14, y); y += 4.5; });
  return y + 2;
}

function coverPage(doc, company, client, items, quoteNum, today, validUntil, aiContent, brandKey) {
  const YELLOW = [255, 213, 0];
  doc.setFillColor(...CHARCOAL); doc.rect(0, 0, 210, 297, 'F');
  doc.setFillColor(...RED); doc.rect(0, 0, 210, 5, 'F');
  doc.setFillColor(...YELLOW); doc.rect(0, 5, 210, 1.5, 'F');
  if (company._logoData) {
    try { doc.addImage(company._logoData.data, company._logoData.format, 14, 16, 16, 16); } catch {}
  } else {
    drawOutbackBadge(doc, 14, 16, 16, 16, RED);
  }
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
  doc.text((company.name || company.company_name || '').toUpperCase(), 34, 22);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(160, 160, 160);
  doc.text(company.address || '', 34, 27);
  doc.text((company.phone || '') + '  |  ' + (company.email || ''), 34, 31);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(42); doc.setTextColor(...WHITE);
  doc.text('QUOTATION', 14, 70);
  doc.setFillColor(...RED); doc.rect(14, 74, 60, 1.5, 'F');
  doc.setFont('helvetica', 'normal'); doc.setFontSize(16); doc.setTextColor(...YELLOW);
  doc.text('Prepared for', 14, 88);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.setTextColor(...WHITE);
  doc.text(client.name || 'Valued Client', 14, 96);
  const productName = (items[0] && items[0].name) || '';
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(180, 180, 180);
  const prodLines = doc.splitTextToSize(productName, 150);
  prodLines.forEach((line, i) => { doc.text(line, 14, 104 + i * 5); });
  if (aiContent && aiContent.cover_message) {
    const msgY = 104 + prodLines.length * 5 + 8;
    doc.setFont('helvetica', 'italic'); doc.setFontSize(9.5); doc.setTextColor(200, 200, 200);
    const msgLines = doc.splitTextToSize(aiContent.cover_message, 182);
    msgLines.forEach((line, i) => { if (msgY + i * 5 < 245) doc.text(line, 14, msgY + i * 5); });
  }
  doc.setFillColor(...RED); doc.rect(0, 250, 210, 47, 'F');
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  doc.text('QUOTE NUMBER', 14, 262);
  doc.text('DATE ISSUED', 80, 262);
  doc.text('VALID UNTIL', 140, 262);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
  doc.text(quoteNum, 14, 268);
  doc.text(today, 80, 268);
  doc.text(validUntil, 140, 268);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(255, 220, 220);
  doc.text((company.name || company.company_name || '') + '  |  ' + (company.website || ''), 14, 285);
  if (company.duns) doc.text('D-U-N-S: ' + company.duns + '  |  EIN: ' + (company.ein || ''), 14, 290);
}

async function buildQuotePDF(data, aiContent) {
  const company = data.company || {};
  const client = data.client || {};
  const items = data.items || [];
  const delivery = data.delivery || {};
  const brandKey = company.brand_key || 'outback';
  if (brandKey === 'leaselane') { CHARCOAL = [30, 30, 30]; RED = [226, 11, 19]; company._logoData = await loadImageData(LEASE_LANE_LOGO_URL); }
  else { CHARCOAL = [21, 21, 21]; RED = [193, 18, 31]; }
  const qPrefix = brandKey === 'leaselane' ? 'LLC-Q-' : 'OSC-Q-';
  const quoteNum = data.quote_number || (qPrefix + Date.now().toString().slice(-6));
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const validDays = data.validity_days || 30;
  const validUntil = new Date(Date.now() + validDays * 86400000).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  coverPage(doc, company, client, items, quoteNum, today, validUntil, aiContent, brandKey);
  doc.addPage();
  header(doc, company, quoteNum);
  const pager = makePager(doc, company, quoteNum, 2);

  let y = 44;

  // QUOTE title
  doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.setTextColor(...CHARCOAL);
  doc.text('QUOTATION', 14, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text('Date: ' + today, 196, y - 4, { align: 'right' });
  doc.text('Valid Until: ' + validUntil, 196, y + 1, { align: 'right' });
  y += 12;

  // Two-column: Client info + Company info
  y = pager.ensure(y, 30);
  doc.setFillColor(...LIGHT_GRAY); doc.rect(14, y - 4, 88, 26, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...RED);
  doc.text('PREPARED FOR', 18, y);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...CHARCOAL);
  doc.text(client.name || '-', 18, y + 5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  if (client.phone) doc.text(client.phone, 18, y + 10);
  if (client.email) { const el = doc.splitTextToSize(client.email, 80); doc.text(el[0], 18, y + 14); }
  if (client.address) {
    const al = doc.splitTextToSize(client.address, 80);
    al.forEach((line, i) => { if (i < 2) doc.text(line, 18, y + 18 + i * 3.5); });
  }
  doc.setFillColor(...LIGHT_GRAY); doc.rect(108, y - 4, 88, 26, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...RED);
  doc.text('PREPARED BY', 112, y);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...CHARCOAL);
  doc.text(company.name || '-', 112, y + 5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text((company.founder_name || '') + ', ' + (company.founder_title || ''), 112, y + 10);
  if (company.phone) doc.text(company.phone, 112, y + 14);
  if (company.email) { const el = doc.splitTextToSize(company.email, 80); doc.text(el[0], 112, y + 18); }
  y += 30;

  // AI-generated product narrative
  if (aiContent && aiContent.product_narrative) {
    y = sectionTitle(doc, y, 'PROJECT OVERVIEW');
    y = paragraph(doc, y, aiContent.product_narrative, pager);
    y += 2;
  }

  // Line items table header
  y = sectionTitle(doc, y, 'QUOTED ITEMS');
  y = pager.ensure(y, 8);
  doc.setFillColor(...CHARCOAL); doc.rect(14, y - 4, 182, 8, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...WHITE);
  doc.text('DESCRIPTION', 18, y + 1);
  doc.text('QTY', 140, y + 1, { align: 'center' });
  doc.text('UNIT PRICE', 165, y + 1, { align: 'right' });
  doc.text('TOTAL', 192, y + 1, { align: 'right' });
  y += 8;

  // Line items
  items.forEach((item, idx) => {
    const qty = Number(item.qty) || 1;
    const unitPrice = Number(item.unit_price) || 0;
    const lineTotal = unitPrice * qty;
    const hasImage = item._imageData;
    const nameX = hasImage ? 40 : 18;
    const nameW = hasImage ? 93 : 115;
    const fullName = (idx + 1) + '. ' + (item.name || 'Item');
    const nameLines = doc.splitTextToSize(fullName, nameW);
    const descLines = item.description ? doc.splitTextToSize(String(item.description), nameW) : [];
    const blockHeight = Math.max(hasImage ? 26 : 0, 6 + nameLines.length * 4.5 + descLines.length * 4 + 2);
    y = pager.ensure(y, blockHeight);
    if (idx % 2 === 1) { doc.setFillColor(...LIGHT_GRAY); doc.rect(14, y - 4, 182, blockHeight, 'F'); }
    if (hasImage) { try { doc.addImage(item._imageData.data, item._imageData.format, 14, y - 3, 22, 22); } catch {} }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
    nameLines.forEach((line, i) => { doc.text(line, nameX, y + 1 + i * 4.5); });
    if (descLines.length) {
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...MUTED);
      descLines.forEach((line, i) => { doc.text(line, nameX, y + 1 + nameLines.length * 4.5 + 2 + i * 4); });
    }
    const priceY = y + 1;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
    doc.text(String(qty), 140, priceY, { align: 'center' });
    doc.text('$' + unitPrice.toLocaleString(), 165, priceY, { align: 'right' });
    doc.setTextColor(...RED);
    doc.text('$' + lineTotal.toLocaleString(), 192, priceY, { align: 'right' });
    y += blockHeight;
  });

  // Totals
  y = pager.ensure(y, 10);
  const subtotal = items.reduce((s, i) => s + (Number(i.unit_price) || 0) * (Number(i.qty) || 1), 0);
  const shippingCost = Number(data.shipping_cost) || 0;
  const discount = Number(data.discount) || 0;
  const tax = Number(data.tax) || 0;
  const total = Number(data.total) || (subtotal + shippingCost - discount + tax);

  const tx = 120;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...MUTED);
  doc.text('Subtotal', tx, y); doc.setTextColor(...CHARCOAL);
  doc.text('$' + subtotal.toLocaleString(), 192, y, { align: 'right' }); y += 5;
  doc.setTextColor(...MUTED); doc.text('Shipping', tx, y);
  if (shippingCost > 0) {
    doc.setTextColor(...CHARCOAL); doc.text('$' + shippingCost.toLocaleString(), 192, y, { align: 'right' });
  } else {
    doc.setTextColor(...GREEN); doc.setFont('helvetica', 'bold'); doc.text('FREE', 192, y, { align: 'right' });
  }
  y += 5;
  if (discount > 0) {
    doc.setFont('helvetica', 'normal'); doc.setTextColor(...MUTED); doc.text('Discount', tx, y);
    doc.setTextColor(...GREEN); doc.text('-$' + discount.toLocaleString(), 192, y, { align: 'right' }); y += 5;
  }
  if (tax > 0) {
    doc.setFont('helvetica', 'normal'); doc.setTextColor(...MUTED); doc.text('Tax', tx, y); doc.setTextColor(...CHARCOAL);
    doc.text('$' + tax.toLocaleString(), 192, y, { align: 'right' }); y += 5;
  }
  y = pager.ensure(y, 12);
  doc.setFillColor(...RED); doc.rect(120, y - 4, 76, 10, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...WHITE);
  doc.text('TOTAL', 124, y + 2);
  doc.setFontSize(13);
  doc.text('$' + total.toLocaleString(), 192, y + 2, { align: 'right' });
  y += 14;

  // Payment terms
  y = sectionTitle(doc, y, 'PAYMENT TERMS');
  const defaultTerms = 'Payment can be made securely via wire transfer or credit card. Both payment methods are currently available through our website.\n\nIf the client accepts the quotation and wishes to proceed, we will issue an official invoice containing either a secure payment link or a direct product link. This link will redirect the client to our website, where they can conveniently complete their purchase using their preferred payment method - either credit card or wire transfer.';
  if (data.payment_terms) {
    y = paragraph(doc, y, data.payment_terms, pager);
  } else {
    const termLines = defaultTerms.split('\n\n');
    termLines.forEach(t => { y = paragraph(doc, y, t, pager); });
  }
  if (aiContent && aiContent.financing_narrative) {
    y = paragraph(doc, y, aiContent.financing_narrative, pager);
  }
  y += 2;

  // Delivery
  if (delivery.method || delivery.estimated_arrival) {
    y = sectionTitle(doc, y, 'DELIVERY');
    if (delivery.method) y = keyValue(doc, y, 'Delivery Method', delivery.method, pager);
    if (delivery.handling_days) y = keyValue(doc, y, 'Order Handling', delivery.handling_days, pager);
    if (delivery.transit_days) y = keyValue(doc, y, 'Transit Time', delivery.transit_days, pager);
    if (delivery.estimated_arrival) y = keyValue(doc, y, 'Estimated Arrival', delivery.estimated_arrival, pager);
    if (client.address) y = keyValue(doc, y, 'Delivery Address', client.address, pager);
    y += 2;
  }

  // Product specifications
  const itemWithSpecs = items.find(i => i.specifications && i.specifications.length);
  if (itemWithSpecs) {
    y = sectionTitle(doc, y, 'PRODUCT SPECIFICATIONS');
    itemWithSpecs.specifications.forEach(spec => {
      y = keyValue(doc, y, spec[0], spec[1], pager);
    });
    y += 2;
  }

  // Included items
  const itemWithIncluded = items.find(i => i.included_items && i.included_items.length);
  if (itemWithIncluded) {
    y = sectionTitle(doc, y, 'WHAT IS INCLUDED');
    y = bulletList(doc, y, itemWithIncluded.included_items, pager);
    y += 2;
  }

  // Key benefits
  const itemWithBenefits = items.find(i => i.key_benefits && i.key_benefits.length);
  if (itemWithBenefits) {
    y = sectionTitle(doc, y, 'KEY BENEFITS');
    y = bulletList(doc, y, itemWithBenefits.key_benefits, pager);
    y += 2;
  }

  // Not included
  const itemWithExcluded = items.find(i => i.not_included && i.not_included.length);
  if (itemWithExcluded) {
    y = sectionTitle(doc, y, 'NOT INCLUDED');
    y = bulletList(doc, y, itemWithExcluded.not_included, pager);
    y += 2;
  }

  // Notes
  if (data.notes || (aiContent && aiContent.custom_notes)) {
    y = sectionTitle(doc, y, 'ADDITIONAL NOTES');
    if (data.notes) y = paragraph(doc, y, data.notes, pager);
    if (aiContent && aiContent.custom_notes) y = paragraph(doc, y, aiContent.custom_notes, pager);
    y += 2;
  }

  // Terms & conditions
  y = sectionTitle(doc, y, 'TERMS & CONDITIONS');
  y = bulletList(doc, y, [
    'This quotation is valid for ' + validDays + ' days from the date of issue.',
    'Prices are quoted in USD and are subject to change after the validity period.',
    'Delivery timeline begins after payment confirmation and production scheduling.',
    'Delivery & Site Responsibilities: The customer is responsible for preparing the site, foundation, and ensuring adequate access for delivery vehicles. Outback Shipping Containers will coordinate transportation, provide the required offloading equipment, unload the unit, and position it at the agreed accessible location. Installation and setup services are provided according to the purchased product and project scope. Additional charges will only apply if extraordinary site conditions require specialized equipment or access beyond normal delivery requirements, and must be approved by the customer before delivery.',
    'Once approved, an official invoice will be issued with wire transfer instructions.',
    'Production and delivery slots are reserved only after invoice payment is confirmed.',
    (company.name || 'The Company') + ' reserves the right to modify specifications due to material availability or manufacturer updates.',
  ], pager);
  y += 4;

  // AI closing message
  if (aiContent && aiContent.closing_message) {
    y = pager.ensure(y, 14);
    doc.setFillColor(...LIGHT_GRAY); doc.rect(14, y - 4, 182, 14, 'F');
    doc.setFillColor(...RED); doc.rect(14, y - 4, 3, 14, 'F');
    doc.setFont('helvetica', 'italic'); doc.setFontSize(9.5); doc.setTextColor(...CHARCOAL);
    const closingLines = doc.splitTextToSize(aiContent.closing_message, 172);
    closingLines.forEach((line, i) => { y = pager.ensure(y, 5); doc.text(line, 20, y); y += 4.5; });
    y += 4;
  }

  // Acceptance block
  y = pager.ensure(y, 26);
  doc.setDrawColor(...CHARCOAL); doc.setLineWidth(0.3);
  doc.line(20, y, 95, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text('Customer Signature', 20, y + 5);
  doc.text('Date', 80, y + 5);
  doc.line(115, y, 190, y);
  doc.text((company.founder_name || '') + ' - ' + (company.founder_title || ''), 115, y + 5);
  doc.text(company.name || '', 115, y + 9);

  // Confidentiality notice
  y = pager.ensure(y, 14);
  y += 4;
  doc.setFont('helvetica', 'italic'); doc.setFontSize(6.5); doc.setTextColor(...MUTED);
  const confText = 'CONFIDENTIALITY NOTICE: This quotation and any accompanying documents are confidential and intended solely for the use of the individual or entity to whom they are addressed. Unauthorized review, use, disclosure, or distribution is prohibited.';
  const confLines = doc.splitTextToSize(confText, 182);
  confLines.forEach(line => { y = pager.ensure(y, 4); doc.text(line, 14, y); y += 3.5; });

  // Business identifiers
  y = pager.ensure(y, 10);
  y += 2;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(...MUTED);
  if (company.duns) doc.text('D-U-N-S #: ' + company.duns, 14, y);
  if (company.ein) doc.text('EIN: ' + company.ein, 70, y);
  if (company.website) doc.text('Web: ' + company.website, 110, y);

  footer(doc, pager.page(), company, quoteNum);
  return doc;
}

function quoteEmailHtml({ data, company, client, quoteNum, total, downloadUrl }) {
  const isLL = (company.brand_key || 'outback') === 'leaselane';
  const darkHex = isLL ? '#1E1E1E' : '#151515';
  const redHex = isLL ? '#E20B13' : '#C1121F';
  const items = (data.items || []).map(i =>
    '<tr>' +
    '<td style="padding:10px 12px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;color:#151515;">' + i.name + ' <span style="color:#888;">x' + (i.qty || 1) + '</span></td>' +
    '<td style="padding:10px 12px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;color:#151515;text-align:right;font-weight:bold;">$' + (((i.unit_price || 0) * (i.qty || 1))).toLocaleString() + '</td>' +
    '</tr>'
  ).join('');

  const html = '<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">' +
    '<div style="background:#1E1E1E;padding:20px;text-align:left;">' +
    '<div style="display:inline-block;background:#E20B13;color:#fff;font-weight:bold;font-size:13px;padding:6px 10px;">' + (company.logo_text || 'LL') + '</div>' +
    '<span style="color:#fff;font-weight:bold;font-size:14px;margin-left:10px;vertical-align:middle;">' + (company.name || 'LEASE LANE CONTAINERS LLC') + '</span>' +
    '</div>' +
    '<div style="height:3px;background:#E20B13;"></div>' +
    '<div style="padding:24px;background:#ffffff;">' +
    '<h1 style="font-size:20px;color:#1E1E1E;margin:0 0 8px;text-transform:uppercase;">Your Quotation</h1>' +
    '<p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">Hello ' + (client.name || 'Valued Customer') + ',<br><br>' +
    'Thank you for your interest in ' + (company.name || 'Lease Lane Containers') + '. Please find your personalized quotation below.</p>' +
    '<table style="width:100%;border-collapse:collapse;margin:0 0 16px;font-size:13px;color:#444;">' +
    '<tr><td style="padding:4px 0;">Quote Number</td><td style="padding:4px 0;text-align:right;font-weight:bold;color:#1E1E1E;font-family:monospace;">' + quoteNum + '</td></tr>' +
    '<tr><td style="padding:4px 0;">Date</td><td style="padding:4px 0;text-align:right;color:#1E1E1E;">' + new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) + '</td></tr>' +
    '<tr><td style="padding:4px 0;">Valid For</td><td style="padding:4px 0;text-align:right;color:#1E1E1E;">' + (data.validity_days || 30) + ' Days</td></tr>' +
    '</table>' +
    '<h2 style="font-size:15px;color:#1E1E1E;text-transform:uppercase;margin:12px 0 10px;">Quoted Items</h2>' +
    '<table style="width:100%;border-collapse:collapse;margin:0 0 20px;">' + items + '</table>' +
    '<table style="width:100%;font-size:13px;color:#444;margin:0 0 8px;">' +
    '<tr><td style="padding:3px 0;">Subtotal</td><td style="padding:3px 0;text-align:right;">$' + (data.items || []).reduce((s, i) => s + (i.unit_price || 0) * (i.qty || 1), 0).toLocaleString() + '</td></tr>' +
    '<tr><td style="padding:3px 0;">Shipping</td><td style="padding:3px 0;text-align:right;color:#1a7a1a;font-weight:bold;">' + ((data.shipping_cost || 0) > 0 ? '$' + data.shipping_cost.toLocaleString() : 'FREE') + '</td></tr>' +
    ((data.discount || 0) > 0 ? '<tr><td style="padding:3px 0;">Discount</td><td style="padding:3px 0;text-align:right;color:#1a7a1a;">-$' + data.discount.toLocaleString() + '</td></tr>' : '') +
    '<tr><td style="padding:8px 0;font-weight:bold;color:#1E1E1E;font-size:15px;">Total</td><td style="padding:8px 0;text-align:right;font-weight:bold;color:#E20B13;font-size:18px;">$' + total.toLocaleString() + '</td></tr>' +
    '</table>' +
    '<div style="text-align:center;margin:24px 0;">' +
    '<a href="' + downloadUrl + '" style="background:#E20B13;color:#fff;text-decoration:none;padding:14px 32px;font-family:Arial,sans-serif;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;display:inline-block;">Download Quote (PDF)</a>' +
    '</div>' +
    '<div style="background:#F8F9FA;border-left:4px solid #E20B13;padding:14px 16px;margin:16px 0;">' +
    '<p style="font-family:Arial,sans-serif;font-size:12px;color:#444;line-height:1.7;margin:0;"><strong>Next Steps:</strong> Review the attached quotation. If you would like to proceed, simply reply to this email or call us. Once approved, we will issue your official invoice with wire transfer details and reserve your production and delivery schedule.</p>' +
    '</div>' +
    '<p style="color:#888;font-size:11px;line-height:1.5;margin:18px 0 0;">' + (company.name || 'Lease Lane Containers LLC') + ' &nbsp;|&nbsp; ' + (company.address || '') + '<br>' + (company.phone || '') + ' &nbsp;|&nbsp; ' + (company.email || '') + ' &nbsp;|&nbsp; ' + (company.website || '') + '</p>' +
    '</div></div>';
  return html.replaceAll('#1E1E1E', darkHex).replaceAll('#151515', darkHex).replaceAll('#E20B13', redHex).replaceAll('#C1121F', redHex);
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden - admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const data = body;

    if (!data.company || !data.client || !data.items || !data.items.length) {
      return Response.json({ error: 'company, client, and items are required' }, { status: 400 });
    }

    const sendEmail = body.send_email === true;
    const company = data.company;
    const client = data.client;
    const qPrefix = (company.brand_key || 'outback') === 'leaselane' ? 'LLC-Q-' : 'OSC-Q-';
    const quoteNum = data.quote_number || (qPrefix + Date.now().toString().slice(-6));

    const subtotal = data.items.reduce((s, i) => s + (Number(i.unit_price) || 0) * (Number(i.qty) || 1), 0);
    const total = Number(data.total) || (subtotal + (Number(data.shipping_cost) || 0) - (Number(data.discount) || 0) + (Number(data.tax) || 0));

    // Load item images and generate AI content in parallel for speed
    const productCtx = (data.items || []).map(i => i.name + ' ($' + (((i.unit_price || 0) * (i.qty || 1))).toLocaleString() + ')').join(', ');
    const deliveryInfo = data.delivery || {};
    const aiPrompt = `You are the AI intelligence behind a premium container company's document generation system. Write intelligent, professional, personalized content for a customer quotation. This is NOT a template — write specific, natural content that feels personally crafted.

CLIENT NAME: ${client.name}
DELIVERY LOCATION: ${client.address || 'Not specified'}
PRODUCTS QUOTED: ${productCtx}
TOTAL QUOTE VALUE: $${total.toLocaleString()}
DELIVERY: ${deliveryInfo.method || 'Free nationwide delivery'} — ${deliveryInfo.estimated_arrival || '5-10 business days'}
COMPANY: ${company.name || company.company_name || 'Lease Lane Containers LLC'}

Generate the following content. Be persuasive, professional, and natural — never robotic or repetitive. Address the client by name where appropriate.

1. cover_message: A 2-3 sentence personalized introduction for the quotation cover page. Welcome the client, acknowledge their project, and set a premium tone.
2. product_narrative: A compelling 4-5 sentence description explaining why these products are perfect for the client. Go beyond specs — sell the lifestyle, durability, and value.
3. financing_narrative: A natural 3-4 sentence explanation of financing options. Mention flexible plans are available. Be helpful, not salesy.
4. closing_message: A 2-3 sentence professional closing encouraging next steps without being pushy. Mention that upon acceptance, an invoice will be issued and production scheduled.
5. custom_notes: 2-3 intelligent project notes about delivery, site preparation, or location-specific considerations. IMPORTANT POLICY: Never state that offloading equipment, cranes, forklifts, or unloading services are the customer's responsibility — Outback Shipping Containers provides and coordinates all offloading equipment and placement. The customer is only responsible for site preparation, adequate access, permits, and ensuring utilities are available for final connection.`;
    const aiSchema = {
      type: 'object',
      properties: {
        cover_message: { type: 'string' },
        product_narrative: { type: 'string' },
        financing_narrative: { type: 'string' },
        closing_message: { type: 'string' },
        custom_notes: { type: 'string' }
      }
    };

    const [, aiContent] = await Promise.all([
      Promise.all((data.items || []).filter(i => i.image).map(async (item) => {
        item._imageData = await loadImageData(item.image);
      })),
      base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: aiPrompt,
        response_json_schema: aiSchema,
      }).catch(() => null),
    ]);

    const doc = await buildQuotePDF({ ...data, quote_number: quoteNum }, aiContent);
    const pdfBytes = doc.output('arraybuffer');
    const file = new File([new Uint8Array(pdfBytes)], 'Quote-' + quoteNum + '.pdf', { type: 'application/pdf' });
    const upRes = await base44.asServiceRole.integrations.Core.UploadFile({ file });
    const fileUrl = upRes.file_url;

    let emailed = false;
    if (sendEmail && client.email) {
      const emailBody = quoteEmailHtml({ data, company, client, quoteNum, total, downloadUrl: fileUrl });
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: client.email,
        subject: 'Your Quotation ' + quoteNum + ' - ' + (company.name || 'Outback Shipping Containers'),
        body: emailBody,
        from_name: company.name || 'Outback Shipping Containers',
      });
      emailed = true;
    }

    return Response.json({
      success: true,
      file_url: fileUrl,
      emailed,
      quote_number: quoteNum,
      total,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});