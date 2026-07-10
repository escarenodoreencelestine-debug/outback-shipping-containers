import { getContainerId } from '@/utils/productIdentity';

/* ============================================================
   PERMIT-READY ENGINEERING DRAWING SYMBOLS & HELPERS
   All symbols follow standard architectural/engineering conventions
   ============================================================ */

/* ---------- XML + dimension helpers ---------- */

export function escapeXml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function parseFeet(str) {
  if (!str) return 0;
  const m = String(str).match(/(\d+)[\u2019\u2032'']\s*(\d+)?\s*[\u201d\u2033""]/);
  if (!m) {
    const n = parseInt(String(str).match(/(\d+)/), 10);
    return isNaN(n) ? 0 : n;
  }
  return parseInt(m[1], 10) + (parseInt(m[2] || '0', 10) / 12);
}

export function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
  return Math.abs(h);
}

/* Feet-inches formatter: 20.5 ft → "20'-6\"" */
export function fmtDim(ft) {
  const feet = Math.floor(ft);
  const inches = Math.round((ft - feet) * 12);
  if (inches === 0) return `${feet}'-0"`;
  if (inches === 12) return `${feet + 1}'-0"`;
  return `${feet}'-${inches}"`;
}

/* ---------- Dimension lines ---------- */

export function hDim(x1, x2, y, label) {
  const mid = (x1 + x2) / 2;
  const ext = 7;
  return `
    <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x1}" y1="${y - ext}" x2="${x1}" y2="${y + ext}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x2}" y1="${y - ext}" x2="${x2}" y2="${y + ext}" stroke="#C1121F" stroke-width="1"/>
    <polygon points="${x1},${y} ${x1 + 4},${y - 2} ${x1 + 4},${y + 2}" fill="#C1121F"/>
    <polygon points="${x2},${y} ${x2 - 4},${y - 2} ${x2 - 4},${y + 2}" fill="#C1121F"/>
    <text x="${mid}" y="${y - 6}" fill="#C1121F" font-family="monospace" font-size="9" font-weight="bold" text-anchor="middle">${escapeXml(label)}</text>`;
}

export function vDim(y1, y2, x, label) {
  const mid = (y1 + y2) / 2;
  const ext = 7;
  return `
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x - ext}" y1="${y1}" x2="${x + ext}" y2="${y1}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x - ext}" y1="${y2}" x2="${x + ext}" y2="${y2}" stroke="#C1121F" stroke-width="1"/>
    <polygon points="${x},${y1} ${x - 2},${y1 + 4} ${x + 2},${y1 + 4}" fill="#C1121F"/>
    <polygon points="${x},${y2} ${x - 2},${y2 - 4} ${x + 2},${y2 - 4}" fill="#C1121F"/>
    <text x="${x - 8}" y="${mid}" fill="#C1121F" font-family="monospace" font-size="9" font-weight="bold" text-anchor="middle" transform="rotate(-90 ${x - 8} ${mid})">${escapeXml(label)}</text>`;
}

/* ---------- Grid lines ---------- */

export function gridLine(x, y1, y2, label, horizontal) {
  if (horizontal) {
    return `
      <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#0066cc" stroke-width="0.4" stroke-dasharray="8 2 2 2"/>
      <circle cx="${x}" cy="${y1}" r="7" fill="#fff" stroke="#0066cc" stroke-width="1"/>
      <text x="${x}" y="${y1 + 3}" fill="#0066cc" font-family="monospace" font-size="8" font-weight="bold" text-anchor="middle">${escapeXml(label)}</text>`;
  }
  return `
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#0066cc" stroke-width="0.4" stroke-dasharray="8 2 2 2"/>
    <circle cx="${x}" cy="${y1}" r="7" fill="#fff" stroke="#0066cc" stroke-width="1"/>
    <text x="${x}" y="${y1 + 3}" fill="#0066cc" font-family="monospace" font-size="8" font-weight="bold" text-anchor="middle">${escapeXml(label)}</text>`;
}

/* ---------- Section cut symbol ---------- */

