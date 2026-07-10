import { getContainerSpecs } from '@/utils/containerSpecs';
import { getProductKind } from '@/utils/productIntelligence';
import { getContainerId } from '@/utils/productIdentity';

const DISCLAIMER = 'ILLUSTRATIVE DRAWINGS — FOR REFERENCE ONLY, NOT FOR CONSTRUCTION OR PERMIT SUBMISSION';

/* ---------- XML + dimension helpers ---------- */

function escapeXml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function parseFeet(str) {
  if (!str) return 0;
  const m = String(str).match(/(\d+)[\u2019\u2032'']\s*(\d+)?\s*[\u201d\u2033""]/);
  if (!m) return 0;
  return parseInt(m[1], 10) + (parseInt(m[2] || '0', 10) / 12);
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
  return Math.abs(h);
}

function hDim(x1, x2, y, label) {
  const mid = (x1 + x2) / 2;
  return `
    <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x1}" y1="${y - 5}" x2="${x1}" y2="${y + 5}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x2}" y1="${y - 5}" x2="${x2}" y2="${y + 5}" stroke="#C1121F" stroke-width="1"/>
    <text x="${mid}" y="${y - 7}" fill="#C1121F" font-family="monospace" font-size="10" text-anchor="middle">${escapeXml(label)}</text>`;
}

function vDim(y1, y2, x, label) {
  const mid = (y1 + y2) / 2;
  return `
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x - 5}" y1="${y1}" x2="${x + 5}" y2="${y1}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x - 5}" y1="${y2}" x2="${x + 5}" y2="${y2}" stroke="#C1121F" stroke-width="1"/>
    <text x="${x - 8}" y="${mid}" fill="#C1121F" font-family="monospace" font-size="10" text-anchor="middle" transform="rotate(-90 ${x - 8} ${mid})">${escapeXml(label)}</text>`;
}

function northArrow(cx, cy, r) {
  return `
    <g transform="translate(${cx} ${cy})">
      <circle r="${r}" fill="#fff" stroke="#151515" stroke-width="1.2"/>
      <path d="M 0 ${-r * 0.7} L ${r * 0.28} ${r * 0.25} L 0 ${r * 0.05} L ${-r * 0.28} ${r * 0.25} Z" fill="#C1121F" stroke="#151515" stroke-width="0.5"/>
      <text x="0" y="${-r - 4}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="9" text-anchor="middle">N</text>
    </g>`;
}

function scaleBar(x, y, label) {
  return `
    <g transform="translate(${x} ${y})">
      <rect x="0" y="0" width="20" height="5" fill="#151515"/>
      <rect x="20" y="0" width="20" height="5" fill="#fff" stroke="#151515" stroke-width="0.8"/>
      <rect x="40" y="0" width="20" height="5" fill="#151515"/>
      <text x="0" y="14" fill="#6b6b6b" font-family="monospace" font-size="7">0</text>
      <text x="30" y="14" fill="#6b6b6b" font-family="monospace" font-size="7" text-anchor="middle">5'</text>
      <text x="60" y="14" fill="#6b6b6b" font-family="monospace" font-size="7" text-anchor="end">10'</text>
      <text x="30" y="-4" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">${escapeXml(label || 'SCALE BAR')}</text>
    </g>`;
}

/* ---------- Professional title-block frame ---------- */

function frame(inner, product, drawingName, sheetNum, totalSheets) {
  const ref = escapeXml(getContainerId(product));
  const sku = escapeXml(product.sku || 'N/A');
  const size = escapeXml(product.size || 'N/A');
  const name = escapeXml(product.name);
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const drawNo = 'OSC-BP-' + ref.slice(-6);
  return `<svg viewBox="0 0 820 580" xmlns="http://www.w3.org/2000/svg" font-family="Inter, sans-serif">
    <rect width="820" height="580" fill="#ffffff"/>
    <rect width="820" height="40" fill="#151515"/>
    <rect y="40" width="820" height="3" fill="#C1121F"/>
    <rect y="43" width="300" height="1.5" fill="#FFD500"/>
    <text x="20" y="26" fill="#ffffff" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="13" letter-spacing="0.5">${drawingName.toUpperCase()}</text>
    <text x="800" y="20" fill="#FFD500" font-family="monospace" font-size="9" text-anchor="end">SHEET ${sheetNum} OF ${totalSheets}</text>
    <text x="800" y="33" fill="#9a9a9a" font-family="monospace" font-size="8" text-anchor="end">DWG NO: ${drawNo}</text>
    ${inner}
    <rect x="0" y="470" width="820" height="110" fill="#151515"/>
    <rect x="0" y="470" width="820" height="4" fill="#C1121F"/>
    <rect x="0" y="474" width="300" height="2" fill="#FFD500"/>
    <text x="20" y="498" fill="#ffffff" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="14">${name}</text>
    <text x="20" y="516" fill="#FFD500" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="9">${drawingName.toUpperCase()}</text>
    <text x="20" y="534" fill="#9a9a9a" font-family="monospace" font-size="8">CONTAINER ID: ${ref}  ·  SKU: ${sku}  ·  SIZE: ${size}</text>
    <text x="20" y="556" fill="#C1121F" font-family="Inter, sans-serif" font-weight="700" font-size="7.5">${DISCLAIMER}</text>
    <text x="800" y="498" fill="#ffffff" font-family="monospace" font-size="8" text-anchor="end">SCALE: NOT TO SCALE</text>
    <text x="800" y="513" fill="#9a9a9a" font-family="monospace" font-size="7" text-anchor="end">DATE: ${date}</text>
    <text x="800" y="525" fill="#9a9a9a" font-family="monospace" font-size="7" text-anchor="end">OUTBACK SHIPPING CONTAINERS</text>
    <text x="800" y="537" fill="#9a9a9a" font-family="monospace" font-size="7" text-anchor="end">ENGINEERING DIVISION</text>
    <text x="800" y="549" fill="#9a9a9a" font-family="monospace" font-size="7" text-anchor="end">HOUSTON, TX · NATIONWIDE</text>
  </svg>`;
}

