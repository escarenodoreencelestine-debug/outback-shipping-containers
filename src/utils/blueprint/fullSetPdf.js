/* ============================================================
   FULL BLUEPRINT SET — SINGLE PDF GENERATOR (Premium Layout)
   Produces one multi-page PDF containing:
     1. Cover / Title sheet (project info, code refs, sheet index)
     2. All blueprint sheets (one per page, themed, properly framed)
     3. Legal & Professional Certification page
   Each page includes a professional engineering title block,
   revision numbering, and classification markings.
   ============================================================ */

const PAGE_W = 1640;
const PAGE_H = 1160;

// --- Layout zones (consistent across all pages) ---
const MARGIN = 52;           // inner frame margin
const BANNER_Y = 52;         // classification banner top
const BANNER_H = 36;         // classification banner height
const TB_Y = PAGE_H - 130;   // title block top
const TB_H = 58;             // title block height
const FOOTER_Y = PAGE_H - 72;// footer line

// Content area for blueprint images (between banner and title block)
const CONTENT_X = MARGIN;
const CONTENT_Y = BANNER_Y + BANNER_H + 12; // 100
const CONTENT_W = PAGE_W - MARGIN * 2;       // 1536
const CONTENT_H = TB_Y - CONTENT_Y - 8;      // ~922

// SVG native dimensions
const SVG_W = 820;
const SVG_H = 580;

// --- Brand / blueprint colors ---
const BLUE = [11, 74, 140];
const BLUE_DARK = [6, 42, 82];
const BLUE_MID = [19, 86, 154];
const WHITE = [255, 255, 255];
const OFF_WHITE = [248, 249, 250];
const YELLOW = [255, 213, 0];
const CHARCOAL = [21, 21, 21];
const LIGHT_GRAY = [244, 244, 244];
const MUTED = [108, 115, 120];
const RED = [193, 18, 31];
const NOTICE_BG = [255, 248, 230];

/* ============================================================
   SVG → PNG RENDERER
   Blob URL approach with timeout guard for reliability.
   ============================================================ */
/**
 * Sanitizes an SVG string by escaping stray '&' characters that aren't
 * part of valid XML entities (&amp; &lt; &gt; &quot; &apos; &#...).
 * This prevents XML parse failures when loading SVGs as Images.
 */
function sanitizeSvgXml(svg) {
  if (!svg) return svg;
  return svg.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+);)/g, '&amp;');
}

async function renderSvgToPng(svgString) {
  const sanitized = sanitizeSvgXml(svgString);
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitized, 'image/svg+xml');
  const svgEl = doc.documentElement;

  if (!svgEl || svgEl.tagName.toLowerCase() !== 'svg') {
    throw new Error('Invalid SVG document');
  }

  if (!svgEl.getAttribute('width')) svgEl.setAttribute('width', String(SVG_W));
  if (!svgEl.getAttribute('height')) svgEl.setAttribute('height', String(SVG_H));

  const rawXml = new XMLSerializer().serializeToString(svgEl);
  const xml = sanitizeSvgXml(rawXml);
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const img = new Image();
  img.crossOrigin = 'anonymous';

  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('SVG load timeout')), 8000);
      img.onload = () => { clearTimeout(timer); resolve(); };
      img.onerror = () => { clearTimeout(timer); reject(new Error('SVG render failed')); };
      img.src = url;
    });

    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = SVG_W * scale;
    canvas.height = SVG_H * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0B4A8C';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ============================================================
   SHARED DRAWING HELPERS
   ============================================================ */
function setFill(doc, c) { doc.setFillColor(c[0], c[1], c[2]); }
function setStroke(doc, c) { doc.setDrawColor(c[0], c[1], c[2]); }
function setText(doc, c) { doc.setTextColor(c[0], c[1], c[2]); }
function r(doc, x, y, w, h, style = 'S') { doc.rect(x, y, w, h, style); }
function l(doc, x1, y1, x2, y2) { doc.line(x1, y1, x2, y2); }

/** Draws the double-frame page border on white-background pages. */
function pageFrame(doc) {
  setFill(doc, WHITE);
  r(doc, 0, 0, PAGE_W, PAGE_H, 'F');

  setStroke(doc, CHARCOAL);
  doc.setLineWidth(2);
  r(doc, 40, 40, PAGE_W - 80, PAGE_H - 80);

  doc.setLineWidth(0.5);
  setStroke(doc, MUTED);
  r(doc, MARGIN, MARGIN, PAGE_W - 104, PAGE_H - 104);
}

