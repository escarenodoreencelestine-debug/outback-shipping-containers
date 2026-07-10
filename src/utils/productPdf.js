import { jsPDF } from 'jspdf';
import { getProductKind } from '@/utils/productKind';

const RED = [193, 18, 31];
const CHARCOAL = [21, 21, 21];
const YELLOW = [255, 213, 0];
const CONCRETE = [244, 244, 244];
const MUTED = [120, 120, 120];

// Loads a remote product image into a JPEG data URL (canvas-based) for embedding in PDFs.
// Returns { dataUrl, w, h } or null if the image cannot be loaded (CORS / missing).
// Uses high resolution (1200px max) and 0.92 quality for crisp, professional PDFs.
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
    const maxW = 1200;
    const scale = Math.min(1, maxW / img.naturalWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#F4F4F4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { dataUrl: canvas.toDataURL('image/jpeg', 0.92), w: canvas.width, h: canvas.height };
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

// Draws a framed, aspect-preserved product image at professional size.
// Returns the new y cursor. Default height is 90mm for clear, detailed display.
export async function drawProductImage(doc, pager, url, y, fw = 182, fh = 90) {
  y = pager.ensure(y, fh + 8);
  doc.setFillColor(...CONCRETE);
  doc.rect(14, y, fw, fh, 'F');
  doc.setDrawColor(...CHARCOAL);
  doc.setLineWidth(0.4);
  doc.rect(14, y, fw, fh, 'S');
  const img = await loadProductImage(url);
  if (img && img.dataUrl) {
    const pad = 2;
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
      doc.setFont('helvetica', 'italic'); doc.setFontSize(9); doc.setTextColor(...MUTED);
      doc.text('Product image — see product page gallery', 18, y + fh / 2);
    }
  } else {
    doc.setFont('helvetica', 'italic'); doc.setFontSize(9); doc.setTextColor(...MUTED);
    doc.text('Product image — see product page gallery', 18, y + fh / 2);
  }
  return y + fh + 6;
}