/* ---------- Container geometry ---------- */

function containerRect(dims) {
  const lenFt = parseFeet(dims.external_length) || 20;
  const widFt = parseFeet(dims.external_width) || 8;
  const scale = Math.min(700 / lenFt, 380 / widFt) * 0.84;
  const cw = lenFt * scale;
  const ch = widFt * scale;
  const cx = 60 + 700 / 2;
  const cy = 70 + 380 / 2;
  return { rx: cx - cw / 2, ry: cy - ch / 2, cw, ch, lenFt, widFt, scale };
}

function wallHatch(rx, ry, cw, ch, side) {
  let s = '';
  const ribSpacing = 12;
  if (side === 'top' || side === 'bottom') {
    const y = side === 'top' ? ry : ry + ch;
    for (let x = rx; x <= rx + cw; x += ribSpacing) {
      s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + (side === 'top' ? 4 : -4)}" stroke="#9a9a9a" stroke-width="0.5"/>`;
    }
  } else {
    const x = side === 'left' ? rx : rx + cw;
    for (let y = ry; y <= ry + ch; y += ribSpacing) {
      s += `<line x1="${x}" y1="${y}" x2="${x + (side === 'left' ? 4 : -4)}" y2="${y}" stroke="#9a9a9a" stroke-width="0.5"/>`;
    }
  }
  return s;
}

/* ---------- Door & window symbols ---------- */

function doorSwing(x, y, opening, side) {
  if (side === 'partition') {
    return `
      <line x1="${x}" y1="${y + opening * 0.45}" x2="${x}" y2="${y + opening * 0.70}" stroke="#fff" stroke-width="3"/>
      <path d="M ${x} ${y + opening * 0.70} A ${opening * 0.25} ${opening * 0.25} 0 0 1 ${x + opening * 0.25} ${y + opening * 0.45}" fill="none" stroke="#C1121F" stroke-width="1"/>`;
  }
  const dir = side === 'left' ? 1 : -1;
  return `
    <line x1="${x}" y1="${y - opening * 0.18}" x2="${x}" y2="${y + opening * 0.18}" stroke="#fff" stroke-width="3"/>
    <path d="M ${x} ${y + opening * 0.18} A ${opening * 0.36} ${opening * 0.36} 0 0 ${dir > 0 ? 1 : 0} ${x + dir * opening * 0.36} ${y - opening * 0.18}" fill="none" stroke="#C1121F" stroke-width="1.2"/>
    <text x="${x + dir * 6}" y="${y + opening * 0.18 + 10}" fill="#C1121F" font-family="monospace" font-size="7" text-anchor="${dir > 0 ? 'start' : 'end'}">ENTRY</text>`;
}

function windowSymbol(x, y, w, h, label) {
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFD500" stroke="#151515" stroke-width="1"/>
    <line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="#151515" stroke-width="0.6"/>
    ${label ? `<text x="${x + w / 2}" y="${y - 3}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">${escapeXml(label)}</text>` : ''}`;
}

/* ---------- Furniture / fixture symbols ---------- */

function bed(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1"/><rect x="${x}" y="${y}" width="${w}" height="${h * 0.18}" fill="#e0e0e0" stroke="#6b6b6b" stroke-width="0.6"/><text x="${x + w / 2}" y="${y + h * 0.55}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">BED</text>`;
}

function sofa(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1" rx="3"/><rect x="${x + 3}" y="${y + h * 0.5}" width="${w - 6}" height="${h * 0.4}" fill="#e0e0e0" stroke="none"/><text x="${x + w / 2}" y="${y + h * 0.35}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">SOFA</text>`;
}

function stove(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1"/><circle cx="${x + w * 0.3}" cy="${y + h * 0.3}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.6"/><circle cx="${x + w * 0.7}" cy="${y + h * 0.3}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.6"/><circle cx="${x + w * 0.3}" cy="${y + h * 0.7}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.6"/><circle cx="${x + w * 0.7}" cy="${y + h * 0.7}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.6"/>`;
}

function counter(x, y, w, h, label) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e8e8e8" stroke="#6b6b6b" stroke-width="1"/>${label ? `<text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">${escapeXml(label)}</text>` : ''}`;
}

function kitchenSink(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d4e6f1" stroke="#6b6b6b" stroke-width="1"/><rect x="${x + 3}" y="${y + 3}" width="${w / 2 - 4}" height="${h - 6}" fill="none" stroke="#6b6b6b" stroke-width="0.5"/><rect x="${x + w / 2 + 1}" y="${y + 3}" width="${w / 2 - 4}" height="${h - 6}" fill="none" stroke="#6b6b6b" stroke-width="0.5"/><text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle">SINK</text>`;
}

function desk(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1"/><circle cx="${x + w / 2}" cy="${y + h + 5}" r="4" fill="none" stroke="#6b6b6b" stroke-width="0.6"/><text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">DESK</text>`;
}

