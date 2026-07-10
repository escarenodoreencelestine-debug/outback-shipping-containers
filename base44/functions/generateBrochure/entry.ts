import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { jsPDF } from 'npm:jspdf@4.2.1';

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

const LEASE_LANE_LOGO_URL = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/7030c76dc_lease-lane-containers-favicon-512.png';

function getBrandColors(brandKey) {
  if (brandKey === 'leaselane') {
    return { CHARCOAL: [30, 30, 30], RED: [226, 11, 19], YELLOW: [255, 213, 0] };
  }
  return { CHARCOAL: [21, 21, 21], RED: [193, 18, 31], YELLOW: [255, 213, 0] };
}

function drawBadge(doc, x, y, w, h, brandKey, company, RED) {
  if (company && company._logoData) {
    try { doc.addImage(company._logoData.data, company._logoData.format, x, y, w, h); return; } catch {}
  }
  drawOutbackBadge(doc, x, y, w, h, RED);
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

async function buildBrochurePDF({ product, company, brandKey }) {
  const colors = getBrandColors(brandKey);
  const CHARCOAL = colors.CHARCOAL;
  const RED = colors.RED;
  const YELLOW = colors.YELLOW;
  const LIGHT_GRAY = [248, 249, 250];
  const MUTED = [108, 117, 125];
  const WHITE = [255, 255, 255];
  const CONCRETE = [244, 244, 244];

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const refNumber = product.container_id || product.sku || (product.id ? product.id.slice(-8).toUpperCase() : 'N/A');
  const price = product.sale_price || product.price || 0;
  const logoText = company.logo_text || (brandKey === 'leaselane' ? 'LL' : 'OC');
  const companyName = company.company_name || (brandKey === 'leaselane' ? 'LEASE LANE CONTAINERS LLC' : 'OUTBACK SHIPPING CONTAINERS LLC');
  const companyPhone = company.phone || '';
  const companyEmail = company.email || '';
  const companyAddress = company.address || '';
  const companyWebsite = company.website || '';

  // Pre-load images
  const images = product.images || [];
  const loadedImages = [];
  for (let i = 0; i < Math.min(images.length, 6); i++) {
    loadedImages.push(await loadImageData(images[i]));
  }
  const coverImage = loadedImages[0];
  if (brandKey === 'leaselane') { company._logoData = await loadImageData(LEASE_LANE_LOGO_URL); }

  // === COVER PAGE ===
  doc.setFillColor(...CHARCOAL);
  doc.rect(0, 0, 210, 297, 'F');
  doc.setFillColor(...RED);
  doc.rect(0, 0, 210, 4, 'F');
  doc.setFillColor(...YELLOW);
  doc.rect(0, 4, 80, 2, 'F');

  // Logo
  if (company._logoData) {
    try { doc.addImage(company._logoData.data, company._logoData.format, 13, 20, 20, 20); } catch {}
  } else {
    drawOutbackBadge(doc, 14, 22, 16, 16, RED);
  }

  // Company name
  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(brandKey === 'leaselane' ? 16 : 22);
  if (brandKey === 'leaselane') {
    doc.text('LEASE LANE', 36, 30);
    doc.setFontSize(10);
    doc.setTextColor(...YELLOW);
    doc.text('CONTAINERS LLC', 36, 36);
  } else {
    doc.text('OUTBACK', 36, 30);
    doc.setFontSize(10);
    doc.setTextColor(...YELLOW);
    doc.text('SHIPPING CONTAINERS', 36, 36);
  }

  // Cover hero image
  if (coverImage) {
    try {
      doc.addImage(coverImage.data, coverImage.format, 14, 50, 182, 100);
    } catch {}
  }

  // Product name
  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  const nameLines = doc.splitTextToSize(product.name.toUpperCase(), 182);
  const nameStartY = coverImage ? 162 : 78;
  nameLines.forEach((line, i) => doc.text(line, 14, nameStartY + i * 11));

  let coverY = nameStartY + nameLines.length * 11 + 6;

  // Short description
  if (product.short_description) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(180, 180, 180);
    const descLines = doc.splitTextToSize(product.short_description, 182);
    descLines.forEach((line, i) => {
      if (coverY + i * 5.5 < 230) doc.text(line, 14, coverY + i * 5.5);
    });
    coverY += Math.min(descLines.length, 4) * 5.5 + 8;
  }

  // Price band
  if (coverY < 240) {
    doc.setFillColor(...RED);
    doc.rect(14, coverY, 182, 26, 'F');
    doc.setTextColor(...WHITE);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('STARTING PRICE', 18, coverY + 10);
    doc.setFontSize(22);
    doc.setTextColor(...YELLOW);
    doc.text('$' + price.toLocaleString(), 18, coverY + 21);
    doc.setTextColor(200, 200, 200);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('SKU: ' + (product.sku || 'N/A'), 196, coverY + 10, { align: 'right' });
    doc.text('Ref: ' + refNumber, 196, coverY + 17, { align: 'right' });
    doc.text('Condition: ' + (product.condition || 'New'), 196, coverY + 24, { align: 'right' });
  }

  // Cover footer
  doc.setTextColor(120, 120, 120);
  doc.setFontSize(7);
  const footerText = companyName + '  ·  ' + companyAddress + '  ·  ' + companyPhone + '  ·  ' + companyEmail;
  doc.text(doc.splitTextToSize(footerText, 180), 105, 285, { align: 'center' });

  // === PAGE 2: GALLERY + OVERVIEW ===
  doc.addPage();
  addWatermark(doc, 'PRODUCT BROCHURE');
  // Page 2 header
  doc.setFillColor(...CHARCOAL); doc.rect(0, 0, 210, 30, 'F');
  doc.setFillColor(...RED); doc.rect(0, 0, 210, 3, 'F');
  drawBadge(doc, 14, 9, 12, 12, brandKey, company, RED);
  doc.setFontSize(12); doc.text(companyName, 30, 14);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(180, 180, 180);
  doc.text('PRODUCT BROCHURE', 196, 14, { align: 'right' });
  doc.text('Ref: ' + refNumber + '  |  Rev 1.0', 196, 20, { align: 'right' });

  let y = 40;

  // Image gallery (2x2 grid)
  const galleryImages = loadedImages.slice(1, 5);
  if (galleryImages.length > 0) {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...RED);
    doc.setFillColor(...RED); doc.rect(14, y - 3.5, 3, 3.5, 'F');
    doc.text('PRODUCT IMAGERY', 20, y);
    y += 6;
    const cellW = 87, cellH = 55, gap = 8;
    galleryImages.forEach((img, i) => {
      if (!img) return;
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 14 + col * (cellW + gap);
      const imgY = y + row * (cellH + gap);
      try { doc.addImage(img.data, img.format, x, imgY, cellW, cellH); } catch {}
    });
    y += Math.ceil(galleryImages.length / 2) * (cellH + gap) + 4;
  }

  // Product overview
  y = Math.max(y, 40);
  if (product.short_description) {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...RED);
    doc.setFillColor(...RED); doc.rect(14, y - 3.5, 3, 3.5, 'F');
    doc.text('PRODUCT OVERVIEW', 20, y);
    y += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(60, 60, 60);
    const overviewLines = doc.splitTextToSize(product.short_description, 182);
    overviewLines.forEach(line => {
      if (y > 272) { doc.addPage(); y = 40; }
      doc.text(line, 14, y); y += 5;
    });
    y += 4;
  }

  // === FEATURES ===
  if (product.features && product.features.length) {
    if (y > 250) { doc.addPage(); y = 40; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...RED);
    doc.setFillColor(...RED); doc.rect(14, y - 3.5, 3, 3.5, 'F');
    doc.text('KEY FEATURES', 20, y);
    y += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
    product.features.slice(0, 12).forEach(feat => {
      if (y > 272) { doc.addPage(); y = 40; }
      const featLines = doc.splitTextToSize(feat, 174);
      featLines.forEach(line => {
        doc.setFillColor(...RED); doc.circle(16, y - 1.2, 0.7, 'F');
        doc.text(line, 20, y); y += 5;
      });
      y += 1.5;
    });
    y += 3;
  }

  // === APPLICATIONS ===
  if (product.applications && product.applications.length) {
    if (y > 250) { doc.addPage(); y = 40; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...RED);
    doc.setFillColor(...RED); doc.rect(14, y - 3.5, 3, 3.5, 'F');
    doc.text('IDEAL APPLICATIONS', 20, y);
    y += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
    product.applications.slice(0, 10).forEach(app => {
      if (y > 272) { doc.addPage(); y = 40; }
      const appLines = doc.splitTextToSize(app, 174);
      appLines.forEach(line => {
        doc.setFillColor(...RED); doc.circle(16, y - 1.2, 0.7, 'F');
        doc.text(line, 20, y); y += 5;
      });
      y += 1.5;
    });
    y += 3;
  }

  // === PAGE: SPECIFICATIONS ===
  doc.addPage();
  addWatermark(doc, 'PRODUCT BROCHURE');
  doc.setFillColor(...CHARCOAL); doc.rect(0, 0, 210, 30, 'F');
  doc.setFillColor(...RED); doc.rect(0, 0, 210, 3, 'F');
  drawBadge(doc, 14, 9, 12, 12, brandKey, company, RED);
  doc.setFontSize(12); doc.text(companyName, 30, 14);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(180, 180, 180);
  doc.text('TECHNICAL SPECIFICATIONS', 196, 14, { align: 'right' });
  doc.text('Ref: ' + refNumber + '  |  Rev 1.0', 196, 20, { align: 'right' });
  y = 40;

  // Spec table
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...RED);
  doc.setFillColor(...RED); doc.rect(14, y - 3.5, 3, 3.5, 'F');
  doc.text('SPECIFICATION TABLE', 20, y);
  y += 8;

  // Table header
  doc.setFillColor(...CHARCOAL); doc.rect(14, y - 4, 182, 8, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...WHITE);
  doc.text('SPECIFICATION', 18, y + 1);
  doc.text('DETAILS', 110, y + 1);
  y += 8;

  // Build spec rows
  const specRows = [];
  if (product.sku) specRows.push(['SKU', product.sku]);
  if (product.condition) specRows.push(['Condition', product.condition]);
  if (product.size) specRows.push(['Size', product.size]);
  if (product.category) specRows.push(['Category', product.category]);
  if (product.container_type) specRows.push(['Container Type', product.container_type]);
  if (product.weight) specRows.push(['Weight', product.weight]);
  if (product.warranty) specRows.push(['Warranty', product.warranty]);
  if (product.delivery_estimate) specRows.push(['Delivery Estimate', product.delivery_estimate]);
  if (product.specifications) {
    Object.entries(product.specifications).forEach(([k, v]) => {
      if (v != null && !specRows.find(r => r[0].toLowerCase() === k.toLowerCase())) {
        specRows.push([k.charAt(0).toUpperCase() + k.slice(1), String(v).replace(/&times;/g, '×')]);
      }
    });
  }
  if (product.dimensions) {
    Object.entries(product.dimensions).forEach(([k, v]) => {
      if (v != null) specRows.push([k.charAt(0).toUpperCase() + k.slice(1), String(v).replace(/&times;/g, '×')]);
    });
  }
  specRows.push(['Price', '$' + price.toLocaleString()]);

  specRows.forEach((row, idx) => {
    if (y > 272) { doc.addPage(); y = 40; }
    if (idx % 2 === 1) { doc.setFillColor(...LIGHT_GRAY); doc.rect(14, y - 4, 182, 7, 'F'); }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED);
    doc.text(row[0], 18, y);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
    const valLines = doc.splitTextToSize(row[1], 84);
    valLines.forEach((line, i) => {
      if (i > 0) { y += 5; if (y > 272) { doc.addPage(); y = 40; } }
      doc.text(line, 110, y);
    });
    y += 7;
  });
  y += 6;

  // === DELIVERY & LOGISTICS ===
  if (y > 240) { doc.addPage(); y = 40; }
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...RED);
  doc.setFillColor(...RED); doc.rect(14, y - 3.5, 3, 3.5, 'F');
  doc.text('DELIVERY & LOGISTICS', 20, y);
  y += 8;

  const deliveryRows = [
    ['Estimated Delivery', product.delivery_estimate || '4-10 Business Days'],
    ['Delivery Methods', 'Tilt-Bed or Flatbed Truck'],
    ['Service Area', 'Nationwide — All 50 States'],
    ['Production Time', '2-4 Weeks (Custom Builds)'],
    ['Delivery Included', 'Free Nationwide Shipping'],
    ['Warranty', product.warranty || 'See warranty document for full terms'],
  ];
  deliveryRows.forEach(row => {
    if (y > 272) { doc.addPage(); y = 40; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED);
    doc.text(row[0], 18, y);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
    doc.text(row[1], 70, y);
    y += 7;
  });
  y += 6;

  // === CTA / CONTACT PAGE ===
  doc.addPage();
  doc.setFillColor(...CHARCOAL); doc.rect(0, 0, 210, 297, 'F');
  doc.setFillColor(...RED); doc.rect(0, 0, 210, 4, 'F');

  // Logo
  drawBadge(doc, 14, 22, 16, 16, brandKey, company, RED);
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold');
  doc.setFontSize(brandKey === 'leaselane' ? 16 : 22);
  if (brandKey === 'leaselane') {
    doc.text('LEASE LANE', 36, 30);
    doc.setFontSize(10); doc.setTextColor(...YELLOW);
    doc.text('CONTAINERS LLC', 36, 36);
  } else {
    doc.text('OUTBACK', 36, 30);
    doc.setFontSize(10); doc.setTextColor(...YELLOW);
    doc.text('SHIPPING CONTAINERS', 36, 36);
  }

  // CTA heading
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(28);
  doc.text('READY TO ORDER?', 14, 90);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(12); doc.setTextColor(180, 180, 180);
  const ctaLines = doc.splitTextToSize('Contact us today to get started with your ' + product.name + '.', 182);
  ctaLines.forEach((line, i) => doc.text(line, 14, 102 + i * 7));

  // Contact info block
  doc.setFillColor(...RED); doc.rect(14, 140, 182, 80, 'F');
  doc.setTextColor(...WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  doc.text('CONTACT INFORMATION', 18, 152);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
  let contactY = 165;
  if (companyPhone) { doc.text('Phone: ' + companyPhone, 18, contactY); contactY += 10; }
  if (companyEmail) { doc.text('Email: ' + companyEmail, 18, contactY); contactY += 10; }
  if (companyWebsite) { doc.text('Website: ' + companyWebsite, 18, contactY); contactY += 10; }
  if (companyAddress) {
    const addrLines = doc.splitTextToSize('Address: ' + companyAddress, 174);
    addrLines.forEach(line => { doc.text(line, 18, contactY); contactY += 7; });
  }

  // Footer
  doc.setTextColor(120, 120, 120); doc.setFontSize(7);
  const ctaFooter = companyName + '  ·  ' + companyPhone + '  ·  ' + companyEmail;
  doc.text(doc.splitTextToSize(ctaFooter, 180), 105, 250, { align: 'center' });

  // Disclaimer
  doc.setTextColor(100, 100, 100); doc.setFontSize(6.5); doc.setFont('helvetica', 'italic');
  const disclaimer = 'This brochure is provided for informational purposes only. Specifications, dimensions, and features are subject to change without notice. Final specifications are confirmed in the purchase agreement. ' + companyName + ' reserves the right to modify product designs, materials, and configurations. Pricing is subject to change and does not constitute an offer to sell.';
  const dLines = doc.splitTextToSize(disclaimer, 182);
  dLines.forEach((line, i) => doc.text(line, 14, 262 + i * 4));

  return doc;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden - admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { product_id, brand_key, send_email, client_email } = body;

    if (!product_id) return Response.json({ error: 'product_id is required' }, { status: 400 });
    const brandKey = brand_key || 'outback';

    // Fetch product
    const product = await base44.asServiceRole.entities.Product.get(product_id);
    if (!product) return Response.json({ error: 'Product not found' }, { status: 404 });

    // Fetch company profile
    const profiles = await base44.asServiceRole.entities.CompanyProfile.filter({ brand_key: brandKey });
    const company = profiles[0] || {};

    const doc = await buildBrochurePDF({ product, company, brandKey });
    const pdfBytes = doc.output('arraybuffer');
    const filePrefix = brandKey === 'leaselane' ? 'LLC' : 'OSC';
    const fileName = filePrefix + '-Brochure-' + (product.sku || product.id.slice(-6).toUpperCase()) + '.pdf';
    const file = new File([new Uint8Array(pdfBytes)], fileName, { type: 'application/pdf' });
    const upRes = await base44.asServiceRole.integrations.Core.UploadFile({ file });
    const fileUrl = upRes.file_url;

    let emailed = false;
    if (send_email && client_email) {
      const isLL = brandKey === 'leaselane';
      const darkHex = isLL ? '#1E1E1E' : '#151515';
      const redHex = isLL ? '#E20B13' : '#C1121F';
      const emailHtml = '<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">' +
        '<div style="background:' + darkHex + ';padding:20px;">' +
        '<div style="display:inline-block;background:' + redHex + ';color:#fff;font-weight:bold;font-size:13px;padding:6px 10px;">' + (company.logo_text || 'LL') + '</div>' +
        '<span style="color:#fff;font-weight:bold;font-size:14px;margin-left:10px;vertical-align:middle;">' + (company.company_name || companyName) + '</span>' +
        '</div><div style="height:3px;background:' + redHex + ';"></div>' +
        '<div style="padding:24px;background:#fff;">' +
        '<h1 style="font-size:20px;color:' + darkHex + ';margin:0 0 12px;text-transform:uppercase;">Product Brochure</h1>' +
        '<p style="color:#444;font-size:14px;line-height:1.6;">Please find the brochure for <strong>' + product.name + '</strong> attached below.</p>' +
        '<div style="text-align:center;margin:24px 0;">' +
        '<a href="' + fileUrl + '" style="background:' + redHex + ';color:#fff;text-decoration:none;padding:14px 32px;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;display:inline-block;">Download Brochure (PDF)</a>' +
        '</div>' +
        '<p style="color:#888;font-size:11px;line-height:1.5;">' + (company.company_name || '') + ' &nbsp;|&nbsp; ' + (company.phone || '') + ' &nbsp;|&nbsp; ' + (company.email || '') + '</p>' +
        '</div></div>';

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: client_email,
        subject: 'Product Brochure — ' + product.name,
        body: emailHtml,
        from_name: company.company_name || 'Outback Shipping Containers',
      });
      emailed = true;
    }

    return Response.json({
      success: true,
      file_url: fileUrl,
      emailed,
      product_name: product.name,
      brand: brandKey,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});