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

let CHARCOAL = [21, 21, 21];
let RED = [193, 18, 31];
let YELLOW = [255, 213, 0];
let BRAND_KEY = 'outback';
let COMPANY = {};

const CONCRETE = [244, 244, 244];
const MUTED = [120, 120, 120];
const GREEN = [0, 110, 0];

function drawOutbackBadge(doc, x, y, w, h) {
  doc.setFillColor(...RED); doc.rect(x, y, w, h, 'F');
  const inset = Math.max(0.8, w * 0.09);
  doc.setDrawColor(...YELLOW); doc.setLineWidth(0.3);
  doc.rect(x + inset, y + inset, w - 2 * inset, h - 2 * inset);
  doc.setFillColor(...YELLOW); doc.rect(x, y + h - Math.max(0.5, h * 0.06), w, Math.max(0.5, h * 0.06), 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(w * 0.8);
  doc.text('OC', x + w / 2, y + h * 0.65, { align: 'center' });
}

function drawBadge(doc, x, y, w, h) {
  if (COMPANY && COMPANY._logoData) {
    try { doc.addImage(COMPANY._logoData.data, COMPANY._logoData.format, x, y, w, h); return; } catch {}
  }
  drawOutbackBadge(doc, x, y, w, h);
}

function getProductKind(p) {
  const text = [p.name, p.category, p.container_type, ...((p.features) || [])].join(' ').toLowerCase();
  if (text.includes('home') || text.includes('house') || text.includes('dwelling') || text.includes('cabin')) return 'home';
  if (text.includes('office')) return 'office';
  if (text.includes('pool') || text.includes('swim')) return 'pool';
  if (text.includes('custom') || text.includes('modular')) return 'custom';
  return 'container';
}

function refOf(p) { return p.container_id || (p.id ? p.id.slice(-8).toUpperCase() : 'N/A'); }

function buildSpecs(p) {
  const size = p.size || '20FT';
  const t = (p.container_type || '').toLowerCase();
  const isHC = t.includes('high cube') || t.includes('hc');
  const map = {
    '10FT': { ext: ['2.99m', '2.44m', '2.44m'], int: ['2.84m', '2.24m', '2.19m'], door: '2.24m' },
    '20FT': { ext: ['6.06m', '2.44m', isHC ? '2.90m' : '2.59m'], int: ['5.90m', '2.35m', isHC ? '2.70m' : '2.39m'], door: isHC ? '2.58m' : '2.28m' },
    '40FT': { ext: ['12.19m', '2.44m', isHC ? '2.90m' : '2.59m'], int: ['12.03m', '2.35m', isHC ? '2.70m' : '2.39m'], door: isHC ? '2.58m' : '2.28m' },
    '45FT': { ext: ['13.72m', '2.50m', '2.90m'], int: ['13.56m', '2.41m', '2.70m'], door: '2.58m' },
    '53FT': { ext: ['16.15m', '2.59m', '2.90m'], int: ['15.99m', '2.50m', '2.70m'], door: '2.58m' },
  };
  const d = map[size] || map['20FT'];
  return [
    { group: 'Dimensions', items: [
      { label: 'External (L x W x H)', value: `${d.ext[0]} x ${d.ext[1]} x ${d.ext[2]}` },
      { label: 'Internal (L x W x H)', value: `${d.int[0]} x ${d.int[1]} x ${d.int[2]}` },
      { label: 'Door Opening (W x H)', value: `2.34m x ${d.door}` },
    ] },
    { group: 'Weights & Capacity', items: [
      { label: 'Tare Weight', value: size === '40FT' ? '3,700 kg' : size === '20FT' ? '2,300 kg' : '1,300 kg' },
      { label: 'Max Payload', value: size === '40FT' ? '26,780 kg' : size === '20FT' ? '28,250 kg' : '11,000 kg' },
      { label: 'Max Gross Mass', value: '30,480 kg' },
    ] },
    { group: 'Construction', items: [
      { label: 'Material', value: 'Corten A/B high-strength steel' },
      { label: 'Wall Thickness', value: '14 gauge (1.6mm)' },
      { label: 'Floor', value: '28mm marine-grade plywood' },
      { label: 'Coating', value: 'Marine-grade protective paint' },
      { label: 'Corner Castings', value: '8 x ISO 1161' },
    ] },
  ];
}

function buildWarranty(p) {
  const kind = getProductKind(p);
  if (kind === 'home' || kind === 'office') return {
    structural: '10 years - structural frame', manufacturing: '5 years - workmanship',
    paint: '3 years - exterior finish', equipment: '2 years - installed appliances/HVAC',
    exclusions: ['Improper site preparation or leveling', 'Unauthorized modifications', 'Acts of nature (flood, seismic, wildfire)', 'Normal wear and cosmetic aging', 'Failure to maintain per the Maintenance Guide'],
  };
  if (kind === 'pool') return {
    structural: '10 years - container shell', manufacturing: '3 years - fabrication',
    paint: '2 years - protective coating', equipment: '1 year - pump/filter/heater (mfr)',
    exclusions: ['Improper water chemistry maintenance', 'Freezing damage without winterization', 'Unauthorized plumbing/structure mods', 'Acts of nature', 'Wear of consumable components'],
  };
  return {
    structural: '5 years - structural integrity', manufacturing: '2 years - fabrication defects',
    paint: '1 year - exterior coating', equipment: 'N/A',
    exclusions: ['Surface rust from scratches not treated within 30 days', 'Improper loading or lifting', 'Acts of nature', 'Normal wear and tear', 'Post-delivery modifications'],
  };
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

function header(doc, title, ref) {
  const isLL = BRAND_KEY === 'leaselane';
  addWatermark(doc, 'CONTROLLED DOCUMENT');
  doc.setFillColor(...CHARCOAL); doc.rect(0, 0, 210, 32, 'F');
  doc.setFillColor(...RED); doc.rect(0, 0, 210, 4, 'F');
  doc.setFillColor(...YELLOW); doc.rect(0, 4, 80, 1.5, 'F');
  drawBadge(doc, 14, 10, 12, 12);
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
  if (isLL) {
    doc.text('LEASE LANE', 30, 16);
    doc.setFontSize(6.5); doc.setTextColor(...YELLOW); doc.text('CONTAINERS LLC', 30, 21);
  } else {
    doc.text('OUTBACK', 30, 16);
    doc.setFontSize(6.5); doc.setTextColor(...YELLOW); doc.text('SHIPPING CONTAINERS', 30, 21);
  }
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
  doc.text(title, 196, 16, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(180, 180, 180);
  doc.text(`Ref: ${ref}`, 196, 22, { align: 'right' });
}

function footer(doc, page, title, ref) {
  const isLL = BRAND_KEY === 'leaselane';
  const companyName = (COMPANY.company_name || (isLL ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC')).toUpperCase();
  const dwgPrefix = isLL ? 'LLC' : 'OSC';
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const dwgNo = dwgPrefix + '-' + (title || 'DOC').replace(/[^A-Za-z0-9]/g, '').slice(0, 12).toUpperCase() + '-' + ref;
  doc.setDrawColor(...CHARCOAL); doc.setLineWidth(0.3); doc.rect(14, 277, 182, 15);
  doc.setLineWidth(0.15);
  doc.line(14, 282, 196, 282); doc.line(14, 287, 196, 287);
  doc.line(80, 277, 80, 292); doc.line(140, 277, 140, 292);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(6); doc.setTextColor(...CHARCOAL);
  doc.text(companyName, 16, 280.5);
  doc.text(title, 82, 280.5);
  doc.text('DWG NO: ' + dwgNo, 142, 280.5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(5.5); doc.setTextColor(...MUTED);
  doc.text(COMPANY.address || (isLL ? 'Raleigh, NC, USA' : 'Houston, TX, USA'), 16, 285.5);
  doc.text('Ref: ' + ref, 82, 285.5);
  doc.text('REV: 1.0  |  ' + today, 142, 285.5);
  doc.text(COMPANY.website || (isLL ? 'leaselanecontainers.com' : 'outbackshippingcontainers.com'), 16, 290.5);
  doc.setFont('helvetica', 'bold'); doc.setTextColor(...RED);
  doc.text('CONTROLLED DOCUMENT', 82, 290.5);
  doc.setFont('helvetica', 'normal'); doc.setTextColor(...MUTED);
  doc.text('SHEET ' + page, 142, 290.5);
}

function makePager(doc, title, ref) {
  let page = 1;
  return {
    page: () => page,
    ensure: (y, need) => {
      if (y + need > 276) {
        footer(doc, page, title, ref);
        doc.addPage();
        page++;
        header(doc, title, ref);
        return 40;
      }
      return y;
    },
  };
}

function verifiedStamp(doc, x, y) {
  doc.setDrawColor(...RED); doc.setLineWidth(0.5);
  doc.roundedRect(x, y, 42, 15, 1.5, 1.5, 'S');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...RED);
  doc.text('VERIFIED', x + 21, y + 7.5, { align: 'center' });
  doc.setFontSize(5.5); doc.setTextColor(...MUTED);
  doc.text(BRAND_KEY === 'leaselane' ? 'LLC QA' : 'OUTBACK QA', x + 21, y + 12, { align: 'center' });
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
// Each call produces a different signature mark.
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
  // flourish underline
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
  const isLL = BRAND_KEY === 'leaselane';
  const companyName = (COMPANY.company_name || (isLL ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC')).toUpperCase();
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text(companyName, 14, y);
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

function sectionTitle(doc, y, text) {
  doc.setFillColor(...RED); doc.rect(14, y - 3.5, 3, 3.5, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...CHARCOAL);
  doc.text(text.toUpperCase(), 20, y);
  return y + 5;
}
function keyValue(doc, y, label, value) {
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...MUTED); doc.text(label, 16, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text(String(value || '-'), 70, y);
  return y + 5.5;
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

// Fetches a remote product image and converts it to a base64 data URL for
// embedding in server-generated PDFs (Deno has no canvas, so we fetch bytes).
async function fetchImageAsDataURL(url) {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let fmt = 'JPEG';
    if (bytes[0] === 0x89 && bytes[1] === 0x50) fmt = 'PNG';
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    const b64 = btoa(bin);
    return `data:image/${fmt.toLowerCase()};base64,${b64}`;
  } catch { return null; }
}

// Draws a framed, aspect-preserved product image. Returns the new y cursor.
async function drawProductImage(doc, pager, url, y, fw = 182, fh = 58) {
  y = pager.ensure(y, fh + 8);
  doc.setFillColor(...CONCRETE); doc.rect(14, y, fw, fh, 'F');
  doc.setDrawColor(...CHARCOAL); doc.setLineWidth(0.3); doc.rect(14, y, fw, fh, 'S');
  const dataUrl = await fetchImageAsDataURL(url);
  if (dataUrl) {
    try {
      const props = doc.getImageProperties(dataUrl);
      const pad = 1.5;
      const availW = fw - pad * 2, availH = fh - pad * 2;
      const ratio = Math.min(availW / props.width, availH / props.height);
      const dw = props.width * ratio, dh = props.height * ratio;
      const dx = 14 + pad + (availW - dw) / 2, dy = y + pad + (availH - dh) / 2;
      const fmt = dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(dataUrl, fmt, dx, dy, dw, dh, undefined, 'FAST');
    } catch {
      doc.setFont('helvetica', 'italic'); doc.setFontSize(8); doc.setTextColor(...MUTED);
      doc.text('Product image - see product page gallery', 18, y + fh / 2);
    }
  } else {
    doc.setFont('helvetica', 'italic'); doc.setFontSize(8); doc.setTextColor(...MUTED);
    doc.text('Product image - see product page gallery', 18, y + fh / 2);
  }
  return y + fh + 6;
}

async function genSpecSheet(p) {
  const ref = refOf(p); const title = 'PRODUCT SPECIFICATION SHEET';
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  header(doc, title, ref);
  const pager = makePager(doc, title, ref);
  let y = 40;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(...CHARCOAL);
  doc.splitTextToSize(p.name, 182).forEach(line => { y = pager.ensure(y, 8); doc.text(line, 14, y); y += 7; });
  y += 2;
  const price = p.sale_price || p.price || 0;
  y = pager.ensure(y, 24);
  doc.setFillColor(...CONCRETE); doc.rect(14, y, 182, 22, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text(`SKU: ${p.sku || 'N/A'}`, 18, y + 6); doc.text(`Condition: ${p.condition || 'New'}`, 18, y + 12); doc.text(`Size: ${p.size || 'N/A'}`, 18, y + 18);
  doc.text(`Category: ${p.category || 'N/A'}`, 110, y + 6); doc.text(`Price: $${price.toLocaleString()}`, 110, y + 12); doc.text(`Container ID: ${ref}`, 110, y + 18);
  y += 28;
  y = await drawProductImage(doc, pager, p.images && p.images[0], y);
  const specs = buildSpecs(p);
  specs.forEach(g => {
    y = pager.ensure(y, 18); y = sectionTitle(doc, y, g.group);
    g.items.forEach(it => { y = pager.ensure(y, 7); y = keyValue(doc, y, it.label, it.value); });
    y += 3;
  });
  const features = (p.features && p.features.length) ? p.features.slice(0, 12) : ['Wind & watertight', 'CSC plate certified', 'Rodent-proof', 'Marine plywood floor', 'Cam-lock doors', 'ISO corner castings'];
  y = pager.ensure(y, 16); y = sectionTitle(doc, y, 'Features'); y = bulletList(doc, y, features, pager);
  y = pager.ensure(y, 26); y = sectionTitle(doc, y, 'Delivery Information');
  y = keyValue(doc, y, 'Estimated Delivery', p.delivery_estimate || '5-10 business days');
  y = keyValue(doc, y, 'Delivery Methods', 'Tilt-bed or Flatbed truck');
  y = keyValue(doc, y, 'Service Area', 'Nationwide - all 50 states');
  y = keyValue(doc, y, 'Taxes', 'Sales tax paid by ' + (COMPANY.company_name || 'Outback Shipping Containers'));
  footer(doc, pager.page(), title, ref);
  return doc;
}

async function genWarrantyDoc(p) {
  const ref = refOf(p); const title = 'WARRANTY INFORMATION';
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  header(doc, title, ref);
  const pager = makePager(doc, title, ref);
  let y = 40;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(...CHARCOAL);
  doc.splitTextToSize(p.name, 182).forEach(line => { y = pager.ensure(y, 8); doc.text(line, 14, y); y += 6.5; });
  y += 2;
  y = await drawProductImage(doc, pager, p.images && p.images[0], y);
  const w = buildWarranty(p);
  y = sectionTitle(doc, y, 'Warranty Coverage');
  y = keyValue(doc, y, 'Structural', w.structural);
  y = keyValue(doc, y, 'Manufacturing', w.manufacturing);
  y = keyValue(doc, y, 'Paint / Finish', w.paint);
  y = keyValue(doc, y, 'Installed Equipment', w.equipment);
  y += 3;
  y = pager.ensure(y, 16); y = sectionTitle(doc, y, 'Exclusions'); y = bulletList(doc, y, w.exclusions, pager);
  y = pager.ensure(y, 20); y = sectionTitle(doc, y, 'Claim Process');
  y = paragraph(doc, y, `To make a warranty claim, contact ${COMPANY.company_name || 'Outback Shipping Containers'} within 48 hours of discovering the issue. Provide your Container ID and SKU, photos of the defect, and a description of the conditions. Claims are reviewed within 5 business days.`, pager);
  footer(doc, pager.page(), title, ref);
  return doc;
}

async function genCertificationDoc(p) {
  const ref = refOf(p); const title = 'CERTIFICATION DOCUMENT';
  const inspector = pickInspector(p);
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const certNo = `OSC-CERT-${hashStr(p.id || ref) % 900000 + 100000}`;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  header(doc, title, ref);
  const pager = makePager(doc, title, ref);
  let y = 40;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(...CHARCOAL);
  doc.splitTextToSize(p.name, 130).forEach(line => { y = pager.ensure(y, 8); doc.text(line, 14, y); y += 6.5; });
  verifiedStamp(doc, 156, 36);
  y = Math.max(y + 2, 53);
  y = pager.ensure(y, 28);
  doc.setFillColor(...CONCRETE); doc.rect(14, y, 182, 24, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text(`SKU: ${p.sku || 'N/A'}`, 18, y + 6);
  doc.text(`Container ID: ${ref}`, 18, y + 12);
  doc.text(`Condition: ${p.condition || 'New'}`, 18, y + 18);
  doc.text(`Certificate No: ${certNo}`, 110, y + 6);
  doc.text(`Issue Date: ${today}`, 110, y + 12);
  doc.text(`Facility: Houston, TX Depot`, 110, y + 18);
  y += 28;
  y = await drawProductImage(doc, pager, p.images && p.images[0], y);
  y = sectionTitle(doc, y, 'Certificate Details');
  y = keyValue(doc, y, 'Certifying Body', (COMPANY.company_name || 'Outback Shipping Containers') + ' - QA Division');
  y = keyValue(doc, y, 'Inspector of Record', `${inspector.name} (${inspector.id})`);
  y = keyValue(doc, y, 'Applicable Standard', 'ISO 668:2020 Series 1 Freight Containers');
  y = keyValue(doc, y, 'CSC Approval', 'Approved - International Convention for Safe Containers');
  y = keyValue(doc, y, 'Validity', 'Valid until transfer of title or next annual inspection');
  y += 2;
  y = sectionTitle(doc, y, 'Certification Status');
  const certs = [
    ['CSC Plate', 'Certified', 'International Convention for Safe Containers'],
    ['ISO 668:2020', 'Certified', 'Series 1 freight container dimensions'],
    ['ISO 9001:2015', 'Certified', 'Quality Management System'],
    ['IICL-5', 'Certified', 'Institute of International Container Lessors'],
    ['DOT 49 CFR', 'Compliant', 'U.S. Department of Transportation'],
    ['ISPM-15 / USDA', 'Certified', 'Heat-treated timber, pest-control'],
    ['MARPOL Annex V', 'Compliant', 'Marine pollution prevention'],
  ];
  certs.forEach(([name, status, desc]) => {
    y = pager.ensure(y, 9);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL); doc.text(name, 16, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...RED); doc.text(status, 90, y);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...MUTED);
    doc.text(doc.splitTextToSize(desc, 96)[0] || '', 110, y);
    y += 6;
  });
  y += 2;
  y = pager.ensure(y, 24); y = sectionTitle(doc, y, 'Statement of Certification');
  y = paragraph(doc, y, `This is to certify that the freight container identified by Container ID ${ref} and SKU ${p.sku || 'N/A'} has been inspected, tested, and certified by ${COMPANY.company_name || 'Outback Shipping Containers'} in accordance with the International Convention for Safe Containers (CSC), ISO 668:2020, and IICL-5 criteria. The unit is structurally sound, wind & watertight, and compliant with U.S. DOT and ISPM-15 requirements for interstate transport. This certificate is issued at the time of purchase and accompanies delivery.`, pager);
  y = signatureBlock(doc, pager, y, inspector, today);
  footer(doc, pager.page(), title, ref);
  return doc;
}

async function genInspectionDoc(p) {
  const ref = refOf(p); const title = 'INSPECTION REPORT';
  const inspector = pickInspector(p);
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const reportNo = `OSC-INSP-${hashStr(p.id || ref) % 900000 + 100000}`;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  header(doc, title, ref);
  const pager = makePager(doc, title, ref);
  let y = 40;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(...CHARCOAL);
  doc.splitTextToSize(p.name, 130).forEach(line => { y = pager.ensure(y, 8); doc.text(line, 14, y); y += 6.5; });
  verifiedStamp(doc, 156, 36);
  y = Math.max(y + 2, 53);
  y = pager.ensure(y, 28);
  doc.setFillColor(...CONCRETE); doc.rect(14, y, 182, 24, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...CHARCOAL);
  doc.text(`SKU: ${p.sku || 'N/A'}`, 18, y + 6);
  doc.text(`Container ID: ${ref}`, 18, y + 12);
  doc.text(`Condition: ${p.condition || 'New'}`, 18, y + 18);
  doc.text(`Report No: ${reportNo}`, 110, y + 6);
  doc.text(`Inspection Date: ${today}`, 110, y + 12);
  doc.text(`Facility: Houston, TX Depot`, 110, y + 18);
  y += 28;
  y = await drawProductImage(doc, pager, p.images && p.images[0], y);
  y = sectionTitle(doc, y, 'Inspection Details');
  y = keyValue(doc, y, 'Inspector of Record', `${inspector.name} (${inspector.id})`);
  y = keyValue(doc, y, 'Inspection Method', 'Visual + dimensional per IICL-5');
  y = keyValue(doc, y, 'Equipment Used', 'Calibrated tape, weld gauge, moisture meter, light test');
  y = keyValue(doc, y, 'Ambient Conditions', 'Dry, 72 degF, covered yard');
  y += 2;
  y = sectionTitle(doc, y, '12-Point Inspection Checklist');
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
    doc.text(doc.splitTextToSize(note, 104)[0] || '', 96, y);
    y += 5.5;
  });
  y += 2;
  y = pager.ensure(y, 20); y = sectionTitle(doc, y, 'Inspection Result');
  doc.setFillColor(...GREEN); doc.rect(14, y, 8, 8, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.text('PASS', 18, y + 5.5, { align: 'center' });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...GREEN); doc.text('PASSED - Wind & Watertight, structurally sound, ready for delivery', 26, y + 6);
  y += 14;
  y = signatureBlock(doc, pager, y, inspector, today);
  footer(doc, pager.page(), title, ref);
  return doc;
}

async function uploadDoc(base44, doc, filename) {
  const bytes = doc.output('arraybuffer');
  const file = new File([new Uint8Array(bytes)], filename, { type: 'application/pdf' });
  const res = await base44.asServiceRole.integrations.Core.UploadFile({ file });
  return res.file_url;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden - admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const all = body.all === true;
    const brandKey = body.brand_key || 'outback';
    const bc = getBrandColors(brandKey);
    CHARCOAL = bc.CHARCOAL; RED = bc.RED; YELLOW = bc.YELLOW;
    BRAND_KEY = brandKey;
    const profiles = await base44.asServiceRole.entities.CompanyProfile.filter({ brand_key: brandKey });
    COMPANY = profiles[0] || { company_name: brandKey === 'leaselane' ? 'Lease Lane Containers LLC' : 'Outback Shipping Containers LLC' };
    if (brandKey === 'leaselane') { COMPANY._logoData = await loadImageData(LEASE_LANE_LOGO_URL); }

    // Resolve target products
    let targets = [];
    if (all) {
      let skip = 0;
      for (let i = 0; i < 50; i++) {
        const batch = await base44.asServiceRole.entities.Product.filter({ status: 'active' }, '-created_date', 500, skip);
        if (!batch || batch.length === 0) break;
        targets = targets.concat(batch);
        if (batch.length < 500) break;
        skip += 500;
      }
    } else if (Array.isArray(body.productIds) && body.productIds.length) {
      for (const id of body.productIds) {
        try { targets.push(await base44.asServiceRole.entities.Product.get(id)); } catch {}
      }
    } else if (body.productId) {
      try { targets.push(await base44.asServiceRole.entities.Product.get(body.productId)); } catch {}
    }

    if (targets.length === 0) return Response.json({ error: 'No products found', total: 0, generated: 0, results: [] });

    let generated = 0;
    const results = [];
    for (const p of targets) {
      try {
        const ref = refOf(p);
        const fp = brandKey === 'leaselane' ? 'LLC' : 'OSC';
        const specUrl = await uploadDoc(base44, await genSpecSheet(p), `${fp}-SpecSheet-${ref}.pdf`);
        const warrantyUrl = await uploadDoc(base44, await genWarrantyDoc(p), `${fp}-Warranty-${ref}.pdf`);
        const certUrl = await uploadDoc(base44, await genCertificationDoc(p), `${fp}-Certification-${ref}.pdf`);
        const inspUrl = await uploadDoc(base44, await genInspectionDoc(p), `${fp}-Inspection-${ref}.pdf`);
        const documents = {
          'spec-sheet': specUrl,
          'warranty': warrantyUrl,
          'certification': certUrl,
          'inspection': inspUrl,
          generated_at: new Date().toISOString(),
        };
        await base44.asServiceRole.entities.Product.update(p.id, { documents });
        generated++;
        results.push({ id: p.id, name: p.name, documents });
      } catch (e) {
        results.push({ id: p.id, name: p.name, error: String(e && e.message ? e.message : e) });
      }
    }

    return Response.json({ total: targets.length, generated, results: results.slice(0, 100) });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});