function confTable(x, y, w, h) {
  let chairs = '';
  for (let i = 0; i < 4; i++) {
    chairs += `<circle cx="${x + w * (0.2 + i * 0.2)}" cy="${y - 5}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.5"/>`;
    chairs += `<circle cx="${x + w * (0.2 + i * 0.2)}" cy="${y + h + 5}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.5"/>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1" rx="2"/>${chairs}<text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">MEETING</text>`;
}

function shelving(x, y, w, h) {
  let shelves = '';
  for (let i = 1; i < 3; i++) {
    shelves += `<line x1="${x}" y1="${y + (h * i) / 3}" x2="${x + w}" y2="${y + (h * i) / 3}" stroke="#6b6b6b" stroke-width="0.5"/>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1"/>${shelves}<text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">SHELF</text>`;
}

function poolSteps(x, y, w, h) {
  let steps = '';
  for (let i = 0; i < 4; i++) {
    steps += `<line x1="${x}" y1="${y + (h * i) / 4}" x2="${x + w}" y2="${y + (h * i) / 4}" stroke="#1d5d8a" stroke-width="0.8"/>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#1d5d8a" stroke-width="1"/>${steps}<text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#1d5d8a" font-family="monospace" font-size="6" text-anchor="middle">STEPS</text>`;
}

/* ---------- Electrical symbols ---------- */

function outlet(x, y) {
  return `<g><circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#151515" stroke-width="0.8"/><circle cx="${x - 1.5}" cy="${y}" r="1" fill="#151515"/><circle cx="${x + 1.5}" cy="${y}" r="1" fill="#151515"/></g>`;
}

function gfci(x, y) {
  return `<g><circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#151515" stroke-width="0.8"/><circle cx="${x - 1.5}" cy="${y}" r="1" fill="#151515"/><circle cx="${x + 1.5}" cy="${y}" r="1" fill="#151515"/><text x="${x}" y="${y + 9}" fill="#C1121F" font-family="monospace" font-size="5" text-anchor="middle">GFCI</text></g>`;
}

function switchSym(x, y) {
  return `<g><circle cx="${x}" cy="${y}" r="3" fill="#fff" stroke="#151515" stroke-width="0.8"/><line x1="${x}" y1="${y}" x2="${x + 4}" y2="${y - 3}" stroke="#151515" stroke-width="1"/></g>`;
}

function ceilingLight(x, y) {
  return `<g><circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#C1121F" stroke-width="1.2"/><line x1="${x - 6}" y1="${y}" x2="${x + 6}" y2="${y}" stroke="#C1121F" stroke-width="1"/><line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y + 6}" stroke="#C1121F" stroke-width="1"/></g>`;
}

function smokeDetector(x, y) {
  return `<g><circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#151515" stroke-width="0.8"/><text x="${x}" y="${y + 2}" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle">SD</text></g>`;
}

function dataPort(x, y) {
  return `<g><rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="#fff" stroke="#151515" stroke-width="0.8"/><text x="${x}" y="${y + 2}" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle">D</text></g>`;
}

function panel(x, y, w, h) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#151515"/><text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#FFD500" font-family="monospace" font-size="6" text-anchor="middle">PANEL</text></g>`;
}

/* ---------- Plumbing symbols ---------- */

function toiletFix(x, y) {
  return `<g><ellipse cx="${x}" cy="${y}" rx="6" ry="8" fill="#fff" stroke="#151515" stroke-width="0.8"/><rect x="${x - 5}" y="${y - 10}" width="10" height="5" fill="#fff" stroke="#151515" stroke-width="0.8"/><text x="${x}" y="${y + 2}" fill="#6b6b6b" font-family="monospace" font-size="4" text-anchor="middle">WC</text></g>`;
}

function lavSink(x, y, w, h) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d4e6f1" stroke="#151515" stroke-width="0.8"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="${Math.min(w, h) / 3}" fill="none" stroke="#151515" stroke-width="0.5"/><text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle">SINK</text></g>`;
}

function showerFix(x, y, w, h) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d4e6f1" stroke="#151515" stroke-width="0.8" stroke-dasharray="3 2"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="2" fill="#151515"/><text x="${x + w / 2}" y="${y + h - 2}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle">SHWR</text></g>`;
}

function waterHeater(x, y) {
  return `<g><rect x="${x - 5}" y="${y - 10}" width="10" height="20" fill="#fff" stroke="#151515" stroke-width="0.8" rx="2"/><line x1="${x}" y1="${y - 10}" x2="${x}" y2="${y - 13}" stroke="#151515" stroke-width="0.8"/><text x="${x}" y="${y + 1}" fill="#6b6b6b" font-family="monospace" font-size="4" text-anchor="middle">WH</text></g>`;
}

/* ---------- Zone layouts ---------- */

function zonesFor(kind, lenFt) {
  if (kind === 'container' || kind === 'custom') return [{ label: 'OPEN STORAGE / WORKSPACE', frac: 1, type: 'storage' }];
  if (kind === 'office') {
    if (lenFt >= 40) return [
      { label: 'RECEPTION', frac: 0.28, type: 'reception' },
      { label: 'PRIVATE OFFICE', frac: 0.36, type: 'office' },
      { label: 'MEETING / RESTROOM', frac: 0.36, type: 'meeting' },
    ];
    return [{ label: 'RECEPTION', frac: 0.40, type: 'reception' }, { label: 'OFFICE / WORKSPACE', frac: 0.60, type: 'office' }];
  }
  if (kind === 'pool') return [{ label: 'POOL VESSEL', frac: 1, type: 'pool' }];
  if (lenFt >= 40) return [
    { label: 'LIVING / KITCHEN', frac: 0.40, type: 'living' },
    { label: 'BEDROOM 1', frac: 0.25, type: 'bedroom' },
    { label: 'BATH', frac: 0.15, type: 'bath' },
    { label: 'BEDROOM 2 / OFFICE', frac: 0.20, type: 'bedroom2' },
  ];
  if (lenFt >= 16) return [
    { label: 'LIVING / KITCHEN', frac: 0.55, type: 'living' },
    { label: 'BEDROOM', frac: 0.30, type: 'bedroom' },
    { label: 'BATH', frac: 0.15, type: 'bath' },
  ];
  return [{ label: 'LIVING / SLEEPING', frac: 0.65, type: 'living' }, { label: 'BATH / KITCHEN', frac: 0.35, type: 'bath' }];
}