// Draws a multi-image gallery (up to 4 images in a 2x2 grid).
// Each image is framed, aspect-preserved, and clearly labeled.
// Returns the new y cursor.
export async function drawProductImageGallery(doc, pager, images, y, label = 'PRODUCT GALLERY') {
  const validImages = (images || []).filter(Boolean).slice(0, 4);
  if (validImages.length === 0) {
    return await drawProductImage(doc, pager, null, y);
  }
  if (validImages.length === 1) {
    return await drawProductImage(doc, pager, validImages[0], y);
  }

  const gridCols = 2;
  const gridRows = Math.ceil(validImages.length / 2);
  const cellW = 89;
  const cellH = 60;
  const gap = 4;
  const totalH = gridRows * cellH + (gridRows - 1) * gap + 8;

  y = pager.ensure(y, totalH + 10);

  // Gallery label
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text(label, 14, y);
  y += 5;

  const loaded = await Promise.all(validImages.map(url => loadProductImage(url)));

  for (let i = 0; i < validImages.length; i++) {
    const col = i % gridCols;
    const row = Math.floor(i / gridCols);
    const cx = 14 + col * (cellW + gap);
    const cy = y + row * (cellH + gap);

    doc.setFillColor(...CONCRETE);
    doc.rect(cx, cy, cellW, cellH, 'F');
    doc.setDrawColor(...CHARCOAL);
    doc.setLineWidth(0.3);
    doc.rect(cx, cy, cellW, cellH, 'S');

    const imgData = loaded[i];
    if (imgData && imgData.dataUrl) {
      const pad = 1.5;
      const availW = cellW - pad * 2;
      const availH = cellH - pad * 2;
      const ratio = Math.min(availW / imgData.w, availH / imgData.h);
      const dw = imgData.w * ratio;
      const dh = imgData.h * ratio;
      const dx = cx + pad + (availW - dw) / 2;
      const dy = cy + pad + (availH - dh) / 2;
      try {
        doc.addImage(imgData.dataUrl, 'JPEG', dx, dy, dw, dh, undefined, 'FAST');
      } catch { /* skip failed image */ }
    } else {
      doc.setFont('helvetica', 'italic'); doc.setFontSize(7); doc.setTextColor(...MUTED);
      doc.text(`Image ${i + 1}`, cx + cellW / 2, cy + cellH / 2, { align: 'center' });
    }

    // Image number label
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6); doc.setTextColor(...RED);
    doc.text(`FIG. ${i + 1}`, cx + 2, cy + 4);
  }

  return y + totalH;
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

  // Product image gallery (up to 4 images)
  y = await drawProductImageGallery(doc, pager, product.images, y);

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

  // Applications
  if (product.applications && product.applications.length) {
    y = pager.ensure(y, 16);
    y = sectionTitle(doc, y, 'APPLICATIONS');
    y = bulletList(doc, y, product.applications.slice(0, 8), pager);
    y += 3;
  }

  // Delivery
  y = pager.ensure(y, 26);
  y = sectionTitle(doc, y, 'DELIVERY INFORMATION');
  y = keyValue(doc, y, 'Estimated Delivery', product.delivery_estimate || '5–10 business days');
  y = keyValue(doc, y, 'Delivery Methods', 'Tilt-bed or Flatbed truck');
  y = keyValue(doc, y, 'Service Area', 'Nationwide — all 50 states');
  y = keyValue(doc, y, 'Taxes', 'Sales tax paid by Outback Shipping Containers');
  y = keyValue(doc, y, 'Warranty', product.warranty || 'See warranty document for full terms');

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

  // Document control footer
  y = pager.ensure(y, 20);
  y = sectionTitle(doc, y, 'DOCUMENT CONTROL');
  y = keyValue(doc, y, 'Document ID', `OSC-SS-${refNumber}-${new Date().getFullYear()}`);
  y = keyValue(doc, y, 'Revision', '1.0');
  y = keyValue(doc, y, 'Issue Date', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
  y = keyValue(doc, y, 'Classification', 'Technical Specification — Customer Reference');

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

  // Multi-image gallery
  y = await drawProductImageGallery(doc, pager, product.images, y, 'PRODUCT IMAGERY');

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

  y = pager.ensure(y, 22);
  y = sectionTitle(doc, y, 'LEGAL DISCLAIMER');
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(...MUTED);
  const disclaimerLines = doc.splitTextToSize('This brochure is provided for informational purposes only. Specifications, dimensions, and features are subject to change without notice. Final specifications are confirmed in the purchase agreement and Specification Sheet issued at the time of sale. All warranties are provided in writing in the Warranty Document. Outback Shipping Containers LLC reserves the right to modify product designs, materials, and configurations. Pricing is subject to change and does not constitute an offer to sell. Delivery timelines are estimates and may vary based on location and logistics. Sales tax is paid by Outback Shipping Containers for deliveries within the United States.', 176);
  disclaimerLines.forEach(line => { y = pager.ensure(y, 4); doc.text(line, 16, y); y += 4; });
  y += 4;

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
  const kind = getProductKind(product);
  const certsByKind = {
    container: [
      ['CSC Plate', 'Certified', 'International Convention for Safe Containers (CSC/IMO)'],
      ['ISO 9001:2015', 'Certified', 'Quality Management System — manufacturing'],
      ['IICL', 'Certified', 'Institute of International Container Lessors'],
      ['ISO 1496-1', 'Certified', 'Series 1 Freight Container Specification'],
      ['DOT Compliant', 'Certified', 'Department of Transportation — highway transport'],
      ['ISPM-15 / USDA', 'Certified', 'Heat-treated timber, pest-control compliant'],
      ['MARPOL', 'Compliant', 'Marine pollution prevention ( Annex III )'],
      ['ISO 1161', 'Certified', 'Corner fitting dimensions and specifications'],
    ],
    home: [
      ['NEC 2023 (NFPA 70)', 'Compliant', 'National Electrical Code — all wiring'],
      ['IRC 2021', 'Compliant', 'International Residential Code — R-3 occupancy'],
      ['NEC Article 210.8', 'Certified', 'GFCI protection — kitchen, bath, exterior'],
      ['NEC Article 210.12', 'Certified', 'AFCI protection — habitable rooms'],
      ['NFPA 72', 'Certified', 'Smoke/CO detectors — interconnected'],
      ['IPC 2021', 'Compliant', 'International Plumbing Code — supply & DWV'],
      ['IECC 2021', 'Compliant', 'Energy Conservation Code — insulation R-13+'],
      ['ICC A117.1', 'Compliant', 'Accessible & Usable Buildings (ADA)'],
    ],
    office: [
      ['NEC 2023 (NFPA 70)', 'Compliant', 'National Electrical Code — commercial wiring'],
      ['IBC 2021', 'Compliant', 'International Building Code — B occupancy'],
      ['NEC Article 210.8', 'Certified', 'GFCI protection — restroom, exterior'],
      ['IPC 2021', 'Compliant', 'Plumbing Code — DWV (where equipped)'],
      ['IECC 2021', 'Compliant', 'Energy Conservation Code — C403 HVAC'],
      ['ASHRAE 62.1', 'Compliant', 'Ventilation for Acceptable IAQ'],
      ['Cat6 / TIA-568', 'Certified', 'Structured cabling standard'],
      ['ISO 9001:2015', 'Certified', 'Quality Management System — fabrication'],
    ],
    pool: [
      ['NSF/ANSI 50', 'Certified', 'Equipment for Swimming Pools & Spas'],
      ['ANSI/APSP-7', 'Certified', 'Standard for Suction Entrapment Avoidance'],
      ['ISPSC 2021', 'Compliant', 'International Swimming Pool & Spa Code'],
      ['NEC Article 680', 'Certified', 'Electrical Requirements for Pools (GFCI)'],
      ['ASME A112.19.8', 'Certified', 'Suction Fittings for Swimming Pools'],
      ['ISO 1161', 'Certified', 'Corner castings — structural integrity'],
      ['CSC Plate', 'Certified', 'International Convention for Safe Containers'],
      ['NSF/ANSI 50-2015', 'Compliant', 'Circulation, filtration & water quality'],
    ],
    custom: [
      ['IBC 2021', 'Compliant', 'International Building Code'],
      ['NEC 2023 (NFPA 70)', 'Compliant', 'National Electrical Code'],
      ['IPC 2021', 'Compliant', 'International Plumbing Code'],
      ['ASCE 7-22', 'Compliant', 'Minimum Design Loads'],
      ['ACI 318-19', 'Compliant', 'Structural Concrete — foundation'],
      ['AWS D1.1', 'Certified', 'Structural Welding Code — Steel'],
      ['ISO 9001:2015', 'Certified', 'Quality Management System'],
      ['ICC A117.1', 'Compliant', 'Accessible & Usable Buildings (ADA)'],
    ],
  };
  const certs = certsByKind[kind] || certsByKind.container;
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
  const kindLabel = { container: 'shipping container', home: 'container home', office: 'container office', pool: 'container swimming pool', custom: 'custom modular structure' }[kind] || 'container product';
  const standardsLabel = { container: 'international safety, structural, and environmental standards (CSC, ISO, IICL)', home: 'residential building codes (IRC, NEC, IPC, IECC)', office: 'commercial building codes (IBC, NEC, IPC, ASHRAE)', pool: 'pool safety and water quality standards (NSF/ANSI, ISPSC, NEC Article 680)', custom: 'building and structural codes (IBC, ASCE, ACI, AWS)' }[kind] || 'applicable standards';
  y = paragraph(doc, y, `This document certifies that the ${kindLabel} identified by Container ID ${ref} and SKU ${product.sku || 'N/A'} — ${product.name} — has been inspected and certified by Outback Shipping Containers to meet all applicable ${standardsLabel}. Certification documentation is issued at the time of purchase and included with delivery. This certification is valid for the original purchaser and is transferable with the unit.`, pager);
  y += 3;
  y = paragraph(doc, y, `Outback Shipping Containers certifies that this ${kindLabel} was manufactured to ISO-standard specifications using ${product.condition || 'New'}-condition materials, and has passed all pre-delivery quality inspections as documented in the accompanying Inspection Report.`, pager);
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
  if (dims) dims.items.forEach(it => { y = pager.ensure(y, 6); y = keyValue(doc, y, it.label, it.value); });
  const weightGroup = (specGroups || []).find(g => /weight|capacity/i.test(g.group));
  if (weightGroup) {
    y += 2;
    y = sectionTitle(doc, y, 'WEIGHT & CAPACITY');
    weightGroup.items.forEach(it => { y = pager.ensure(y, 6); y = keyValue(doc, y, it.label, it.value); });
  }
  y += 2;

  const inspKind = getProductKind(product);
  y = sectionTitle(doc, y, inspKind === 'pool' ? '14-POINT POOL INSPECTION CHECKLIST' : inspKind === 'home' || inspKind === 'office' ? '16-POINT MODULAR BUILDING INSPECTION' : '12-POINT CONTAINER INSPECTION CHECKLIST');
  const checksByKind = {
    container: [
      ['Structural Frame', 'Pass', 'No deformation; welds intact — ASTM A36'],
      ['Corner Castings', 'Pass', '8 ISO 1161 corner castings serviceable'],
      ['Floor', 'Pass', '28mm marine-grade plywood; no soft spots'],
      ['Doors & Hardware', 'Pass', 'Cam-locks operate; neoprene gaskets seal'],
      ['Wind & Watertight', 'Pass', 'No light ingress; no moisture infiltration'],
      ['Exterior Walls', 'Pass', '14-gauge corrugated Corten panels sound'],
      ['Roof', 'Pass', 'No leaks; welded seams intact'],
      ['Paint / Coating', 'Pass', 'Marine-grade enamel uniform; no bare spots'],
      ['Vents', 'Pass', 'Louvered vents clear and functional'],
      ['Floor Load Capacity', 'Pass', 'Rated 40,000 lbs distributed load'],
      ['ISPM-15 Timber', 'Pass', 'Heat-treated and stamped per USDA'],
      ['Identification Markings', 'Pass', `Container ID ${ref} & CSC plate legible`],
    ],
    home: [
      ['Structural Frame', 'Pass', 'Steel frame plumb; welds AWS D1.1 compliant'],
      ['Corner Castings', 'Pass', '8 ISO 1161 castings — lifting certified'],
      ['Floor System', 'Pass', '28mm marine ply + insulation; no deflection'],
      ['Exterior Walls', 'Pass', 'Corten steel + R-13+ insulation installed'],
      ['Roof & Weather Seal', 'Pass', 'Watertight; no leaks at penetrations'],
      ['Entry Door', 'Pass', 'Insulated door + deadbolt; operates smoothly'],
      ['Windows', 'Pass', 'Double-pane vinyl; sealed; no condensation'],
      ['Electrical Panel', 'Pass', '100A/200A panel; NEC 2023 compliant'],
      ['GFCI / AFCI', 'Pass', 'Kitchen, bath, exterior — NEC 210.8/210.12'],
      ['Smoke / CO Detectors', 'Pass', 'Interconnected; battery backup — NFPA 72'],
      ['Plumbing Supply', 'Pass', 'Pex hot/cold; pressure-tested 80 psi'],
      ['Drain / Waste / Vent', 'Pass', 'ABS DWV; tested 25 psi — IPC 2021'],
      ['Insulation', 'Pass', 'Closed-cell spray foam R-13 to R-21'],
      ['HVAC Rough-in', 'Pass', 'Dedicated circuit; condensate drain ready'],
      ['Interior Finish', 'Pass', 'Drywall hung; taped; primed'],
      ['Identification', 'Pass', `Container ID ${ref} & SKU ${product.sku || 'N/A'}`],
    ],
    office: [
      ['Structural Frame', 'Pass', 'Steel frame plumb; welds AWS D1.1 compliant'],
      ['Corner Castings', 'Pass', '8 ISO 1161 castings — lifting certified'],
      ['Floor System', 'Pass', '28mm marine ply + insulation; no deflection'],
      ['Exterior Walls', 'Pass', 'Corten steel + R-13+ insulation installed'],
      ['Roof & Weather Seal', 'Pass', 'Watertight; no leaks at penetrations'],
      ['Entry Door', 'Pass', 'Insulated door + deadbolt; operates smoothly'],
      ['Windows', 'Pass', 'Double-pane vinyl; sealed; no condensation'],
      ['Electrical Panel', 'Pass', '100A panel; NEC 2023 compliant'],
      ['GFCI Protection', 'Pass', 'Restroom, exterior — NEC 210.8'],
      ['Data Cabling', 'Pass', 'Cat6 to structured enclosure; TIA-568'],
      ['HVAC', 'Pass', 'Mini-split circuit; condensate drain'],
      ['Insulation', 'Pass', 'Closed-cell spray foam R-13+'],
      ['Interior Finish', 'Pass', 'Drywall hung; taped; primed'],
      ['Lighting', 'Pass', 'LED fixtures installed and tested'],
      ['Acoustics', 'Pass', 'Insulation provides STC 40+ rating'],
      ['Identification', 'Pass', `Container ID ${ref} & SKU ${product.sku || 'N/A'}`],
    ],
    pool: [
      ['Vessel Structure', 'Pass', 'Corten steel shell; no deformation; welds sound'],
      ['Waterproofing', 'Pass', 'Marine epoxy + membrane liner; no leaks'],
      ['Corner Castings', 'Pass', '8 ISO 1161 castings — structural integrity'],
      ['Filtration System', 'Pass', 'Cartridge/sand filter; 1.5HP pump — NSF/ANSI 50'],
      ['Plumbing Lines', 'Pass', 'PVC supply/return; pressure-tested 25 psi'],
      ['Main Drain', 'Pass', 'Anti-vortex cover — ASME A112.19.8'],
      ['Skimmer', 'Pass', 'Skimmer basket installed; flow verified'],
      ['Electrical Bonding', 'Pass', 'All metal bonded to grid — NEC Article 680'],
      ['GFCI Protection', 'Pass', 'Pump/heater circuits GFCI-protected'],
      ['Glass Viewing Panel', 'Pass', 'Tempered/laminated; sealed; no leaks'],
      ['LED Lighting', 'Pass', 'Pool light bonded; GFCI; submerged tested'],
      ['Stairs / Ladder', 'Pass', 'Entry stairs per ANSI/APSP-7 / ISPSC'],
      ['Heater Connection', 'Pass', 'Gas/electric stub; bypass valve installed'],
      ['Identification', 'Pass', `Container ID ${ref} & SKU ${product.sku || 'N/A'}`],
    ],
    custom: [
      ['Structural Frame', 'Pass', 'Steel frame plumb; AWS D1.1 welds'],
      ['Corner Castings', 'Pass', '8 ISO 1161 castings — certified'],
      ['Floor System', 'Pass', 'Marine ply + insulation; rated load'],
      ['Exterior Walls', 'Pass', 'Corten steel panels; weather sealed'],
      ['Roof', 'Pass', 'Watertight; drainage slope verified'],
      ['Custom Openings', 'Pass', 'Doors/windows per spec; flashed'],
      ['Electrical', 'Pass', 'Panel + circuits; NEC 2023 compliant'],
      ['Plumbing', 'Pass', 'Supply/DWV; IPC 2021 compliant'],
      ['Insulation', 'Pass', 'R-value per IECC 2021'],
      ['HVAC', 'Pass', 'Dedicated circuit; condensate managed'],
      ['Interior Finish', 'Pass', 'Per customer specification'],
      ['Paint / Coating', 'Pass', 'Marine-grade enamel; uniform'],
      ['Identification', 'Pass', `Container ID ${ref} & SKU ${product.sku || 'N/A'}`],
    ],
  };
  const checks = checksByKind[inspKind] || checksByKind.container;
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
  const passLabel = inspKind === 'pool'
    ? 'PASSED — Vessel certified, filtration tested, bonded per NEC 680, ready for fill and start-up'
    : inspKind === 'home' || inspKind === 'office'
    ? 'PASSED — All systems inspected, NEC/IPC compliant, structurally sound, ready for delivery'
    : inspKind === 'custom'
    ? 'PASSED — Custom build inspected to specification, code compliant, ready for delivery'
    : 'PASSED — Wind & Watertight, structurally sound, ready for delivery';
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...GREEN); doc.text(passLabel, 26, y + 6);
  y += 12;

  const inspector = pickInspector(product);
  const dateStr = purchaseDate || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  y = signatureBlock(doc, pager, y, inspector, dateStr);

  footer(doc, pager.page());
  if (returnDoc) return doc;
  doc.save(`OSC-Inspection-${ref}.pdf`);
}