export function sectionCut(x, y, direction, label) {
  const arrow = direction === 'right' ? '>' : '<';
  return `
    <g transform="translate(${x} ${y})">
      <circle r="8" fill="#fff" stroke="#151515" stroke-width="1.2"/>
      <text x="0" y="3" fill="#151515" font-family="monospace" font-size="8" font-weight="bold" text-anchor="middle">${escapeXml(label)}</text>
      <path d="M ${direction === 'right' ? 8 : -8} 0 L ${direction === 'right' ? 18 : -18} 0" stroke="#151515" stroke-width="1.2"/>
      <polygon points="${direction === 'right' ? '18,0 14,-3 14,3' : '-18,0 -14,-3 -14,3'}" fill="#151515"/>
    </g>`;
}

/* ---------- North arrow + scale bar ---------- */

export function northArrow(cx, cy, r) {
  return `
    <g transform="translate(${cx} ${cy})">
      <circle r="${r}" fill="#fff" stroke="#151515" stroke-width="1.2"/>
      <path d="M 0 ${-r * 0.7} L ${r * 0.28} ${r * 0.25} L 0 ${r * 0.05} L ${-r * 0.28} ${r * 0.25} Z" fill="#C1121F" stroke="#151515" stroke-width="0.5"/>
      <text x="0" y="${-r - 4}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="9" text-anchor="middle">N</text>
    </g>`;
}

export function scaleBar(x, y, label) {
  return `
    <g transform="translate(${x} ${y})">
      <rect x="0" y="0" width="20" height="5" fill="#151515"/>
      <rect x="20" y="0" width="20" height="5" fill="#fff" stroke="#151515" stroke-width="0.8"/>
      <rect x="40" y="0" width="20" height="5" fill="#151515"/>
      <text x="0" y="14" fill="#6b6b6b" font-family="monospace" font-size="7">0</text>
      <text x="30" y="14" fill="#6b6b6b" font-family="monospace" font-size="7" text-anchor="middle">5'</text>
      <text x="60" y="14" fill="#6b6b6b" font-family="monospace" font-size="7" text-anchor="end">10'</text>
      <text x="30" y="-4" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">${escapeXml(label || 'SCALE: 1/4"=1\'-0"')}</text>
    </g>`;
}

/* ---------- Professional title-block frame with general notes ---------- */