/* ---------- Floor Plan ---------- */

function floorPlan(product, dims, sheetNum, totalSheets) {
  const kind = getProductKind(product);
  const { rx, ry, cw, ch, lenFt } = containerRect(dims);
  const zones = zonesFor(kind, lenFt);
  const typeText = (product.container_type || '').toLowerCase();
  const isDoubleDoor = typeText.includes('double') || typeText.includes('tunnel');
  const isOpenSide = typeText.includes('open side') || typeText.includes('open-side');

  let partitions = '', labels = '', furniture = '';
  let acc = 0;
  zones.forEach((z, i) => {
    const x0 = rx + acc * cw;
    const x1 = rx + (acc + z.frac) * cw;
    const zoneW = x1 - x0;
    const zoneCx = (x0 + x1) / 2;
    if (i > 0) partitions += doorSwing(x0, ry, ch, 'partition');
    labels += `<text x="${zoneCx}" y="${ry + ch / 2 - 20}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="8" text-anchor="middle">${z.label}</text>`;
    labels += `<text x="${zoneCx}" y="${ry + ch / 2 - 10}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">${(z.frac * lenFt).toFixed(1)}' x ${dims.external_width}</text>`;

    if (z.type === 'living') {
      furniture += sofa(x0 + 8, ry + ch - 24, Math.min(zoneW * 0.4, 50), 14);
      furniture += counter(x0 + zoneW - 40, ry + 8, 32, 12, 'CTR');
      furniture += kitchenSink(x0 + zoneW - 36, ry + 8, 24, 12);
      furniture += stove(x0 + zoneW - 36, ry + 24, 20, 16);
    } else if (z.type === 'bedroom' || z.type === 'bedroom2') {
      furniture += bed(x0 + 8, ry + 8, Math.min(zoneW * 0.5, 28), 24);
    } else if (z.type === 'bath') {
      furniture += toiletFix(x0 + 10, ry + 14);
      furniture += lavSink(x0 + zoneW - 24, ry + 8, 18, 10);
      furniture += showerFix(x0 + 4, ry + ch - 18, zoneW - 8, 14);
    } else if (z.type === 'reception') {
      furniture += counter(x0 + 6, ry + 6, zoneW - 12, 10, 'RECEPTION');
      furniture += sofa(x0 + 8, ry + ch - 22, Math.min(zoneW * 0.4, 40), 12);
    } else if (z.type === 'office') {
      furniture += desk(x0 + 8, ry + 8, Math.min(zoneW * 0.5, 30), 14);
      furniture += desk(x0 + zoneW - 36, ry + 8, 28, 14);
    } else if (z.type === 'meeting') {
      furniture += confTable(x0 + zoneW * 0.2, ry + ch * 0.3, zoneW * 0.6, 14);
    } else if (z.type === 'storage') {
      furniture += shelving(x0 + 6, ry + 4, 20, ch - 8);
      furniture += shelving(x0 + zoneW - 26, ry + 4, 20, ch - 8);
    } else if (z.type === 'pool') {
      labels += `<text x="${zoneCx}" y="${ry + ch / 2}" fill="#1d5d8a" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="11" text-anchor="middle">POOL VESSEL</text>`;
      labels += `<text x="${zoneCx}" y="${ry + ch / 2 + 12}" fill="#1d5d8a" font-family="monospace" font-size="7" text-anchor="middle">WATERLINE</text>`;
      furniture += `<rect x="${x0 + 4}" y="${ry + 4}" width="${zoneW - 8}" height="${ch - 8}" fill="#bfe3f5" fill-opacity="0.3" stroke="#2f7fb5" stroke-width="1" stroke-dasharray="5 3"/>`;
      furniture += poolSteps(x0 + 6, ry + ch - 20, 24, 14);
      furniture += `<circle cx="${zoneCx}" cy="${ry + ch * 0.8}" r="4" fill="#151515"/><text x="${zoneCx}" y="${ry + ch * 0.8 + 12}" fill="#151515" font-family="monospace" font-size="6" text-anchor="middle">DRAIN</text>`;
    }
    acc += z.frac;
  });

  const door = doorSwing(rx, ry + ch * 0.5, ch, 'left');
  const doorRight = isDoubleDoor ? doorSwing(rx + cw, ry + ch * 0.5, ch, 'right') : '';

  let windows = '';
  const winCount = lenFt >= 40 ? 4 : lenFt >= 20 ? 3 : 2;
  for (let i = 0; i < winCount; i++) {
    const wx = rx + cw * (0.18 + i * (0.64 / (winCount - 1 || 1)));
    windows += windowSymbol(wx - 12, ry - 4, 24, 6, 'W' + (i + 1));
  }

  const openSideMarker = isOpenSide
    ? `<line x1="${rx}" y1="${ry + ch * 0.15}" x2="${rx}" y2="${ry + ch * 0.85}" stroke="#FFD500" stroke-width="3"/><text x="${rx - 4}" y="${ry + ch / 2}" fill="#FFD500" font-family="monospace" font-size="7" text-anchor="end" transform="rotate(-90 ${rx - 4} ${ry + ch / 2})">OPEN SIDE</text>`
    : '';

  const hatch = wallHatch(rx, ry, cw, ch, 'top') + wallHatch(rx, ry, cw, ch, 'bottom');

  const inner = `
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#F4F4F4" stroke="#151515" stroke-width="3"/>
    <rect x="${rx + 2}" y="${ry + 2}" width="${cw - 4}" height="${ch - 4}" fill="none" stroke="#9a9a9a" stroke-width="0.5"/>
    ${hatch}
    ${partitions}
    ${furniture}
    ${windows}
    ${door}
    ${doorRight}
    ${openSideMarker}
    ${labels}
    ${hDim(rx, rx + cw, ry - 18, dims.external_length)}
    ${vDim(ry, ry + ch, rx - 18, dims.external_width)}
    ${northArrow(rx + cw + 32, ry + 20, 12)}
    ${scaleBar(rx + cw - 60, ry + ch + 30)}
    <text x="${rx + cw / 2}" y="${ry + ch + 22}" fill="#6b6b6b" font-family="monospace" font-size="8" text-anchor="middle">PLAN VIEW / FLOOR LAYOUT / ${kind.toUpperCase()}</text>`;
  return { key: 'bp-floor', title: 'Floor Plan Blueprint', desc: 'Dimensioned plan view showing room layout, partitions, door swings, window placements, and furniture/fixtures unique to this ' + kind + ' model.', svg: frame(inner, product, 'Floor Plan', sheetNum, totalSheets) };
}