/** Classification banner at the top of every page. */
function classificationBanner(doc) {
  setFill(doc, BLUE);
  r(doc, MARGIN, BANNER_Y, PAGE_W - 104, BANNER_H, 'F');
  setText(doc, WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('CLASSIFICATION: FOR PERMIT SUBMITTAL — PROFESSIONAL REVIEW REQUIRED', PAGE_W / 2, BANNER_Y + 23, { align: 'center' });
}

/** Footer with company info, container ID, revision, page number. */
function pageFooter(doc, pageNum, totalPages, containerId, rev) {
  setStroke(doc, MUTED);
  doc.setLineWidth(0.5);
  l(doc, MARGIN, FOOTER_Y, PAGE_W - MARGIN, FOOTER_Y);
  setText(doc, MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('OUTBACK SHIPPING CONTAINERS LLC  |  PERMIT-READY BLUEPRINT SET', 60, FOOTER_Y + 14);
  doc.text('Container ID: ' + containerId, 60, FOOTER_Y + 26);
  doc.text('Rev ' + rev, PAGE_W / 2, FOOTER_Y + 20, { align: 'center' });
  doc.text('Page ' + pageNum + ' of ' + totalPages, PAGE_W - 60, FOOTER_Y + 20, { align: 'right' });
}

/** Section header with blue accent underline. */
function sectionHeader(doc, text, x, y) {
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(text, x, y);
  setFill(doc, BLUE);
  r(doc, x, y + 6, 80, 3, 'F');
  return y + 24;
}

/* ============================================================
   COVER PAGE
   ============================================================ */
function drawCoverPage(doc, blueprints, product, containerId) {
  pageFrame(doc);
  classificationBanner(doc);

  const tx = 80;
  let y = 110;

  // Top accent bar
  setFill(doc, BLUE);
  r(doc, tx, y, PAGE_W - 160, 6, 'F');
  y += 28;

  // Main title
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(48);
  doc.text('PERMIT-READY', tx, y);
  y += 52;
  doc.text('BLUEPRINT SET', tx, y);
  y += 38;

  // Subtitle
  setText(doc, BLUE);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(16);
  doc.text('Complete Architectural & Engineering Drawing Package', tx, y);
  y += 30;

  // ── Project info block ──
  setFill(doc, LIGHT_GRAY);
  r(doc, tx, y, PAGE_W - 160, 210, 'F');
  setStroke(doc, BLUE);
  doc.setLineWidth(1);
  r(doc, tx, y, PAGE_W - 160, 210);

  setText(doc, BLUE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('PROJECT INFORMATION', tx + 20, y + 22);

  const infoY = y + 46;
  const colW = (PAGE_W - 160 - 40) / 2;

  const rows = [
    ['Project Name:', product.name],
    ['Container ID:', containerId],
    ['Category:', product.category || 'N/A'],
    ['Container Type:', product.container_type || 'N/A'],
    ['Size:', product.size || 'N/A'],
    ['Condition:', product.condition || 'N/A'],
    ['Revision:', '1.0'],
    ['Date:', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })],
  ];

  rows.forEach((row, i) => {
    const col = i % 2;
    const ry = infoY + Math.floor(i / 2) * 32;
    setText(doc, MUTED);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(row[0].toUpperCase(), tx + 20 + col * colW, ry);
    setText(doc, CHARCOAL);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    const valLines = doc.splitTextToSize(row[1], colW - 120);
    doc.text(valLines[0] || '-', tx + 20 + col * colW + 120, ry);
  });

  y += 228;

  // ── Code compliance section ──
  y = sectionHeader(doc, 'CODE COMPLIANCE REFERENCES', tx, y);

  const codes = [
    ['IBC 2021', 'International Building Code'],
    ['IRC 2021', 'International Residential Code'],
    ['NEC 2023', 'National Electrical Code (NFPA 70)'],
    ['IPC 2021', 'International Plumbing Code'],
    ['ASCE 7-22', 'Minimum Design Loads & Associated Criteria'],
  ];

  codes.forEach((code, i) => {
    const col = i % 3;
    const ry = y + Math.floor(i / 3) * 36;
    const cx = tx + col * ((PAGE_W - 160) / 3);
    setFill(doc, BLUE);
    r(doc, cx, ry - 12, 4, 16, 'F');
    setText(doc, BLUE);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(code[0], cx + 12, ry);
    setText(doc, MUTED);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(code[1], cx + 12, ry + 13);
  });
  y += 84;

  // ── Sheet index ──
  y = sectionHeader(doc, 'SHEET INDEX', tx, y);

  // Table header row
  setFill(doc, BLUE);
  r(doc, tx, y - 4, PAGE_W - 160, 28, 'F');
  setText(doc, WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('SHEET #', tx + 20, y + 14);
  doc.text('DRAWING TITLE', tx + 120, y + 14);
  doc.text('SCALE', PAGE_W - 200, y + 14);
  y += 32;

  blueprints.forEach((bp, i) => {
    if (i % 2 === 0) {
      setFill(doc, WHITE);
    } else {
      setFill(doc, OFF_WHITE);
    }
    r(doc, tx, y - 4, PAGE_W - 160, 26, 'F');
    setText(doc, BLUE);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(String(i + 1), tx + 20, y + 13);
    setText(doc, CHARCOAL);
    doc.setFont('helvetica', 'normal');
    doc.text(bp.title || 'Drawing ' + (i + 1), tx + 120, y + 13);
    setText(doc, MUTED);
    doc.setFontSize(9);
    doc.text('NTS', PAGE_W - 200, y + 13);
    y += 28;
  });

  // ── Professional review notice ──
  y += 16;
  setFill(doc, NOTICE_BG);
  setStroke(doc, YELLOW);
  doc.setLineWidth(2);
  r(doc, tx, y, PAGE_W - 160, 70, 'F');
  setStroke(doc, YELLOW);
  r(doc, tx, y, PAGE_W - 160, 70);

  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('PROFESSIONAL ENGINEER REVIEW REQUIRED', tx + 20, y + 24);
  setText(doc, MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const notice = 'These drawings are generated for permit submittal reference. Final stamped permit sets require review and seal by a licensed Professional Engineer (PE) registered in your jurisdiction. The Authority Having Jurisdiction (AHJ) may require additional documentation prior to permit issuance.';
  const noticeLines = doc.splitTextToSize(notice, PAGE_W - 200);
  noticeLines.forEach((line, i) => doc.text(line, tx + 20, y + 42 + i * 12));
}

/* ============================================================
   BLUEPRINT SHEET PAGE — diagram + title block (no overlap)
   ============================================================ */

/** Calculates centered fit dimensions for the SVG within the content area. */
function fitImageArea() {
  const svgAspect = SVG_W / SVG_H;         // 1.4138
  const areaAspect = CONTENT_W / CONTENT_H; // ~1.666

  let imgW, imgH;
  if (svgAspect > areaAspect) {
    // SVG is wider — fit by width
    imgW = CONTENT_W;
    imgH = imgW / svgAspect;
  } else {
    // SVG is taller — fit by height
    imgH = CONTENT_H;
    imgW = imgH * svgAspect;
  }
  const imgX = CONTENT_X + (CONTENT_W - imgW) / 2;
  const imgY = CONTENT_Y + (CONTENT_H - imgH) / 2;
  return { imgX, imgY, imgW, imgH };
}

/** Draws the bottom title block strip (does NOT overlap the diagram). */
function drawSheetTitleBlock(doc, blueprint, sheetNum, totalSheets, containerId) {
  // Dark background strip
  setFill(doc, BLUE_DARK);
  r(doc, 40, TB_Y, PAGE_W - 80, TB_H, 'F');

  // Yellow top border
  setFill(doc, YELLOW);
  r(doc, 40, TB_Y, PAGE_W - 80, 3, 'F');

  // Left: sheet number badge
  setFill(doc, YELLOW);
  r(doc, 40, TB_Y + 3, 58, TB_H - 3, 'F');
  setText(doc, BLUE_DARK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(String(sheetNum), 69, TB_Y + 36, { align: 'center' });
  doc.setFontSize(7);
  doc.text('SHEET', 69, TB_Y + 48, { align: 'center' });

  // Center: title
  setText(doc, WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text((blueprint.title || 'Drawing').toUpperCase(), 120, TB_Y + 24);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, [180, 200, 220]);
  doc.text('OUTBACK SHIPPING CONTAINERS LLC  |  PERMIT-READY BLUEPRINT SET', 120, TB_Y + 42);

  // Right: container ID + rev
  setText(doc, WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Container ID: ' + containerId, PAGE_W - 60, TB_Y + 24, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, [180, 200, 220]);
  doc.text('Rev 1.0  |  Sheet ' + sheetNum + ' of ' + totalSheets, PAGE_W - 60, TB_Y + 42, { align: 'right' });
}

/** Draws a single blueprint sheet page with properly framed diagram. */
async function drawSheetPage(doc, blueprint, sheetNum, totalSheets, containerId) {
  // White page background
  setFill(doc, WHITE);
  r(doc, 0, 0, PAGE_W, PAGE_H, 'F');

  // Outer + inner frame
  setStroke(doc, CHARCOAL);
  doc.setLineWidth(2);
  r(doc, 40, 40, PAGE_W - 80, PAGE_H - 80);
  doc.setLineWidth(0.5);
  setStroke(doc, MUTED);
  r(doc, MARGIN, MARGIN, PAGE_W - 104, PAGE_H - 104);

  // Classification banner
  classificationBanner(doc);

  // Content area background (subtle border to define the drawing area)
  const { imgX, imgY, imgW, imgH } = fitImageArea();

  // Light border around the image
  setStroke(doc, MUTED);
  doc.setLineWidth(0.5);
  r(doc, imgX - 4, imgY - 4, imgW + 8, imgH + 8);

  // Render and place the blueprint image
  try {
    const png = await renderSvgToPng(blueprint.svg);
    doc.addImage(png, 'PNG', imgX, imgY, imgW, imgH, undefined, 'FAST');
  } catch (err) {
    // Fallback placeholder
    setFill(doc, LIGHT_GRAY);
    r(doc, imgX, imgY, imgW, imgH, 'F');
    setText(doc, CHARCOAL);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('Diagram Preview Unavailable', imgX + imgW / 2, imgY + imgH / 2 - 10, { align: 'center' });
    setText(doc, MUTED);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    const msg = doc.splitTextToSize(
      (blueprint.title || 'Sheet ' + sheetNum) + ' — use individual download for this sheet.',
      imgW - 80
    );
    msg.forEach((line, idx) =>
      doc.text(line, imgX + imgW / 2, imgY + imgH / 2 + 20 + idx * 16, { align: 'center' })
    );
  }

  // Title block (below content area — no overlap)
  drawSheetTitleBlock(doc, blueprint, sheetNum, totalSheets, containerId);
}

/* ============================================================
   LEGAL & CERTIFICATION PAGE
   ============================================================ */
function drawLegalPage(doc, blueprints, product, containerId) {
  pageFrame(doc);
  classificationBanner(doc);

  const tx = 80;
  let y = 110;

  // Title accent
  setFill(doc, BLUE);
  r(doc, tx, y, PAGE_W - 160, 6, 'F');
  y += 28;

  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.text('PROFESSIONAL CERTIFICATION', tx, y);
  y += 36;
  doc.text('& LEGAL REQUIREMENTS', tx, y);
  y += 30;

  y = sectionHeader(doc, '', tx, y); // spacer accent
  y = 196;

  // ── Section 1: Code Compliance Statement ──
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('1. CODE COMPLIANCE STATEMENT', tx, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  setText(doc, [50, 50, 50]);
  const codeStmt = 'All drawings in this set have been prepared in accordance with the following codes and standards: International Building Code (IBC 2021), International Residential Code (IRC 2021), National Electrical Code (NEC 2023 / NFPA 70), International Plumbing Code (IPC 2021), and ASCE 7-22 Minimum Design Loads and Associated Criteria for Buildings and Other Structures. Structural design loads include dead, live, wind, and seismic loads as specified for the project location and occupancy classification.';
  const codeLines = doc.splitTextToSize(codeStmt, PAGE_W - 200);
  codeLines.forEach(line => { doc.text(line, tx, y); y += 14; });
  y += 14;

  // ── Section 2: Professional Review Requirement ──
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('2. PROFESSIONAL ENGINEER REVIEW', tx, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  setText(doc, [50, 50, 50]);
  const peStmt = 'These drawings are generated for permit submittal reference purposes and are not stamped engineering documents. Prior to construction, permit issuance, or any structural modification, this drawing set must be reviewed, verified, and sealed by a Licensed Professional Engineer (PE) registered in the jurisdiction where the structure will be installed. The Engineer of Record shall verify all structural calculations, load paths, foundation requirements, and code compliance for site-specific conditions including soil bearing capacity, wind exposure category, and seismic design category.';
  const peLines = doc.splitTextToSize(peStmt, PAGE_W - 200);
  peLines.forEach(line => { doc.text(line, tx, y); y += 14; });
  y += 14;

  // ── Section 3: AHJ Review ──
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('3. AUTHORITY HAVING JURISDICTION (AHJ)', tx, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  setText(doc, [50, 50, 50]);
  const ahjStmt = 'This drawing set is prepared for submittal to the local building department or Authority Having Jurisdiction (AHJ). The AHJ may require additional documentation, site plans, surveys, geotechnical reports, or energy compliance forms prior to permit approval. Local amendments to the referenced codes may apply and supersede the baseline standards cited herein. It is the owner\u2019s responsibility to confirm all local requirements before submittal.';
  const ahjLines = doc.splitTextToSize(ahjStmt, PAGE_W - 200);
  ahjLines.forEach(line => { doc.text(line, tx, y); y += 14; });
  y += 14;

  // ── Section 4: Limitation of Liability ──
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('4. LIMITATION OF LIABILITY', tx, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  setText(doc, [50, 50, 50]);
  const liabStmt = 'The drawings contained in this set are generated from product specifications and are provided for informational and planning purposes. Outback Shipping Containers LLC assumes no liability for construction defects, permit denials, code violations, or structural failures arising from the use of these unsealed drawings. All dimensions, quantities, and specifications must be field-verified by the contractor prior to fabrication. The owner, Engineer of Record, and contractor bear full responsibility for final design verification, code compliance, and construction safety.';
  const liabLines = doc.splitTextToSize(liabStmt, PAGE_W - 200);
  liabLines.forEach(line => { doc.text(line, tx, y); y += 14; });
  y += 20;

  // ── Section 5: Revision History ──
  y = sectionHeader(doc, '5. REVISION HISTORY', tx, y);

  // Table header
  setFill(doc, BLUE);
  r(doc, tx, y - 4, PAGE_W - 160, 26, 'F');
  setText(doc, WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('REV', tx + 20, y + 13);
  doc.text('DESCRIPTION', tx + 100, y + 13);
  doc.text('DATE', tx + 600, y + 13);
  doc.text('BY', tx + 800, y + 13);

  y += 30;
  setFill(doc, LIGHT_GRAY);
  r(doc, tx, y - 4, PAGE_W - 160, 26, 'F');
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('1.0', tx + 20, y + 13);
  doc.text('Initial permit submittal set', tx + 100, y + 13);
  doc.text(new Date().toLocaleDateString('en-US'), tx + 600, y + 13);
  doc.text('OSC Engineering', tx + 800, y + 13);
  y += 40;

  // ── Section 6: Professional Seals ──
  y = sectionHeader(doc, '6. PROFESSIONAL SEALS & SIGNATURES', tx, y);

  const sealW = (PAGE_W - 200 - 30) / 2;
  const sealH = 110;

  // Seal 1: Engineer of Record
  setFill(doc, WHITE);
  setStroke(doc, CHARCOAL);
  doc.setLineWidth(1);
  r(doc, tx, y, sealW, sealH, 'F');
  r(doc, tx, y, sealW, sealH);

  setText(doc, MUTED);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('ENGINEER OF RECORD', tx + 16, y + 18);

  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Name: _________________________________', tx + 16, y + 40);
  doc.text('PE License #: ___________________________', tx + 16, y + 56);
  doc.text('State / Jurisdiction: _____________________', tx + 16, y + 72);
  doc.text('Signature & Date: _______________________', tx + 16, y + 92);

  // Seal 2: AHJ / Building Department
  setFill(doc, WHITE);
  r(doc, tx + sealW + 30, y, sealW, sealH, 'F');
  r(doc, tx + sealW + 30, y, sealW, sealH);

  setText(doc, MUTED);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('AHJ / BUILDING DEPARTMENT', tx + sealW + 46, y + 18);

  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Permit #: _______________________________', tx + sealW + 46, y + 40);
  doc.text('Reviewer: ________________________________', tx + sealW + 46, y + 56);
  doc.text('Approval Date: __________________________', tx + sealW + 46, y + 72);
  doc.text('Signature: ______________________________', tx + sealW + 46, y + 92);
}

/* ============================================================
   MAIN EXPORT — assembles and downloads the full PDF
   ============================================================ */
export async function downloadFullBlueprintSetPdf(blueprints, product, containerId) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [PAGE_W, PAGE_H] });

  const totalSheets = blueprints.length;
  const totalPages = 1 + totalSheets + 1; // cover + sheets + legal
  const rev = '1.0';

  // Page 1: Cover
  drawCoverPage(pdf, blueprints, product, containerId);
  pageFooter(pdf, 1, totalPages, containerId, rev);

  // Pages 2–N: Blueprint sheets (each diagram properly framed)
  for (let i = 0; i < blueprints.length; i++) {
    pdf.addPage();
    await drawSheetPage(pdf, blueprints[i], i + 1, totalSheets, containerId);
    pageFooter(pdf, i + 2, totalPages, containerId, rev);
  }

  // Final page: Legal & Certification
  pdf.addPage();
  drawLegalPage(pdf, blueprints, product, containerId);
  pageFooter(pdf, totalPages, totalPages, containerId, rev);

  const fileName = 'OSC-BlueprintSet-' + containerId + '-Rev1.0.pdf';
  pdf.save(fileName);
}