export function frame(inner, product, drawingName, sheetNum, totalSheets) {
  const ref = escapeXml(getContainerId(product));
  const sku = escapeXml(product.sku || 'N/A');
  const size = escapeXml(product.size || 'N/A');
  const name = escapeXml(product.name);
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const drawNo = 'OSC-PR-' + ref.slice(-6);
  const scaleNote = 'SCALE: 1/4" = 1\'-0"';

  return `<svg viewBox="0 0 820 580" xmlns="http://www.w3.org/2000/svg" font-family="Inter, sans-serif">
    <rect width="820" height="580" fill="#ffffff"/>
    <!-- Top title bar -->
    <rect width="820" height="40" fill="#151515"/>
    <rect y="40" width="820" height="3" fill="#C1121F"/>
    <rect y="43" width="300" height="1.5" fill="#FFD500"/>
    <text x="20" y="26" fill="#ffffff" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="13" letter-spacing="0.5">${drawingName.toUpperCase()}</text>
    <text x="800" y="20" fill="#FFD500" font-family="monospace" font-size="9" text-anchor="end">SHEET ${sheetNum} OF ${totalSheets}</text>
    <text x="800" y="33" fill="#9a9a9a" font-family="monospace" font-size="8" text-anchor="end">DWG NO: ${drawNo}</text>

    <!-- Drawing content -->
    ${inner}

    <!-- Bottom title block -->
    <rect x="0" y="470" width="820" height="110" fill="#151515"/>
    <rect x="0" y="470" width="820" height="4" fill="#C1121F"/>
    <rect x="0" y="474" width="300" height="2" fill="#FFD500"/>

    <!-- Left: project info -->
    <text x="20" y="495" fill="#ffffff" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="13">${name}</text>
    <text x="20" y="510" fill="#FFD500" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="9">${drawingName.toUpperCase()}</text>
    <text x="20" y="525" fill="#9a9a9a" font-family="monospace" font-size="8">CONTAINER ID: ${ref}  ·  SKU: ${sku}  ·  SIZE: ${size}</text>
    <text x="20" y="540" fill="#9a9a9a" font-family="monospace" font-size="8">PROJECT: OUTBACK SHIPPING CONTAINERS — PERMIT SET</text>

    <!-- Center: general notes -->
    <text x="310" y="495" fill="#FFD500" font-family="monospace" font-size="6.5" font-weight="bold">GENERAL NOTES:</text>
    <text x="310" y="505" fill="#9a9a9a" font-family="monospace" font-size="6">1. IBC 2021 / IRC 2021 / NEC 2023 / IPC 2021 · 2. ASCE 7-22 DESIGN LOADS</text>
    <text x="310" y="514" fill="#9a9a9a" font-family="monospace" font-size="6">3. ASTM A36 STEEL (Fy=36ksi) · 4. AWS D1.1 WELDING · 5. ACI 318 CONC</text>
    <text x="310" y="523" fill="#9a9a9a" font-family="monospace" font-size="6">6. ALL DIMS IN FT-IN UNLESS NOTED · 7. VERIFY FIELD CONDITIONS</text>
    <text x="310" y="532" fill="#9a9a9a" font-family="monospace" font-size="6">8. LIVE LOAD 40psf RES / 50psf COMM · 9. WIND 115mph ULT EXP B</text>
    <text x="310" y="541" fill="#C1121F" font-family="Inter, sans-serif" font-weight="700" font-size="7">PREPARED FOR PERMIT SUBMISSION — AHJ REVIEW REQUIRED</text>

    <!-- Right: drawing admin -->
    <text x="800" y="495" fill="#ffffff" font-family="monospace" font-size="8" text-anchor="end">${scaleNote}</text>
    <text x="800" y="508" fill="#9a9a9a" font-family="monospace" font-size="7" text-anchor="end">DATE: ${date}</text>
    <text x="800" y="519" fill="#9a9a9a" font-family="monospace" font-size="7" text-anchor="end">DESIGNED: OSC ENG DIV</text>
    <text x="800" y="530" fill="#9a9a9a" font-family="monospace" font-size="7" text-anchor="end">CHECKED: PE LICENSE</text>
    <text x="800" y="541" fill="#9a9a9a" font-family="monospace" font-size="7" text-anchor="end">HOUSTON, TX · NATIONWIDE</text>
    <text x="800" y="552" fill="#9a9a9a" font-family="monospace" font-size="7" text-anchor="end">REV: 0 — INITIAL ISSUE</text>
  </svg>`;
}

/* ---------- Container geometry ---------- */

export function containerRect(dims) {
  const lenFt = parseFeet(dims.external_length) || 20;
  const widFt = parseFeet(dims.external_width) || 8;
  const scale = Math.min(700 / lenFt, 380 / widFt) * 0.84;
  const cw = lenFt * scale;
  const ch = widFt * scale;
  const cx = 60 + 700 / 2;
  const cy = 70 + 380 / 2;
  return { rx: cx - cw / 2, ry: cy - ch / 2, cw, ch, lenFt, widFt, scale };
}