/* ---------- Electrical Layout ---------- */

function electricalLayout(product, dims, sheetNum, totalSheets) {
  const { rx, ry, cw, ch, lenFt } = containerRect(dims);
  const kind = getProductKind(product);
  const zones = zonesFor(kind, lenFt);
  const isLarge = lenFt >= 40;

  const panelX = rx - 2;
  const panelY = ry + 6;
  let panelGfx = panel(panelX, panelY, 14, 22);
  panelGfx += `<text x="${panelX - 4}" y="${panelY + 14}" fill="#C1121F" font-family="monospace" font-size="6" text-anchor="end">${isLarge ? '200A' : '100A'}</text>`;

  let devices = '';
  const outletCount = isLarge ? 6 : lenFt >= 20 ? 4 : 3;
  for (let i = 0; i < outletCount; i++) {
    const ox = rx + cw * (0.10 + i * (0.80 / (outletCount - 1 || 1)));
    const isGfci = kind === 'home' && (i === 0 || i === Math.floor(outletCount / 2));
    devices += isGfci ? gfci(ox, ry + ch - 3) : outlet(ox, ry + ch - 3);
  }
  devices += switchSym(rx + 6, ry + ch * 0.5 + 12);
  if (zones.length > 1) devices += switchSym(rx + cw * zones[0].frac, ry + 6);

  const lights = isLarge ? 5 : 3;
  for (let i = 0; i < lights; i++) {
    const lx = rx + cw * (0.12 + i * (0.76 / (lights - 1 || 1)));
    devices += ceilingLight(lx, ry + ch * 0.5);
  }
  if (kind === 'home') {
    devices += smokeDetector(rx + cw * 0.15, ry + ch * 0.2);
    devices += smokeDetector(rx + cw * 0.85, ry + ch * 0.2);
  }
  if (kind === 'office') {
    const dataCount = isLarge ? 4 : 2;
    for (let i = 0; i < dataCount; i++) {
      const dx = rx + cw * (0.15 + i * (0.7 / (dataCount - 1 || 1)));
      devices += dataPort(dx, ry + 4);
    }
  }

  let labels = '';
  let circuits = '';
  let acc = 0;
  zones.forEach(z => {
    const x0 = rx + acc * cw;
    const x1 = rx + (acc + z.frac) * cw;
    labels += `<text x="${(x0 + x1) / 2}" y="${ry + 14}" fill="#9a9a9a" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="7" text-anchor="middle">${z.label}</text>`;
    if (acc > 0) labels += `<line x1="${x0}" y1="${ry}" x2="${x0}" y2="${ry + ch}" stroke="#cccccc" stroke-width="0.6" stroke-dasharray="3 3"/>`;
    acc += z.frac;
  });
  for (let i = 0; i < outletCount; i++) {
    const ox = rx + cw * (0.10 + i * (0.80 / (outletCount - 1 || 1)));
    circuits += `<line x1="${panelX + 14}" y1="${panelY + 11}" x2="${ox}" y2="${ry + ch - 3}" stroke="#C1121F" stroke-width="0.4" stroke-dasharray="2 2" opacity="0.4"/>`;
  }

  const legendY = ry + ch + 32;
  const legend = `
    <g transform="translate(${rx} ${legendY})">
      <rect x="-4" y="-10" width="${cw + 8}" height="22" fill="#fff" stroke="#151515" stroke-width="0.4"/>
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">LEGEND:</text>
      ${outlet(30, -3)}<text x="40" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">RECEPTACLE</text>
      ${gfci(110, -3)}<text x="122" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">GFCI</text>
      ${ceilingLight(170, -3)}<text x="182" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">CEILING LIGHT</text>
      ${switchSym(270, -3)}<text x="278" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">SWITCH</text>
      ${panel(340, -8, 10, 12)}<text x="354" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">PANEL</text>
      ${smokeDetector(400, -3)}<text x="410" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">SMOKE DET</text>
      ${dataPort(470, -3)}<text x="480" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">DATA</text>
    </g>`;

  const inner = `
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#F4F4F4" stroke="#151515" stroke-width="2"/>
    ${labels}
    ${circuits}
    ${devices}
    ${panelGfx}
    ${hDim(rx, rx + cw, ry - 18, dims.external_length)}
    ${vDim(ry, ry + ch, rx - 18, dims.external_width)}
    ${legend}
    <text x="${rx + cw / 2}" y="${legendY + 20}" fill="#6b6b6b" font-family="monospace" font-size="8" text-anchor="middle">PLAN VIEW / ELECTRICAL / ${isLarge ? '200A' : '100A'} PANEL / GFCI / LED / ${kind === 'office' ? 'CAT6' : 'NEC COMPLIANT'}</text>`;
  return { key: 'bp-electrical', title: 'Electrical Layout Diagram', desc: 'Panel location, receptacles, GFCI protection, ceiling lighting, switches, smoke detectors, and circuit routing unique to this ' + kind + ' model.', svg: frame(inner, product, 'Electrical Layout', sheetNum, totalSheets) };
}

