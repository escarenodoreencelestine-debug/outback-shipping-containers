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

function drawBadge(doc, x, y, w, h, brandKey, company, RED) {
  if (company && company._logoData) {
    try { doc.addImage(company._logoData.data, company._logoData.format, x, y, w, h); return; } catch {}
  }
  drawOutbackBadge(doc, x, y, w, h, RED);
}

const LIGHT_GRAY = [248, 249, 250];
const MUTED = [120, 120, 120];
const WHITE = [255, 255, 255];
const CONCRETE = [244, 244, 244];

function refOf(p) {
  if (!p) return 'N/A';
  return p.container_id || (p.id ? p.id.slice(-8).toUpperCase() : 'N/A');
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

function header(doc, title, ref, brandKey, company) {
  addWatermark(doc, 'LEGAL DOCUMENT');
  const c = getBrandColors(brandKey);
  const isLL = brandKey === 'leaselane';
  doc.setFillColor(...c.CHARCOAL); doc.rect(0, 0, 210, 32, 'F');
  doc.setFillColor(...c.RED); doc.rect(0, 0, 210, 4, 'F');
  doc.setFillColor(...c.YELLOW); doc.rect(0, 4, 80, 1.5, 'F');
  drawBadge(doc, 14, 10, 12, 12, brandKey, company, c.RED);
  doc.setFontSize(13); doc.setTextColor(...WHITE);
  if (isLL) {
    doc.text('LEASE LANE', 30, 16);
    doc.setFontSize(6.5); doc.setTextColor(...c.YELLOW); doc.text('CONTAINERS LLC', 30, 21);
  } else {
    doc.text('OUTBACK', 30, 16);
    doc.setFontSize(6.5); doc.setTextColor(...c.YELLOW); doc.text('SHIPPING CONTAINERS', 30, 21);
  }
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
  doc.text(title, 196, 16, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(180, 180, 180);
  doc.text(`Ref: ${ref}`, 196, 22, { align: 'right' });
}

function footer(doc, page, title, ref, brandKey, company) {
  const c = getBrandColors(brandKey);
  const companyName = (company.company_name || (brandKey === 'leaselane' ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC')).toUpperCase();
  doc.setDrawColor(...c.CHARCOAL); doc.setLineWidth(0.2); doc.line(14, 282, 196, 282);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(...MUTED);
  const contactLine = companyName + '  ·  ' + (company.address || '') + '  ·  ' + (company.phone || '') + '  ·  ' + (company.email || '');
  doc.text(contactLine, 105, 287, { align: 'center' });
  doc.text(`${title}  ·  ${ref}  ·  Rev 1.0  ·  Page ${page}`, 196, 287, { align: 'right' });
}

function makePager(doc, title, ref, brandKey, company) {
  let page = 1;
  return {
    page: () => page,
    ensure: (y, need) => {
      if (y + need > 276) {
        footer(doc, page, title, ref, brandKey, company);
        doc.addPage();
        page++;
        header(doc, title, ref, brandKey, company);
        return 40;
      }
      return y;
    },
  };
}

function sectionTitle(doc, y, text, brandKey) {
  const c = getBrandColors(brandKey);
  doc.setFillColor(...c.RED); doc.rect(14, y - 3.5, 3, 3.5, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...c.CHARCOAL);
  doc.text(text.toUpperCase(), 20, y);
  return y + 5;
}

function keyValue(doc, y, label, value, pager, brandKey) {
  const c = getBrandColors(brandKey || 'outback');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED); doc.text(label, 16, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...c.CHARCOAL);
  const lines = doc.splitTextToSize(String(value || '-'), 116);
  lines.forEach((line, i) => { if (i > 0) y += 4.5; doc.text(line, 70, y); });
  return y + 5.5;
}

function bulletList(doc, y, items, pager, brandKey) {
  const c = getBrandColors(brandKey || 'outback');
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...c.CHARCOAL);
  items.forEach(it => {
    const lines = doc.splitTextToSize(String(it), 172);
    lines.forEach(line => {
      y = pager.ensure(y, 5);
      doc.setFillColor(...c.RED); doc.circle(16, y - 1.2, 0.7, 'F');
      doc.text(line, 20, y);
      y += 4.5;
    });
    y += 1;
  });
  return y;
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

function buildBillOfSalePDF(order, products, brandKey, company) {
  const c = getBrandColors(brandKey);
  const CHARCOAL = c.CHARCOAL;
  const RED = c.RED;
  const YELLOW = c.YELLOW;
  const isLL = brandKey === 'leaselane';
  const companyName = company.company_name || (isLL ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC');

  const orderNum = order.order_number || order.id || 'N/A';
  const title = 'BILL OF SALE';
  const ref = orderNum;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  header(doc, title, ref, brandKey, company);
  const pager = makePager(doc, title, ref, brandKey, company);

  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const orderDate = new Date(order.created_date || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const prefix = isLL ? 'LLC' : 'OSC';
  const docId = `${prefix}-BOS-${orderNum}-${new Date().getFullYear()}`;

  let y = 42;

  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...CHARCOAL);
  doc.text('BILL OF SALE', 14, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text(`Document ID: ${docId}`, 196, y - 2, { align: 'right' });
  doc.text(`Issue Date: ${today}`, 196, y + 3, { align: 'right' });
  y += 10;

  y = sectionTitle(doc, y, 'PARTIES', brandKey);
  y = keyValue(doc, y, 'Seller', companyName, pager, brandKey);
  y = keyValue(doc, y, 'Seller Address', company.address || 'Houston, TX, USA', pager, brandKey);
  y = keyValue(doc, y, 'Seller Contact', (company.phone || '') + ' · ' + (company.email || ''), pager, brandKey);
  y = keyValue(doc, y, 'Buyer', order.customer_name || '—', pager, brandKey);
  y = keyValue(doc, y, 'Buyer Email', order.customer_email || '—', pager, brandKey);
  y = keyValue(doc, y, 'Buyer Phone', order.customer_phone || '—', pager, brandKey);
  if (order.shipping_address) y = keyValue(doc, y, 'Buyer Address', fmtAddr(order.shipping_address), pager, brandKey);
  y = keyValue(doc, y, 'Order Number', orderNum, pager, brandKey);
  y = keyValue(doc, y, 'Order Date', orderDate, pager, brandKey);
  y += 2;

  y = sectionTitle(doc, y, 'GOODS SOLD', brandKey);
  const items = order.items || [];
  items.forEach((item, idx) => {
    const product = products.find(p => p.id === item.product_id) || products.find(p => p.name === item.name);
    const itemRef = product ? refOf(product) : (item.container_id || 'N/A');
    const sku = product ? (product.sku || 'N/A') : (item.sku || 'N/A');
    const qty = item.quantity || 1;
    const lineTotal = ((item.price || 0) * qty).toLocaleString();
    y = pager.ensure(y, 14);
    doc.setFillColor(...CONCRETE); doc.rect(14, y - 4, 182, 12, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
    doc.text(`${idx + 1}. ${item.name || 'Item'}`, 18, y);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...MUTED);
    doc.text(`Container ID: ${itemRef}  ·  SKU: ${sku}  ·  Qty: ${qty}`, 18, y + 4);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...RED);
    doc.text(`$${lineTotal}`, 190, y, { align: 'right' });
    y += 12;
  });
  y += 2;

  y = sectionTitle(doc, y, 'PURCHASE PRICE', brandKey);
  y = keyValue(doc, y, 'Subtotal', `$${(order.subtotal || 0).toLocaleString()}`, pager, brandKey);
  y = keyValue(doc, y, 'Shipping', `$${(order.shipping_cost || 0).toLocaleString()}`, pager, brandKey);
  if ((order.discount || 0) > 0) y = keyValue(doc, y, 'Discount', `−$${(order.discount || 0).toLocaleString()}`, pager, brandKey);
  y = keyValue(doc, y, 'Sales Tax', `Paid by Seller (${companyName})`, pager, brandKey);
  y = pager.ensure(y, 10);
  doc.setFillColor(...CHARCOAL); doc.rect(14, y - 4, 182, 10, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...YELLOW);
  doc.text('TOTAL PURCHASE PRICE', 18, y + 2);
  doc.setFontSize(13); doc.setTextColor(...WHITE);
  doc.text(`$${(order.total || 0).toLocaleString()}`, 190, y + 2, { align: 'right' });
  y += 12;

  y = sectionTitle(doc, y, 'PAYMENT', brandKey);
  const payStatus = (order.payment_status || 'pending').replace(/_/g, ' ');
  y = keyValue(doc, y, 'Payment Method', (order.payment_method || '—').replace(/_/g, ' '), pager, brandKey);
  y = keyValue(doc, y, 'Payment Status', payStatus, pager, brandKey);
  y = keyValue(doc, y, 'Payment Terms', `Full payment received prior to delivery. Sales tax paid by Seller.`, pager, brandKey);
  y += 2;

  y = sectionTitle(doc, y, 'CONDITION & TERMS', brandKey);
  y = bulletList(doc, y, [
    `The goods are sold "AS-IS, WHERE-IS" with all faults, except as expressly covered by the Seller's written warranty.`,
    `Seller warrants good title to the goods, free and clear of all liens, encumbrances, and third-party claims, and transfers all right, title, and interest to the Buyer upon receipt of full payment.`,
    `Buyer acknowledges having had the opportunity to inspect the goods prior to purchase and accepts the condition as documented in the accompanying Inspection Report.`,
    `Risk of loss passes to the Buyer upon delivery to the agreed drop location. Title transfers upon full payment.`,
    `Sales tax is paid by the Seller (${companyName}); no additional tax is due at delivery.`,
    `The Seller coordinates transportation, provides all required offloading equipment, unloads the unit, and positions it at the agreed accessible location. The Buyer is responsible for site preparation and ensuring adequate access for delivery vehicles per the Site Preparation Guide.`,
    `Buyer is responsible for obtaining any required permits, zoning approvals, and ensuring utilities are available for final connection where necessary. The Seller handles offloading, placement, and installation according to the purchased product scope.`,
    `The Seller warrants that the goods conform to the specifications set forth in the Specification Sheet.`,
    `Any dispute arising from this sale shall be governed by the laws of the State of Texas.`,
  ], pager, brandKey);
  y += 3;

  y = sectionTitle(doc, y, 'WARRANTY DISCLAIMER', brandKey);
  y = paragraph(doc, y, 'EXCEPT FOR THE EXPRESS WRITTEN WARRANTY PROVIDED BY SELLER, NO OTHER WARRANTY, EXPRESS OR IMPLIED, INCLUDING ANY WARRANTY OF MERCHANTABILITY OR FITNESS FOR A PARTICULAR PURPOSE, IS PROVIDED. SELLER\'S TOTAL LIABILITY SHALL NOT EXCEED THE PURCHASE PRICE. IN NO EVENT SHALL SELLER BE LIABLE FOR INCIDENTAL OR CONSEQUENTIAL DAMAGES. THIS BILL OF SALE CONSTITUTES THE ENTIRE AGREEMENT BETWEEN THE PARTIES REGARDING THE SALE OF THE GOODS DESCRIBED HEREIN.', pager);
  y += 4;

  y = sectionTitle(doc, y, 'ACKNOWLEDGMENT', brandKey);
  y = paragraph(doc, y, 'The parties hereby acknowledge that they have read and understood this Bill of Sale in its entirety and agree to be bound by its terms and conditions as of the date set forth below.', pager);
  y += 4;

  y = pager.ensure(y, 30);
  doc.setDrawColor(...CHARCOAL); doc.setLineWidth(0.3);
  doc.line(20, y, 95, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text(`Seller — ${companyName}`, 20, y + 5);
  doc.text(`Date: ${today}`, 20, y + 10);
  doc.line(115, y, 190, y);
  doc.text('Buyer (signature)', 115, y + 5);
  doc.text(`Date: ____________`, 115, y + 10);
  y += 20;

  y = sectionTitle(doc, y, 'DOCUMENT CONTROL', brandKey);
  y = keyValue(doc, y, 'Document ID', docId, pager, brandKey);
  y = keyValue(doc, y, 'Revision', '1.0', pager, brandKey);
  y = keyValue(doc, y, 'Issue Date', today, pager, brandKey);
  y = keyValue(doc, y, 'Classification', 'Bill of Sale — Legal Document', pager, brandKey);
  y = keyValue(doc, y, 'Governing Law', 'State of Texas, USA', pager, brandKey);

  footer(doc, pager.page(), title, ref, brandKey, company);
  return doc;
}

function billOfSaleEmailHtml({ order, customerName, downloadUrl, brandKey, company }) {
  const isLL = brandKey === 'leaselane';
  const darkHex = isLL ? '#1E1E1E' : '#151515';
  const redHex = isLL ? '#E20B13' : '#C1121F';
  const companyName = company.company_name || (isLL ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC');
  const orderNum = order.order_number || order.id || '';
  const orderDate = new Date(order.created_date || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const items = (order.items || []).map(i =>
    `<tr>
      <td style="padding:10px 12px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;color:#151515;">${i.name} <span style="color:#888;">×${i.quantity || 1}</span></td>
      <td style="padding:10px 12px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;color:#151515;text-align:right;font-weight:bold;">$${(((i.price || 0) * (i.quantity || 1))).toLocaleString()}</td>
    </tr>`
  ).join('');

  return `
  <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
    <div style="background:${darkHex};padding:20px;text-align:left;">
      <div style="display:inline-block;background:${redHex};color:#fff;font-weight:bold;font-size:13px;padding:6px 10px;">${isLL ? 'LL' : 'OC'}</div>
      <span style="color:#fff;font-weight:bold;font-size:14px;margin-left:10px;vertical-align:middle;">${companyName.toUpperCase()}</span>
    </div>
    <div style="height:3px;background:${redHex};"></div>
    <div style="padding:24px;background:#ffffff;">
      <h1 style="font-size:20px;color:${darkHex};margin:0 0 8px;text-transform:uppercase;">Your Bill of Sale</h1>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">
        Hello ${customerName || 'Customer'},<br><br>
        Please find your official Bill of Sale for order
        <strong style="color:${redHex};">${orderNum}</strong>${orderDate ? `, placed on ${orderDate}` : ''}.
        This legal document serves as your proof of purchase and transfer of title for the container(s) acquired from ${companyName}.
      </p>
      <table style="width:100%;border-collapse:collapse;margin:0 0 16px;font-size:13px;color:#444;">
        <tr><td style="padding:4px 0;">Order Number</td><td style="padding:4px 0;text-align:right;font-weight:bold;color:${darkHex};font-family:monospace;">${orderNum}</td></tr>
        <tr><td style="padding:4px 0;">Total Purchase Price</td><td style="padding:4px 0;text-align:right;font-weight:bold;color:${redHex};">$${(order.total || 0).toLocaleString()}</td></tr>
        <tr><td style="padding:4px 0;">Sales Tax</td><td style="padding:4px 0;text-align:right;color:#1a7a1a;font-weight:bold;">Paid by ${isLL ? 'Lease Lane' : 'Outback'}</td></tr>
      </table>
      <h2 style="font-size:15px;color:${darkHex};text-transform:uppercase;margin:12px 0 10px;">Items Purchased</h2>
      <table style="width:100%;border-collapse:collapse;margin:0 0 20px;">${items}</table>
      <div style="text-align:center;margin:24px 0;">
        <a href="${downloadUrl}" style="background:${redHex};color:#fff;text-decoration:none;padding:14px 32px;font-family:Arial,sans-serif;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;display:inline-block;">Download Bill of Sale (PDF)</a>
      </div>
      <div style="background:#F4F4F4;border-left:4px solid ${redHex};padding:14px 16px;margin:16px 0;">
        <p style="font-family:Arial,sans-serif;font-size:12px;color:#444;line-height:1.7;margin:0;">
          This Bill of Sale constitutes a legal transfer of title from ${companyName} to the purchaser named above.
          Please retain this document for your records. It may be required for permitting, insurance, registration, and proof of ownership.
        </p>
      </div>
      <p style="color:#888;font-size:11px;line-height:1.5;margin:18px 0 0;">
        ${companyName} &nbsp;·&nbsp; ${company.address || ''} &nbsp;·&nbsp; Nationwide Delivery to All 50 States<br>
        ${company.phone || ''} &nbsp;·&nbsp; ${company.email || ''}
      </p>
    </div>
  </div>`;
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
      if (user.role !== 'admin') return Response.json({ error: 'Forbidden — admin only' }, { status: 403 });
      createdBy = user.full_name || user.email || 'Admin';
    }

    const orderId = body.order_id;
    const sendEmail = body.send_email === true;
    const brandKey = body.brand_key || 'outback';

    if (!orderId) return Response.json({ error: 'order_id is required' }, { status: 400 });

    const order = await base44.asServiceRole.entities.Order.get(orderId);
    if (!order) return Response.json({ error: 'Order not found' }, { status: 404 });

    const profiles = await base44.asServiceRole.entities.CompanyProfile.filter({ brand_key: brandKey });
    const company = profiles[0] || { company_name: brandKey === 'leaselane' ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC' };
    if (brandKey === 'leaselane') { company._logoData = await loadImageData(LEASE_LANE_LOGO_URL); }

    const products = [];
    for (const item of (order.items || [])) {
      if (item.product_id) {
        try { products.push(await base44.asServiceRole.entities.Product.get(item.product_id)); } catch {}
      }
    }

    const doc = buildBillOfSalePDF(order, products, brandKey, company);
    const pdfBytes = doc.output('arraybuffer');
    const filePrefix = brandKey === 'leaselane' ? 'LLC' : 'OSC';
    const file = new File([new Uint8Array(pdfBytes)], `${filePrefix}-BillOfSale-${order.order_number || order.id}.pdf`, { type: 'application/pdf' });
    const upRes = await base44.asServiceRole.integrations.Core.UploadFile({ file });
    const fileUrl = upRes.file_url;

    // Always build email template for resend capability
    const emailSubject = `Your Bill of Sale — Order ${order.order_number || order.id} | ${company.company_name || 'Outback Shipping Containers'}`;
    const emailBody = billOfSaleEmailHtml({ order, customerName: order.customer_name, downloadUrl: fileUrl, brandKey, company });

    let emailed = false;
    if (sendEmail && order.customer_email) {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: order.customer_email,
        subject: emailSubject,
        body: emailBody,
        from_name: company.company_name || 'Outback Shipping Containers',
      });
      emailed = true;
    }

    // Save document record for history log + resend capability
    let genDocId = null;
    try {
      const genDoc = await base44.asServiceRole.entities.GeneratedDocument.create({
        document_type: 'bill_of_sale',
        document_number: `${brandKey === 'leaselane' ? 'LLC' : 'OSC'}-BOS-${order.order_number || order.id}`,
        brand_key: brandKey,
        client_name: order.customer_name || '',
        client_email: order.customer_email || '',
        client_phone: order.customer_phone || '',
        product_name: (order.items && order.items[0]) ? order.items[0].name : '',
        total: Number(order.total) || 0,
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

    // Update the Order with bill of sale document info
    try {
      await base44.asServiceRole.entities.Order.update(orderId, {
        bill_of_sale_pdf_url: fileUrl,
        bill_of_sale_document_id: genDocId,
      });
    } catch (e) {}

    return Response.json({
      success: true,
      file_url: fileUrl,
      emailed,
      bill_of_sale_document_id: genDocId,
      order_number: order.order_number || order.id,
      brand: brandKey,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});