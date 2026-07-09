import { getContainerSpecs } from '@/utils/containerSpecs';
import { getProductKind } from '@/utils/productIntelligence';
import { getContainerId } from '@/utils/productIdentity';

const DISCLAIMER = 'ILLUSTRATIVE DRAWINGS — FOR REFERENCE ONLY, NOT FOR CONSTRUCTION OR PERMIT SUBMISSION';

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

function dimLabel(str) {
  return escapeXml(str);
}

// Full SVG frame with branded header + title block + disclaimer
function frame(inner, product, drawingName) {
  const ref = escapeXml(getContainerId(product));
  const sku = escapeXml(product.sku || 'N/A');
  const size = escapeXml(product.size || 'N/A');
  const name = escapeXml(product.name);
  return `<svg viewBox="0 0 820 580" xmlns="http://www.w3.org/2000/svg" font-family="Inter, sans-serif">
    <rect width="820" height="580" fill="#ffffff"/>
    <rect width="820" height="40" fill="#151515"/>
    <rect y="40" width="820" height="3" fill="#C1121F"/>
    <rect y="43" width="300" height="1.5" fill="#FFD500"/>
    <text x="20" y="26" fill="#ffffff" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="13" letter-spacing="0.5">${drawingName.toUpperCase()}</text>
    <text x="800" y="26" fill="#FFD500" font-family="monospace" font-size="9" text-anchor="end">${ref} · ${size}</text>
    ${inner}
    <rect x="0" y="470" width="820" height="110" fill="#151515"/>
    <rect x="0" y="470" width="820" height="4" fill="#C1121F"/>
    <rect x="0" y="474" width="300" height="2" fill="#FFD500"/>
    <text x="20" y="500" fill="#ffffff" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="14">${name}</text>
    <text x="20" y="518" fill="#FFD500" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="9">${drawingName.toUpperCase()}</text>
    <text x="20" y="536" fill="#9a9a9a" font-family="monospace" font-size="8">CONTAINER ID: ${ref}  ·  SKU: ${sku}  ·  SIZE: ${size}</text>
    <text x="20" y="556" fill="#C1121F" font-family="Inter, sans-serif" font-weight="700" font-size="7.5">${DISCLAIMER}</text>
    <text x="800" y="500" fill="#ffffff" font-family="monospace" font-size="8" text-anchor="end">SCALE: NOT TO SCALE</text>
    <text x="800" y="518" fill="#9a9a9a" font-family="monospace" font-size="7" text-anchor="end">OUTBACK SHIPPING CONTAINERS</text>
    <text x="800" y="536" fill="#9a9a9a" font-family="monospace" font-size="7" text-anchor="end">HOUSTON, TX · NATIONWIDE</text>
  </svg>`;
}

function hDim(x1, x2, y, label) {
  const mid = (x1 + x2) / 2;
  return `
    <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x1}" y1="${y - 5}" x2="${x1}" y2="${y + 5}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x2}" y1="${y - 5}" x2="${x2}" y2="${y + 5}" stroke="#C1121F" stroke-width="1"/>
    <text x="${mid}" y="${y - 7}" fill="#C1121F" font-family="monospace" font-size="10" text-anchor="middle">${label}</text>`;
}

function vDim(y1, y2, x, label) {
  const mid = (y1 + y2) / 2;
  return `
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x - 5}" y1="${y1}" x2="${x + 5}" y2="${y1}" stroke="#C1121F" stroke-width="1"/>
    <line x1="${x - 5}" y1="${y2}" x2="${x + 5}" y2="${y2}" stroke="#C1121F" stroke-width="1"/>
    <text x="${x - 8}" y="${mid}" fill="#C1121F" font-family="monospace" font-size="10" text-anchor="middle" transform="rotate(-90 ${x - 8} ${mid})">${label}</text>`;
}

// Drawing area: x 60..760 (700 wide), y 70..450 (380 tall)
function containerRect(dims) {
  const lenFt = parseFeet(dims.external_length) || 20;
  const widFt = parseFeet(dims.external_width) || 8;
  const scale = Math.min(700 / lenFt, 380 / widFt) * 0.84;
  const cw = lenFt * scale;
  const ch = widFt * scale;
  const cx = 60 + 700 / 2;
  const cy = 70 + 380 / 2;
  return { rx: cx - cw / 2, ry: cy - ch / 2, cw, ch, lenFt, widFt };
}