/* ---------- Plumbing Layout ---------- */

function plumbingLayout(product, dims, sheetNum, totalSheets) {
  const kind = getProductKind(product);
  const { rx, ry, cw, ch, lenFt } = containerRect(dims);

  if (kind === 'pool') {
    const inner = `
      <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#bfe3f5" stroke="#151515" stroke-width="3"/>
      <rect x="${rx + 6}" y="${ry + 6}" width="${cw - 12}" height="${ch - 12}" fill="none" stroke="#2f7fb5" stroke-width="1.5" stroke-dasharray="6 3"/>
      <text x="${rx + cw / 2}" y="${ry + ch / 2 - 8}" fill="#1d5d8a" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="11" text-anchor="middle">POOL VESSEL</text>
      <text x="${rx + cw / 2}" y="${ry + ch / 2 + 6}" fill="#1d5d8a" font-family="monospace" font-size="8" text-anchor="middle">WATERLINE</text>
      <circle cx="${rx + cw * 0.5}" cy="${ry + ch * 0.82}" r="5" fill="#151515"/>
      <text x="${rx + cw * 0.5}" y="${ry + ch * 0.82 + 14}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">MAIN DRAIN</text>
      <rect x="${rx + 6}" y="${ry + ch * 0.25}" width="16" height="10" fill="#fff" stroke="#151515" stroke-width="0.8"/>
      <text x="${rx + 14}" y="${ry + ch * 0.25 + 7}" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle">SKIM</text>
      <circle cx="${rx + cw * 0.3}" cy="${ry + 4}" r="3" fill="#1d5d8a"/>
      <circle cx="${rx + cw * 0.7}" cy="${ry + 4}" r="3" fill="#1d5d8a"/>
      <text x="${rx + cw * 0.5}" y="${ry - 3}" fill="#1d5d8a" font-family="monospace" font-size="6" text-anchor="middle">RETURN JETS</text>
      <rect x="${rx + cw + 6}" y="${ry + ch * 0.2}" width="52" height="18" fill="#fff" stroke="#151515" stroke-width="1.5"/>
      <text x="${rx + cw + 32}" y="${ry + ch * 0.2 + 11}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">PUMP</text>
      <rect x="${rx + cw + 6}" y="${ry + ch * 0.42}" width="52" height="18" fill="#fff" stroke="#151515" stroke-width="1.5"/>
      <text x="${rx + cw + 32}" y="${ry + ch * 0.42 + 11}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">FILTER</text>
      <rect x="${rx + cw + 6}" y="${ry + ch * 0.64}" width="52" height="18" fill="#fff" stroke="#151515" stroke-width="1.5"/>
      <text x="${rx + cw + 32}" y="${ry + ch * 0.64 + 11}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">HEATER</text>
      <line x1="${rx + 6}" y1="${ry + ch * 0.3}" x2="${rx + cw + 6}" y2="${ry + ch * 0.3}" stroke="#1d5d8a" stroke-width="2"/>
      <line x1="${rx + cw}" y1="${ry + ch * 0.4}" x2="${rx + cw + 6}" y2="${ry + ch * 0.4}" stroke="#C1121F" stroke-width="2"/>
      <line x1="${rx + cw + 58}" y1="${ry + ch * 0.5}" x2="${rx + cw + 62}" y2="${ry + ch * 0.5}" stroke="#1d5d8a" stroke-width="2"/>
      <text x="${rx + cw + 62}" y="${ry + ch * 0.5 + 4}" fill="#1d5d8a" font-family="monospace" font-size="6">RETURN</text>
      <line x1="${rx + cw + 58}" y1="${ry + ch * 0.72}" x2="${rx + cw + 62}" y2="${ry + ch * 0.72}" stroke="#2f7d3a" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="${rx + cw + 62}" y="${ry + ch * 0.72 + 4}" fill="#2f7d3a" font-family="monospace" font-size="6">WASTE</text>
      ${hDim(rx, rx + cw, ry - 18, dims.external_length)}
      ${vDim(ry, ry + ch, rx - 18, dims.external_width)}
      <g transform="translate(${rx} ${ry + ch + 30})">
        <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">LEGEND:</text>
        <line x1="40" y1="-2" x2="60" y2="-2" stroke="#1d5d8a" stroke-width="2"/><text x="65" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">SUPPLY (PVC)</text>
        <line x1="160" y1="-2" x2="180" y2="-2" stroke="#C1121F" stroke-width="2"/><text x="185" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">RETURN (PVC)</text>
        <line x1="290" y1="-2" x2="310" y2="-2" stroke="#2f7d3a" stroke-width="2" stroke-dasharray="4 3"/><text x="315" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">WASTE/DRAIN</text>
      </g>
      <text x="${rx + cw / 2}" y="${ry + ch + 48}" fill="#6b6b6b" font-family="monospace" font-size="8" text-anchor="middle">PLAN VIEW / PLUMBING / SUPPLY+RETURN + MAIN DRAIN + SKIMMER + EQUIPMENT PAD</text>`;
    return { key: 'bp-plumbing', title: 'Plumbing & Filtration Layout', desc: 'Pool vessel, main drain, skimmer, return jets, and equipment pad (pump, filter, heater) routing for this pool model.', svg: frame(inner, product, 'Plumbing Layout', sheetNum, totalSheets) };
  }

  const zones = zonesFor(kind === 'office' ? 'office' : 'home', lenFt);
  let fixtures = '', labels = '';
  let acc = 0;

  zones.forEach(z => {
    const x0 = rx + acc * cw;
    const x1 = rx + (acc + z.frac) * cw;
    const zoneW = x1 - x0;
    labels += `<text x="${(x0 + x1) / 2}" y="${ry + 14}" fill="#9a9a9a" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="7" text-anchor="middle">${z.label}</text>`;
    if (acc > 0) labels += `<line x1="${x0}" y1="${ry}" x2="${x0}" y2="${ry + ch}" stroke="#cccccc" stroke-width="0.6" stroke-dasharray="3 3"/>`;
    if (z.label.includes('BATH') || z.label.includes('RESTROOM')) {
      fixtures += toiletFix(x0 + 10, ry + 14);
      fixtures += lavSink(x0 + zoneW - 24, ry + 8, 18, 10);
      fixtures += showerFix(x0 + 4, ry + ch - 18, zoneW - 8, 14);
    }
    if (z.label.includes('KITCHEN') || z.label.includes('LIVING')) {
      fixtures += kitchenSink(x0 + 8, ry + ch - 16, 28, 10);
    }
    acc += z.frac;
  });

  fixtures += waterHeater(rx + cw * 0.92, ry + ch * 0.5);

  const hotSupply = `<line x1="${rx - 4}" y1="${ry + 6}" x2="${rx + cw}" y2="${ry + 6}" stroke="#C1121F" stroke-width="1.5"/><text x="${rx - 4}" y="${ry + 4}" fill="#C1121F" font-family="monospace" font-size="5">HOT</text>`;
  const coldSupply = `<line x1="${rx - 4}" y1="${ry + 12}" x2="${rx + cw}" y2="${ry + 12}" stroke="#1d5d8a" stroke-width="1.5"/><text x="${rx - 4}" y="${ry + 10}" fill="#1d5d8a" font-family="monospace" font-size="5">COLD</text>`;
  const drain = `<line x1="${rx - 4}" y1="${ry + ch - 4}" x2="${rx + cw}" y2="${ry + ch - 4}" stroke="#2f7d3a" stroke-width="1.5" stroke-dasharray="5 3"/><text x="${rx - 4}" y="${ry + ch - 7}" fill="#2f7d3a" font-family="monospace" font-size="5">DWV</text>`;
  const cleanout = `<circle cx="${rx + cw * 0.5}" cy="${ry + ch - 4}" r="3" fill="none" stroke="#2f7d3a" stroke-width="1"/><text x="${rx + cw * 0.5}" y="${ry + ch + 5}" fill="#2f7d3a" font-family="monospace" font-size="5" text-anchor="middle">CO</text>`;

  const inner = `
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#F4F4F4" stroke="#151515" stroke-width="2"/>
    ${labels}
    ${fixtures}
    ${hotSupply}
    ${coldSupply}
    ${drain}
    ${cleanout}
    ${hDim(rx, rx + cw, ry - 18, dims.external_length)}
    ${vDim(ry, ry + ch, rx - 18, dims.external_width)}
    <g transform="translate(${rx} ${ry + ch + 30})">
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">LEGEND:</text>
      <line x1="40" y1="-2" x2="60" y2="-2" stroke="#C1121F" stroke-width="1.5"/><text x="65" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">HOT SUPPLY (PEX)</text>
      <line x1="170" y1="-2" x2="190" y2="-2" stroke="#1d5d8a" stroke-width="1.5"/><text x="195" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">COLD SUPPLY (PEX)</text>
      <line x1="320" y1="-2" x2="340" y2="-2" stroke="#2f7d3a" stroke-width="1.5" stroke-dasharray="5 3"/><text x="345" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">DWV (ABS)</text>
      ${toiletFix(420, -4)}<text x="432" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">WC</text>
      ${lavSink(460, -8, 12, 8)}<text x="478" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">SINK</text>
    </g>
    <text x="${rx + cw / 2}" y="${ry + ch + 48}" fill="#6b6b6b" font-family="monospace" font-size="8" text-anchor="middle">PLAN VIEW / PLUMBING / PEX HOT+COLD SUPPLY + ABS DWV / ${kind.toUpperCase()}</text>`;
  return { key: 'bp-plumbing', title: 'Plumbing Layout Diagram', desc: 'Hot/cold PEX supply, ABS drain/waste/vent, fixtures (toilet, sink, shower, kitchen sink, water heater), and cleanout routing for this ' + kind + ' model.', svg: frame(inner, product, 'Plumbing Layout', sheetNum, totalSheets) };
}

