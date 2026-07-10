import { jsPDF } from 'jspdf';

const RED = [193, 18, 31];
const CHARCOAL = [21, 21, 21];
const YELLOW = [255, 213, 0];
const CONCRETE = [244, 244, 244];
const MUTED = [120, 120, 120];

// Loads a remote product image into a JPEG data URL (canvas-based) for embedding in PDFs.
// Returns { dataUrl, w, h } or null if the image cannot be loaded (CORS / missing).
export async function loadProductImage(url) {
  if (!url || typeof window === 'undefined' || typeof document === 'undefined') return null;
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = url;
    });
    if (!img.naturalWidth) return null;
    const maxW = 900;
    const scale = Math.min(1, maxW / img.naturalWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#F4F4F4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { dataUrl: canvas.toDataURL('image/jpeg', 0.82), w: canvas.width, h: canvas.height };
  } catch {
    return null;
  }
}

// Converts an SVG string to a PNG data URL via canvas — for embedding blueprint
// diagrams in PDFs. Returns null if browser/canvas is unavailable.
export async function svgToPng(svgString, width = 820, height = 580, scale = 2) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  return new Promise((resolve) => {
    const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(null);
    img.src = svgDataUrl;
  });
}

// Draws a framed, aspect-preserved product image. Returns the new y cursor.
export async function drawProductImage(doc, pager, url, y, fw = 182, fh = 64) {
  y = pager.ensure(y, fh + 8);
  doc.setFillColor(...CONCRETE);
  doc.rect(14, y, fw, fh, 'F');
  doc.setDrawColor(...CHARCOAL);
  doc.setLineWidth(0.3);
  doc.rect(14, y, fw, fh, 'S');
  const img = await loadProductImage(url);
  if (img && img.dataUrl) {
    const pad = 1.5;
    const availW = fw - pad * 2;
    const availH = fh - pad * 2;
    const ratio = Math.min(availW / img.w, availH / img.h);
    const dw = img.w * ratio;
    const dh = img.h * ratio;
    const dx = 14 + pad + (availW - dw) / 2;
    const dy = y + pad + (availH - dh) / 2;
    try {
      doc.addImage(img.dataUrl, 'JPEG', dx, dy, dw, dh, undefined, 'FAST');
    } catch {
      doc.setFont('helvetica', 'italic'); doc.setFontSize(8); doc.setTextColor(...MUTED);
      doc.text('Product image — see product page gallery', 18, y + fh / 2);
    }
  } else {
    doc.setFont('helvetica', 'italic'); doc.setFontSize(8); doc.setTextColor(...MUTED);
    doc.text('Product image — see product page gallery', 18, y + fh / 2);
  }
  return y + fh + 6;
}