function zonesFor(kind, lenFt) {
  if (kind === 'container' || kind === 'custom') {
    return [{ label: 'OPEN STORAGE / WORKSPACE', frac: 1 }];
  }
  if (kind === 'office') {
    if (lenFt >= 40) return [{ label: 'RECEPTION', frac: 0.28 }, { label: 'PRIVATE OFFICE', frac: 0.36 }, { label: 'OFFICE / MEETING', frac: 0.36 }];
    return [{ label: 'RECEPTION', frac: 0.40 }, { label: 'OFFICE / MEETING', frac: 0.60 }];
  }
  // home
  if (lenFt >= 40) return [{ label: 'LIVING / KITCHEN', frac: 0.40 }, { label: 'BEDROOM 1', frac: 0.25 }, { label: 'BATH', frac: 0.15 }, { label: 'BEDROOM 2 / OFFICE', frac: 0.20 }];
  if (lenFt >= 16) return [{ label: 'LIVING / KITCHEN', frac: 0.55 }, { label: 'BEDROOM', frac: 0.30 }, { label: 'BATH', frac: 0.15 }];
  return [{ label: 'LIVING / SLEEPING', frac: 0.65 }, { label: 'BATH / KITCHEN', frac: 0.35 }];
}

function floorPlan(product, dims) {
  const kind = getProductKind(product);
  const { rx, ry, cw, ch, lenFt } = containerRect(dims);
  const zones = zonesFor(kind, lenFt);
  let partitions = '';
  let labels = '';
  let acc = 0;
  zones.forEach((z, i) => {
    const x0 = rx + acc * cw;
    const x1 = rx + (acc + z.frac) * cw;
    if (i > 0) {
      partitions += `<line x1="${x0}" y1="${ry}" x2="${x0}" y2="${ry + ch}" stroke="#151515" stroke-width="2"/>`;
      // door opening in partition
      partitions += `<line x1="${x0}" y1="${ry + ch * 0.45}" x2="${x0}" y2="${ry + ch * 0.70}" stroke="#ffffff" stroke-width="3"/>`;
      partitions += `<path d="M ${x0} ${ry + ch * 0.70} A ${ch * 0.25} ${ch * 0.25} 0 0 1 ${x0 + ch * 0.25} ${ry + ch * 0.45}" fill="none" stroke="#C1121F" stroke-width="1"/>`;
    }
    labels += `<text x="${(x0 + x1) / 2}" y="${ry + ch / 2}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="9" text-anchor="middle">${z.label}</text>`;
    acc += z.frac;
  });
  // entry door on left wall
  const doorY = ry + ch * 0.5;
  const door = `
    <line x1="${rx}" y1="${doorY - ch * 0.18}" x2="${rx}" y2="${doorY + ch * 0.18}" stroke="#ffffff" stroke-width="3"/>
    <path d="M ${rx} ${doorY + ch * 0.18} A ${ch * 0.36} ${ch * 0.36} 0 0 1 ${rx + ch * 0.36} ${doorY - ch * 0.18}" fill="none" stroke="#C1121F" stroke-width="1.2"/>
    <text x="${rx + 6}" y="${doorY + ch * 0.18 + 10}" fill="#C1121F" font-family="monospace" font-size="7">ENTRY</text>`;
  // windows on top wall
  let windows = '';
  const winCount = lenFt >= 40 ? 4 : lenFt >= 20 ? 3 : 2;
  for (let i = 0; i < winCount; i++) {
    const wx = rx + cw * (0.18 + i * (0.64 / (winCount - 1 || 1)));
    windows += `<rect x="${wx - 12}" y="${ry - 4}" width="24" height="6" fill="#FFD500" stroke="#151515" stroke-width="1"/>`;
  }
  const inner = `
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#F4F4F4" stroke="#151515" stroke-width="3"/>
    ${partitions}
    ${windows}
    ${door}
    ${labels}
    ${hDim(rx, rx + cw, ry - 18, dimLabel(dims.external_length))}
    ${vDim(ry, ry + ch, rx - 18, dimLabel(dims.external_width))}
    <text x="${rx + cw / 2}" y="${ry + ch + 22}" fill="#6b6b6b" font-family="monospace" font-size="8" text-anchor="middle">PLAN VIEW · FLOOR LAYOUT</text>`;
  return { key: 'bp-floor', title: 'Floor Plan Blueprint', desc: 'Dimensioned plan view showing room layout, partitions, door swings, and window placements for this unit.', svg: frame(inner, product, 'Floor Plan') };
}

