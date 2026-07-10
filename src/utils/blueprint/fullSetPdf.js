/* ============================================================
   FULL BLUEPRINT SET — SINGLE PDF GENERATOR
   Produces one multi-page PDF containing:
     1. Cover / Title sheet (project info, code refs, sheet index)
     2. All blueprint sheets (one per page, themed)
     3. Legal & Professional Certification page
   Each page includes a professional engineering title block,
   revision numbering, and classification markings.
   ============================================================ */

const PAGE_W = 1640; // 820 * 2 (reduced for reliability)
const PAGE_H = 1160; // 580 * 2

// --- Brand / blueprint colors ---
const BLUE = [11, 74, 140];
const BLUE_DARK = [6, 42, 82];
const WHITE = [255, 255, 255];
const YELLOW = [255, 213, 0];
const CHARCOAL = [21, 21, 21];
const LIGHT_GRAY = [244, 244, 244];
const MUTED = [108, 115, 120];
const RED = [193, 18, 31];

/**
 * Renders a themed blueprint SVG string to a PNG data URL
 * at 3x resolution, preserving the blueprint blue background.
 */
async function renderSvgToPng(svgString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const svgEl = doc.documentElement;

  // Guard against parser errors
  if (!svgEl || svgEl.tagName.toLowerCase() !== 'svg') {
    throw new Error('Invalid SVG document');
  }

  // Ensure explicit dimensions so the Image loads at a known size
  if (!svgEl.getAttribute('width')) svgEl.setAttribute('width', '820');
  if (!svgEl.getAttribute('height')) svgEl.setAttribute('height', '580');

  const xml = new XMLSerializer().serializeToString(svgEl);

  // Blob URL is more reliable than data URL for large SVGs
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
    const w = 820;
    const h = 580;
    const canvas = document.createElement('canvas');
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0B4A8C';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ── shared drawing helpers ──
function setFill(doc, c) { doc.setFillColor(c[0], c[1], c[2]); }
function setStroke(doc, c) { doc.setDrawColor(c[0], c[1], c[2]); }
function setText(doc, c) { doc.setTextColor(c[0], c[1], c[2]); }

function rect(doc, x, y, w, h, style = 'S') {
  doc.rect(x, y, w, h, style);
}

function pageBorder(doc) {
  // outer frame
  setStroke(doc, CHARCOAL);
  doc.setLineWidth(2);
  rect(doc, 40, 40, PAGE_W - 80, PAGE_H - 80);
  // inner frame
  doc.setLineWidth(0.5);
  setStroke(doc, MUTED);
  rect(doc, 52, 52, PAGE_W - 104, PAGE_H - 104);
}

function classificationBanner(doc) {
  setFill(doc, BLUE);
  rect(doc, 52, 52, PAGE_W - 104, 36, 'F');
  setText(doc, WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('CLASSIFICATION: FOR PERMIT SUBMITTAL — PROFESSIONAL REVIEW REQUIRED', PAGE_W / 2, 75, { align: 'center' });
}

function pageFooter(doc, pageNum, totalPages, containerId, rev) {
  const fy = PAGE_H - 72;
  setStroke(doc, MUTED);
  doc.setLineWidth(0.5);
  doc.line(52, fy, PAGE_W - 52, fy);
  setText(doc, MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('OUTBACK SHIPPING CONTAINERS LLC  |  PERMIT-READY BLUEPRINT SET', 60, fy + 14);
  doc.text('Container ID: ' + containerId, 60, fy + 26);
  doc.text('Rev ' + rev, PAGE_W / 2, fy + 20, { align: 'center' });
  doc.text('Page ' + pageNum + ' of ' + totalPages, PAGE_W - 60, fy + 20, { align: 'right' });
}

// ── COVER PAGE ──
function drawCoverPage(doc, blueprints, product, containerId) {
  // White background
  setFill(doc, WHITE);
  rect(doc, 0, 0, PAGE_W, PAGE_H, 'F');

  pageBorder(doc);
  classificationBanner(doc);

  // ── Title block ──
  const tx = 80;
  let y = 130;

  // Top accent bar
  setFill(doc, BLUE);
  rect(doc, tx, y, PAGE_W - 160, 6, 'F');
  y += 24;

  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(48);
  doc.text('PERMIT-READY', tx, y);
  y += 52;
  doc.setFontSize(48);
  doc.text('BLUEPRINT SET', tx, y);
  y += 40;

  // Subtitle
  setText(doc, BLUE);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(16);
  doc.text('Complete Architectural & Engineering Drawing Package', tx, y);
  y += 28;

  // ── Project info block ──
  y += 10;
  setFill(doc, LIGHT_GRAY);
  rect(doc, tx, y, PAGE_W - 160, 230, 'F');
  setStroke(doc, BLUE);
  doc.setLineWidth(1);
  rect(doc, tx, y, PAGE_W - 160, 230);

  setText(doc, BLUE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('PROJECT INFORMATION', tx + 20, y + 22);

  const infoY = y + 48;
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

  setText(doc, CHARCOAL);
  rows.forEach((row, i) => {
    const col = i % 2;
    const ry = infoY + Math.floor(i / 2) * 34;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    setText(doc, MUTED);
    doc.text(row[0].toUpperCase(), tx + 20 + col * colW, ry);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    setText(doc, CHARCOAL);
    const valLines = doc.splitTextToSize(row[1], colW - 120);
    doc.text(valLines[0] || '-', tx + 20 + col * colW + 120, ry);
  });

  y += 250;

  // ── Code compliance section ──
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('CODE COMPLIANCE REFERENCES', tx, y);
  y += 8;
  setFill(doc, BLUE);
  rect(doc, tx, y, 80, 3, 'F');
  y += 24;

  const codes = [
    ['IBC 2021', 'International Building Code'],
    ['IRC 2021', 'International Residential Code'],
    ['NEC 2023', 'National Electrical Code (NFPA 70)'],
    ['IPC 2021', 'International Plumbing Code'],
    ['ASCE 7-22', 'Minimum Design Loads & Associated Criteria'],
  ];

  setText(doc, CHARCOAL);
  codes.forEach((code, i) => {
    const col = i % 3;
    const ry = y + Math.floor(i / 3) * 36;
    const cx = tx + col * ((PAGE_W - 160) / 3);
    setFill(doc, BLUE);
    rect(doc, cx, ry - 12, 4, 16, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    setText(doc, BLUE);
    doc.text(code[0], cx + 12, ry);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    setText(doc, MUTED);
    doc.text(code[1], cx + 12, ry + 13);
  });
  y += 80;

  // ── Sheet index ──
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('SHEET INDEX', tx, y);
  y += 8;
  setFill(doc, BLUE);
  rect(doc, tx, y, 80, 3, 'F');
  y += 24;

  setFill(doc, LIGHT_GRAY);
  rect(doc, tx, y - 4, PAGE_W - 160, 28, 'F');
  setText(doc, MUTED);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('SHEET #', tx + 20, y + 14);
  doc.text('DRAWING TITLE', tx + 120, y + 14);
  doc.text('SCALE', PAGE_W - 200, y + 14, { align: 'left' });
  y += 32;

  blueprints.forEach((bp, i) => {
    if (i % 2 === 0) {
      setFill(doc, WHITE);
    } else {
      setFill(doc, [248, 249, 250]);
    }
    rect(doc, tx, y - 4, PAGE_W - 160, 26, 'F');
    setText(doc, CHARCOAL);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    setText(doc, BLUE);
    doc.text(String(i + 1), tx + 20, y + 13);
    doc.setFont('helvetica', 'normal');
    setText(doc, CHARCOAL);
    doc.text(bp.title || 'Drawing ' + (i + 1), tx + 120, y + 13);
    setText(doc, MUTED);
    doc.setFontSize(9);
    doc.text('NTS', PAGE_W - 200, y + 13);
    y += 28;
  });

  // ── Professional review notice ──
  y += 16;
  setFill(doc, [255, 248, 230]);
  setStroke(doc, YELLOW);
  doc.setLineWidth(2);
  rect(doc, tx, y, PAGE_W - 160, 70, 'F');
  setStroke(doc, YELLOW);
  rect(doc, tx, y, PAGE_W - 160, 70);

  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('PROFESSIONAL ENGINEER REVIEW REQUIRED', tx + 20, y + 24);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setText(doc, MUTED);
  const notice = 'These drawings are generated for permit submittal reference. Final stamped permit sets require review and seal by a licensed Professional Engineer (PE) registered in your jurisdiction. The Authority Having Jurisdiction (AHJ) may require additional documentation prior to permit issuance.';
  const noticeLines = doc.splitTextToSize(notice, PAGE_W - 200);
  noticeLines.forEach((line, i) => doc.text(line, tx + 20, y + 42 + i * 12));
}

// ── SHEET PAGE (title block overlay on blueprint image) ──
function drawSheetTitleBlock(doc, blueprint, sheetNum, totalSheets, containerId) {
  // Bottom title block strip
  const tbY = PAGE_H - 130;
  const tbH = 58;

  // semi-transparent dark strip
  setFill(doc, [6, 42, 82]);
  rect(doc, 40, tbY, PAGE_W - 80, tbH, 'F');

  // yellow top border
  setFill(doc, YELLOW);
  rect(doc, 40, tbY, PAGE_W - 80, 3, 'F');

  // Left: sheet number
  setFill(doc, YELLOW);
  rect(doc, 40, tbY + 3, 58, tbH - 3, 'F');
  setText(doc, BLUE_DARK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(String(sheetNum), 69, tbY + 36, { align: 'center' });
  doc.setFontSize(7);
  doc.text('SHEET', 69, tbY + 48, { align: 'center' });

  // Center: title
  setText(doc, WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text((blueprint.title || 'Drawing').toUpperCase(), 120, tbY + 24);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, [180, 200, 220]);
  doc.text('OUTBACK SHIPPING CONTAINERS LLC  |  PERMIT-READY BLUEPRINT SET', 120, tbY + 42);

  // Right: container ID + rev
  setText(doc, WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Container ID: ' + containerId, PAGE_W - 60, tbY + 24, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, [180, 200, 220]);
  doc.text('Rev 1.0  |  Sheet ' + sheetNum + ' of ' + totalSheets, PAGE_W - 60, tbY + 42, { align: 'right' });
}

// ── LEGAL & CERTIFICATION PAGE ──
function drawLegalPage(doc, blueprints, product, containerId, totalPages) {
  // White background
  setFill(doc, WHITE);
  rect(doc, 0, 0, PAGE_W, PAGE_H, 'F');

  pageBorder(doc);
  classificationBanner(doc);

  const tx = 80;
  let y = 120;

  // Title
  setFill(doc, BLUE);
  rect(doc, tx, y, PAGE_W - 160, 6, 'F');
  y += 24;

  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.text('PROFESSIONAL CERTIFICATION', tx, y);
  y += 36;
  doc.setFontSize(32);
  doc.text('& LEGAL REQUIREMENTS', tx, y);
  y += 36;

  // Divider
  setFill(doc, BLUE);
  rect(doc, tx, y, 80, 3, 'F');
  y += 24;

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
  y += 12;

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
  y += 12;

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
  y += 12;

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

  // ── Revision History Table ──
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('5. REVISION HISTORY', tx, y);
  y += 8;
  setFill(doc, BLUE);
  rect(doc, tx, y, 80, 3, 'F');
  y += 20;

  // Table header
  setFill(doc, BLUE);
  rect(doc, tx, y - 4, PAGE_W - 160, 26, 'F');
  setText(doc, WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('REV', tx + 20, y + 13);
  doc.text('DESCRIPTION', tx + 100, y + 13);
  doc.text('DATE', tx + 600, y + 13);
  doc.text('BY', tx + 800, y + 13);

  y += 30;
  setFill(doc, LIGHT_GRAY);
  rect(doc, tx, y - 4, PAGE_W - 160, 26, 'F');
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('1.0', tx + 20, y + 13);
  doc.text('Initial permit submittal set', tx + 100, y + 13);
  doc.text(new Date().toLocaleDateString('en-US'), tx + 600, y + 13);
  doc.text('OSC Engineering', tx + 800, y + 13);
  y += 36;

  // ── Signature / Seal blocks ──
  setText(doc, CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('6. PROFESSIONAL SEALS & SIGNATURES', tx, y);
  y += 8;
  setFill(doc, BLUE);
  rect(doc, tx, y, 80, 3, 'F');
  y += 24;

  const sealW = (PAGE_W - 200 - 30) / 2;
  const sealH = 110;

  // Seal 1: Engineer of Record
  setFill(doc, WHITE);
  setStroke(doc, CHARCOAL);
  doc.setLineWidth(1);
  rect(doc, tx, y, sealW, sealH, 'F');
  rect(doc, tx, y, sealW, sealH);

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

  // Seal 2: Owner / AHJ Approval
  setFill(doc, WHITE);
  rect(doc, tx + sealW + 30, y, sealW, sealH, 'F');
  rect(doc, tx + sealW + 30, y, sealW, sealH);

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

// ── MAIN EXPORT ──
export async function downloadFullBlueprintSetPdf(blueprints, product, containerId) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [PAGE_W, PAGE_H] });

  const totalSheets = blueprints.length;
  const totalPages = 1 + totalSheets + 1; // cover + sheets + legal
  const rev = '1.0';

  // Page 1: Cover
  drawCoverPage(pdf, blueprints, product, containerId);
  pageFooter(pdf, 1, totalPages, containerId, rev);

  // Pages 2–N: Blueprint sheets
  for (let i = 0; i < blueprints.length; i++) {
    pdf.addPage();
    try {
      const png = await renderSvgToPng(blueprints[i].svg);
      pdf.addImage(png, 'PNG', 0, 0, PAGE_W, PAGE_H, undefined, 'FAST');
    } catch (err) {
      // Fallback: if SVG rendering fails, draw a placeholder on this page
      setText(pdf, CHARCOAL);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(20);
      pdf.text('Diagram Preview Unavailable', PAGE_W / 2, PAGE_H / 2 - 10, { align: 'center' });
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(12);
      setText(pdf, MUTED);
      const msg = pdf.splitTextToSize((blueprints[i].title || 'Sheet ' + (i + 1)) + ' — use individual download for this sheet.', 600);
      msg.forEach((line, idx) => pdf.text(line, PAGE_W / 2, PAGE_H / 2 + 20 + idx * 16, { align: 'center' }));
    }
    drawSheetTitleBlock(pdf, blueprints[i], i + 1, totalSheets, containerId);
    pageFooter(pdf, i + 2, totalPages, containerId, rev);
  }

  // Final page: Legal
  pdf.addPage();
  drawLegalPage(pdf, blueprints, product, containerId, totalPages);
  pageFooter(pdf, totalPages, totalPages, containerId, rev);

  const fileName = 'OSC-BlueprintSet-' + containerId + '-Rev1.0.pdf';
  pdf.save(fileName);
}