export function wallHatch(rx, ry, cw, ch, side) {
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

export function doorSwing(x, y, opening, side) {
  if (side === 'partition') {
    return `
      <line x1="${x}" y1="${y + opening * 0.45}" x2="${x}" y2="${y + opening * 0.70}" stroke="#fff" stroke-width="3"/>
      <path d="M ${x} ${y + opening * 0.70} A ${opening * 0.25} ${opening * 0.25} 0 0 1 ${x + opening * 0.25} ${y + opening * 0.45}" fill="none" stroke="#C1121F" stroke-width="1"/>`;
  }
  const dir = side === 'left' ? 1 : -1;
  return `
    <line x1="${x}" y1="${y - opening * 0.18}" x2="${x}" y2="${y + opening * 0.18}" stroke="#fff" stroke-width="3"/>
    <path d="M ${x} ${y + opening * 0.18} A ${opening * 0.36} ${opening * 0.36} 0 0 ${dir > 0 ? 1 : 0} ${x + dir * opening * 0.36} ${y - opening * 0.18}" fill="none" stroke="#C1121F" stroke-width="1.2"/>
    <text x="${x + dir * 6}" y="${y + opening * 0.18 + 10}" fill="#C1121F" font-family="monospace" font-size="7" text-anchor="${dir > 0 ? 'start' : 'end'}">D1</text>`;
}

export function windowSymbol(x, y, w, h, label) {
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFD500" stroke="#151515" stroke-width="1"/>
    <line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="#151515" stroke-width="0.6"/>
    ${label ? `<text x="${x + w / 2}" y="${y - 3}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">${escapeXml(label)}</text>` : ''}`;
}

/* ---------- Furniture / fixture symbols ---------- */

export function bed(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1"/><rect x="${x}" y="${y}" width="${w}" height="${h * 0.18}" fill="#e0e0e0" stroke="#6b6b6b" stroke-width="0.6"/><text x="${x + w / 2}" y="${y + h * 0.55}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">BED</text>`;
}

export function sofa(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1" rx="3"/><rect x="${x + 3}" y="${y + h * 0.5}" width="${w - 6}" height="${h * 0.4}" fill="#e0e0e0" stroke="none"/><text x="${x + w / 2}" y="${y + h * 0.35}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">SOFA</text>`;
}

export function stove(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1"/><circle cx="${x + w * 0.3}" cy="${y + h * 0.3}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.6"/><circle cx="${x + w * 0.7}" cy="${y + h * 0.3}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.6"/><circle cx="${x + w * 0.3}" cy="${y + h * 0.7}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.6"/><circle cx="${x + w * 0.7}" cy="${y + h * 0.7}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.6"/>`;
}

export function counter(x, y, w, h, label) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e8e8e8" stroke="#6b6b6b" stroke-width="1"/>${label ? `<text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">${escapeXml(label)}</text>` : ''}`;
}

export function kitchenSink(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d4e6f1" stroke="#6b6b6b" stroke-width="1"/><rect x="${x + 3}" y="${y + 3}" width="${w / 2 - 4}" height="${h - 6}" fill="none" stroke="#6b6b6b" stroke-width="0.5"/><rect x="${x + w / 2 + 1}" y="${y + 3}" width="${w / 2 - 4}" height="${h - 6}" fill="none" stroke="#6b6b6b" stroke-width="0.5"/><text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle">SINK</text>`;
}

export function desk(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1"/><circle cx="${x + w / 2}" cy="${y + h + 5}" r="4" fill="none" stroke="#6b6b6b" stroke-width="0.6"/><text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">DESK</text>`;
}