function roofPlan(product, dims) {
  const { rx, ry, cw, ch } = containerRect(dims);
  const inner = `
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#F4F4F4" stroke="#151515" stroke-width="3"/>
    <line x1="${rx}" y1="${ry}" x2="${rx + cw}" y2="${ry}" stroke="#151515" stroke-width="2"/>
    <line x1="${rx}" y1="${ry + ch}" x2="${rx + cw}" y2="${ry + ch}" stroke="#151515" stroke-width="2"/>
    ${[0, 1, 2, 3].map(i => `<line x1="${rx}" y1="${ry + ch * (i + 1) / 5}" x2="${rx + cw}" y2="${ry + ch * (i + 1) / 5}" stroke="#9a9a9a" stroke-width="0.8" stroke-dasharray="4 3"/>`).join('')}
    <rect x="${rx + cw * 0.06}" y="${ry + ch * 0.15}" width="${cw * 0.42}" height="${ch * 0.7}" fill="#C1121F" fill-opacity="0.12" stroke="#C1121F" stroke-width="1" stroke-dasharray="5 3"/>
    <text x="${rx + cw * 0.27}" y="${ry + ch * 0.5}" fill="#C1121F" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="9" text-anchor="middle">PV ARRAY ZONE</text>
    <text x="${rx + cw * 0.27}" y="${ry + ch * 0.5 + 11}" fill="#C1121F" font-family="monospace" font-size="7" text-anchor="middle">(SOLAR READY)</text>
    <circle cx="${rx + cw * 0.75}" cy="${ry + ch * 0.5}" r="6" fill="#FFD500" stroke="#151515" stroke-width="1"/>
    <text x="${rx + cw * 0.75}" y="${ry + ch * 0.5 + 18}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">ROOF DRAIN</text>
    ${hDim(rx, rx + cw, ry - 18, dimLabel(dims.external_length))}
    ${vDim(ry, ry + ch, rx - 18, dimLabel(dims.external_width))}
    <text x="${rx + cw / 2}" y="${ry + ch + 22}" fill="#6b6b6b" font-family="monospace" font-size="8" text-anchor="middle">PLAN VIEW · ROOF · CORRUGATED STEEL W/ WATERTIGHT SEAMS</text>`;
  return { key: 'bp-roof', title: 'Roof Plan Blueprint', desc: 'Roof structure showing corrugated steel seams, drainage, and solar-ready PV array zone.', svg: frame(inner, product, 'Roof Plan') };
}

function electricalLayout(product, dims) {
  const { rx, ry, cw, ch, lenFt } = containerRect(dims);
  const kind = getProductKind(product);
  const zones = zonesFor(kind, lenFt);
  // panel on left wall
  let panel = `<rect x="${rx - 2}" y="${ry + 8}" width="14" height="20" fill="#151515"/><text x="${rx - 4}" y="${ry + 22}" fill="#C1121F" font-family="monospace" font-size="6" text-anchor="end">PANEL</text>`;
  let devices = '';
  // outlets along bottom wall
  const outlets = lenFt >= 40 ? 6 : lenFt >= 20 ? 4 : 3;
  for (let i = 0; i < outlets; i++) {
    const ox = rx + cw * (0.12 + i * (0.76 / (outlets - 1 || 1)));
    devices += `<g><rect x="${ox - 5}" y="${ry + ch - 4}" width="10" height="8" fill="#fff" stroke="#151515" stroke-width="1"/><circle cx="${ox - 1.5}" cy="${ry + ch}" r="1.2" fill="#151515"/><circle cx="${ox + 1.5}" cy="${ry + ch}" r="1.2" fill="#151515"/></g>`;
  }
  // ceiling lights
  const lights = lenFt >= 40 ? 5 : 3;
  for (let i = 0; i < lights; i++) {
    const lx = rx + cw * (0.15 + i * (0.7 / (lights - 1 || 1)));
    devices += `<g><circle cx="${lx}" cy="${ry + ch * 0.5}" r="6" fill="none" stroke="#C1121F" stroke-width="1.2"/><line x1="${lx - 6}" y1="${ry + ch * 0.5}" x2="${lx + 6}" y2="${ry + ch * 0.5}" stroke="#C1121F" stroke-width="1"/><line x1="${lx}" y1="${ry + ch * 0.5 - 6}" x2="${lx}" y2="${ry + ch * 0.5 + 6}" stroke="#C1121F" stroke-width="1"/></g>`;
  }
  // room labels
  let labels = '';
  let acc = 0;
  zones.forEach(z => {
    const x0 = rx + acc * cw;
    const x1 = rx + (acc + z.frac) * cw;
    labels += `<text x="${(x0 + x1) / 2}" y="${ry + 14}" fill="#6b6b6b" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="7.5" text-anchor="middle">${z.label}</text>`;
    acc += z.frac;
  });
  // legend
  const legend = `
    <g transform="translate(${rx}, ${ry + ch + 30})">
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="7">LEGEND:</text>
      <circle cx="60" cy="-2" r="5" fill="none" stroke="#C1121F" stroke-width="1"/><text x="70" y="0" fill="#6b6b6b" font-family="monospace" font-size="7">CEILING LIGHT</text>
      <rect x="170" y="-6" width="10" height="8" fill="#fff" stroke="#151515"/><text x="186" y="0" fill="#6b6b6b" font-family="monospace" font-size="7">RECEPTACLE</text>
      <rect x="280" y="-6" width="12" height="10" fill="#151515"/><text x="298" y="0" fill="#6b6b6b" font-family="monospace" font-size="7">PANEL</text>
    </g>`;
  const inner = `
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#F4F4F4" stroke="#151515" stroke-width="3"/>
    ${labels}
    ${devices}
    ${panel}
    ${hDim(rx, rx + cw, ry - 18, dimLabel(dims.external_length))}
    ${vDim(ry, ry + ch, rx - 18, dimLabel(dims.external_width))}
    ${legend}
    <text x="${rx + cw / 2}" y="${ry + ch + 48}" fill="#6b6b6b" font-family="monospace" font-size="8" text-anchor="middle">PLAN VIEW · ELECTRICAL · 100/200A PANEL · GFCI · LED · CAT6</text>`;
  return { key: 'bp-electrical', title: 'Electrical Layout Diagram', desc: 'Panel location, receptacles, ceiling lighting, and data cabling layout for this unit.', svg: frame(inner, product, 'Electrical Layout') };
}

