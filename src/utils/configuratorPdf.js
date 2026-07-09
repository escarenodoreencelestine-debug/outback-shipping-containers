import { jsPDF } from 'jspdf';

const RED = [193, 18, 31];
const CHARCOAL = [21, 21, 21];
const YELLOW = [255, 213, 0];
const CONCRETE = [244, 244, 244];
const MUTED = [120, 120, 120];

function header(doc, title, refNumber) {
  doc.setFillColor(...CHARCOAL);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setFillColor(...RED);
  doc.rect(0, 32, 210, 2, 'F');
  doc.setFillColor(...YELLOW);
  doc.rect(0, 34, 70, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('OUTBACK SHIPPING CONTAINERS', 14, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(180, 180, 180);
  doc.text('Capital Heights Blvd, Houston, TX  ·  1-800-123-4567  ·  sales@outbackshippingcontainers.com', 14, 21);

  doc.setTextColor(255, 213, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(title, 14, 28);

  doc.setTextColor(...CHARCOAL);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Ref: ${refNumber}`, 196, 14, { align: 'right' });
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  doc.text(`Generated: ${today}`, 196, 21, { align: 'right' });
}

function footer(doc, pageNum) {
  doc.setFillColor(...CONCRETE);
  doc.rect(0, 285, 210, 12, 'F');
  doc.setTextColor(...MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('This document is a preliminary configuration estimate. Final pricing confirmed after review by Outback Shipping Containers.', 14, 290);
  doc.text(`Page ${pageNum}`, 196, 290, { align: 'right' });
}

export function generateSpecSheet({ category, categoryLabel, config, priceData, specLines, refNumber, previewDataUrl }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  header(doc, 'SPECIFICATION SHEET', refNumber);

  let y = 44;

  if (previewDataUrl) {
    try {
      doc.setFillColor(...CONCRETE);
      doc.rect(14, y, 90, 60, 'F');
      doc.addImage(previewDataUrl, 'PNG', 16, y + 2, 86, 56);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text('3D DESIGN PREVIEW', 14, y + 66);
    } catch {}
  }

  const xSpec = previewDataUrl ? 112 : 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...CHARCOAL);
  doc.text(categoryLabel, xSpec, y + 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  const catObj = priceData.category;
  doc.text(`Build Time: ${catObj.buildTime}   |   Delivery: ${catObj.deliveryTime}`, xSpec, y + 11);

  y += previewDataUrl ? 74 : 16;

  doc.setDrawColor(...CHARCOAL);
  doc.setLineWidth(0.3);
  doc.line(14, y, 196, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...RED);
  doc.text('CONFIGURATION SPECIFICATIONS', 14, y);
  y += 6;

  doc.setFontSize(8.5);
  specLines.forEach(line => {
    if (y > 275) { footer(doc, 1); doc.addPage(); header(doc, 'SPECIFICATION SHEET (cont.)', refNumber); y = 44; }
    if (line.label === 'Configuration Reference') return;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...MUTED);
    doc.text(`${line.label}:`, 16, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...CHARCOAL);
    const val = doc.splitTextToSize(line.value, 120);
    doc.text(val, 80, y);
    y += 5 + (val.length > 1 ? (val.length - 1) * 4 : 0);
  });

  y += 4;
  if (y > 250) { footer(doc, 1); doc.addPage(); header(doc, 'SPECIFICATION SHEET (cont.)', refNumber); y = 44; }
  doc.setDrawColor(...CHARCOAL);
  doc.line(14, y, 196, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...RED);
  doc.text('COST BREAKDOWN', 14, y);
  y += 5;
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...MUTED);
  doc.text(`Base Price:`, 16, y);
  doc.setTextColor(...CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.text(`$${priceData.basePrice.toLocaleString()}`, 196, y, { align: 'right' });
  y += 5;
  priceData.lineItems.forEach(li => {
    if (y > 250) { footer(doc, 1); doc.addPage(); header(doc, 'SPECIFICATION SHEET (cont.)', refNumber); y = 44; }
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...MUTED);
    doc.text(`• ${li.label}`, 18, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...CHARCOAL);
    doc.text(`$${li.price.toLocaleString()}`, 196, y, { align: 'right' });
    y += 5;
  });
  y += 2;
  doc.setFillColor(...CHARCOAL);
  doc.rect(14, y - 4, 182, 9, 'F');
  doc.setTextColor(255, 213, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('ESTIMATED TOTAL', 16, y + 1);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.text(`$${priceData.total.toLocaleString()}`, 196, y + 1, { align: 'right' });
  y += 12;

  doc.setFillColor(...CONCRETE);
  doc.rect(14, y, 182, 14, 'F');
  doc.setTextColor(...MUTED);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  const note = 'This estimate is preliminary and will be confirmed after review by Outback Shipping Containers. Final quote includes delivery, site conditions, permits, and material availability.';
  doc.text(doc.splitTextToSize(note, 176), 16, y + 5);

  y += 20;
  if (y > 230) { footer(doc, 1); doc.addPage(); header(doc, 'SPECIFICATION SHEET (cont.)', refNumber); y = 44; }
  doc.setDrawColor(...CHARCOAL);
  doc.line(14, y, 196, y);
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text('SPACE FOR FINAL SALES QUOTATION', 14, y);
  y += 4;
  doc.setDrawColor(200, 200, 200);
  for (let i = 0; i < 4; i++) { doc.line(14, y + i * 7, 196, y + i * 7); }

  footer(doc, doc.getNumberOfPages() || 1);
  doc.save(`OSC-SpecSheet-${refNumber}.pdf`);
}

export function generateBrochure({ category, categoryLabel, config, priceData, specLines, refNumber, previewDataUrl }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  // Cover
  doc.setFillColor(...CHARCOAL);
  doc.rect(0, 0, 210, 297, 'F');
  doc.setFillColor(...RED);
  doc.rect(0, 0, 210, 4, 'F');
  doc.setFillColor(...YELLOW);
  doc.rect(0, 4, 80, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.text('OUTBACK', 14, 30);
  doc.setFontSize(11);
  doc.setTextColor(255, 213, 0);
  doc.text('SHIPPING CONTAINERS', 14, 37);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.text(categoryLabel.toUpperCase(), 14, 70);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(180, 180, 180);
  doc.text(doc.splitTextToSize(priceData.category.tagline, 180), 14, 80);

  if (previewDataUrl) {
    try {
      doc.setFillColor(...RED);
      doc.rect(24, 100, 162, 92, 'F');
      doc.addImage(previewDataUrl, 'PNG', 26, 102, 158, 88);
    } catch {}
  }

  doc.setFillColor(...RED);
  doc.rect(14, 210, 182, 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('CONFIGURATION REFERENCE', 18, 217);
  doc.setFontSize(14);
  doc.setTextColor(255, 213, 0);
  doc.text(refNumber, 18, 225);

  doc.setTextColor(180, 180, 180);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Estimated Total', 196, 217, { align: 'right' });
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`$${priceData.total.toLocaleString()}`, 196, 225, { align: 'right' });

  doc.setTextColor(120, 120, 120);
  doc.setFontSize(7);
  doc.text('Outback Shipping Containers LLC  ·  Houston, TX  ·  1-800-123-4567  ·  sales@outbackshippingcontainers.com', 105, 282, { align: 'center' });

  // Page 2 — details
  doc.addPage();
  header(doc, 'CONFIGURATION BROCHURE', refNumber);
  let y = 44;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...RED);
  doc.text('YOUR CUSTOM DESIGN', 14, y);
  y += 6;
  doc.setDrawColor(...CHARCOAL);
  doc.line(14, y, 196, y);
  y += 6;

  doc.setFontSize(9);
  specLines.forEach(line => {
    if (y > 250) { footer(doc, 2); doc.addPage(); header(doc, 'CONFIGURATION BROCHURE (cont.)', refNumber); y = 44; }
    if (line.label === 'Configuration Reference') return;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...MUTED);
    doc.text(`${line.label}:`, 16, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...CHARCOAL);
    doc.text(doc.splitTextToSize(line.value, 110), 80, y);
    y += 6;
  });

  y += 4;
  if (y > 230) { footer(doc, 2); doc.addPage(); header(doc, 'CONFIGURATION BROCHURE (cont.)', refNumber); y = 44; }
  doc.setFillColor(...CONCRETE);
  doc.rect(14, y, 182, 18, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...RED);
  doc.text('PROJECT TIMELINE & INVESTMENT', 18, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...MUTED);
  doc.setFontSize(8);
  doc.text(`Estimated Build Time: ${priceData.category.buildTime}`, 18, y + 11);
  doc.text(`Estimated Delivery: ${priceData.category.deliveryTime}`, 18, y + 15);
  doc.setTextColor(...CHARCOAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`$${priceData.total.toLocaleString()}`, 196, y + 12, { align: 'right' });

  y += 26;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(doc.splitTextToSize('Every Outback container is engineered, inspected, and delivered nationwide. This brochure reflects your unique configuration. Contact our team to finalize your design and receive an official quotation.', 176), 14, y);

  footer(doc, 2);
  doc.save(`OSC-Brochure-${refNumber}.pdf`);
}