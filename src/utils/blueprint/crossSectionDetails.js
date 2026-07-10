import { getContainerSpecs } from '@/utils/containerSpecs';
import { getProductKind } from '@/utils/productIntelligence';

/**
 * Generates a detailed cross-section structural diagram SVG showing
 * internal steel framing, insulation layers, and assembly details.
 * Works for all product types (homes, offices, pools, custom).
 */
export function generateCrossSectionDetails(product) {
  const specs = getContainerSpecs(product);
  const dims = specs.dimensions;
  const kind = getProductKind(product);
  const isPool = kind === 'pool';
  const isHighCube = (product.container_type || '').toLowerCase().includes('high cube');
  const lenFt = dims.lengthFt || 20;
  const widFt = dims.widthFt || 8;
  const htFt = isHighCube ? 9.5 : 8.5;

  // Steel gauge and insulation specs by type
  const steelGauge = '14-GA';
  const steelType = isPool ? 'STAINLESS 316L' : 'CORTEN ASTM A606';
  const insulationR = isPool ? 'R-10' : (isHighCube ? 'R-21' : 'R-13');
  const insulationType = isPool ? 'CLOSED-CELL SPF' : 'FIBERGLASS BATT';
  const interiorFinish = isPool ? 'EPOXY GELCOAT' : '5/8" GYPSUM BOARD';
  const exteriorFinish = isPool ? 'GELCOAT + GEL COAT' : '14-GA CORRUGATED STEEL';
  const floorFinish = isPool ? 'NON-SKID EPOXY' : 'VINYL PLANK / LAMINATE';
  const floorStruct = '28mm MARINE PLYWOOD (WBP)';
  const frameSpec = isPool ? 'STEEL BOX TUBE · A500 GR B' : 'CORTEN STEEL · ASTM A606';

  // Layout positions
  const baseX = 40;
  const baseY = 90;
  const wallW = 120;   // width of each detail box
  const wallH = 340;   // height of each detail box
  const gap = 20;

  // ── WALL ASSEMBLY DETAIL (left) ──
  const wallX = baseX;
  const wallY = baseY;
  const layers = isPool
    ? [
        { h: 6, label: 'GELCOAT (3 MIL)', color: '#d4e6f1' },
        { h: 10, label: 'EPOXY BARRIER COAT', color: '#bfe3f5' },
        { h: 14, label: insulationR + ' ' + insulationType, color: '#FFD500', opacity: 0.3 },
        { h: 8, label: '6MIL VAPOR BARRIER', color: '#2f7d3a', opacity: 0.2 },
        { h: 30, label: steelGauge + ' ' + steelType + ' SHELL', color: '#9a9a9a' },
        { h: 20, label: 'STEEL STIFFENER RIBS @ 24" O.C.', color: '#6b6b6b' },
      ]
    : [
        { h: 4, label: exteriorFinish, color: '#d4d4d4' },
        { h: 16, label: insulationR + ' ' + insulationType, color: '#FFD500', opacity: 0.3 },
        { h: 4, label: '6MIL POLY VAPOR BARRIER', color: '#2f7d3a', opacity: 0.2 },
        { h: 8, label: 'METAL FURRING CHANNEL @ 16" O.C.', color: '#9a9a9a' },
        { h: 10, label: interiorFinish, color: '#f0f0f0' },
        { h: 0, label: '', color: '#fff' }, // spacer
        { h: 30, label: steelGauge + ' ' + steelType + ' WALL PANEL', color: '#9a9a9a' },
        { h: 18, label: 'VERTICAL STEEL STIFFENER @ 24" O.C.', color: '#6b6b6b' },
      ];

  let wallSvg = `<g transform="translate(${wallX} ${wallY})">`;
  wallSvg += `<rect x="0" y="0" width="${wallW}" height="${wallH}" fill="#fff" stroke="#151515" stroke-width="1.5"/>`;
  let yPos = 0;
  layers.forEach((layer, i) => {
    if (layer.h === 0) { yPos += 6; return; }
    const opacity = layer.opacity || 1;
    wallSvg += `<rect x="0" y="${yPos}" width="${wallW}" height="${layer.h}" fill="${layer.color}" fill-opacity="${opacity}" stroke="#151515" stroke-width="0.4"/>`;
    if (layer.label) {
      wallSvg += `<text x="${wallW / 2}" y="${yPos + layer.h / 2 + 2}" fill="#151515" font-family="monospace" font-size="4.5" text-anchor="middle" font-weight="bold">${layer.label}</text>`;
    }
    // Dimension line on right side
    wallSvg += `<line x1="${wallW + 3}" y1="${yPos}" x2="${wallW + 8}" y2="${yPos}" stroke="#C1121F" stroke-width="0.5"/>`;
    wallSvg += `<text x="${wallW + 12}" y="${yPos + layer.h / 2 + 1.5}" fill="#C1121F" font-family="monospace" font-size="4" text-anchor="start">${layer.h / 4}"</text>`;
    yPos += layer.h;
  });
  // Overall dimension
  wallSvg += `<line x1="${wallW + 25}" y1="0" x2="${wallW + 25}" y2="${wallH}" stroke="#C1121F" stroke-width="0.6"/>`;
  wallSvg += `<text x="${wallW + 30}" y="${wallH / 2}" fill="#C1121F" font-family="monospace" font-size="5" font-weight="bold" transform="rotate(90 ${wallW + 30} ${wallH / 2})">WALL: ${Math.round(yPos / 4)}" TOTAL</text>`;
  wallSvg += `</g>`;
  wallSvg += `<text x="${wallX + wallW / 2}" y="${wallY - 14}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">WALL ASSEMBLY</text>`;
  wallSvg += `<text x="${wallX + wallW / 2}" y="${wallY - 4}" fill="#6b6b6b" font-family="monospace" font-size="5.5" text-anchor="middle">VERTICAL CROSS-SECTION</text>`;

  // ── FLOOR ASSEMBLY DETAIL (center-left) ──
  const floorX = wallX + wallW + gap + 30;
  const floorY = baseY;
  const floorLayers = isPool
    ? [
        { h: 6, label: floorFinish, color: '#d4e6f1' },
        { h: 12, label: 'WATERPROOF MEMBRANE', color: '#bfe3f5' },
        { h: 16, label: insulationR + ' ' + insulationType, color: '#FFD500', opacity: 0.3 },
        { h: 28, label: floorStruct, color: '#e8d8b8' },
        { h: 20, label: 'STEEL CROSS-MEMBERS @ 12" O.C.', color: '#9a9a9a' },
        { h: 16, label: 'STEEL BASE RAIL (' + frameSpec + ')', color: '#6b6b6b' },
      ]
    : [
        { h: 4, label: floorFinish, color: '#e8d8b8' },
        { h: 28, label: floorStruct, color: '#d4a76a' },
        { h: 4, label: '6MIL POLY VAPOR BARRIER', color: '#2f7d3a', opacity: 0.2 },
        { h: 20, label: 'STEEL CROSS-MEMBERS @ 12" O.C.', color: '#9a9a9a' },
        { h: 16, label: 'STEEL BASE RAIL (' + frameSpec + ')', color: '#6b6b6b' },
      ];

  let floorSvg = `<g transform="translate(${floorX} ${floorY})">`;
  floorSvg += `<rect x="0" y="0" width="${wallW}" height="${wallH}" fill="#fff" stroke="#151515" stroke-width="1.5"/>`;
  let fY = 0;
  floorLayers.forEach((layer, i) => {
    if (layer.h === 0) return;
    const opacity = layer.opacity || 1;
    floorSvg += `<rect x="0" y="${fY}" width="${wallW}" height="${layer.h}" fill="${layer.color}" fill-opacity="${opacity}" stroke="#151515" stroke-width="0.4"/>`;
    if (layer.label) {
      floorSvg += `<text x="${wallW / 2}" y="${fY + layer.h / 2 + 2}" fill="#151515" font-family="monospace" font-size="4.5" text-anchor="middle" font-weight="bold">${layer.label}</text>`;
    }
    floorSvg += `<line x1="${wallW + 3}" y1="${fY}" x2="${wallW + 8}" y2="${fY}" stroke="#C1121F" stroke-width="0.5"/>`;
    floorSvg += `<text x="${wallW + 12}" y="${fY + layer.h / 2 + 1.5}" fill="#C1121F" font-family="monospace" font-size="4">${layer.h / 4}"</text>`;
    fY += layer.h;
  });
  floorSvg += `<line x1="${wallW + 25}" y1="0" x2="${wallW + 25}" y2="${fY}" stroke="#C1121F" stroke-width="0.6"/>`;
  floorSvg += `<text x="${wallW + 30}" y="${fY / 2}" fill="#C1121F" font-family="monospace" font-size="5" font-weight="bold" transform="rotate(90 ${wallW + 30} ${fY / 2})">FLOOR: ${Math.round(fY / 4)}" TOTAL</text>`;
  floorSvg += `</g>`;
  floorSvg += `<text x="${floorX + wallW / 2}" y="${floorY - 14}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">FLOOR ASSEMBLY</text>`;
  floorSvg += `<text x="${floorX + wallW / 2}" y="${floorY - 4}" fill="#6b6b6b" font-family="monospace" font-size="5.5" text-anchor="middle">HORIZONTAL CROSS-SECTION</text>`;

  // ── ROOF ASSEMBLY DETAIL (center-right) ──
  const roofX = floorX + wallW + gap + 30;
  const roofY = baseY;
  const roofLayers = isPool
    ? [
        { h: 6, label: 'GELCOAT TOPCOAT (UV)', color: '#d4e6f1' },
        { h: 12, label: 'EPOXY STRUCTURAL LAMINATE', color: '#bfe3f5' },
        { h: 14, label: insulationR + ' ' + insulationType, color: '#FFD500', opacity: 0.3 },
        { h: 30, label: steelGauge + ' ' + steelType + ' ROOF', color: '#9a9a9a' },
        { h: 18, label: 'STEEL ROOF BOW @ 24" O.C.', color: '#6b6b6b' },
      ]
    : [
        { h: 4, label: '14-GA CORRUGATED STEEL ROOF', color: '#d4d4d4' },
        { h: 16, label: 'R-19 BATT INSULATION', color: '#FFD500', opacity: 0.3 },
        { h: 4, label: '6MIL POLY VAPOR BARRIER', color: '#2f7d3a', opacity: 0.2 },
        { h: 8, label: 'METAL FURRING CHANNEL', color: '#9a9a9a' },
        { h: 10, label: '5/8" GYPSUM CEILING', color: '#f0f0f0' },
        { h: 0, label: '', color: '#fff' },
        { h: 28, label: steelGauge + ' ' + steelType + ' ROOF PANEL', color: '#9a9a9a' },
        { h: 18, label: 'STEEL ROOF BOW @ 24" O.C.', color: '#6b6b6b' },
      ];

  let roofSvg = `<g transform="translate(${roofX} ${roofY})">`;
  roofSvg += `<rect x="0" y="0" width="${wallW}" height="${wallH}" fill="#fff" stroke="#151515" stroke-width="1.5"/>`;
  let rY = 0;
  roofLayers.forEach((layer, i) => {
    if (layer.h === 0) { rY += 6; return; }
    const opacity = layer.opacity || 1;
    roofSvg += `<rect x="0" y="${rY}" width="${wallW}" height="${layer.h}" fill="${layer.color}" fill-opacity="${opacity}" stroke="#151515" stroke-width="0.4"/>`;
    if (layer.label) {
      roofSvg += `<text x="${wallW / 2}" y="${rY + layer.h / 2 + 2}" fill="#151515" font-family="monospace" font-size="4.5" text-anchor="middle" font-weight="bold">${layer.label}</text>`;
    }
    roofSvg += `<line x1="${wallW + 3}" y1="${rY}" x2="${wallW + 8}" y2="${rY}" stroke="#C1121F" stroke-width="0.5"/>`;
    roofSvg += `<text x="${wallW + 12}" y="${rY + layer.h / 2 + 1.5}" fill="#C1121F" font-family="monospace" font-size="4">${layer.h / 4}"</text>`;
    rY += layer.h;
  });
  roofSvg += `<line x1="${wallW + 25}" y1="0" x2="${wallW + 25}" y2="${rY}" stroke="#C1121F" stroke-width="0.6"/>`;
  roofSvg += `<text x="${wallW + 30}" y="${rY / 2}" fill="#C1121F" font-family="monospace" font-size="5" font-weight="bold" transform="rotate(90 ${wallW + 30} ${rY / 2})">ROOF: ${Math.round(rY / 4)}" TOTAL</text>`;
  roofSvg += `</g>`;
  roofSvg += `<text x="${roofX + wallW / 2}" y="${roofY - 14}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">ROOF ASSEMBLY</text>`;
  roofSvg += `<text x="${roofX + wallW / 2}" y="${roofY - 4}" fill="#6b6b6b" font-family="monospace" font-size="5.5" text-anchor="middle">VERTICAL CROSS-SECTION</text>`;

  // ── STEEL FRAME DIAGRAM (right) ──
  const frameX = roofX + wallW + gap + 30;
  const frameY = baseY;
  const frameW = 130;
  const frameH = 340;

  let frameSvg = `<g transform="translate(${frameX} ${frameY})">`;
  // Container outline
  frameSvg += `<rect x="10" y="10" width="${frameW - 20}" height="${frameH - 20}" fill="none" stroke="#151515" stroke-width="1.5"/>`;
  // Corner posts (thick verticals)
  frameSvg += `<rect x="10" y="10" width="8" height="${frameH - 20}" fill="#6b6b6b" stroke="#151515" stroke-width="0.5"/>`;
  frameSvg += `<rect x="${frameW - 18}" y="10" width="8" height="${frameH - 20}" fill="#6b6b6b" stroke="#151515" stroke-width="0.5"/>`;
  // Top and bottom rails
  frameSvg += `<rect x="10" y="10" width="${frameW - 20}" height="8" fill="#6b6b6b" stroke="#151515" stroke-width="0.5"/>`;
  frameSvg += `<rect x="10" y="${frameH - 18}" width="${frameW - 20}" height="8" fill="#6b6b6b" stroke="#151515" stroke-width="0.5"/>`;
  // Vertical stiffeners
  const stiffCount = 5;
  for (let i = 1; i < stiffCount; i++) {
    const sx = 10 + ((frameW - 20) * i) / stiffCount;
    frameSvg += `<line x1="${sx}" y1="18" x2="${sx}" y2="${frameH - 18}" stroke="#9a9a9a" stroke-width="1"/>`;
  }
  // Horizontal cross-members (floor level)
  const midY = frameH / 2;
  frameSvg += `<rect x="10" y="${midY - 3}" width="${frameW - 20}" height="6" fill="#9a9a9a" stroke="#151515" stroke-width="0.3"/>`;
  for (let i = 1; i < 4; i++) {
    const cx = 10 + ((frameW - 20) * i) / 4;
    frameSvg += `<line x1="${cx}" y1="${midY - 3}" x2="${cx}" y2="${midY + 3}" stroke="#151515" stroke-width="0.4"/>`;
  }
  // Labels
  frameSvg += `<text x="${frameW / 2}" y="6" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle" font-weight="bold">TOP RAIL</text>`;
  frameSvg += `<text x="${frameW / 2}" y="${frameH - 2}" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle" font-weight="bold">BASE RAIL</text>`;
  frameSvg += `<text x="6" y="${frameH / 2}" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle" font-weight="bold" transform="rotate(-90 6 ${frameH / 2})">CORNER POST</text>`;
  frameSvg += `<text x="${frameW / 2}" y="${midY + 14}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle">CROSS-MEMBERS @ 12" O.C.</text>`;
  frameSvg += `<text x="${frameW / 2}" y="${midY + 24}" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle">STIFFENERS @ 24" O.C.</text>`;
  // Corner casting detail
  frameSvg += `<rect x="6" y="6" width="12" height="12" fill="#F4F4F4" stroke="#151515" stroke-width="0.8"/>`;
  frameSvg += `<rect x="9" y="9" width="6" height="6" fill="#151515"/>`;
  frameSvg += `<rect x="${frameW - 18}" y="6" width="12" height="12" fill="#F4F4F4" stroke="#151515" stroke-width="0.8"/>`;
  frameSvg += `<rect x="${frameW - 15}" y="9" width="6" height="6" fill="#151515"/>`;
  frameSvg += `<rect x="6" y="${frameH - 18}" width="12" height="12" fill="#F4F4F4" stroke="#151515" stroke-width="0.8"/>`;
  frameSvg += `<rect x="9" y="${frameH - 15}" width="6" height="6" fill="#151515"/>`;
  frameSvg += `<rect x="${frameW - 18}" y="${frameH - 18}" width="12" height="12" fill="#F4F4F4" stroke="#151515" stroke-width="0.8"/>`;
  frameSvg += `<rect x="${frameW - 15}" y="${frameH - 15}" width="6" height="6" fill="#151515"/>`;
  frameSvg += `<text x="${frameW / 2}" y="${frameH + 12}" fill="#6b6b6b" font-family="monospace" font-size="4.5" text-anchor="middle">ISO 1161 CORNER CASTINGS (86K LB)</text>`;
  frameSvg += `</g>`;
  frameSvg += `<text x="${frameX + frameW / 2}" y="${frameY - 14}" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="10" text-anchor="middle">STEEL FRAME</text>`;
  frameSvg += `<text x="${frameX + frameW / 2}" y="${frameY - 4}" fill="#6b6b6b" font-family="monospace" font-size="5.5" text-anchor="middle">STRUCTURAL ISOMETRIC</text>`;

  // ── Title ──
  const titleSvg = `<text x="410" y="40" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="14" text-anchor="middle">CROSS-SECTION STRUCTURAL DIAGRAMS — STEEL FRAMING & INSULATION DETAILS</text>`;
  const subSvg = `<text x="410" y="56" fill="#6b6b6b" font-family="monospace" font-size="7" text-anchor="middle">${product.name.toUpperCase()}  ·  ${lenFt}'L × ${widFt}'W × ${htFt}'H  ·  ${steelGauge} ${steelType}</text>`;

  // ── Material specs table ──
  const specY = baseY + wallH + 30;
  const specsSvg = `
    <g transform="translate(40 ${specY})">
      <rect x="-4" y="-8" width="740" height="62" fill="#fff" stroke="#151515" stroke-width="0.5"/>
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">STRUCTURAL SPECIFICATIONS:</text>
      <text x="0" y="9" fill="#6b6b6b" font-family="monospace" font-size="5.5">EXTERIOR: ${exteriorFinish}</text>
      <text x="0" y="17" fill="#6b6b6b" font-family="monospace" font-size="5.5">INSULATION: ${insulationR} ${insulationType} (WALL) · R-19 BATT (ROOF)</text>
      <text x="0" y="25" fill="#6b6b6b" font-family="monospace" font-size="5.5">VAPOR BARRIER: 6MIL POLY (CLASS A · ASTM E1745)</text>
      <text x="0" y="33" fill="#6b6b6b" font-family="monospace" font-size="5.5">INTERIOR: ${interiorFinish}</text>
      <text x="370" y="0" fill="#6b6b6b" font-family="monospace" font-size="5.5">FRAME: ${frameSpec}</text>
      <text x="370" y="9" fill="#6b6b6b" font-family="monospace" font-size="5.5">FLOOR: ${floorStruct} ON STEEL CROSS-MEMBERS @ 12" O.C.</text>
      <text x="370" y="17" fill="#6b6b6b" font-family="monospace" font-size="5.5">CORNER: ISO 1161 CASTINGS · 86,000 LB CAPACITY</text>
      <text x="370" y="25" fill="#6b6b6b" font-family="monospace" font-size="5.5">CONNECTIONS: A325 BOLTS · AWS D1.1 WELDS</text>
      <text x="370" y="33" fill="#6b6b6b" font-family="monospace" font-size="5.5">WELDING: AWS D1.1 · INSPECTED PER AWS QC1</text>
      <text x="0" y="46" fill="#C1121F" font-family="monospace" font-size="5.5" font-weight="bold">NOTE: ALL STEEL CONFORMS TO ${steelType}. ${isPool ? 'POOL SHELL: SEAMLESS WELDED + HYDROSTATIC TESTED.' : 'INSULATION: FIRE-RATED PER ASTM E84.'} FIELD-VERIFY ALL DIMENSIONS.</text>
    </g>`;

  // ── Grid background ──
  const gridSvg = `
    <defs>
      <pattern id="cs-grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e0e0e0" stroke-width="0.3"/>
      </pattern>
    </defs>
    <rect width="820" height="580" fill="#ffffff"/>
    <rect width="820" height="580" fill="url(#cs-grid)"/>`;

  const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 580" width="820" height="580">
    ${gridSvg}
    ${titleSvg}
    ${subSvg}
    ${wallSvg}
    ${floorSvg}
    ${roofSvg}
    ${frameSvg}
    ${specsSvg}
  </svg>`;

  return {
    key: 'cs-detail',
    title: 'Cross-Section Structural Details',
    desc: `Detailed cross-section views showing the complete wall, floor, and roof assemblies including ${steelGauge} ${steelType} steel framing, ${insulationR} ${insulationType} insulation, vapor barrier, and interior finishes. Steel frame diagram shows corner posts, top/bottom rails, cross-members, and ISO 1161 corner castings.`,
    svg: fullSvg,
  };
}