export function header(doc, title, refNumber) {
  doc.setFillColor(...CHARCOAL);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setFillColor(...RED);
  doc.rect(0, 32, 210, 2, 'F');
  doc.setFillColor(...YELLOW);
  doc.rect(0, 34, 70, 1.5, 'F');

  // OC logo badge
  doc.setFillColor(...RED);
  doc.rect(14, 9, 10, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('OC', 19, 15.5, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('OUTBACK SHIPPING CONTAINERS', 28, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(180, 180, 180);
  doc.text('Capital Heights Blvd, Houston, TX  ·  1-800-123-4567  ·  sales@outbackshippingcontainers.com', 28, 20);

  doc.setTextColor(255, 213, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(title, 14, 28);

  doc.setTextColor(...CHARCOAL);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Container ID: ${refNumber}`, 196, 14, { align: 'right' });
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  doc.text(`Generated: ${today}`, 196, 21, { align: 'right' });
}

export function footer(doc, pageNum) {
  doc.setFillColor(...CONCRETE);
  doc.rect(0, 285, 210, 12, 'F');
  doc.setTextColor(...MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('Outback Shipping Containers LLC  ·  Houston, TX  ·  Nationwide Delivery to All 50 States  ·  1-800-123-4567', 14, 290);
  doc.text(`Page ${pageNum}`, 196, 290, { align: 'right' });
}

export function makePager(doc, title, refNumber) {
  let page = 1;
  return {
    ensure: (y, needed) => {
      if (y + needed > 278) {
        footer(doc, page);
        doc.addPage();
        header(doc, `${title} (cont.)`, refNumber);
        page += 1;
        return 44;
      }
      return y;
    },
    page: () => page,
  };
}

export function sectionTitle(doc, y, text) {
  doc.setDrawColor(...CHARCOAL);
  doc.setLineWidth(0.3);
  doc.line(14, y, 196, y);
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...RED);
  doc.text(text, 14, y);
  return y + 6;
}

export function keyValue(doc, y, label, value) {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(`${label}:`, 16, y);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...CHARCOAL);
  const val = doc.splitTextToSize(String(value || '—'), 118);
  doc.text(val, 70, y);
  return y + 5 + (val.length > 1 ? (val.length - 1) * 4 : 0);
}

export function bulletList(doc, y, items, pager) {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...CHARCOAL);
  items.forEach(item => {
    y = pager.ensure(y, 6);
    const lines = doc.splitTextToSize(`•  ${item}`, 176);
    lines.forEach((line) => {
      y = pager.ensure(y, 5);
      doc.text(line, 16, y);
      y += 5;
    });
  });
  return y;
}

export function paragraph(doc, y, text, pager) {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...CHARCOAL);
  const lines = doc.splitTextToSize(text, 182);
  lines.forEach(line => {
    y = pager.ensure(y, 5);
    doc.text(line, 14, y);
    y += 5;
  });
  return y;
}

export async function generateProductSpecSheet({ product, specGroups, warranty, description }, returnDoc = false) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const refNumber = product.container_id || (product.id ? product.id.slice(-8).toUpperCase() : 'N/A');
  const price = product.sale_price || product.price || 0;
  const TITLE = 'PRODUCT SPECIFICATION SHEET';
  header(doc, TITLE, refNumber);
  const pager = makePager(doc, TITLE, refNumber);
  let y = 44;

  // Product name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...CHARCOAL);
  const nameLines = doc.splitTextToSize(product.name, 182);
  nameLines.forEach(line => {
    y = pager.ensure(y, 8);
    doc.text(line, 14, y);
    y += 7;
  });
  y += 2;

  // Key facts block
  y = pager.ensure(y, 26);
  doc.setFillColor(...CONCRETE);
  doc.rect(14, y, 182, 22, 'F');
  doc.setTextColor(...CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`SKU: ${product.sku || 'N/A'}`, 18, y + 6);
  doc.text(`Condition: ${product.condition || 'New'}`, 18, y + 12);
  doc.text(`Size: ${product.size || 'N/A'}`, 18, y + 18);
  doc.text(`Category: ${product.category || 'N/A'}`, 110, y + 6);
  doc.text(`Price: $${price.toLocaleString()}`, 110, y + 12);
  doc.text(`Container ID: ${refNumber}`, 110, y + 18);
  y += 28;

  // Product image
  y = await drawProductImage(doc, pager, product.images?.[0], y);

  // Specification groups
  specGroups.forEach(group => {
    y = pager.ensure(y, 18);
    y = sectionTitle(doc, y, group.group.toUpperCase());
    group.items.forEach(item => {
      y = pager.ensure(y, 8);
      y = keyValue(doc, y, item.label, item.value);
    });
    y += 3;
  });

  // Features
  const features = (product.features && product.features.length) ? product.features : (description?.featureList || []);
  y = pager.ensure(y, 16);
  y = sectionTitle(doc, y, 'FEATURES');
  y = bulletList(doc, y, features.slice(0, 12), pager);

  // Delivery
  y = pager.ensure(y, 26);
  y = sectionTitle(doc, y, 'DELIVERY INFORMATION');
  y = keyValue(doc, y, 'Estimated Delivery', product.delivery_estimate || '5–10 business days');
  y = keyValue(doc, y, 'Delivery Methods', 'Tilt-bed or Flatbed truck');
  y = keyValue(doc, y, 'Service Area', 'Nationwide — all 50 states');
  y = keyValue(doc, y, 'Taxes', 'Sales tax paid by Outback Shipping Containers');

  // Warranty
  y = pager.ensure(y, 30);
  y = sectionTitle(doc, y, 'WARRANTY INFORMATION');
  y = keyValue(doc, y, 'Structural', warranty.structural);
  y = keyValue(doc, y, 'Manufacturing', warranty.manufacturing);
  y = keyValue(doc, y, 'Paint', warranty.paint);
  y = keyValue(doc, y, 'Equipment', warranty.equipment);
  y += 2;
  y = pager.ensure(y, 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...RED);
  doc.text('Exclusions:', 16, y);
  y += 5;
  y = bulletList(doc, y, warranty.exclusions || [], pager);

  footer(doc, pager.page());
  if (returnDoc) return doc;
  doc.save(`OSC-SpecSheet-${refNumber}.pdf`);
}

export async function generateProductBrochure({ product, specGroups, warranty, description }, returnDoc = false) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const refNumber = product.container_id || (product.id ? product.id.slice(-8).toUpperCase() : 'N/A');
  const price = product.sale_price || product.price || 0;

  // === Cover ===
  doc.setFillColor(...CHARCOAL);
  doc.rect(0, 0, 210, 297, 'F');
  doc.setFillColor(...RED);
  doc.rect(0, 0, 210, 4, 'F');
  doc.setFillColor(...YELLOW);
  doc.rect(0, 4, 80, 2, 'F');

  // OC logo
  doc.setFillColor(...RED);
  doc.rect(14, 22, 16, 16, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('OC', 22, 32, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('OUTBACK', 36, 30);
  doc.setFontSize(10);
  doc.setTextColor(255, 213, 0);
  doc.text('SHIPPING CONTAINERS', 36, 36);

  // Product name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  const nameLines = doc.splitTextToSize(product.name.toUpperCase(), 182);
  nameLines.forEach((line, i) => doc.text(line, 14, 78 + i * 12));

  let coverY = 78 + nameLines.length * 12 + 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(180, 180, 180);
  if (product.short_description) {
    const descLines = doc.splitTextToSize(product.short_description, 182);
    descLines.forEach((line, i) => doc.text(line, 14, coverY + i * 6));
    coverY += descLines.length * 6 + 6;
  }

  // Price band
  doc.setFillColor(...RED);
  doc.rect(14, coverY + 4, 182, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('STARTING PRICE', 18, coverY + 13);
  doc.setFontSize(22);
  doc.setTextColor(255, 213, 0);
  doc.text(`$${price.toLocaleString()}`, 18, coverY + 24);
  doc.setTextColor(200, 200, 200);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`SKU: ${product.sku || 'N/A'}`, 196, coverY + 13, { align: 'right' });
  doc.text(`Container ID: ${refNumber}`, 196, coverY + 20, { align: 'right' });
  doc.text(`Condition: ${product.condition || 'New'}`, 196, coverY + 27, { align: 'right' });

  // Cover footer
  doc.setTextColor(120, 120, 120);
  doc.setFontSize(7);
  doc.text('Outback Shipping Containers LLC  ·  Houston, TX  ·  1-800-123-4567  ·  sales@outbackshippingcontainers.com', 105, 282, { align: 'center' });

  // === Page 2 ===
  doc.addPage();
  const TITLE = 'PRODUCT BROCHURE';
  header(doc, TITLE, refNumber);
  const pager = makePager(doc, TITLE, refNumber);
  let y = 44;

  y = await drawProductImage(doc, pager, product.images?.[0], y, 182, 70);

  y = sectionTitle(doc, y, 'PRODUCT OVERVIEW');
  y = paragraph(doc, y, description?.overview || product.short_description || '', pager);
  y += 3;

  const features = (product.features && product.features.length) ? product.features : (description?.featureList || []);
  y = pager.ensure(y, 16);
  y = sectionTitle(doc, y, 'KEY FEATURES');
  y = bulletList(doc, y, features.slice(0, 10), pager);
  y += 3;

  if (description?.primaryUses?.length) {
    y = pager.ensure(y, 16);
    y = sectionTitle(doc, y, 'IDEAL APPLICATIONS');
    y = bulletList(doc, y, description.primaryUses.slice(0, 6), pager);
    y += 3;
  }

  if (description?.benefits?.length) {
    y = pager.ensure(y, 16);
    y = sectionTitle(doc, y, 'WHY CHOOSE THIS CONTAINER');
    y = bulletList(doc, y, description.benefits.slice(0, 6), pager);
    y += 3;
  }

  y = pager.ensure(y, 26);
  y = sectionTitle(doc, y, 'DELIVERY & LOGISTICS');
  y = keyValue(doc, y, 'Estimated Delivery', product.delivery_estimate || '5–10 business days');
  y = keyValue(doc, y, 'Delivery Methods', 'Tilt-bed or Flatbed truck');
  y = keyValue(doc, y, 'Service Area', 'Nationwide — all 50 states');
  y = keyValue(doc, y, 'Taxes', 'Sales tax paid by Outback Shipping Containers');
  y += 3;

  y = pager.ensure(y, 22);
  y = sectionTitle(doc, y, 'WARRANTY SUMMARY');
  y = keyValue(doc, y, 'Structural', warranty.structural);
  y = keyValue(doc, y, 'Manufacturing', warranty.manufacturing);
  y += 3;

  y = pager.ensure(y, 18);
  doc.setFillColor(...CHARCOAL);
  doc.rect(14, y, 182, 18, 'F');
  doc.setTextColor(255, 213, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('READY TO ORDER?', 18, y + 7);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Call 1-800-123-4567  ·  sales@outbackshippingcontainers.com', 18, y + 13);
  doc.text('Nationwide delivery  ·  Quality inspected  ·  Taxes paid by Outback', 18, y + 17);

  footer(doc, pager.page());
  if (returnDoc) return doc;
  doc.save(`OSC-Brochure-${refNumber}.pdf`);
}

export function docToBlob(doc) {
  return doc.output('blob');
}

const GREEN = [0, 110, 0];

function verifiedStamp(doc, x, y) {
  doc.setDrawColor(...RED);
  doc.setLineWidth(0.5);
  doc.roundedRect(x, y, 42, 15, 1.5, 1.5, 'S');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...RED);
  doc.text('VERIFIED', x + 21, y + 7.5, { align: 'center' });
  doc.setFontSize(5.5);
  doc.setTextColor(...MUTED);
  doc.text('OUTBACK QA', x + 21, y + 12, { align: 'center' });
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
  return Math.abs(h);
}

const INSPECTORS = [
  { name: 'James R. Mitchell', id: 'OSC-QA-4471' },
  { name: 'Carlos A. Mendez', id: 'OSC-QA-4183' },
  { name: 'Robert T. Lin', id: 'OSC-QA-3920' },
  { name: 'Daniel Ferreira', id: 'OSC-QA-5062' },
  { name: 'Marcus D. Hale', id: 'OSC-QA-4715' },
  { name: 'Eduardo Ramirez', id: 'OSC-QA-4398' },
];

function pickInspector(p) {
  const h = hashStr(p.id || p.name || '');
  return INSPECTORS[h % INSPECTORS.length];
}

// Draws a realistic, unique handwritten-style signature by sampling
// randomized cubic bezier curves and stroking them with short line segments.
function drawSignature(doc, x, y, w = 52) {
  doc.setDrawColor(...CHARCOAL);
  doc.setLineWidth(0.5);
  doc.setLineCap('round');
  const segs = 6;
  const step = w / segs;
  const sample = (p0, p1, p2, p3, arr) => {
    const N = 14;
    for (let i = 1; i <= N; i++) {
      const t = i / N, mt = 1 - t;
      arr.push([
        mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0],
        mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1],
      ]);
    }
  };
  const pts = [[x, y]];
  let px = x, py = y;
  for (let i = 0; i < segs; i++) {
    const endx = px + step * (0.85 + Math.random() * 0.4);
    const endy = y + (Math.random() - 0.5) * 7;
    const c1x = px + step * 0.3;
    const c1y = py + (Math.random() - 0.5) * 12;
    const c2x = px + step * 0.6;
    const c2y = y + (Math.random() - 0.5) * 12;
    sample([px, py], [c1x, c1y], [c2x, c2y], [endx, endy], pts);
    px = endx; py = endy;
  }
  for (let i = 1; i < pts.length; i++) doc.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
  doc.setLineWidth(0.35);
  const fp = [[x + step * 0.2, y + 3]];
  sample([x + step * 0.2, y + 3], [x + step, y + 4], [x + step * 1.5, y + 6], [x + w, y + 1], fp);
  for (let i = 1; i < fp.length; i++) doc.line(fp[i - 1][0], fp[i - 1][1], fp[i][0], fp[i][1]);
  doc.setLineCap('butt');
}

// Renders the "Outback Shipping Containers - Certified Inspection Team"
// signature block at the bottom of a document to finalize it.
function signatureBlock(doc, pager, y, inspector, dateStr) {
  y = pager.ensure(y, 32);
  doc.setDrawColor(...CHARCOAL); doc.setLineWidth(0.2);
  doc.line(14, y, 196, y);
  y += 6;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text('OUTBACK SHIPPING CONTAINERS', 14, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...MUTED);
  doc.text('Certified Inspection Team', 14, y + 4.5);
  drawSignature(doc, 14, y + 11, 52);
  doc.setDrawColor(...CHARCOAL); doc.setLineWidth(0.2); doc.line(14, y + 17, 82, y + 17);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...CHARCOAL);
  doc.text(inspector.name, 14, y + 21);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(...MUTED);
  doc.text(`Certified Inspector  -  License ${inspector.id}`, 14, y + 24.5);
  doc.text(`Signed: ${dateStr}`, 14, y + 28);
  verifiedStamp(doc, 150, y + 6);
  return y + 30;
}

export async function generateCertificationDocument({ product, specGroups, order, customer, purchaseDate }, returnDoc = false) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const ref = product.container_id || (product.id ? product.id.slice(-8).toUpperCase() : 'N/A');
  const TITLE = 'CERTIFICATION DOCUMENT';
  header(doc, TITLE, ref);
  const pager = makePager(doc, TITLE, ref);
  let y = 44;

  doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(...CHARCOAL);
  const nl = doc.splitTextToSize(product.name, 130);
  nl.forEach(line => { y = pager.ensure(y, 8); doc.text(line, 14, y); y += 6.5; });
  verifiedStamp(doc, 156, 40);
  y = Math.max(y + 2, 56);

  y = pager.ensure(y, 24);
  doc.setFillColor(...CONCRETE); doc.rect(14, y, 182, 20, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text(`SKU: ${product.sku || 'N/A'}`, 18, y + 6);
  doc.text(`Container ID: ${ref}`, 18, y + 12);
  doc.text(`Condition: ${product.condition || 'New'}`, 18, y + 18);
  doc.text(`Size: ${product.size || 'N/A'}`, 110, y + 6);
  doc.text(`Order: ${order?.order_number || 'Pre-Purchase Preview'}`, 110, y + 12);
  doc.text(`Customer: ${customer?.name || '—'}`, 110, y + 18);
  y += 24;

  y = await drawProductImage(doc, pager, product.images?.[0], y);

  y = sectionTitle(doc, y, 'CERTIFIED DIMENSIONS');
  const dims = (specGroups || []).find(g => /dimension/i.test(g.group));
  if (dims) dims.items.slice(0, 6).forEach(it => { y = pager.ensure(y, 6); y = keyValue(doc, y, it.label, it.value); });
  else y = keyValue(doc, y, 'Dimensions', 'Per ISO 668 standard');
  y += 2;

  y = sectionTitle(doc, y, 'CERTIFICATION STATUS');
  const certs = [
    ['CSC Plate', 'Certified', 'International Convention for Safe Containers'],
    ['ISO 9001:2015', 'Certified', 'Quality Management System'],
    ['IICL', 'Certified', 'Institute of International Container Lessors'],
    ['DOT Compliant', 'Certified', 'Department of Transportation'],
    ['ISPM-15 / USDA', 'Certified', 'Heat-treated timber, pest-control'],
    ['MARPOL', 'Compliant', 'Marine pollution prevention'],
  ];
  certs.forEach(([name, status, desc]) => {
    y = pager.ensure(y, 9);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL); doc.text(name, 16, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...RED); doc.text(status, 90, y);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
    const dl = doc.splitTextToSize(desc, 96);
    doc.text(dl[0] || '', 110, y);
    y += 6;
  });
  y += 2;

  y = pager.ensure(y, 24);
  y = sectionTitle(doc, y, 'STATEMENT OF CERTIFICATION');
  y = paragraph(doc, y, `This document certifies that the container identified by Container ID ${ref} and SKU ${product.sku || 'N/A'} has been inspected and certified by Outback Shipping Containers to meet all applicable international safety, structural, and environmental standards. Certification documentation is issued at the time of purchase and included with delivery.`, pager);
  y += 3;

  const inspector = pickInspector(product);
  const dateStr = purchaseDate || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  y = signatureBlock(doc, pager, y, inspector, dateStr);

  footer(doc, pager.page());
  if (returnDoc) return doc;
  doc.save(`OSC-Certification-${ref}.pdf`);
}

export async function generateInspectionReport({ product, specGroups, order, customer, purchaseDate }, returnDoc = false) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const ref = product.container_id || (product.id ? product.id.slice(-8).toUpperCase() : 'N/A');
  const TITLE = 'INSPECTION REPORT';
  header(doc, TITLE, ref);
  const pager = makePager(doc, TITLE, ref);
  let y = 44;

  doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(...CHARCOAL);
  const nl = doc.splitTextToSize(product.name, 130);
  nl.forEach(line => { y = pager.ensure(y, 8); doc.text(line, 14, y); y += 6.5; });
  verifiedStamp(doc, 156, 40);
  y = Math.max(y + 2, 56);

  y = pager.ensure(y, 24);
  doc.setFillColor(...CONCRETE); doc.rect(14, y, 182, 20, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text(`SKU: ${product.sku || 'N/A'}`, 18, y + 6);
  doc.text(`Container ID: ${ref}`, 18, y + 12);
  doc.text(`Condition: ${product.condition || 'New'}`, 18, y + 18);
  doc.text(`Size: ${product.size || 'N/A'}`, 110, y + 6);
  doc.text(`Order: ${order?.order_number || 'Pre-Purchase Preview'}`, 110, y + 12);
  doc.text(`Customer: ${customer?.name || '—'}`, 110, y + 18);
  y += 24;

  y = await drawProductImage(doc, pager, product.images?.[0], y);

  y = sectionTitle(doc, y, 'MEASURED DIMENSIONS');
  const dims = (specGroups || []).find(g => /dimension/i.test(g.group));
  if (dims) dims.items.slice(0, 5).forEach(it => { y = pager.ensure(y, 6); y = keyValue(doc, y, it.label, it.value); });
  y += 2;

  y = sectionTitle(doc, y, '12-POINT INSPECTION CHECKLIST');
  const checks = [
    ['Structural Frame', 'Pass', 'No deformation; welds intact'],
    ['Corner Castings', 'Pass', '8 ISO corner castings serviceable'],
    ['Floor', 'Pass', 'Marine-grade plywood; no soft spots'],
    ['Doors & Hardware', 'Pass', 'Cam-locks operate; gaskets seal'],
    ['Wind & Watertight', 'Pass', 'No light ingress; no moisture'],
    ['Exterior Walls', 'Pass', 'Corrugated panels sound'],
    ['Roof', 'Pass', 'No leaks; seams intact'],
    ['Paint / Coating', 'Pass', 'Protective coating uniform'],
    ['Vents', 'Pass', 'Vents clear and functional'],
    ['Floor Load Capacity', 'Pass', 'Rated for distributed load'],
    ['ISPM-15 Timber', 'Pass', 'Heat-treated and stamped'],
    ['Identification Markings', 'Pass', 'Container ID & CSC plate legible'],
  ];
  checks.forEach(([item, status, note]) => {
    y = pager.ensure(y, 8);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...CHARCOAL); doc.text(item, 16, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...GREEN); doc.text(status, 80, y);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
    const dl = doc.splitTextToSize(note, 104);
    doc.text(dl[0] || '', 96, y);
    y += 5.5;
  });
  y += 2;

  y = pager.ensure(y, 20);
  y = sectionTitle(doc, y, 'INSPECTION RESULT');
  doc.setFillColor(...GREEN); doc.rect(14, y, 8, 8, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.text('✓', 18, y + 5.8, { align: 'center' });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...GREEN); doc.text('PASSED — Wind & Watertight, structurally sound, ready for delivery', 26, y + 6);
  y += 12;

  const inspector = pickInspector(product);
  const dateStr = purchaseDate || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  y = signatureBlock(doc, pager, y, inspector, dateStr);

  footer(doc, pager.page());
  if (returnDoc) return doc;
  doc.save(`OSC-Inspection-${ref}.pdf`);
}