function plumbingLayout(product, dims) {
  const kind = getProductKind(product);
  const { rx, ry, cw, ch, lenFt } = containerRect(dims);
  if (kind === 'pool') {
    const inner = `
      <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#bfe3f5" stroke="#151515" stroke-width="3"/>
      <rect x="${rx + 6}" y="${ry + 6}" width="${cw - 12}" height="${ch - 12}" fill="none" stroke="#2f7fb5" stroke-width="1.5" stroke-dasharray="6 3"/>
      <text x="${rx + cw / 2}" y="${ry + ch / 2 - 6}" fill="#1d5d8a" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="11" text-anchor="middle">POOL VESSEL</text>
      <text x="${rx + cw / 2}" y="${ry + ch / 2 + 8}" fill="#1d5d8a" font-family="monospace" font-size="8" text-anchor="middle">WATERLINE</text>
      <circle cx="${rx + cw * 0.5}" cy="${ry + ch * 0.82}" r="5" fill="#151515"/>
      <text x="${rx + cw * 0.5}" y="${ry + ch * 0.82 + 14}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">MAIN DRAIN</text>
      <rect x="${rx + cw + 6}" y="${ry + ch * 0.3}" width="44" height="18" fill="#fff" stroke="#151515" stroke-width="1.5"/>
      <text x="${rx + cw + 28}" y="${ry + ch * 0.3 + 11}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">PUMP</text>
      <rect x="${rx + cw + 6}" y="${ry + ch * 0.55}" width="44" height="18" fill="#fff" stroke="#151515" stroke-width="1.5"/>
      <text x="${rx + cw + 28}" y="${ry + ch * 0.55 + 11}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">FILTER</text>
      <line x1="${rx + cw}" y1="${ry + ch * 0.4}" x2="${rx + cw + 6}" y2="${ry + ch * 0.4}" stroke="#C1121F" stroke-width="2"/>
      <line x1="${rx + cw + 50}" y1="${ry + ch * 0.4}" x2="${rx + cw + 56}" y2="${ry + ch * 0.4}" stroke="#1d5d8a" stroke-width="2"/>
      <text x="${rx + cw + 56}" y="${ry + ch * 0.4 + 4}" fill="#1d5d8a" font-family="monospace" font-size="7">RETURN</text>
      ${hDim(rx, rx + cw, ry - 18, dimLabel(dims.external_length))}
      ${vDim(ry, ry + ch, rx - 18, dimLabel(dims.external_width))}
      <text x="${rx + cw / 2}" y="${ry + ch + 22}" fill="#6b6b6b" font-family="monospace" font-size="8" text-anchor="middle">PLAN VIEW · PLUMBING · SUPPLY/RETURN + MAIN DRAIN</text>`;
    return { key: 'bp-plumbing', title: 'Plumbing & Filtration Layout', desc: 'Pool vessel, main drain, pump/filter pad, and supply/return routing for this pool.', svg: frame(inner, product, 'Plumbing Layout') };
  }
  // home plumbing
  const zones = zonesFor('home', lenFt);
  let fixtures = '';
  // bath zone (last small zone) — toilet, sink, shower
  let acc = 0;
  let bathX = rx, bathW = 0;
  zones.forEach(z => {
    if (z.label.includes('BATH')) { bathX = rx + acc * cw; bathW = z.frac * cw; }
    acc += z.frac;
  });
  if (bathW > 0) {
    fixtures += `
      <rect x="${bathX + 6}" y="${ry + 6}" width="16" height="10" fill="#fff" stroke="#151515"/><text x="${bathX + 14}" y="${ry + 14}" fill="#151515" font-family="monospace" font-size="6" text-anchor="middle">SINK</text>
      <circle cx="${bathX + bathW - 12}" cy="${ry + 12}" r="7" fill="#fff" stroke="#151515"/><text x="${bathX + bathW - 12}" y="${ry + 15}" fill="#151515" font-family="monospace" font-size="6" text-anchor="middle">WC</text>
      <rect x="${bathX + 6}" y="${ry + ch - 18}" width="${bathW - 12}" height="12" fill="#fff" stroke="#151515"/><text x="${bathX + bathW / 2}" y="${ry + ch - 9}" fill="#151515" font-family="monospace" font-size="6" text-anchor="middle">SHOWER</text>`;
  }
  // kitchen sink in first zone
  const kitchenX = rx + 6;
  fixtures += `<rect x="${kitchenX}" y="${ry + ch - 16}" width="28" height="10" fill="#fff" stroke="#151515"/><text x="${kitchenX + 14}" y="${ry + ch - 8}" fill="#151515" font-family="monospace" font-size="6" text-anchor="middle">K. SINK</text>`;
  // supply (blue) and drain (green) lines
  const supply = `<line x1="${rx - 4}" y1="${ry + 8}" x2="${rx + cw}" y2="${ry + 8}" stroke="#1d5d8a" stroke-width="2"/><text x="${rx - 4}" y="${ry + 5}" fill="#1d5d8a" font-family="monospace" font-size="6">SUPPLY</text>`;
  const drain = `<line x1="${rx - 4}" y1="${ry + ch - 4}" x2="${rx + cw}" y2="${ry + ch - 4}" stroke="#2f7d3a" stroke-width="2" stroke-dasharray="5 3"/><text x="${rx - 4}" y="${ry + ch - 7}" fill="#2f7d3a" font-family="monospace" font-size="6">DRAIN/WV</text>`;
  let labels = '';
  acc = 0;
  zones.forEach(z => { const x0 = rx + acc * cw; const x1 = rx + (acc + z.frac) * cw; labels += `<text x="${(x0 + x1) / 2}" y="${ry + ch / 2}" fill="#6b6b6b" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="7.5" text-anchor="middle">${z.label}</text>`; acc += z.frac; });
  const inner = `
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#F4F4F4" stroke="#151515" stroke-width="3"/>
    ${labels}
    ${fixtures}
    ${supply}
    ${drain}
    ${hDim(rx, rx + cw, ry - 18, dimLabel(dims.external_length))}
    ${vDim(ry, ry + ch, rx - 18, dimLabel(dims.external_width))}
    <text x="${rx + cw / 2}" y="${ry + ch + 22}" fill="#6b6b6b" font-family="monospace" font-size="8" text-anchor="middle">PLAN VIEW · PLUMBING · PEX SUPPLY + ABS DWV</text>`;
  return { key: 'bp-plumbing', title: 'Plumbing Layout Diagram', desc: 'Kitchen and bath fixture locations with PEX supply and ABS drain/waste/vent routing.', svg: frame(inner, product, 'Plumbing Layout') };
}

