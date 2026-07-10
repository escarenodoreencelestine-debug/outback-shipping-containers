import { getContainerSpecs } from '@/utils/containerSpecs';
import { getProductKind } from '@/utils/productIntelligence';

function escapeXml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates a detailed cross-section structural diagram SVG showing
 * internal steel framing, insulation layers, and assembly details.
 * Uses material hatching patterns for visual clarity.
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

  // Specs by type
  const steelGauge = '14-GA';
  const steelType = isPool ? 'STAINLESS 316L' : 'CORTEN ASTM A606';
  const insulationR = isPool ? 'R-10' : (isHighCube ? 'R-21' : 'R-13');
  const insulationType = isPool ? 'CLOSED-CELL SPF' : 'FIBERGLASS BATT';
  const interiorFinish = isPool ? 'EPOXY GELCOAT' : '5/8" GYPSUM BOARD';
  const exteriorFinish = isPool ? 'GELCOAT + GEL COAT' : '14-GA CORRUGATED STEEL';
  const floorFinish = isPool ? 'NON-SKID EPOXY' : 'VINYL PLANK / LAMINATE';
  const floorStruct = '28mm MARINE PLYWOOD (WBP)';
  const frameSpec = isPool ? 'STEEL BOX TUBE · A500 GR B' : 'CORTEN STEEL · ASTM A606';

  // ── Material hatching pattern definitions ──
  const patterns = `
    <defs>
      <pattern id="hatch-insulation" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="6" stroke="#b8a000" stroke-width="1"/>
      </pattern>
      <pattern id="hatch-steel" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M0,5 L5,0 M-1,1 L1,-1 M4,6 L6,4" stroke="#6b6b6b" stroke-width="0.5"/>
      </pattern>
      <pattern id="hatch-vapor" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="0.6" fill="#2f7d3a"/>
      </pattern>
      <pattern id="hatch-plywood" width="6" height="3" patternUnits="userSpaceOnUse">
        <line x1="0" y1="1.5" x2="6" y2="1.5" stroke="#a67c3a" stroke-width="0.4"/>
      </pattern>
      <pattern id="hatch-gypsum" width="8" height="2" patternUnits="userSpaceOnUse">
        <line x1="0" y1="1" x2="8" y2="1" stroke="#b0b0b0" stroke-width="0.3"/>
      </pattern>
      <pattern id="hatch-concrete" width="6" height="6" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1" fill="none" stroke="#8a8a8a" stroke-width="0.4"/>
      </pattern>
      <pattern id="cs-grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e0e0e0" stroke-width="0.3"/>
      </pattern>
    </defs>`;

  // Layout: 4 detail panels side by side
  const baseY = 95;
  const panelW = 125;
  const panelH = 330;
  const gap = 52;
  const baseX = 38;

  // ── Helper: draw a layered assembly panel with hatching + callouts ──
  function buildPanel(px, py, title, subtitle, layers) {
    let svg = `<g transform="translate(${px} ${py})">`;
    // Panel border
    svg += `<rect x="0" y="0" width="${panelW}" height="${panelH}" fill="#fff" stroke="#151515" stroke-width="1.5"/>`;
    // Title
    svg += `<text x="${panelW / 2}" y="-16" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="9" text-anchor="middle">${escapeXml(title)}</text>`;
    svg += `<text x="${panelW / 2}" y="-6" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle">${escapeXml(subtitle)}</text>`;

    let yOff = 8;
    layers.forEach((layer, i) => {
      const h = layer.h;
      if (h === 0) { yOff += 5; return; }

      // Base fill color
      svg += `<rect x="0" y="${yOff}" width="${panelW}" height="${h}" fill="${layer.color}" stroke="#151515" stroke-width="0.4"/>`;
      // Hatching overlay
      if (layer.hatch) {
        svg += `<rect x="0" y="${yOff}" width="${panelW}" height="${h}" fill="url(#${layer.hatch})"/>`;
      }
      // Steel stud / stiffener vertical lines within the layer
      if (layer.studs) {
        const studCount = 3;
        for (let s = 1; s <= studCount; s++) {
          const sx = (panelW * s) / (studCount + 1);
          svg += `<rect x="${sx - 2}" y="${yOff}" width="4" height="${h}" fill="#6b6b6b" stroke="#151515" stroke-width="0.3"/>`;
          svg += `<rect x="${sx - 1.5}" y="${yOff + 1}" width="3" height="${h - 2}" fill="url(#hatch-steel)" opacity="0.5"/>`;
        }
      }
      // Label
      if (layer.label) {
        svg += `<text x="${panelW / 2}" y="${yOff + h / 2 + 2}" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle" font-weight="bold">${escapeXml(layer.label)}</text>`;
      }
      // Dimension tick on right edge
      svg += `<line x1="${panelW}" y1="${yOff}" x2="${panelW + 5}" y2="${yOff}" stroke="#C1121F" stroke-width="0.5"/>`;
      svg += `<text x="${panelW + 9}" y="${yOff + h / 2 + 2}" fill="#C1121F" font-family="monospace" font-size="4.5" font-weight="bold">${(h / 4).toFixed(1)}"</text>`;
      // Callout number badge on left edge
      svg += `<circle cx="-8" cy="${yOff + h / 2}" r="4" fill="#FFD500" stroke="#151515" stroke-width="0.5"/>`;
      svg += `<text x="-8" y="${yOff + h / 2 + 1.5}" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle" font-weight="bold">${i + 1}</text>`;
      // Leader line from badge to layer
      svg += `<line x1="-4" y1="${yOff + h / 2}" x2="0" y2="${yOff + h / 2}" stroke="#151515" stroke-width="0.3"/>`;

      yOff += h;
    });

    // Overall dimension bracket on right
    svg += `<line x1="${panelW + 18}" y1="8" x2="${panelW + 18}" y2="${yOff}" stroke="#C1121F" stroke-width="0.6"/>`;
    svg += `<line x1="${panelW + 15}" y1="8" x2="${panelW + 21}" y2="8" stroke="#C1121F" stroke-width="0.6"/>`;
    svg += `<line x1="${panelW + 15}" y1="${yOff}" x2="${panelW + 21}" y2="${yOff}" stroke="#C1121F" stroke-width="0.6"/>`;
    svg += `<text x="${panelW + 26}" y="${(8 + yOff) / 2}" fill="#C1121F" font-family="monospace" font-size="5" font-weight="bold" transform="rotate(90 ${panelW + 26} ${(8 + yOff) / 2})">TOTAL: ${Math.round((yOff - 8) / 4)}"</text>`;
    svg += `</g>`;
    return svg;
  }

  // ── WALL ASSEMBLY ──
  const wallLayers = isPool
    ? [
        { h: 6, label: 'GELCOAT (3 MIL)', color: '#d4e6f1' },
        { h: 10, label: 'EPOXY BARRIER COAT', color: '#bfe3f5' },
        { h: 14, label: `${insulationR} ${insulationType}`, color: '#FFD500', opacity: 0.3, hatch: 'hatch-insulation' },
        { h: 8, label: '6MIL VAPOR BARRIER', color: '#2f7d3a', hatch: 'hatch-vapor' },
        { h: 30, label: `${steelGauge} ${steelType} SHELL`, color: '#9a9a9a', hatch: 'hatch-steel', studs: true },
        { h: 20, label: 'STEEL STIFFENER RIBS @ 24" O.C.', color: '#6b6b6b', hatch: 'hatch-steel', studs: true },
      ]
    : [
        { h: 4, label: exteriorFinish, color: '#d4d4d4' },
        { h: 16, label: `${insulationR} ${insulationType}`, color: '#FFD500', opacity: 0.3, hatch: 'hatch-insulation' },
        { h: 4, label: '6MIL POLY VAPOR BARRIER', color: '#2f7d3a', hatch: 'hatch-vapor' },
        { h: 8, label: 'METAL FURRING CHANNEL 16" O.C.', color: '#9a9a9a', hatch: 'hatch-steel' },
        { h: 10, label: interiorFinish, color: '#f0f0f0', hatch: 'hatch-gypsum' },
        { h: 0, label: '' },
        { h: 30, label: `${steelGauge} ${steelType} WALL PANEL`, color: '#9a9a9a', hatch: 'hatch-steel', studs: true },
        { h: 18, label: 'VERTICAL STEEL STIFFENER 24" O.C.', color: '#6b6b6b', hatch: 'hatch-steel', studs: true },
      ];
  const wallSvg = buildPanel(baseX, baseY, 'WALL ASSEMBLY', 'VERTICAL CROSS-SECTION', wallLayers);

  // ── FLOOR ASSEMBLY ──
  const floorX = baseX + panelW + gap + 15;
  const floorLayers = isPool
    ? [
        { h: 6, label: floorFinish, color: '#d4e6f1' },
        { h: 12, label: 'WATERPROOF MEMBRANE', color: '#bfe3f5' },
        { h: 16, label: `${insulationR} ${insulationType}`, color: '#FFD500', opacity: 0.3, hatch: 'hatch-insulation' },
        { h: 28, label: floorStruct, color: '#e8d8b8', hatch: 'hatch-plywood' },
        { h: 20, label: 'STEEL CROSS-MEMBERS 12" O.C.', color: '#9a9a9a', hatch: 'hatch-steel', studs: true },
        { h: 16, label: `STEEL BASE RAIL (${frameSpec})`, color: '#6b6b6b', hatch: 'hatch-steel' },
      ]
    : [
        { h: 4, label: floorFinish, color: '#e8d8b8' },
        { h: 28, label: floorStruct, color: '#d4a76a', hatch: 'hatch-plywood' },
        { h: 4, label: '6MIL POLY VAPOR BARRIER', color: '#2f7d3a', hatch: 'hatch-vapor' },
        { h: 20, label: 'STEEL CROSS-MEMBERS 12" O.C.', color: '#9a9a9a', hatch: 'hatch-steel', studs: true },
        { h: 16, label: `STEEL BASE RAIL (${frameSpec})`, color: '#6b6b6b', hatch: 'hatch-steel' },
      ];
  const floorSvg = buildPanel(floorX, baseY, 'FLOOR ASSEMBLY', 'HORIZONTAL CROSS-SECTION', floorLayers);

  // ── ROOF ASSEMBLY ──
  const roofX = floorX + panelW + gap + 15;
  const roofLayers = isPool
    ? [
        { h: 6, label: 'GELCOAT TOPCOAT (UV)', color: '#d4e6f1' },
        { h: 12, label: 'EPOXY STRUCTURAL LAMINATE', color: '#bfe3f5' },
        { h: 14, label: `${insulationR} ${insulationType}`, color: '#FFD500', opacity: 0.3, hatch: 'hatch-insulation' },
        { h: 30, label: `${steelGauge} ${steelType} ROOF`, color: '#9a9a9a', hatch: 'hatch-steel', studs: true },
        { h: 18, label: 'STEEL ROOF BOW 24" O.C.', color: '#6b6b6b', hatch: 'hatch-steel', studs: true },
      ]
    : [
        { h: 4, label: '14-GA CORRUGATED STEEL ROOF', color: '#d4d4d4' },
        { h: 16, label: 'R-19 BATT INSULATION', color: '#FFD500', opacity: 0.3, hatch: 'hatch-insulation' },
        { h: 4, label: '6MIL POLY VAPOR BARRIER', color: '#2f7d3a', hatch: 'hatch-vapor' },
        { h: 8, label: 'METAL FURRING CHANNEL', color: '#9a9a9a', hatch: 'hatch-steel' },
        { h: 10, label: '5/8" GYPSUM CEILING', color: '#f0f0f0', hatch: 'hatch-gypsum' },
        { h: 0, label: '' },
        { h: 28, label: `${steelGauge} ${steelType} ROOF PANEL`, color: '#9a9a9a', hatch: 'hatch-steel', studs: true },
        { h: 18, label: 'STEEL ROOF BOW 24" O.C.', color: '#6b6b6b', hatch: 'hatch-steel', studs: true },
      ];
  const roofSvg = buildPanel(roofX, baseY, 'ROOF ASSEMBLY', 'VERTICAL CROSS-SECTION', roofLayers);

  // ── STEEL FRAME ISOMETRIC (right) ──
  const frameX = roofX + panelW + gap + 15;
  const frameW = 115;
  const frameH = panelH;

  let frameSvg = `<g transform="translate(${frameX} ${baseY})">`;
  // Outer container frame
  frameSvg += `<rect x="8" y="8" width="${frameW - 16}" height="${frameH - 16}" fill="none" stroke="#151515" stroke-width="1.5"/>`;
  // Corner posts (box tube profiles)
  [8, frameW - 14].forEach(cx => {
    frameSvg += `<rect x="${cx}" y="8" width="6" height="${frameH - 16}" fill="#6b6b6b" stroke="#151515" stroke-width="0.5"/>`;
    frameSvg += `<rect x="${cx + 1}" y="9" width="4" height="${frameH - 18}" fill="url(#hatch-steel)" opacity="0.4"/>`;
    // Box tube inner hollow
    frameSvg += `<rect x="${cx + 1.5}" y="${frameH / 2 - 8}" width="3" height="16" fill="#fff" stroke="#151515" stroke-width="0.3"/>`;
  });
  // Top and bottom rails
  frameSvg += `<rect x="8" y="8" width="${frameW - 16}" height="6" fill="#6b6b6b" stroke="#151515" stroke-width="0.5"/>`;
  frameSvg += `<rect x="9" y="9" width="${frameW - 18}" height="4" fill="url(#hatch-steel)" opacity="0.4"/>`;
  frameSvg += `<rect x="8" y="${frameH - 14}" width="${frameW - 16}" height="6" fill="#6b6b6b" stroke="#151515" stroke-width="0.5"/>`;
  frameSvg += `<rect x="9" y="${frameH - 13}" width="${frameW - 18}" height="4" fill="url(#hatch-steel)" opacity="0.4"/>`;
  // Vertical stiffeners (C-channel profiles)
  const stiffCount = 4;
  for (let i = 1; i < stiffCount; i++) {
    const sx = 8 + ((frameW - 16) * i) / stiffCount;
    frameSvg += `<rect x="${sx - 1.5}" y="14" width="3" height="${frameH - 28}" fill="#9a9a9a" stroke="#151515" stroke-width="0.4"/>`;
    frameSvg += `<line x1="${sx}" y1="14" x2="${sx}" y2="${frameH - 14}" stroke="#6b6b6b" stroke-width="0.3"/>`;
  }
  // Horizontal cross-members at floor level
  const midY = frameH / 2;
  frameSvg += `<rect x="8" y="${midY - 3}" width="${frameW - 16}" height="6" fill="#9a9a9a" stroke="#151515" stroke-width="0.3"/>`;
  frameSvg += `<rect x="9" y="${midY - 2}" width="${frameW - 18}" height="4" fill="url(#hatch-steel)" opacity="0.3"/>`;
  for (let i = 1; i < 4; i++) {
    const cx = 8 + ((frameW - 16) * i) / 4;
    frameSvg += `<line x1="${cx}" y1="${midY - 3}" x2="${cx}" y2="${midY + 3}" stroke="#151515" stroke-width="0.3"/>`;
  }
  // Corner castings (ISO 1161)
  [[8, 8], [frameW - 14, 8], [8, frameH - 14], [frameW - 14, frameH - 14]].forEach(([cx, cy]) => {
    frameSvg += `<rect x="${cx - 3}" y="${cy - 3}" width="12" height="12" fill="#F4F4F4" stroke="#151515" stroke-width="0.8"/>`;
    frameSvg += `<rect x="${cx}" y="${cy}" width="6" height="6" fill="#151515"/>`;
    frameSvg += `<rect x="${cx + 1}" y="${cy + 1}" width="4" height="4" fill="#fff"/>`;
  });
  // Labels
  frameSvg += `<text x="${frameW / 2}" y="-16" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="9" text-anchor="middle">STEEL FRAME</text>`;
  frameSvg += `<text x="${frameW / 2}" y="-6" fill="#6b6b6b" font-family="monospace" font-size="5" text-anchor="middle">STRUCTURAL ISOMETRIC</text>`;
  frameSvg += `<text x="${frameW / 2}" y="4" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle" font-weight="bold">TOP RAIL</text>`;
  frameSvg += `<text x="${frameW / 2}" y="${frameH + 2}" fill="#151515" font-family="monospace" font-size="5" text-anchor="middle" font-weight="bold">BASE RAIL</text>`;
  frameSvg += `<text x="4" y="${midY}" fill="#151515" font-family="monospace" font-size="4.5" text-anchor="middle" font-weight="bold" transform="rotate(-90 4 ${midY})">CORNER POST</text>`;
  frameSvg += `<text x="${frameW / 2}" y="${midY + 14}" fill="#6b6b6b" font-family="monospace" font-size="4.5" text-anchor="middle">CROSS-MEMBERS 12" O.C.</text>`;
  frameSvg += `<text x="${frameW / 2}" y="${midY + 22}" fill="#6b6b6b" font-family="monospace" font-size="4.5" text-anchor="middle">STIFFENERS 24" O.C.</text>`;
  frameSvg += `<text x="${frameW / 2}" y="${frameH + 12}" fill="#6b6b6b" font-family="monospace" font-size="4.5" text-anchor="middle">ISO 1161 CASTINGS (86K LB)</text>`;
  frameSvg += `</g>`;

  // ── Title + subtitle ──
  const titleSvg = `<text x="410" y="36" fill="#151515" font-family="'Inter Tight', sans-serif" font-weight="800" font-size="13" text-anchor="middle">CROSS-SECTION STRUCTURAL DIAGRAMS — STEEL FRAMING &amp; INSULATION DETAILS</text>`;
  const subSvg = `<text x="410" y="52" fill="#6b6b6b" font-family="monospace" font-size="7" text-anchor="middle">${escapeXml(product.name).toUpperCase()}  ·  ${lenFt}'L × ${widFt}'W × ${htFt}'H  ·  ${steelGauge} ${steelType}</text>`;

  // ── Callout legend ──
  const legendY = baseY + panelH + 20;
  const legend = `
    <g transform="translate(38 ${legendY})">
      <rect x="-4" y="-8" width="744" height="56" fill="#fff" stroke="#151515" stroke-width="0.5"/>
      <text x="0" y="0" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">MATERIAL LEGEND:</text>
      <rect x="0" y="6" width="12" height="8" fill="#FFD500" fill-opacity="0.3" stroke="#b8a000" stroke-width="0.3"/>
      <rect x="0" y="6" width="12" height="8" fill="url(#hatch-insulation)"/>
      <text x="16" y="13" fill="#6b6b6b" font-family="monospace" font-size="5">INSULATION</text>
      <rect x="90" y="6" width="12" height="8" fill="#9a9a9a" stroke="#151515" stroke-width="0.3"/>
      <rect x="90" y="6" width="12" height="8" fill="url(#hatch-steel)"/>
      <text x="106" y="13" fill="#6b6b6b" font-family="monospace" font-size="5">STEEL</text>
      <rect x="160" y="6" width="12" height="8" fill="#2f7d3a" stroke="#151515" stroke-width="0.3"/>
      <rect x="160" y="6" width="12" height="8" fill="url(#hatch-vapor)"/>
      <text x="176" y="13" fill="#6b6b6b" font-family="monospace" font-size="5">VAPOR BARRIER</text>
      <rect x="270" y="6" width="12" height="8" fill="#d4a76a" stroke="#151515" stroke-width="0.3"/>
      <rect x="270" y="6" width="12" height="8" fill="url(#hatch-plywood)"/>
      <text x="286" y="13" fill="#6b6b6b" font-family="monospace" font-size="5">MARINE PLYWOOD</text>
      <rect x="400" y="6" width="12" height="8" fill="#f0f0f0" stroke="#151515" stroke-width="0.3"/>
      <rect x="400" y="6" width="12" height="8" fill="url(#hatch-gypsum)"/>
      <text x="416" y="13" fill="#6b6b6b" font-family="monospace" font-size="5">GYPSUM BOARD</text>
      <rect x="520" y="6" width="12" height="8" fill="#6b6b6b" stroke="#151515" stroke-width="0.3"/>
      <rect x="520" y="6" width="12" height="8" fill="url(#hatch-steel)"/>
      <text x="536" y="13" fill="#6b6b6b" font-family="monospace" font-size="5">STEEL STIFFENER/STUD</text>
      <text x="0" y="28" fill="#151515" font-family="monospace" font-size="6" font-weight="bold">STRUCTURAL SPECIFICATIONS:</text>
      <text x="0" y="37" fill="#6b6b6b" font-family="monospace" font-size="5.5">EXTERIOR: ${escapeXml(exteriorFinish)}  ·  INSULATION: ${insulationR} ${escapeXml(insulationType)} (WALL) · R-19 BATT (ROOF)  ·  VAPOR BARRIER: 6MIL POLY (ASTM E1745)</text>
      <text x="0" y="44" fill="#6b6b6b" font-family="monospace" font-size="5.5">INTERIOR: ${escapeXml(interiorFinish)}  ·  FRAME: ${escapeXml(frameSpec)}  ·  FLOOR: ${escapeXml(floorStruct)} ON STEEL CROSS-MEMBERS @ 12" O.C.</text>
      <text x="0" y="51" fill="#C1121F" font-family="monospace" font-size="5.5" font-weight="bold">CORNER: ISO 1161 CASTINGS · 86,000 LB CAP  ·  CONNECTIONS: A325 BOLTS · AWS D1.1 WELDS  ·  ${isPool ? 'POOL SHELL: SEAMLESS WELDED + HYDROSTATIC TESTED' : 'INSULATION: FIRE-RATED PER ASTM E84'}  ·  FIELD-VERIFY ALL DIMS</text>
    </g>`;

  const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 580" width="820" height="580">
    ${patterns}
    <rect width="820" height="580" fill="#ffffff"/>
    <rect width="820" height="580" fill="url(#cs-grid)"/>
    ${titleSvg}
    ${subSvg}
    ${wallSvg}
    ${floorSvg}
    ${roofSvg}
    ${frameSvg}
    ${legend}
  </svg>`;

  return {
    key: 'cs-detail',
    title: 'Cross-Section Structural Details',
    desc: `Detailed cutaway views showing the complete wall, floor, and roof assemblies including ${steelGauge} ${steelType} steel framing with vertical stiffeners, ${insulationR} ${insulationType} insulation, 6mil vapor barrier, and interior finishes. Steel frame isometric shows corner posts, top/bottom rails, cross-members, and ISO 1161 corner castings (86,000 lb capacity each).`,
    svg: fullSvg,
  };
}