/* ---------- Structural Diagram ---------- */

function structuralDiagram(product, dims, sheetNum, totalSheets) {
  const { rx, ry, cw, ch, lenFt } = containerRect(dims);
  const kind = getProductKind(product);
  const isPool = kind === 'pool';
  const typeText = (product.container_type || '').toLowerCase();
  const isHighCube = typeText.includes('high cube') || typeText.includes('hc');
  const isDoubleDoor = typeText.includes('double') || typeText.includes('tunnel');
  const hasInsulation = kind === 'home' || kind === 'office';

  let corrugation = '';
  const ribCount = Math.max(10, Math.round(lenFt * 1.2));
  for (let i = 0; i <= ribCount; i++) {
    const x = rx + (cw * i) / ribCount;
    corrugation += `<line x1="${x}" y1="${ry}" x2="${x}" y2="${ry + 5}" stroke="#9a9a9a" stroke-width="0.5"/>`;
    corrugation += `<line x1="${x}" y1="${ry + ch - 5}" x2="${x}" y2="${ry + ch}" stroke="#9a9a9a" stroke-width="0.5"/>`;
  }

  const cornerCastings = [
    [rx, ry], [rx + cw, ry], [rx, ry + ch], [rx + cw, ry + ch],
  ].map(([cx, cy]) => `<rect x="${cx - 5}" y="${cy - 5}" width="10" height="10" fill="#151515"/>`).join('')
    + `<rect x="${rx - 5}" y="${ry + ch / 2 - 5}" width="10" height="10" fill="#C1121F"/>`
    + `<rect x="${rx + cw - 5}" y="${ry + ch / 2 - 5}" width="10" height="10" fill="#C1121F"/>`;

  let cross = '';
  const cmCount = lenFt >= 40 ? 7 : 4;
  for (let i = 1; i < cmCount; i++) {
    const x = rx + (cw * i) / cmCount;
    cross += `<line x1="${x}" y1="${ry + 5}" x2="${x}" y2="${ry + ch - 5}" stroke="#2f7d3a" stroke-width="0.8" stroke-dasharray="3 3"/>`;
  }

  let doors = '';
  doors += `<line x1="${rx + cw}" y1="${ry + ch * 0.2}" x2="${rx + cw}" y2="${ry + ch * 0.8}" stroke="#fff" stroke-width="4"/>`;
  doors += `<text x="${rx + cw - 4}" y="${ry + ch * 0.5}" fill="#C1121F" font-family="monospace" font-size="7" text-anchor="end">DOORS</text>`;
  if (isDoubleDoor) {
    doors += `<line x1="${rx}" y1="${ry + ch * 0.2}" x2="${rx}" y2="${ry + ch * 0.8}" stroke="#fff" stroke-width="4"/>`;
    doors += `<text x="${rx + 4}" y="${ry + ch * 0.5}" fill="#C1121F" font-family="monospace" font-size="7">DOORS</text>`;
  }

  const insulation = hasInsulation
    ? `<rect x="${rx + 4}" y="${ry + 4}" width="${cw - 8}" height="${ch - 8}" fill="none" stroke="#FFD500" stroke-width="0.8" stroke-dasharray="4 2"/><text x="${rx + 8}" y="${ry + 12}" fill="#b8a000" font-family="monospace" font-size="6">INSULATION (R-13 to R-21)</text>`
    : '';

  const poolLiner = isPool
    ? `<rect x="${rx + 6}" y="${ry + 6}" width="${cw - 12}" height="${ch - 12}" fill="#bfe3f5" fill-opacity="0.4" stroke="#2f7fb5" stroke-width="1.5" stroke-dasharray="6 3"/><text x="${rx + cw / 2}" y="${ry + ch / 2}" fill="#1d5d8a" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="9" text-anchor="middle">WATERPROOF MEMBRANE + LINER</text>`
    : '';

  const callouts = `
    <g font-family="monospace" font-size="6" fill="#151515">
      <line x1="${rx}" y1="${ry + 2}" x2="${rx - 20}" y2="${ry - 12}" stroke="#151515" stroke-width="0.3"/>
      <text x="${rx - 22}" y="${ry - 14}" text-anchor="end">14-GA CORRUGATED CORTEN STEEL</text>
      <line x1="${rx + cw / 2}" y1="${ry + ch}" x2="${rx + cw / 2}" y2="${ry + ch + 12}" stroke="#151515" stroke-width="0.3"/>
      <text x="${rx + cw / 2}" y="${ry + ch + 16}" text-anchor="middle">28mm MARINE PLYWOOD FLOOR</text>
      <line x1="${rx + cw}" y1="${ry + 2}" x2="${rx + cw + 20}" y2="${ry - 12}" stroke="#151515" stroke-width="0.3"/>
      <text x="${rx + cw + 22}" y="${ry - 14}" text-anchor="start">TUBULAR STEEL FRAME</text>
    </g>`;

  const inner = `
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#F4F4F4" stroke="#151515" stroke-width="3"/>
    <rect x="${rx}" y="${ry}" width="${cw}" height="5" fill="#151515"/>
    <rect x="${rx}" y="${ry + ch - 5}" width="${cw}" height="5" fill="#151515"/>
    ${corrugation}
    ${cross}
    ${cornerCastings}
    ${doors}
    ${insulation}
    ${poolLiner}
    ${hDim(rx, rx + cw, ry - 18, dims.external_length)}
    ${vDim(ry, ry + ch, rx - 18, dims.external_width)}
    ${callouts}
    <text x="${rx}" y="${ry + ch + 22}" fill="#6b6b6b" font-family="monospace" font-size="7">CORTEN STEEL FRAME / ISO 1161 CORNER CASTINGS / 28mm MARINE PLY FLOOR${isHighCube ? ' / HIGH CUBE (9\'6")' : ''}</text>
    <text x="${rx + cw}" y="${ry + ch + 22}" fill="#C1121F" font-family="monospace" font-size="7" text-anchor="end">8 CORNER CASTINGS / STACKABLE${isDoubleDoor ? ' / DOUBLE DOOR' : ''}</text>`;
  return { key: 'bp-structural', title: 'Structural Diagram', desc: 'Steel frame, ISO 1161 corner castings, cross-members, corrugated walls, door system, ' + (hasInsulation ? 'insulation layer, ' : '') + 'and material specifications for this ' + kind + ' model.', svg: frame(inner, product, 'Structural Diagram', sheetNum, totalSheets) };
}

/* ---------- Main Export ---------- */

export function getBlueprints(product) {
  const specs = getContainerSpecs(product);
  const dims = specs.dimensions;
  const kind = getProductKind(product);
  const list = [];

  if (kind === 'home' || kind === 'office' || kind === 'custom') {
    const total = 4;
    list.push(floorPlan(product, dims, 1, total));
    list.push(electricalLayout(product, dims, 2, total));
    list.push(plumbingLayout(product, dims, 3, total));
    list.push(structuralDiagram(product, dims, 4, total));
  } else if (kind === 'pool') {
    const total = 3;
    list.push(floorPlan(product, dims, 1, total));
    list.push(plumbingLayout(product, dims, 2, total));
    list.push(structuralDiagram(product, dims, 3, total));
  } else {
    const total = 2;
    list.push(floorPlan(product, dims, 1, total));
    list.push(structuralDiagram(product, dims, 2, total));
  }
  return list;
}