function structuralDiagram(product, dims) {
  const { rx, ry, cw, ch, lenFt } = containerRect(dims);
  const isPool = getProductKind(product) === 'pool';
  // corrugated wall hatching on long walls
  let corrugation = '';
  const ribCount = Math.max(8, Math.round(lenFt * 1.2));
  for (let i = 0; i <= ribCount; i++) {
    const x = rx + (cw * i) / ribCount;
    corrugation += `<line x1="${x}" y1="${ry}" x2="${x}" y2="${ry + 4}" stroke="#9a9a9a" stroke-width="0.6"/>`;
    corrugation += `<line x1="${x}" y1="${ry + ch - 4}" x2="${x}" y2="${ry + ch}" stroke="#9a9a9a" stroke-width="0.6"/>`;
  }
  // corner castings (8 — 4 visible corners + 4 mid-rail dots)
  const corners = [
    [rx, ry], [rx + cw, ry], [rx, ry + ch], [rx + cw, ry + ch],
  ];
  const castings = corners.map(([cx, cy]) => `<rect x="${cx - 5}" y="${cy - 5}" width="10" height="10" fill="#151515"/>`).join('')
    + `<rect x="${rx - 5}" y="${ry + ch / 2 - 5}" width="10" height="10" fill="#C1121F"/><rect x="${rx + cw - 5}" y="${ry + ch / 2 - 5}" width="10" height="10" fill="#C1121F"/>`;
  // cross-members (dashed) under floor
  let cross = '';
  const cmCount = lenFt >= 40 ? 7 : 4;
  for (let i = 1; i < cmCount; i++) {
    const x = rx + (cw * i) / cmCount;
    cross += `<line x1="${x}" y1="${ry + 4}" x2="${x}" y2="${ry + ch - 4}" stroke="#2f7d3a" stroke-width="0.8" stroke-dasharray="3 3"/>`;
  }
  // door frame on right end
  const door = `<line x1="${rx + cw}" y1="${ry + ch * 0.2}" x2="${rx + cw}" y2="${ry + ch * 0.8}" stroke="#ffffff" stroke-width="4"/><text x="${rx + cw - 4}" y="${ry + ch * 0.5}" fill="#C1121F" font-family="monospace" font-size="7" text-anchor="end">DOORS</text>`;
  const inner = `
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#F4F4F4" stroke="#151515" stroke-width="3"/>
    <rect x="${rx}" y="${ry}" width="${cw}" height="4" fill="#151515"/>
    <rect x="${rx}" y="${ry + ch - 4}" width="${cw}" height="4" fill="#151515"/>
    ${corrugation}
    ${cross}
    ${castings}
    ${door}
    ${isPool ? `<rect x="${rx + 6}" y="${ry + 6}" width="${cw - 12}" height="${ch - 12}" fill="#bfe3f5" fill-opacity="0.5" stroke="#2f7fb5" stroke-width="1.5" stroke-dasharray="6 3"/><text x="${rx + cw / 2}" y="${ry + ch / 2}" fill="#1d5d8a" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">WATERPROOF MEMBRANE + LINER</text>` : ''}
    ${hDim(rx, rx + cw, ry - 18, dimLabel(dims.external_length))}
    ${vDim(ry, ry + ch, rx - 18, dimLabel(dims.external_width))}
    <text x="${rx}" y="${ry + ch + 22}" fill="#6b6b6b" font-family="monospace" font-size="8">CORTEN STEEL FRAME · ISO 1161 CORNER CASTINGS · 28mm MARINE PLY FLOOR</text>
    <text x="${rx + cw}" y="${ry + ch + 22}" fill="#C1121F" font-family="monospace" font-size="7" text-anchor="end">8 CORNER CASTINGS · STACKABLE</text>`;
  return { key: 'bp-structural', title: 'Structural Diagram', desc: 'Steel frame, ISO corner castings, cross-members, and door system for this unit.', svg: frame(inner, product, 'Structural Diagram') };
}

export function getBlueprints(product) {
  const specs = getContainerSpecs(product);
  const dims = specs.dimensions;
  const kind = getProductKind(product);
  const list = [];
  if (kind === 'home') {
    list.push(floorPlan(product, dims));
    list.push(roofPlan(product, dims));
    list.push(electricalLayout(product, dims));
    list.push(plumbingLayout(product, dims));
  } else if (kind === 'office') {
    list.push(floorPlan(product, dims));
    list.push(electricalLayout(product, dims));
  } else if (kind === 'pool') {
    list.push(structuralDiagram(product, dims));
    list.push(plumbingLayout(product, dims));
  } else {
    list.push(floorPlan(product, dims));
    list.push(structuralDiagram(product, dims));
  }
  return list;
}