export function confTable(x, y, w, h) {
  let chairs = '';
  for (let i = 0; i < 4; i++) {
    chairs += `<circle cx="${x + w * (0.2 + i * 0.2)}" cy="${y - 5}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.5"/>`;
    chairs += `<circle cx="${x + w * (0.2 + i * 0.2)}" cy="${y + h + 5}" r="3" fill="none" stroke="#6b6b6b" stroke-width="0.5"/>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1" rx="2"/>${chairs}<text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">MEETING</text>`;
}

export function shelving(x, y, w, h) {
  let shelves = '';
  for (let i = 1; i < 3; i++) {
    shelves += `<line x1="${x}" y1="${y + (h * i) / 3}" x2="${x + w}" y2="${y + (h * i) / 3}" stroke="#6b6b6b" stroke-width="0.5"/>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b6b6b" stroke-width="1"/>${shelves}<text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">SHELF</text>`;
}

export function poolSteps(x, y, w, h) {
  let steps = '';
  for (let i = 0; i < 4; i++) {
    steps += `<line x1="${x}" y1="${y + (h * i) / 4}" x2="${x + w}" y2="${y + (h * i) / 4}" stroke="#1d5d8a" stroke-width="0.8"/>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#1d5d8a" stroke-width="1"/>${steps}<text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#1d5d8a" font-family="monospace" font-size="6" text-anchor="middle">STEPS</text>`;
}

/* ---------- Electrical symbols ---------- */

export function outlet(x, y) {
  return `<g><circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#151515" stroke-width="0.8"/><circle cx="${x - 1.5}" cy="${y}" r="1" fill="#151515"/><circle cx="${x + 1.5}" cy="${y}" r="1" fill="#151515"/></g>`;
}

export function gfci(x, y) {
  return `<g><circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#151515" stroke-width="0.8"/><circle cx="${x - 1.5}" cy="${y}" r="1" fill="#151515"/><circle cx="${x + 1.5}" cy="${y}" r="1" fill="#151515"/><text x="${x}" y="${y + 9}" fill="#C1121F" font-family="monospace" font-size="5" text-anchor="middle">GFCI</text></g>`;
}

export function switchSym(x, y) {
  return `<g><circle cx="${x}" cy="${y}" r="3" fill="#fff" stroke="#151515" stroke-width="0.8"/><line x1="${x}" y1="${y}" x2="${x + 4}" y2="${y - 3}" stroke="#151515" stroke-width="1"/></g>`;
}

export function ceilingLight(x, y) {
  return `<g><circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#C1121F" stroke-width="1.2"/><line x1="${x - 6}" y1="${y}" x2="${x + 6}" y2="${y}" stroke="#C1121F" stroke-width="1"/><line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y + 6}" stroke="#C1121F" stroke-width="1"/></g>`;
}

export function smokeDetector(x, y) {
  return `<g><circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#151515" stroke-width="0.8"/><text x="${x}" y="${y + 2}" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle">SD</text></g>`;
}

export function dataPort(x, y) {
  return `<g><rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="#fff" stroke="#151515" stroke-width="0.8"/><text x="${x}" y="${y + 2}" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle">D</text></g>`;
}

export function panel(x, y, w, h) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#151515"/><text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#FFD500" font-family="monospace" font-size="6" text-anchor="middle">PANEL</text></g>`;
}

/* ---------- Plumbing symbols ---------- */

export function toiletFix(x, y) {
  return `<g><ellipse cx="${x}" cy="${y}" rx="6" ry="8" fill="#fff" stroke="#151515" stroke-width="0.8"/><rect x="${x - 5}" y="${y - 10}" width="10" height="5" fill="#fff" stroke="#151515" stroke-width="0.8"/><text x="${x}" y="${y + 2}" fill="#6b6b6b" font-family="monospace" font-size="4" text-anchor="middle">WC</text></g>`;
}

export function lavSink(x, y, w, h) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d4e6f1" stroke="#151515" stroke-width="0.8"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="${Math.min(w, h) / 3}" fill="none" stroke="#151515" stroke-width="0.5"/><text x="${x + w / 2}" y="${y + h / 2 + 2}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle">SINK</text></g>`;
}

export function showerFix(x, y, w, h) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d4e6f1" stroke="#151515" stroke-width="0.8" stroke-dasharray="3 2"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="2" fill="#151515"/><text x="${x + w / 2}" y="${y + h - 2}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle">SHWR</text></g>`;
}

export function waterHeater(x, y) {
  return `<g><rect x="${x - 5}" y="${y - 10}" width="10" height="20" fill="#fff" stroke="#151515" stroke-width="0.8" rx="2"/><line x1="${x}" y1="${y - 10}" x2="${x}" y2="${y - 13}" stroke="#151515" stroke-width="0.8"/><text x="${x}" y="${y + 1}" fill="#6b6b6b" font-family="monospace" font-size="4" text-anchor="middle">WH</text></g>`;
}

/* ---------- Foundation symbols ---------- */

export function rebarGrid(x, y, w, h, spacing) {
  let s = '';
  const sp = spacing || 14;
  for (let gx = x; gx <= x + w; gx += sp) {
    s += `<line x1="${gx}" y1="${y}" x2="${gx}" y2="${y + h}" stroke="#2f7d3a" stroke-width="0.4"/>`;
  }
  for (let gy = y; gy <= y + h; gy += sp) {
    s += `<line x1="${x}" y1="${gy}" x2="${x + w}" y2="${gy}" stroke="#2f7d3a" stroke-width="0.4"/>`;
  }
  return s;
}

export function anchorBolt(x, y) {
  return `<g><circle cx="${x}" cy="${y}" r="3" fill="#151515"/><circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#151515" stroke-width="0.6" stroke-dasharray="2 2"/></g>`;
}