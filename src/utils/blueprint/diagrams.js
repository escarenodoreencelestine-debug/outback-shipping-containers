import { getProductKind } from '@/utils/productIntelligence';
import {
  escapeXml, parseFeet, fmtDim, hashStr,
  hDim, vDim, gridLine, sectionCut, northArrow, scaleBar, frame,
  containerRect, wallHatch,
  doorSwing, windowSymbol,
  bed, sofa, stove, counter, kitchenSink, desk, confTable, shelving, poolSteps,
  outlet, gfci, switchSym, ceilingLight, smokeDetector, dataPort, panel,
  toiletFix, lavSink, showerFix, waterHeater,
  rebarGrid, anchorBolt,
} from './symbols';

/* ============================================================
   ZONE LAYOUTS — defines room partitioning per product kind
   ============================================================ */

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

/* ============================================================
   FLOOR PLAN — Enhanced with grid lines, areas, door/window schedule
   ============================================================ */

export function floorPlan(product, dims, sheetNum, totalSheets) {
  const kind = getProductKind(product);
  const { rx, ry, cw, ch, lenFt, widFt } = containerRect(dims);
  const zones = zonesFor(kind, lenFt);
  const typeText = (product.container_type || '').toLowerCase();
  const isDoubleDoor = typeText.includes('double') || typeText.includes('tunnel');
  const isOpenSide = typeText.includes('open side') || typeText.includes('open-side');
  const heightFt = (typeText.includes('high cube') || typeText.includes('hc')) ? 9.5 : 8.5;

  let partitions = '', labels = '', furniture = '', schedule = '';
  let acc = 0;
  zones.forEach((z, i) => {
    const x0 = rx + acc * cw;
    const x1 = rx + (acc + z.frac) * cw;
    const zoneW = x1 - x0;
    const zoneCx = (x0 + x1) / 2;
    const zoneLenFt = z.frac * lenFt;
    const zoneArea = (zoneLenFt * widFt).toFixed(0);
    if (i > 0) partitions += doorSwing(x0, ry, ch, 'partition');
    labels += `<text x="${zoneCx}" y="${ry + ch / 2 - 24}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="8" text-anchor="middle">${z.label}</text>`;
    labels += `<text x="${zoneCx}" y="${ry + ch / 2 - 14}" fill="#6b6b6b" font-family="monospace" font-size="6" text-anchor="middle">${fmtDim(zoneLenFt)} x ${dims.external_width}</text>`;
    labels += `<text x="${zoneCx}" y="${ry + ch / 2 - 5}" fill="#0066cc" font-family="monospace" font-size="6" text-anchor="middle">${zoneArea} SF</text>`;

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

  // Grid lines
  let grids = '';
  const gridLetters = ['A', 'B', 'C', 'D'];
  const gridNums = ['1', '2', '3', '4'];
  for (let i = 0; i <= Math.min(3, Math.ceil(lenFt / 10)); i++) {
    const gx = rx + (cw * i) / Math.min(3, Math.ceil(lenFt / 10));
    grids += gridLine(gx, ry - 20, ry + ch + 20, gridLetters[i] || '', true);
  }

  // Door & window schedule
  schedule = `
    <g transform="translate(${rx} ${ry + ch + 42})">
      <rect x="-4" y="-8" width="${cw + 8}" height="20" fill="#fff" stroke="#151515" stroke-width="0.5"/>
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">SCHEDULE:</text>
      <text x="60" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">D1: 3'0"x6'8" ENTRY DOOR</text>
      <text x="220" y="0" fill="#6b6b6b" font-family="monospace" font-size="6">W1-${winCount}: 3'0"x4'0" VINYL SLIDER</text>
      <text x="0" y="8" fill="#6b6b6b" font-family="monospace" font-size="6">CEILING HT: ${fmtDim(heightFt)}  ·  TOTAL AREA: ${(lenFt * widFt).toFixed(0)} SF  ·  CONDITION: ${escapeXml(product.condition || 'NEW')}</text>
    </g>`;

  // Section cut reference
  const secCut = sectionCut(rx + cw * 0.5, ry - 12, 'right', 'A');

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
    ${grids}
    ${hDim(rx, rx + cw, ry - 30, fmtDim(lenFt))}
    ${vDim(ry, ry + ch, rx - 30, dims.external_width)}
    ${northArrow(rx + cw + 32, ry + 20, 12)}
    ${scaleBar(rx + cw - 60, ry + ch + 30)}
    ${secCut}
    ${schedule}
    <text x="${rx + cw / 2}" y="${ry - 42}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">PLAN VIEW — FLOOR LAYOUT</text>
    <text x="${rx + cw / 2}" y="${ry + ch + 68}" fill="#6b6b6b" font-family="monospace" font-size="7" text-anchor="middle">OCCUPANCY: ${kind === 'home' ? 'R-3 RESIDENTIAL' : kind === 'office' ? 'B BUSINESS' : 'S STORAGE'}  ·  CONSTRUCTION TYPE: IIB  ·  MAX OCCUPANT LOAD: ${kind === 'home' ? '3-5' : kind === 'office' ? Math.floor(lenFt * widFt / 100) : 'N/A'}</text>`;
  return { key: 'bp-floor', title: 'Floor Plan', desc: 'Dimensioned plan view with grid lines, room partitions, door swings (D1), window placements (W1-' + winCount + '), furniture/fixtures, room areas, and occupancy classification per IBC 2021.', svg: frame(inner, product, 'Floor Plan', sheetNum, totalSheets) };
}

/* ============================================================
   ELECTRICAL LAYOUT — Enhanced with circuit schedule + load calc
   ============================================================ */

export function electricalLayout(product, dims, sheetNum, totalSheets) {
  const { rx, ry, cw, ch, lenFt } = containerRect(dims);
  const kind = getProductKind(product);
  const zones = zonesFor(kind, lenFt);
  const isLarge = lenFt >= 40;
  const panelAmps = isLarge ? 200 : 100;

  const panelX = rx - 2;
  const panelY = ry + 6;
  let panelGfx = panel(panelX, panelY, 14, 22);
  panelGfx += `<text x="${panelX - 4}" y="${panelY + 14}" fill="#C1121F" font-family="monospace" font-size="6" text-anchor="end">${panelAmps}A</text>`;
  panelGfx += `<text x="${panelX - 4}" y="${panelY + 22}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="end">240/120V</text>`;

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

  // Circuit schedule table
  const schedY = ry + ch + 42;
  const schedule = `
    <g transform="translate(${rx} ${schedY})">
      <rect x="-4" y="-8" width="${cw + 8}" height="28" fill="#fff" stroke="#151515" stroke-width="0.5"/>
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">CIRCUIT SCHEDULE:</text>
      <text x="0" y="8" fill="#6b6b6b" font-family="monospace" font-size="5.5">C1: LIGHTING 15A/14AWG · C2: RECEPT 20A/12AWG · C3: GFCI 20A/12AWG</text>
      <text x="0" y="15" fill="#6b6b6b" font-family="monospace" font-size="5.5">C4: HVAC DEDICATED 30A/10AWG · C5: WATER HEATER 20A/12AWG · C6: SMOKE DET 15A/14AWG</text>
      <text x="0" y="21" fill="#C1121F" font-family="monospace" font-size="5.5" font-weight="bold">LOAD CALC: ${isLarge ? '14,200' : '8,500'}VA · DEMAND: ${isLarge ? '11,360' : '6,800'}VA · NEC 220</text>
    </g>`;

  const legendY = ry + ch + 80;

  const inner = `
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#F4F4F4" stroke="#151515" stroke-width="2"/>
    ${labels}
    ${circuits}
    ${devices}
    ${panelGfx}
    ${hDim(rx, rx + cw, ry - 18, fmtDim(lenFt))}
    ${vDim(ry, ry + ch, rx - 18, dims.external_width)}
    ${schedule}
    <text x="${rx + cw / 2}" y="${ry - 42}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">POWER PLAN — ELECTRICAL LAYOUT</text>
    <text x="${rx + cw / 2}" y="${legendY}" fill="#6b6b6b" font-family="monospace" font-size="7" text-anchor="middle">PANEL: ${panelAmps}A/240V · GFCI PER NEC 210.8 · SMOKE DET PER NFPA 72 · ${kind === 'office' ? 'CAT6 PER TIA-568' : 'ALL CIRCUITS ARC-FAULT PER NEC 210.12'}</text>`;
  return { key: 'bp-electrical', title: 'Electrical Layout', desc: `${panelAmps}A panel, receptacles, GFCI protection (NEC 210.8), LED ceiling lighting, switches, smoke detectors (NFPA 72), ${kind === 'office' ? 'Cat6 data ports' : 'AFCI circuits (NEC 210.12)'}, circuit schedule, and load calculation per NEC 220 for this ${kind} model.`, svg: frame(inner, product, 'Electrical Layout', sheetNum, totalSheets) };
}

/* ============================================================
   PLUMBING LAYOUT — Enhanced with fixture schedule + pipe sizing
   ============================================================ */

export function plumbingLayout(product, dims, sheetNum, totalSheets) {
  const kind = getProductKind(product);
  const { rx, ry, cw, ch, lenFt } = containerRect(dims);

  if (kind === 'pool') {
    const inner = `
      <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#bfe3f5" stroke="#151515" stroke-width="3"/>
      <rect x="${rx + 6}" y="${ry + 6}" width="${cw - 12}" height="${ch - 12}" fill="none" stroke="#2f7fb5" stroke-width="1.5" stroke-dasharray="6 3"/>
      <text x="${rx + cw / 2}" y="${ry + ch / 2 - 8}" fill="#1d5d8a" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="11" text-anchor="middle">POOL VESSEL</text>
      <text x="${rx + cw / 2}" y="${ry + ch / 2 + 6}" fill="#1d5d8a" font-family="monospace" font-size="8" text-anchor="middle">WATERLINE</text>
      <circle cx="${rx + cw * 0.5}" cy="${ry + ch * 0.82}" r="5" fill="#151515"/>
      <text x="${rx + cw * 0.5}" y="${ry + ch * 0.82 + 14}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">MAIN DRAIN (ASME A112.19.8)</text>
      <rect x="${rx + 6}" y="${ry + ch * 0.25}" width="16" height="10" fill="#fff" stroke="#151515" stroke-width="0.8"/>
      <text x="${rx + 14}" y="${ry + ch * 0.25 + 7}" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle">SKIM</text>
      <circle cx="${rx + cw * 0.3}" cy="${ry + 4}" r="3" fill="#1d5d8a"/>
      <circle cx="${rx + cw * 0.7}" cy="${ry + 4}" r="3" fill="#1d5d8a"/>
      <text x="${rx + cw * 0.5}" y="${ry - 3}" fill="#1d5d8a" font-family="monospace" font-size="6" text-anchor="middle">RETURN JETS (2x)</text>
      <rect x="${rx + cw + 6}" y="${ry + ch * 0.2}" width="52" height="18" fill="#fff" stroke="#151515" stroke-width="1.5"/>
      <text x="${rx + cw + 32}" y="${ry + ch * 0.2 + 11}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">PUMP 1.5HP</text>
      <rect x="${rx + cw + 6}" y="${ry + ch * 0.42}" width="52" height="18" fill="#fff" stroke="#151515" stroke-width="1.5"/>
      <text x="${rx + cw + 32}" y="${ry + ch * 0.42 + 11}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">FILTER 100SF</text>
      <rect x="${rx + cw + 6}" y="${ry + ch * 0.64}" width="52" height="18" fill="#fff" stroke="#151515" stroke-width="1.5"/>
      <text x="${rx + cw + 32}" y="${ry + ch * 0.64 + 11}" fill="#151515" font-family="monospace" font-size="7" text-anchor="middle">HEATER 400K BTU</text>
      <line x1="${rx + 6}" y1="${ry + ch * 0.3}" x2="${rx + cw + 6}" y2="${ry + ch * 0.3}" stroke="#1d5d8a" stroke-width="2"/>
      <text x="${rx + 20}" y="${ry + ch * 0.3 - 3}" fill="#1d5d8a" font-family="monospace" font-size="5">2" PVC SCH40 SUCTION</text>
      <line x1="${rx + cw}" y1="${ry + ch * 0.4}" x2="${rx + cw + 6}" y2="${ry + ch * 0.4}" stroke="#C1121F" stroke-width="2"/>
      <line x1="${rx + cw + 58}" y1="${ry + ch * 0.5}" x2="${rx + cw + 62}" y2="${ry + ch * 0.5}" stroke="#1d5d8a" stroke-width="2"/>
      <text x="${rx + cw + 62}" y="${ry + ch * 0.5 + 4}" fill="#1d5d8a" font-family="monospace" font-size="6">2" RETURN</text>
      <line x1="${rx + cw + 58}" y1="${ry + ch * 0.72}" x2="${rx + cw + 62}" y2="${ry + ch * 0.72}" stroke="#2f7d3a" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="${rx + cw + 62}" y="${ry + ch * 0.72 + 4}" fill="#2f7d3a" font-family="monospace" font-size="6">1.5" WASTE</text>
      ${hDim(rx, rx + cw, ry - 18, fmtDim(lenFt))}
      ${vDim(ry, ry + ch, rx - 18, dims.external_width)}
      <g transform="translate(${rx} ${ry + ch + 30})">
        <rect x="-4" y="-10" width="${cw + 8}" height="28" fill="#fff" stroke="#151515" stroke-width="0.5"/>
        <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">EQUIP SCHEDULE:</text>
        <text x="0" y="8" fill="#6b6b6b" font-family="monospace" font-size="5.5">PUMP: 1.5HP 230V · FILTER: CARTRIDGE 100SF · HEATER: 400K BTU NAT GAS</text>
        <text x="0" y="15" fill="#6b6b6b" font-family="monospace" font-size="5.5">TURNOVER: 4HR · PIPING: PVC SCH40 · NSF/ANSI 50 COMPLIANT</text>
      </g>
      <text x="${rx + cw / 2}" y="${ry - 42}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">PLUMBING PLAN — POOL FILTRATION</text>`;
    return { key: 'bp-plumbing', title: 'Plumbing & Filtration Layout', desc: 'Pool vessel, main drain (ASME A112.19.8), skimmer, return jets, equipment pad (1.5HP pump, 100SF filter, 400K BTU heater), PVC Schedule 40 piping, and equipment schedule per NSF/ANSI 50.', svg: frame(inner, product, 'Plumbing Layout', sheetNum, totalSheets) };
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

  const hotSupply = `<line x1="${rx - 4}" y1="${ry + 6}" x2="${rx + cw}" y2="${ry + 6}" stroke="#C1121F" stroke-width="1.5"/><text x="${rx - 4}" y="${ry + 4}" fill="#C1121F" font-family="monospace" font-size="5">1/2" PEX HOT</text>`;
  const coldSupply = `<line x1="${rx - 4}" y1="${ry + 12}" x2="${rx + cw}" y2="${ry + 12}" stroke="#1d5d8a" stroke-width="1.5"/><text x="${rx - 4}" y="${ry + 10}" fill="#1d5d8a" font-family="monospace" font-size="5">1/2" PEX COLD</text>`;
  const drain = `<line x1="${rx - 4}" y1="${ry + ch - 4}" x2="${rx + cw}" y2="${ry + ch - 4}" stroke="#2f7d3a" stroke-width="1.5" stroke-dasharray="5 3"/><text x="${rx - 4}" y="${ry + ch - 7}" fill="#2f7d3a" font-family="monospace" font-size="5">3" ABS DWV</text>`;
  const cleanout = `<circle cx="${rx + cw * 0.5}" cy="${ry + ch - 4}" r="3" fill="none" stroke="#2f7d3a" stroke-width="1"/><text x="${rx + cw * 0.5}" y="${ry + ch + 5}" fill="#2f7d3a" font-family="monospace" font-size="5" text-anchor="middle">CO</text>`;

  const inner = `
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="#F4F4F4" stroke="#151515" stroke-width="2"/>
    ${labels}
    ${fixtures}
    ${hotSupply}
    ${coldSupply}
    ${drain}
    ${cleanout}
    ${hDim(rx, rx + cw, ry - 18, fmtDim(lenFt))}
    ${vDim(ry, ry + ch, rx - 18, dims.external_width)}
    <g transform="translate(${rx} ${ry + ch + 30})">
      <rect x="-4" y="-10" width="${cw + 8}" height="28" fill="#fff" stroke="#151515" stroke-width="0.5"/>
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">FIXTURE SCHEDULE:</text>
      <text x="0" y="8" fill="#6b6b6b" font-family="monospace" font-size="5.5">WC: 1.28 GPF · LAV: 1.5 GPM · SHWR: 2.0 GPM · KIT SINK: 2.2 GPM · WH: 40 GAL 4500W</text>
      <text x="0" y="15" fill="#6b6b6b" font-family="monospace" font-size="5.5">SUPPLY: 1/2" PEX-A · DWV: 3" ABS · VENT: 2" ABS THROUGH ROOF · CLEANOUT PER IPC 708</text>
    </g>
    <text x="${rx + cw / 2}" y="${ry - 42}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">PLUMBING PLAN — WATER SUPPLY + DWV</text>
    <text x="${rx + cw / 2}" y="${ry + ch + 68}" fill="#6b6b6b" font-family="monospace" font-size="7" text-anchor="middle">IPC 2021 · WATER: 50 PSI MIN · DRAINAGE: 1/4" PER FT SLOPE · BACKFLOW PREVENTER PER IPC 608</text>`;
  return { key: 'bp-plumbing', title: 'Plumbing Layout', desc: 'Hot/cold PEX-A supply (1/2"), ABS DWV (3"), vent through roof (2"), fixtures (1.28 GPF toilet, 1.5 GPM lav, 2.0 GPM shower, 2.2 GPM kitchen sink, 40 gal water heater), cleanout, and fixture schedule per IPC 2021.', svg: frame(inner, product, 'Plumbing Layout', sheetNum, totalSheets) };
}

/* ============================================================
   STRUCTURAL DIAGRAM — Enhanced with section cuts + load calcs
   ============================================================ */

export function structuralDiagram(product, dims, sheetNum, totalSheets) {
  const { rx, ry, cw, ch, lenFt } = containerRect(dims);
  const kind = getProductKind(product);
  const isPool = kind === 'pool';
  const typeText = (product.container_type || '').toLowerCase();
  const isHighCube = typeText.includes('high cube') || typeText.includes('hc');
  const isDoubleDoor = typeText.includes('double') || typeText.includes('tunnel');
  const hasInsulation = kind === 'home' || kind === 'office';
  const heightFt = isHighCube ? 9.5 : 8.5;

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
    ? `<rect x="${rx + 4}" y="${ry + 4}" width="${cw - 8}" height="${ch - 8}" fill="none" stroke="#FFD500" stroke-width="0.8" stroke-dasharray="4 2"/><text x="${rx + 8}" y="${ry + 12}" fill="#b8a000" font-family="monospace" font-size="6">R-${isHighCube ? '21' : '13'} CLOSED-CELL SPRAY FOAM</text>`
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
      <text x="${rx + cw + 22}" y="${ry - 14}" text-anchor="start">TUBULAR STEEL FRAME A36</text>
    </g>`;

  // Section cut symbols
  const secA = sectionCut(rx + cw * 0.3, ry - 12, 'right', 'B');
  const secB = sectionCut(rx + cw * 0.7, ry - 12, 'right', 'C');

  // Load calculation notes
  const loadNotes = `
    <g transform="translate(${rx} ${ry + ch + 30})">
      <rect x="-4" y="-10" width="${cw + 8}" height="35" fill="#fff" stroke="#151515" stroke-width="0.5"/>
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">STRUCTURAL LOADS (ASCE 7-22):</text>
      <text x="0" y="8" fill="#6b6b6b" font-family="monospace" font-size="5.5">DEAD: 15 PSF · LIVE: ${kind === 'home' ? '40' : kind === 'office' ? '50' : '125'} PSF · ROOF: 20 PSF · SNOW: 20 PSF (Pg)</text>
      <text x="0" y="15" fill="#6b6b6b" font-family="monospace" font-size="5.5">WIND: 115 MPH ULT EXP B · SEISMIC: SDC B · CORNER CAST: 86,000 LB CAP EA</text>
      <text x="0" y="22" fill="#C1121F" font-family="monospace" font-size="5.5" font-weight="bold">STEEL: ASTM A36 Fy=36ksi · WELD: AWS D1.1 E70XX · FASTENERS: A325 BOLTS</text>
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
    ${hDim(rx, rx + cw, ry - 30, fmtDim(lenFt))}
    ${vDim(ry, ry + ch, rx - 30, dims.external_width)}
    ${callouts}
    ${secA}
    ${secB}
    ${loadNotes}
    <text x="${rx + cw / 2}" y="${ry - 42}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">STRUCTURAL PLAN — FRAMING + MATERIALS</text>
    <text x="${rx}" y="${ry + ch + 75}" fill="#6b6b6b" font-family="monospace" font-size="7">ISO 1496-1:2013 · 8 CORNER CASTINGS / 86K LB EA / STACKABLE 9-HIGH${isHighCube ? ' · HIGH CUBE 9\'6"' : ''}${isDoubleDoor ? ' · DOUBLE DOOR' : ''}</text>
    <text x="${rx + cw}" y="${ry + ch + 75}" fill="#C1121F" font-family="monospace" font-size="7" text-anchor="end">SEE SECT B &amp; C FOR ASSEMBLY DETAILS</text>`;
  return { key: 'bp-structural', title: 'Structural Diagram', desc: 'Steel frame (ASTM A36), ISO 1161 corner castings (86,000 lb each), cross-members, corrugated Corten walls, door system, ' + (hasInsulation ? 'R-' + (isHighCube ? '21' : '13') + ' insulation, ' : '') + 'load calculations (ASCE 7-22), material specs, and section cut references for this ' + kind + ' model.', svg: frame(inner, product, 'Structural Diagram', sheetNum, totalSheets) };
}

/* ============================================================
   FOUNDATION PLAN — NEW: concrete pad, rebar, anchor bolts
   ============================================================ */

export function foundationPlan(product, dims, sheetNum, totalSheets) {
  const kind = getProductKind(product);
  const { rx, ry, cw, ch, lenFt, widFt } = containerRect(dims);
  const isPool = kind === 'pool';
  const slabThick = isPool ? 8 : 6;
  const rebarSize = isPool ? '#5' : '#4';
  const rebarSpacing = 12;
  const overhang = 1.0; // 1 ft overhang on all sides
  const padLen = lenFt + overhang * 2;
  const padWid = widFt + overhang * 2;
  const scale = Math.min(700 / padLen, 380 / padWid) * 0.84;
  const pcw = padLen * scale;
  const pch = padWid * scale;
  const prx = rx + cw / 2 - pcw / 2;
  const pry = ry + ch / 2 - pch / 2;

  // Rebar grid
  const rebar = rebarGrid(prx + 6, pry + 6, pcw - 12, pch - 12, 14);

  // Anchor bolts at corner casting locations
  let anchors = '';
  const cornerPoints = [
    [rx, ry], [rx + cw, ry], [rx, ry + ch], [rx + cw, ry + ch],
  ];
  cornerPoints.forEach(([ax, ay]) => { anchors += anchorBolt(ax, ay); });
  // Intermediate anchors along long sides
  const intCount = lenFt >= 40 ? 5 : 3;
  for (let i = 1; i < intCount; i++) {
    const ax = rx + (cw * i) / intCount;
    anchors += anchorBolt(ax, ry);
    anchors += anchorBolt(ax, ry + ch);
  }

  // Drainage slope arrows
  let slopeArrows = '';
  const slopes = [
    { x: prx + 10, y: pry + 10, dx: -15, dy: -10 },
    { x: prx + pcw - 10, y: pry + 10, dx: 15, dy: -10 },
    { x: prx + 10, y: pry + pch - 10, dx: -15, dy: 10 },
    { x: prx + pcw - 10, y: pry + pch - 10, dx: 15, dy: 10 },
  ];
  slopes.forEach(s => {
    slopeArrows += `<line x1="${s.x}" y1="${s.y}" x2="${s.x + s.dx}" y2="${s.y + s.dy}" stroke="#1d5d8a" stroke-width="1"/><polygon points="${s.x + s.dx},${s.y + s.dy} ${s.x + s.dx - 3},${s.y + s.dy + 2} ${s.x + s.dx - 3},${s.y + s.dy - 2}" fill="#1d5d8a"/><text x="${s.x + s.dx - 8}" y="${s.y + s.dy - 3}" fill="#1d5d8a" font-family="monospace" font-size="5">1/4"/FT</text>`;
  });

  const inner = `
    <text x="${rx + cw / 2}" y="${ry - 42}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">FOUNDATION PLAN — REINFORCED CONCRETE PAD</text>
    <!-- Concrete pad -->
    <rect x="${prx}" y="${pry}" width="${pcw}" height="${pch}" fill="#e0e0e0" stroke="#151515" stroke-width="2.5"/>
    <rect x="${prx + 3}" y="${pry + 3}" width="${pcw - 6}" height="${pch - 6}" fill="#d4d4d4" stroke="#9a9a9a" stroke-width="0.5"/>
    <!-- Crushed stone base indication -->
    <text x="${prx + 8}" y="${pry + 14}" fill="#6b6b6b" font-family="monospace" font-size="6">6" CRUSHED STONE BASE (3/4" MINUS)</text>
    <!-- Vapor barrier -->
    <rect x="${prx + 6}" y="${pry + 6}" width="${pcw - 12}" height="${pch - 12}" fill="none" stroke="#2f7d3a" stroke-width="0.8" stroke-dasharray="6 3"/>
    <text x="${prx + pcw - 8}" y="${pry + 14}" fill="#2f7d3a" font-family="monospace" font-size="6" text-anchor="end">6MIL POLY VAPOR BARRIER</text>
    <!-- Rebar grid -->
    ${rebar}
    <text x="${prx + pcw / 2}" y="${pry + pch / 2}" fill="#2f7d3a" font-family="monospace" font-size="7" text-anchor="middle" font-weight="bold">${rebarSize} @ ${rebarSpacing}" O.C. EW</text>
    <!-- Container outline on pad -->
    <rect x="${rx}" y="${ry}" width="${cw}" height="${ch}" fill="none" stroke="#C1121F" stroke-width="2"/>
    <!-- Anchor bolts -->
    ${anchors}
    <!-- Slope arrows -->
    ${slopeArrows}
    <!-- Dimensions -->
    ${hDim(prx, prx + pcw, pry - 18, fmtDim(padLen) + ' (PAD)')}
    ${hDim(rx, rx + cw, pry - 30, fmtDim(lenFt) + ' (CONTAINER)')}
    ${vDim(pry, pry + pch, prx - 18, fmtDim(padWid))}
    ${northArrow(rx + cw + 32, ry + 20, 12)}
    ${scaleBar(rx + cw - 60, pry + pch + 30)}
    <!-- Foundation notes -->
    <g transform="translate(${rx} ${pry + pch + 30})">
      <rect x="-4" y="-10" width="${cw + 8}" height="35" fill="#fff" stroke="#151515" stroke-width="0.5"/>
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">FOUNDATION SPECIFICATIONS:</text>
      <text x="0" y="8" fill="#6b6b6b" font-family="monospace" font-size="5.5">SLAB: ${slabThick}" REINFORCED CONCRETE f'c=3000 PSI (ACI 318)</text>
      <text x="0" y="15" fill="#6b6b6b" font-family="monospace" font-size="5.5">REBAR: ${rebarSize} @ ${rebarSpacing}" O.C. EACH WAY · 1.5" COVER · ASTM A615 GR60</text>
      <text x="0" y="22" fill="#C1121F" font-family="monospace" font-size="5.5" font-weight="bold">ANCHOR: 5/8" DIA A307 EMBED 7" · BEARING: 2000 PSF MIN SOIL · DRAINAGE: 1/4"/FT</text>
    </g>`;
  return { key: 'bp-foundation', title: 'Foundation Plan', desc: `Reinforced concrete pad (${slabThick}" thick, f'c=3000 psi per ACI 318), ${rebarSize} rebar @ ${rebarSpacing}" O.C. each way (ASTM A615 Gr60), 6mil vapor barrier, 6" crushed stone base, 5/8" anchor bolts at corner castings, and 1/4"/ft drainage slope for this ${kind} model.`, svg: frame(inner, product, 'Foundation Plan', sheetNum, totalSheets) };
}

/* ============================================================
   ELEVATION VIEWS — NEW: front, rear, side with heights
   ============================================================ */

export function elevationViews(product, dims, sheetNum, totalSheets) {
  const kind = getProductKind(product);
  const lenFt = parseFeet(dims.external_length) || 20;
  const widFt = parseFeet(dims.external_width) || 8;
  const typeText = (product.container_type || '').toLowerCase();
  const isHighCube = typeText.includes('high cube') || typeText.includes('hc');
  const heightFt = isHighCube ? 9.5 : 8.5;
  const isDoubleDoor = typeText.includes('double') || typeText.includes('tunnel');

  const scale = Math.min(700 / lenFt, 380 / heightFt) * 0.75;
  const ew = lenFt * scale;
  const eh = heightFt * scale;
  const baseY = 160; // grade line
  const frontX = 60;

  // Corrugation lines for elevations
  let corrugation = '';
  const ribCount = Math.max(12, Math.round(lenFt * 1.5));
  for (let i = 0; i <= ribCount; i++) {
    const x = frontX + (ew * i) / ribCount;
    corrugation += `<line x1="${x}" y1="${baseY - eh}" x2="${x}" y2="${baseY - eh + 6}" stroke="#9a9a9a" stroke-width="0.3"/>`;
    corrugation += `<line x1="${x}" y1="${baseY - 6}" x2="${x}" y2="${baseY}" stroke="#9a9a9a" stroke-width="0.3"/>`;
  }

  // Front elevation
  const frontDoor = `<rect x="${frontX + ew - 30}" y="${baseY - eh * 0.65}" width="24" height="${eh * 0.65}" fill="#151515" stroke="#151515" stroke-width="0.8"/>`;
  let frontWindows = '';
  const winCount = lenFt >= 40 ? 3 : 2;
  for (let i = 0; i < winCount; i++) {
    const wx = frontX + ew * (0.15 + i * (0.5 / (winCount - 1 || 1)));
    frontWindows += `<rect x="${wx}" y="${baseY - eh * 0.7}" width="20" height="16" fill="#FFD500" stroke="#151515" stroke-width="0.8"/>`;
  }

  // Side elevation (narrower)
  const sideScale = Math.min(200 / widFt, 200 / heightFt) * 0.75;
  const sw = widFt * sideScale;
  const sh = heightFt * sideScale;
  const sideBaseY = 160;
  const sideX = 460;
  let sideCorrugation = '';
  const sideRibCount = Math.max(8, Math.round(widFt * 2));
  for (let i = 0; i <= sideRibCount; i++) {
    const x = sideX + (sw * i) / sideRibCount;
    sideCorrugation += `<line x1="${x}" y1="${sideBaseY - sh}" x2="${x}" y2="${sideBaseY - sh + 4}" stroke="#9a9a9a" stroke-width="0.3"/>`;
  }

  // Rear elevation
  const rearX = 60;
  const rearBaseY = 380;
  const rearDoor = isDoubleDoor
    ? `<rect x="${rearX + 6}" y="${rearBaseY - eh * 0.65}" width="24" height="${eh * 0.65}" fill="#151515" stroke="#151515" stroke-width="0.8"/>`
    : '';
  let rearCorrugation = '';
  for (let i = 0; i <= ribCount; i++) {
    const x = rearX + (ew * i) / ribCount;
    rearCorrugation += `<line x1="${x}" y1="${rearBaseY - eh}" x2="${x}" y2="${rearBaseY - eh + 6}" stroke="#9a9a9a" stroke-width="0.3"/>`;
    rearCorrugation += `<line x1="${x}" y1="${rearBaseY - 6}" x2="${x}" y2="${rearBaseY}" stroke="#9a9a9a" stroke-width="0.3"/>`;
  }

  const inner = `
    <!-- FRONT ELEVATION -->
    <text x="${frontX + ew / 2}" y="${baseY - eh - 35}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="9" text-anchor="middle">FRONT ELEVATION</text>
    <rect x="${frontX}" y="${baseY - eh}" width="${ew}" height="${eh}" fill="#F4F4F4" stroke="#151515" stroke-width="2.5"/>
    <rect x="${frontX}" y="${baseY - eh}" width="${ew}" height="5" fill="#151515"/>
    ${corrugation}
    ${frontDoor}
    ${frontWindows}
    <text x="${frontX + ew - 18}" y="${baseY - eh * 0.3}" fill="#fff" font-family="monospace" font-size="6" text-anchor="middle" transform="rotate(-90 ${frontX + ew - 18} ${baseY - eh * 0.3})">D1</text>
    <line x1="${frontX - 10}" y1="${baseY}" x2="${frontX + ew + 10}" y2="${baseY}" stroke="#2f7d3a" stroke-width="1.5"/>
    <text x="${frontX - 12}" y="${baseY + 5}" fill="#2f7d3a" font-family="monospace" font-size="6">GRADE</text>
    ${vDim(baseY - eh, baseY, frontX - 18, fmtDim(heightFt) + ' HT')}
    ${hDim(frontX, frontX + ew, baseY + 12, fmtDim(lenFt))}

    <!-- SIDE ELEVATION -->
    <text x="${sideX + sw / 2}" y="${sideBaseY - sh - 35}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="9" text-anchor="middle">SIDE ELEVATION</text>
    <rect x="${sideX}" y="${sideBaseY - sh}" width="${sw}" height="${sh}" fill="#F4F4F4" stroke="#151515" stroke-width="2.5"/>
    <rect x="${sideX}" y="${sideBaseY - sh}" width="${sw}" height="4" fill="#151515"/>
    ${sideCorrugation}
    <line x1="${sideX - 8}" y1="${sideBaseY}" x2="${sideX + sw + 8}" y2="${sideBaseY}" stroke="#2f7d3a" stroke-width="1.5"/>
    <text x="${sideX - 10}" y="${sideBaseY + 5}" fill="#2f7d3a" font-family="monospace" font-size="6">GRADE</text>
    ${vDim(sideBaseY - sh, sideBaseY, sideX - 18, fmtDim(heightFt))}
    ${hDim(sideX, sideX + sw, sideBaseY + 12, fmtDim(widFt))}

    <!-- REAR ELEVATION -->
    <text x="${rearX + ew / 2}" y="${rearBaseY - eh - 35}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="9" text-anchor="middle">REAR ELEVATION</text>
    <rect x="${rearX}" y="${rearBaseY - eh}" width="${ew}" height="${eh}" fill="#F4F4F4" stroke="#151515" stroke-width="2.5"/>
    <rect x="${rearX}" y="${rearBaseY - eh}" width="${ew}" height="5" fill="#151515"/>
    ${rearCorrugation}
    ${rearDoor}
    <line x1="${rearX - 10}" y1="${rearBaseY}" x2="${rearX + ew + 10}" y2="${rearBaseY}" stroke="#2f7d3a" stroke-width="1.5"/>
    <text x="${rearX - 12}" y="${rearBaseY + 5}" fill="#2f7d3a" font-family="monospace" font-size="6">GRADE</text>

    <!-- Elevation notes -->
    <g transform="translate(60 415)">
      <rect x="-4" y="-8" width="700" height="22" fill="#fff" stroke="#151515" stroke-width="0.5"/>
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">ELEVATION NOTES:</text>
      <text x="0" y="8" fill="#6b6b6b" font-family="monospace" font-size="5.5">EXT: 14-GA CORRUGATED CORTEN · PAINT: INDUSTRIAL ENAMEL · ROOF: CORRUGATED STEEL W/ WATERTIGHT SEAMS · FLOOR: 28mm MARINE PLY</text>
    </g>`;
  return { key: 'bp-elevations', title: 'Elevation Views', desc: `Front, side, and rear elevations with overall height (${fmtDim(heightFt)}${isHighCube ? ' — High Cube' : ''}), door (D1) and window placements, grade line, corrugated steel exterior, and material callouts for this ${kind} model.`, svg: frame(inner, product, 'Elevation Views', sheetNum, totalSheets) };
}

/* ============================================================
   CROSS-SECTION DETAILS — NEW: wall, floor, roof assemblies
   ============================================================ */

export function crossSection(product, dims, sheetNum, totalSheets) {
  const kind = getProductKind(product);
  const typeText = (product.container_type || '').toLowerCase();
  const isHighCube = typeText.includes('high cube') || typeText.includes('hc');
  const heightFt = isHighCube ? 9.5 : 8.5;
  const hasInsulation = kind === 'home' || kind === 'office';

  const baseY = 280;
  const wallX = 80;
  const wallW = 80;
  const wallH = 120;
  const floorY = baseY;
  const floorH = 24;
  const roofY = baseY - wallH - 20;
  const roofH = 20;

  // Wall section detail
  const wallSection = `
    <g transform="translate(${wallX} ${baseY - wallH})">
      <rect x="0" y="0" width="${wallW}" height="${wallH}" fill="none" stroke="#151515" stroke-width="1.5"/>
      <!-- Exterior corrugated steel -->
      <rect x="0" y="0" width="8" height="${wallH}" fill="#d4d4d4" stroke="#9a9a9a" stroke-width="0.5"/>
      <text x="4" y="${wallH / 2}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle" transform="rotate(-90 4 ${wallH / 2})">14-GA CORTEN</text>
      ${hasInsulation ? `
      <!-- Insulation -->
      <rect x="8" y="0" width="20" height="${wallH}" fill="#FFD500" fill-opacity="0.3" stroke="#b8a000" stroke-width="0.5" stroke-dasharray="3 2"/>
      <text x="18" y="${wallH / 2}" fill="#b8a000" font-family="monospace" font-size="5" text-anchor="middle" transform="rotate(-90 18 ${wallH / 2})">R-${isHighCube ? '21' : '13'} CC SPRAY FOAM</text>
      <!-- Interior finish -->
      <rect x="28" y="0" width="${wallW - 28}" height="${wallH}" fill="#f0f0f0" stroke="#9a9a9a" stroke-width="0.5"/>
      <text x="${(28 + wallW) / 2}" y="${wallH / 2}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle" transform="rotate(-90 ${(28 + wallW) / 2} ${wallH / 2})">1/2" GYPSUM</text>
      ` : `
      <!-- No insulation - bare interior -->
      <rect x="8" y="0" width="${wallW - 8}" height="${wallH}" fill="#f0f0f0" stroke="#9a9a9a" stroke-width="0.5"/>
      <text x="${(8 + wallW) / 2}" y="${wallH / 2}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle" transform="rotate(-90 ${(8 + wallW) / 2} ${wallH / 2})">BARE STEEL INTERIOR</text>
      `}
    </g>
    <text x="${wallX + wallW / 2}" y="${baseY - wallH - 12}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="8" text-anchor="middle">WALL SECTION</text>`;

  // Floor section detail
  const floorSection = `
    <g transform="translate(${wallX + 150} ${floorY})">
      <rect x="0" y="0" width="${wallW}" height="${floorH}" fill="none" stroke="#151515" stroke-width="1.5"/>
      <!-- Finish floor -->
      <rect x="0" y="0" width="${wallW}" height="5" fill="#e8d8b8" stroke="#9a9a9a" stroke-width="0.5"/>
      <text x="${wallW / 2}" y="3" fill="#6b6b6b" font-family="monospace" font-size="4" text-anchor="middle">VINYL/LAMINATE</text>
      <!-- Marine plywood -->
      <rect x="0" y="5" width="${wallW}" height="8" fill="#d4a76a" stroke="#9a9a9a" stroke-width="0.5"/>
      <text x="${wallW / 2}" y="10" fill="#6b6b6b" font-family="monospace" font-size="4" text-anchor="middle">28mm MARINE PLY</text>
      <!-- Steel cross-members -->
      <rect x="0" y="13" width="${wallW}" height="${floorH - 13}" fill="#9a9a9a" stroke="#151515" stroke-width="0.5"/>
      <line x1="15" y1="13" x2="15" y2="${floorH}" stroke="#151515" stroke-width="0.5"/>
      <line x1="35" y1="13" x2="35" y2="${floorH}" stroke="#151515" stroke-width="0.5"/>
      <line x1="55" y1="13" x2="55" y2="${floorH}" stroke="#151515" stroke-width="0.5"/>
      <text x="${wallW / 2}" y="${floorH - 3}" fill="#fff" font-family="monospace" font-size="4" text-anchor="middle">STEEL CROSS-MEMBERS</text>
    </g>
    <text x="${wallX + 150 + wallW / 2}" y="${floorY - 12}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="8" text-anchor="middle">FLOOR SECTION</text>`;

  // Roof section detail
  const roofSection = `
    <g transform="translate(${wallX + 300} ${roofY})">
      <rect x="0" y="0" width="${wallW}" height="${roofH}" fill="none" stroke="#151515" stroke-width="1.5"/>
      <!-- Corrugated steel roof -->
      <rect x="0" y="0" width="${wallW}" height="6" fill="#d4d4d4" stroke="#9a9a9a" stroke-width="0.5"/>
      <text x="${wallW / 2}" y="4" fill="#6b6b6b" font-family="monospace" font-size="4" text-anchor="middle">14-GA CORRUGATED STEEL</text>
      ${hasInsulation ? `
      <!-- Roof insulation -->
      <rect x="0" y="6" width="${wallW}" height="8" fill="#FFD500" fill-opacity="0.3" stroke="#b8a000" stroke-width="0.5" stroke-dasharray="3 2"/>
      <text x="${wallW / 2}" y="11" fill="#b8a000" font-family="monospace" font-size="4" text-anchor="middle">R-19 BATT INSUL</text>
      <!-- Ceiling -->
      <rect x="0" y="14" width="${wallW}" height="${roofH - 14}" fill="#f0f0f0" stroke="#9a9a9a" stroke-width="0.5"/>
      <text x="${wallW / 2}" y="${roofH - 3}" fill="#6b6b6b" font-family="monospace" font-size="4" text-anchor="middle">5/8" GYPSUM CEILING</text>
      ` : `
      <rect x="0" y="6" width="${wallW}" height="${roofH - 6}" fill="#f0f0f0" stroke="#9a9a9a" stroke-width="0.5"/>
      <text x="${wallW / 2}" y="${roofH - 3}" fill="#6b6b6b" font-family="monospace" font-size="4" text-anchor="middle">BARE STEEL</text>
      `}
    </g>
    <text x="${wallX + 300 + wallW / 2}" y="${roofY - 12}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="8" text-anchor="middle">ROOF SECTION</text>`;

  // Corner casting detail
  const cornerX = wallX + 450;
  const cornerY = baseY - 40;
  const cornerDetail = `
    <g transform="translate(${cornerX} ${cornerY})">
      <rect x="0" y="0" width="50" height="50" fill="#F4F4F4" stroke="#151515" stroke-width="1.5"/>
      <rect x="10" y="10" width="30" height="30" fill="#151515"/>
      <rect x="15" y="15" width="20" height="20" fill="#F4F4F4" stroke="#151515" stroke-width="0.8"/>
      <text x="25" y="65" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle">ISO 1161 CORNER CASTING</text>
      <text x="25" y="72" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle">86,000 LB CAPACITY</text>
    </g>
    <text x="${cornerX + 25}" y="${cornerY - 12}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="8" text-anchor="middle">CORNER DETAIL</text>`;

  const inner = `
    <text x="${wallX + 250}" y="60" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">CROSS-SECTION DETAILS — ASSEMBLY DIAGRAMS</text>
    ${wallSection}
    ${floorSection}
    ${roofSection}
    ${cornerDetail}
    <!-- Connection detail -->
    <g transform="translate(${wallX + 540} ${baseY - 80})">
      <rect x="0" y="0" width="50" height="60" fill="#F4F4F4" stroke="#151515" stroke-width="1.5"/>
      <line x1="10" y1="10" x2="40" y2="10" stroke="#151515" stroke-width="2"/>
      <line x1="10" y1="30" x2="40" y2="30" stroke="#151515" stroke-width="2"/>
      <circle cx="25" cy="20" r="4" fill="none" stroke="#C1121F" stroke-width="1"/>
      <text x="25" y="22" fill="#C1121F" font-family="monospace" font-size="5" text-anchor="middle">A325</text>
      <text x="25" y="48" fill="#6b6b6b" font-family="monospace" font-size="4" text-anchor="middle">BOLTED</text>
      <text x="25" y="54" fill="#6b6b6b" font-family="monospace" font-size="4" text-anchor="middle">CONNECTION</text>
    </g>
    <text x="${wallX + 565}" y="${baseY - 92}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="8" text-anchor="middle">CONN DETAIL</text>
    <!-- Section notes -->
    <g transform="translate(60 390)">
      <rect x="-4" y="-8" width="700" height="35" fill="#fff" stroke="#151515" stroke-width="0.5"/>
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">SECTION NOTES:</text>
      <text x="0" y="8" fill="#6b6b6b" font-family="monospace" font-size="5.5">WALL: 14-GA CORTEN EXTERIOR${hasInsulation ? ' + R-' + (isHighCube ? '21' : '13') + ' INSULATION + 1/2" GYPSUM INTERIOR' : ' (BARE INTERIOR)'}</text>
      <text x="0" y="15" fill="#6b6b6b" font-family="monospace" font-size="5.5">FLOOR: VINYL/LAMINATE + 28mm MARINE PLYWOOD + STEEL CROSS-MEMBERS @ 12" O.C.</text>
      <text x="0" y="22" fill="#C1121F" font-family="monospace" font-size="5.5" font-weight="bold">ROOF: 14-GA CORRUGATED STEEL${hasInsulation ? ' + R-19 BATT + 5/8" GYPSUM CEILING' : ''} · CORNER: ISO 1161 / 86K LB · CONN: A325 BOLTS AWS D1.1</text>
    </g>`;
  return { key: 'bp-section', title: 'Cross-Section Details', desc: `Wall assembly (${hasInsulation ? 'Corten steel + R-' + (isHighCube ? '21' : '13') + ' insulation + gypsum' : 'bare Corten steel'}), floor assembly (vinyl + 28mm marine ply + steel cross-members), roof assembly, ISO 1161 corner casting detail (86,000 lb capacity), and A325 bolted connection detail per AWS D1.1.`, svg: frame(inner, product, 'Cross-Section Details', sheetNum, totalSheets) };
}