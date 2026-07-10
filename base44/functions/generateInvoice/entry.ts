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
const GREEN = [26, 122, 26];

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

function header(doc, company, brandKey, invoiceNum) {
  addWatermark(doc, 'OFFICIAL INVOICE');
  const c = getBrandColors(brandKey);
  doc.setFillColor(...c.CHARCOAL); doc.rect(0, 0, 210, 36, 'F');
  doc.setFillColor(...c.RED); doc.rect(0, 0, 210, 4, 'F');
  doc.setFillColor(...c.YELLOW); doc.rect(0, 4, 80, 1.5, 'F');
  // Logo block
  if (company._logoData) {
    try { doc.addImage(company._logoData.data, company._logoData.format, 13, 9, 18, 18); } catch {}
  } else {
    drawOutbackBadge(doc, 14, 10, 14, 14, c.RED);
  }
  // Company name
  doc.setFontSize(brandKey === 'leaselane' ? 14 : 16);
  doc.text((company.company_name || (brandKey === 'leaselane' ? 'LEASE LANE CONTAINERS LLC' : 'OUTBACK SHIPPING CONTAINERS LLC')).toUpperCase(), 32, 16);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(180, 180, 180);
  doc.text(company.address || '', 32, 21);
  doc.text((company.phone || '') + '  |  ' + (company.email || ''), 32, 25);
  // Invoice label
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
  doc.text('INVOICE', 196, 16, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(180, 180, 180);
  doc.text('Invoice #: ' + invoiceNum, 196, 22, { align: 'right' });
}

function footer(doc, page, company, invoiceNum) {
  doc.setDrawColor(200, 200, 200); doc.setLineWidth(0.2); doc.line(14, 282, 196, 282);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(...MUTED);
  doc.text((company.company_name || '') + '  |  ' + (company.address || '') + '  |  ' + (company.phone || '') + '  |  ' + (company.email || ''), 105, 287, { align: 'center' });
  doc.text('Invoice ' + invoiceNum + '  |  Rev 1.0  |  Page ' + page, 196, 287, { align: 'right' });
}

function makePager(doc, company, brandKey, invoiceNum) {
  let page = 1;
  return {
    page: () => page,
    ensure: (y, need) => {
      if (y + need > 276) {
        footer(doc, page, company, invoiceNum);
        doc.addPage();
        page++;
        header(doc, company, brandKey, invoiceNum);
        return 42;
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

function keyValue(doc, y, label, value, pager) {
  y = pager.ensure(y, 6);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text(label, 16, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...getBrandColors(pager._brandKey || 'outback').CHARCOAL);
  const lines = doc.splitTextToSize(String(value || '-'), 110);
  lines.forEach((line, i) => {
    if (i > 0) { y = pager.ensure(y, 5); y += 4.5; }
    doc.text(line, 70, y);
  });
  return y + 6;
}

function paragraph(doc, y, text, pager) {
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(60, 60, 60);
  const lines = doc.splitTextToSize(text, 182);
  lines.forEach(line => { y = pager.ensure(y, 5); doc.text(line, 14, y); y += 4.5; });
  return y + 2;
}

function fmtAddr(addr) {
  if (!addr || typeof addr !== 'object') return '';
  const parts = [addr.street, addr.line1, addr.line2, addr.city, addr.state, addr.zip, addr.postal_code, addr.country].filter(Boolean);
  return parts.join(', ');
}

function buildInvoicePDF({ order, company, brandKey, paymentSettings, invoiceNumber, aiContent, paymentMethod, depositType, depositAmount, balanceDueDate }) {
  const c = getBrandColors(brandKey);
  const CHARCOAL = c.CHARCOAL;
  const RED = c.RED;
  const YELLOW = c.YELLOW;

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  header(doc, company, brandKey, invoiceNumber);
  const pager = makePager(doc, company, brandKey, invoiceNumber);
  pager._brandKey = brandKey;

  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const orderDate = new Date(order.created_date || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const dueWindow = (paymentSettings && paymentSettings.payment_window_hours) ? paymentSettings.payment_window_hours : 72;
  const dueDate = new Date(Date.now() + dueWindow * 3600000).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  let y = 44;

  // INVOICE title
  doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.setTextColor(...CHARCOAL);
  doc.text('INVOICE', 14, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text('Date: ' + today, 196, y - 4, { align: 'right' });
  doc.text('Due Date: ' + dueDate, 196, y + 1, { align: 'right' });
  y += 12;

  // Two-column: Bill To + From
  y = pager.ensure(y, 30);
  doc.setFillColor(...LIGHT_GRAY); doc.rect(14, y - 4, 88, 26, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...RED);
  doc.text('BILL TO', 18, y);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...CHARCOAL);
  doc.text(order.customer_name || '-', 18, y + 5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  if (order.customer_phone) doc.text(order.customer_phone, 18, y + 10);
  if (order.customer_email) { const el = doc.splitTextToSize(order.customer_email, 80); doc.text(el[0], 18, y + 14); }
  if (order.billing_address) { const al = doc.splitTextToSize(fmtAddr(order.billing_address), 80); al.forEach((line, i) => { if (i < 2) doc.text(line, 18, y + 18 + i * 3.5); }); }
  else if (order.shipping_address) { const al = doc.splitTextToSize(fmtAddr(order.shipping_address), 80); al.forEach((line, i) => { if (i < 2) doc.text(line, 18, y + 18 + i * 3.5); }); }

  doc.setFillColor(...LIGHT_GRAY); doc.rect(108, y - 4, 88, 26, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...RED);
  doc.text('FROM', 112, y);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...CHARCOAL);
  doc.text(company.company_name || '-', 112, y + 5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  if (company.address) { const al = doc.splitTextToSize(company.address, 80); al.forEach((line, i) => { if (i < 2) doc.text(line, 112, y + 10 + i * 3.5); }); }
  if (company.phone) doc.text(company.phone, 112, y + 17);
  if (company.email) { const el = doc.splitTextToSize(company.email, 80); doc.text(el[0], 112, y + 21); }
  y += 30;

  // Invoice meta
  y = pager.ensure(y, 12);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text('Invoice Number:', 16, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text(invoiceNumber, 60, y);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text('Order Number:', 16, y + 5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text(order.order_number || order.id || '-', 60, y + 5);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text('Order Date:', 120, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text(orderDate, 160, y);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text('Payment Terms:', 120, y + 5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text('Due on Receipt', 160, y + 5);
  y += 14;

  // Line items table
  y = sectionTitle(doc, y, 'INVOICE ITEMS', brandKey);
  y = pager.ensure(y, 8);
  doc.setFillColor(...CHARCOAL); doc.rect(14, y - 4, 182, 8, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...WHITE);
  doc.text('DESCRIPTION', 18, y + 1);
  doc.text('QTY', 130, y + 1, { align: 'center' });
  doc.text('UNIT PRICE', 155, y + 1, { align: 'right' });
  doc.text('AMOUNT', 192, y + 1, { align: 'right' });
  y += 8;

  const items = order.items || [];
  items.forEach((item, idx) => {
    const qty = Number(item.quantity) || 1;
    const unitPrice = Number(item.price) || 0;
    const lineTotal = unitPrice * qty;
    const nameLines = doc.splitTextToSize((idx + 1) + '. ' + (item.name || 'Item'), 105);
    const blockHeight = Math.max(8, 6 + nameLines.length * 4.5);
    y = pager.ensure(y, blockHeight);
    if (idx % 2 === 1) { doc.setFillColor(...LIGHT_GRAY); doc.rect(14, y - 4, 182, blockHeight, 'F'); }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
    nameLines.forEach((line, i) => { doc.text(line, 18, y + 1 + i * 4.5); });
    const priceY = y + 1;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
    doc.text(String(qty), 130, priceY, { align: 'center' });
    doc.text('$' + unitPrice.toLocaleString(), 155, priceY, { align: 'right' });
    doc.setTextColor(...RED);
    doc.text('$' + lineTotal.toLocaleString(), 192, priceY, { align: 'right' });
    y += blockHeight;
  });

  // Totals
  y = pager.ensure(y, 10);
  const subtotal = Number(order.subtotal) || items.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
  const shippingCost = Number(order.shipping_cost) || 0;
  const discount = Number(order.discount) || 0;
  const tax = Number(order.tax) || 0;
  const total = Number(order.total) || (subtotal + shippingCost - discount + tax);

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
  doc.text('TOTAL DUE', 124, y + 2);
  doc.setFontSize(13);
  doc.text('$' + total.toLocaleString(), 192, y + 2, { align: 'right' });
  y += 14;

  // Payment instructions
  y = sectionTitle(doc, y, 'PAYMENT INSTRUCTIONS', brandKey);
  if (aiContent && aiContent.payment_narrative) {
    y = paragraph(doc, y, aiContent.payment_narrative, pager);
  }
  if (paymentMethod === 'credit_card') {
    y = keyValue(doc, y, 'Payment Method', 'Credit Card (secure online link)', pager);
    y = paragraph(doc, y, 'A secure payment link will be sent to your email. Click the link to complete your payment securely online. A 3% processing fee applies to credit card transactions. Include the invoice number (' + invoiceNumber + ') as a reference.', pager);
  } else if (paymentMethod === 'ach') {
    if (paymentSettings && paymentSettings.bank_name) {
      y = keyValue(doc, y, 'Bank', paymentSettings.bank_name, pager);
      y = keyValue(doc, y, 'Account Name', paymentSettings.account_name, pager);
      y = keyValue(doc, y, 'Account Number', paymentSettings.account_number, pager);
      if (paymentSettings.ach_routing_number) y = keyValue(doc, y, 'ACH Routing Number', paymentSettings.ach_routing_number, pager);
    }
    y = paragraph(doc, y, 'Payment via ACH Transfer: Initiate an ACH transfer from your bank using the details above. Include the invoice number (' + invoiceNumber + ') as a reference. Once payment is confirmed, a receipt and Bill of Sale will be issued.', pager);
  } else if (paymentMethod === 'wire') {
    if (paymentSettings && paymentSettings.bank_name) {
      y = keyValue(doc, y, 'Bank', paymentSettings.bank_name, pager);
      y = keyValue(doc, y, 'Account Name', paymentSettings.account_name, pager);
      y = keyValue(doc, y, 'Account Number', paymentSettings.account_number, pager);
      if (paymentSettings.routing_number) y = keyValue(doc, y, 'Routing Number (Wire)', paymentSettings.routing_number, pager);
    }
    y = paragraph(doc, y, 'Payment via Wire Transfer: Initiate a wire transfer from your bank using the details above. Include the invoice number (' + invoiceNumber + ') as a reference. Once payment is confirmed, a receipt and Bill of Sale will be issued.', pager);
  } else {
    if (paymentSettings && paymentSettings.bank_name) {
      y = keyValue(doc, y, 'Bank', paymentSettings.bank_name, pager);
      y = keyValue(doc, y, 'Account Name', paymentSettings.account_name, pager);
      y = keyValue(doc, y, 'Account Number', paymentSettings.account_number, pager);
      if (paymentSettings.routing_number) y = keyValue(doc, y, 'Routing Number', paymentSettings.routing_number, pager);
      y = paragraph(doc, y, 'Please include the invoice number (' + invoiceNumber + ') as a payment reference. Once payment is confirmed, a receipt and Bill of Sale will be issued.', pager);
    } else if (!aiContent || !aiContent.payment_narrative) {
      y = paragraph(doc, y, 'Payment can be made via wire transfer or credit card. Please contact us for payment details. Once payment is confirmed, a receipt and Bill of Sale will be issued.', pager);
    }
  }
  y += 2;

  // Payment status
  y = sectionTitle(doc, y, 'PAYMENT STATUS', brandKey);
  const payStatus = (order.payment_status || 'pending').replace(/_/g, ' ');
  const payMethod = (order.payment_method || '-').replace(/_/g, ' ');
  y = keyValue(doc, y, 'Status', payStatus, pager);
  y = keyValue(doc, y, 'Method', payMethod, pager);
  y = keyValue(doc, y, 'Amount Due', '$' + total.toLocaleString(), pager);
  y += 2;

  // Payment Schedule (deposit/balance)
  if (depositType && depositType !== 'full') {
    y = sectionTitle(doc, y, 'PAYMENT SCHEDULE', brandKey);
    let depositValue = 0;
    if (depositType === 'percentage') {
      depositValue = Math.round(total * (Number(depositAmount) || 0) / 100);
      y = keyValue(doc, y, 'Deposit (' + (Number(depositAmount) || 0) + '%)', '$' + depositValue.toLocaleString(), pager);
    } else if (depositType === 'fixed') {
      depositValue = Number(depositAmount) || 0;
      y = keyValue(doc, y, 'Deposit (Fixed)', '$' + depositValue.toLocaleString(), pager);
    }
    const balance = total - depositValue;
    y = keyValue(doc, y, 'Balance Due', '$' + balance.toLocaleString(), pager);
    if (balanceDueDate) y = keyValue(doc, y, 'Balance Due Date', balanceDueDate, pager);
    y = paragraph(doc, y, 'A deposit of $' + depositValue.toLocaleString() + ' is required to initiate production. The remaining balance of $' + balance.toLocaleString() + ' is due ' + (balanceDueDate || 'before delivery') + '. Once full payment is received, a receipt and Bill of Sale will be issued.', pager);
    y += 2;
  }

  // Delivery
  if (order.estimated_delivery) {
    y = sectionTitle(doc, y, 'DELIVERY', brandKey);
    y = keyValue(doc, y, 'Estimated Delivery', order.estimated_delivery, pager);
    if (order.tracking_number) y = keyValue(doc, y, 'Tracking Number', order.tracking_number, pager);
    if (order.shipping_address) y = keyValue(doc, y, 'Delivery Address', fmtAddr(order.shipping_address), pager);
    y += 2;
  }

  // Notes
  if (order.notes || (aiContent && aiContent.professional_notes)) {
    y = sectionTitle(doc, y, 'NOTES', brandKey);
    if (aiContent && aiContent.professional_notes) y = paragraph(doc, y, aiContent.professional_notes, pager);
    if (order.notes) y = paragraph(doc, y, order.notes, pager);
    y += 2;
  }

  // Terms
  y = sectionTitle(doc, y, 'TERMS & CONDITIONS', brandKey);
  y = paragraph(doc, y, 'Payment is due within ' + dueWindow + ' hours of invoice date. Late payments may result in delayed delivery or order cancellation. Goods remain the property of ' + (company.company_name || 'the Seller') + ' until full payment is received. Prices are in USD. This invoice is valid for the items and amounts listed above.', pager);

  // Thank you
  y = pager.ensure(y, 10);
  y += 2;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...RED);
  if (aiContent && aiContent.closing_message) {
    const closeLines = doc.splitTextToSize(aiContent.closing_message, 160);
    closeLines.forEach((line, i) => { doc.text(line, 105, y + i * 5, { align: 'center' }); });
  } else {
    doc.text('Thank you for your business!', 105, y, { align: 'center' });
  }

  footer(doc, pager.page(), company, invoiceNumber);
  return doc;
}

function invoiceEmailHtml({ order, company, brandKey, invoiceNumber, total, downloadUrl, dueDate }) {
  const isLL = brandKey === 'leaselane';
  const darkHex = isLL ? '#1E1E1E' : '#151515';
  const redHex = isLL ? '#E20B13' : '#C1121F';
  const items = (order.items || []).map(i =>
    '<tr>' +
    '<td style="padding:10px 12px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;color:#151515;">' + i.name + ' <span style="color:#888;">x' + (i.quantity || 1) + '</span></td>' +
    '<td style="padding:10px 12px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;color:#151515;text-align:right;font-weight:bold;">$' + (((i.price || 0) * (i.quantity || 1))).toLocaleString() + '</td>' +
    '</tr>'
  ).join('');

  return '<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">' +
    '<div style="background:' + darkHex + ';padding:20px;text-align:left;">' +
    '<div style="display:inline-block;background:' + redHex + ';color:#fff;font-weight:bold;font-size:13px;padding:6px 10px;">' + (company.logo_text || (isLL ? 'LL' : 'OC')) + '</div>' +
    '<span style="color:#fff;font-weight:bold;font-size:14px;margin-left:10px;vertical-align:middle;">' + (company.company_name || '') + '</span>' +
    '</div>' +
    '<div style="height:3px;background:' + redHex + ';"></div>' +
    '<div style="padding:24px;background:#ffffff;">' +
    '<h1 style="font-size:20px;color:' + darkHex + ';margin:0 0 8px;text-transform:uppercase;">Invoice ' + invoiceNumber + '</h1>' +
    '<p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">Hello ' + (order.customer_name || 'Customer') + ',<br><br>' +
    'Please find your invoice below. Payment is due by <strong>' + dueDate + '</strong>.</p>' +
    '<table style="width:100%;border-collapse:collapse;margin:0 0 16px;font-size:13px;color:#444;">' +
    '<tr><td style="padding:4px 0;">Invoice Number</td><td style="padding:4px 0;text-align:right;font-weight:bold;color:' + darkHex + ';font-family:monospace;">' + invoiceNumber + '</td></tr>' +
    '<tr><td style="padding:4px 0;">Invoice Date</td><td style="padding:4px 0;text-align:right;color:' + darkHex + ';">' + new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) + '</td></tr>' +
    '<tr><td style="padding:4px 0;">Due Date</td><td style="padding:4px 0;text-align:right;color:' + darkHex + ';">' + dueDate + '</td></tr>' +
    '</table>' +
    '<h2 style="font-size:15px;color:' + darkHex + ';text-transform:uppercase;margin:12px 0 10px;">Items</h2>' +
    '<table style="width:100%;border-collapse:collapse;margin:0 0 20px;">' + items + '</table>' +
    '<table style="width:100%;font-size:13px;color:#444;margin:0 0 8px;">' +
    '<tr><td style="padding:8px 0;font-weight:bold;color:' + darkHex + ';font-size:15px;">Total Due</td><td style="padding:8px 0;text-align:right;font-weight:bold;color:' + redHex + ';font-size:18px;">$' + total.toLocaleString() + '</td></tr>' +
    '</table>' +
    '<div style="text-align:center;margin:24px 0;">' +
    '<a href="' + downloadUrl + '" style="background:' + redHex + ';color:#fff;text-decoration:none;padding:14px 32px;font-family:Arial,sans-serif;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;display:inline-block;">Download Invoice (PDF)</a>' +
    '</div>' +
    '<div style="background:#F8F9FA;border-left:4px solid ' + redHex + ';padding:14px 16px;margin:16px 0;">' +
    '<p style="font-family:Arial,sans-serif;font-size:12px;color:#444;line-height:1.7;margin:0;"><strong>Payment:</strong> Please submit payment within the specified due date. Include the invoice number as a reference. Once payment is confirmed, you will receive a receipt and Bill of Sale.</p>' +
    '</div>' +
    '<p style="color:#888;font-size:11px;line-height:1.5;margin:18px 0 0;">' + (company.company_name || '') + ' &nbsp;|&nbsp; ' + (company.address || '') + '<br>' + (company.phone || '') + ' &nbsp;|&nbsp; ' + (company.email || '') + ' &nbsp;|&nbsp; ' + (company.website || '') + '</p>' +
    '</div></div>';
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    // Support workflow calls (no auth — service role)
    let createdBy = 'Admin';
    if (body.workflow_trigger) {
      body.send_email = false;
      createdBy = 'Workflow Auto-Generation';
    } else {
      const user = await base44.auth.me();
      if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
      if (user.role !== 'admin') return Response.json({ error: 'Forbidden - admin only' }, { status: 403 });
      createdBy = user.full_name || user.email || 'Admin';
    }

    const { order_id, brand_key, send_email, client_email, payment_method, deposit_type, deposit_amount, balance_due_date } = body;

    if (!order_id) return Response.json({ error: 'order_id is required' }, { status: 400 });
    const brandKey = brand_key || 'outback';

    // Fetch order
    const order = await base44.asServiceRole.entities.Order.get(order_id);
    if (!order) return Response.json({ error: 'Order not found' }, { status: 404 });

    // Fetch company profile
    const profiles = await base44.asServiceRole.entities.CompanyProfile.filter({ brand_key: brandKey });
    const company = profiles[0] || {};
    if (brandKey === 'leaselane') { company._logoData = await loadImageData(LEASE_LANE_LOGO_URL); }

    // Fetch payment settings
    let paymentSettings = null;
    try {
      const psList = await base44.asServiceRole.entities.PaymentSetting.filter({ brand_key: brandKey });
      paymentSettings = psList[0] || null;
    } catch {}

    // Generate invoice number
    const prefix = brandKey === 'leaselane' ? 'LLC-INV-' : 'OSC-INV-';
    const invoiceNumber = prefix + Date.now().toString().slice(-6);

    // Generate AI-powered document content
    let aiContent = null;
    try {
      const dw = (paymentSettings && paymentSettings.payment_window_hours) ? paymentSettings.payment_window_hours : 72;
      const dd = new Date(Date.now() + dw * 3600000).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      const itemsList = (order.items || []).map(i => i.name + ' x' + (i.quantity || 1) + ' ($' + (((i.price || 0) * (i.quantity || 1))).toLocaleString() + ')').join(', ');
      const aiRes = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `You are the AI intelligence behind a premium container company's invoice generation system. Write intelligent, professional, personalized content for a customer invoice. This is NOT a template — write specific, natural content.

CUSTOMER: ${order.customer_name}
ORDER NUMBER: ${order.order_number || order.id}
ITEMS: ${itemsList}
TOTAL DUE: $${(Number(order.total) || 0).toLocaleString()}
PAYMENT DUE: Within ${dw} hours (by ${dd})
PAYMENT METHOD: ${payment_method || order.payment_method || 'Wire transfer or credit card'}
DEPOSIT SCHEDULE: ${deposit_type === 'full' || !deposit_type ? 'Full payment required' : deposit_type === 'percentage' ? (deposit_amount + '% deposit, balance before delivery') : ('$' + deposit_amount + ' deposit, balance before delivery')}
COMPANY: ${company.company_name || 'Lease Lane Containers LLC'}

Generate the following content for this invoice. Be professional, clear, and natural.

1. payment_narrative: A 3-4 sentence professional payment instructions paragraph. Explain how to pay (wire transfer or credit card via website), mention the payment deadline, and reference that a receipt and Bill of Sale will follow upon confirmation. Be helpful and clear.
2. professional_notes: A 2-3 sentence intelligent note about the order. Mention delivery timeline or next steps after payment. Be specific and professional.
3. closing_message: A 1-2 sentence professional closing thanking the customer for their business. Be warm but not overly casual.`,
        response_json_schema: {
          type: 'object',
          properties: {
            payment_narrative: { type: 'string' },
            professional_notes: { type: 'string' },
            closing_message: { type: 'string' }
          }
        }
      });
      aiContent = aiRes;
    } catch (e) {}

    const doc = buildInvoicePDF({ order, company, brandKey, paymentSettings, invoiceNumber, aiContent, paymentMethod: payment_method, depositType: deposit_type, depositAmount: deposit_amount, balanceDueDate: balance_due_date });
    const pdfBytes = doc.output('arraybuffer');
    const fileName = invoiceNumber + '.pdf';
    const file = new File([new Uint8Array(pdfBytes)], fileName, { type: 'application/pdf' });
    const upRes = await base44.asServiceRole.integrations.Core.UploadFile({ file });
    const fileUrl = upRes.file_url;

    const total = Number(order.total) || 0;
    const dueWindow = (paymentSettings && paymentSettings.payment_window_hours) ? paymentSettings.payment_window_hours : 72;
    const dueDate = new Date(Date.now() + dueWindow * 3600000).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    // Always build email template for resend capability
    const emailSubject = 'Invoice ' + invoiceNumber + ' - ' + (company.company_name || 'Outback Shipping Containers');
    const emailBody = invoiceEmailHtml({ order, company, brandKey, invoiceNumber, total, downloadUrl: fileUrl, dueDate });

    let emailed = false;
    const emailTo = (send_email && client_email) ? client_email : (send_email ? order.customer_email : null);
    if (emailTo) {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: emailTo,
        subject: emailSubject,
        body: emailBody,
        from_name: company.company_name || 'Outback Shipping Containers',
      });
      emailed = true;
    }

    // Save document record for history log
    let genDocId = null;
    try {
      const genDoc = await base44.asServiceRole.entities.GeneratedDocument.create({
        document_type: 'invoice',
        document_number: invoiceNumber,
        brand_key: brandKey,
        client_name: order.customer_name || '',
        client_email: emailTo || order.customer_email || '',
        client_phone: order.customer_phone || '',
        product_name: (order.items && order.items[0]) ? order.items[0].name : '',
        total,
        pdf_url: fileUrl,
        related_order_id: order.id,
        emailed,
        email_sent_date: emailed ? new Date().toISOString() : '',
        email_subject: emailSubject,
        email_body: emailBody,
        created_by_name: createdBy,
      });
      genDocId = genDoc.id;
    } catch (e) {}

    // Update the Order with invoice document info
    if (genDocId) {
      try {
        await base44.asServiceRole.entities.Order.update(order_id, {
          invoice_pdf_url: fileUrl,
          invoice_number: invoiceNumber,
          invoice_document_id: genDocId,
        });
      } catch (e) {}
    }

    return Response.json({
      success: true,
      file_url: fileUrl,
      emailed,
      invoice_number: invoiceNumber,
      invoice_document_id: genDocId,
      total,
      due_date: dueDate,
      brand: brandKey,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});