/* ============================================================
   BLUEPRINT THEME TRANSFORMER
   Converts standard white-background engineering SVGs into the
   classic "blueprint" aesthetic: deep blue background with crisp
   white linework, yellow dimension lines, and grid overlays.
   Reference: traditional architectural blueprint plans.
   ============================================================ */

/**
 * Transforms a standard engineering SVG string into the classic
 * blueprint blue aesthetic. Does NOT modify the original diagram
 * geometry — only swaps the color palette and injects a grid overlay.
 */
export function applyBlueprintTheme(svg) {
  if (!svg || typeof svg !== 'string') return svg;
  let out = svg;

  // --- Background: white → blueprint blue ---
  out = out.replace(/fill="#ffffff"/g, 'fill="#0B4A8C"');
  out = out.replace(/fill="#fff"/g, 'fill="#0B4A8C"');

  // --- Main outlines: charcoal/black → white (classic blueprint linework) ---
  out = out.replace(/stroke="#151515"/g, 'stroke="#ffffff"');

  // --- Solid charcoal fills → dark navy (title blocks + structural solids) ---
  out = out.replace(/fill="#151515"/g, 'fill="#062A52"');

  // --- Light gray diagram area fills → mid-blue tints ---
  out = out.replace(/fill="#F4F4F4"/g, 'fill="#13569A"');
  out = out.replace(/fill="#f0f0f0"/g, 'fill="#13569A"');
  out = out.replace(/fill="#e0e0e0"/g, 'fill="#1B62A8"');
  out = out.replace(/fill="#d4d4d4"/g, 'fill="#1B62A8"');
  out = out.replace(/fill="#e8e8e8"/g, 'fill="#1B62A8"');
  out = out.replace(/fill="#e8d8b8"/g, 'fill="#2E7BC0"'); // finish floor
  out = out.replace(/fill="#d4a76a"/g, 'fill="#2E7BC0"'); // marine ply

  // --- Secondary gray strokes → light blue ---
  out = out.replace(/stroke="#9a9a9a"/g, 'stroke="#6FA8DC"');

  // --- Gray text → light blue ---
  out = out.replace(/fill="#9a9a9a"/g, 'fill="#6FA8DC"');
  out = out.replace(/fill="#6b6b6b"/g, 'fill="#A8C8E8"');

  // --- Red dimension lines/markers → bright yellow (high contrast on blue) ---
  out = out.replace(/stroke="#C1121F"/g, 'stroke="#FFD500"');
  out = out.replace(/fill="#C1121F"/g, 'fill="#FFD500"');

  // --- Blue grid lines/labels → lighter cyan-blue ---
  out = out.replace(/stroke="#0066cc"/g, 'stroke="#5DA5E8"');
  out = out.replace(/fill="#0066cc"/g, 'fill="#5DA5E8"');

  // --- Water/plumbing blues → lighter tints ---
  out = out.replace(/fill="#d4e6f1"/g, 'fill="#3A8FD0"');
  out = out.replace(/fill="#bfe3f5"/g, 'fill="#3A8FD0"');
  out = out.replace(/stroke="#2f7fb5"/g, 'stroke="#7FC8F0"');
  out = out.replace(/fill="#1d5d8a"/g, 'fill="#7FC8F0"');
  out = out.replace(/stroke="#1d5d8a"/g, 'stroke="#7FC8F0"');

  // --- Green (rebar, drainage, grade) → cyan-green ---
  out = out.replace(/stroke="#2f7d3a"/g, 'stroke="#3DD9B0"');
  out = out.replace(/fill="#2f7d3a"/g, 'fill="#3DD9B0"');

  // --- Yellow insulation accents → brighten for blue background ---
  out = out.replace(/fill="#b8a000"/g, 'fill="#FFE055"');
  out = out.replace(/stroke="#b8a000"/g, 'stroke="#FFE055"');

  // --- Inject grid overlay pattern definitions ---
  const gridDefs = `
    <defs>
      <pattern id="bp-grid-major" width="80" height="80" patternUnits="userSpaceOnUse">
        <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#1E6BAA" stroke-width="0.6" opacity="0.55"/>
      </pattern>
      <pattern id="bp-grid-minor" width="16" height="16" patternUnits="userSpaceOnUse">
        <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#1E6BAA" stroke-width="0.2" opacity="0.3"/>
      </pattern>
    </defs>`;
  out = out.replace(/(<svg[^>]*>)/, '$1' + gridDefs);

  // --- Overlay grid on the main background rect ---
  out = out.replace(
    /(<rect width="820" height="580" fill="#0B4A8C"\/?>)/,
    '$1<rect width="820" height="580" fill="url(#bp-grid-minor)"/><rect width="820" height="580" fill="url(#bp-grid-major)"/>'
  );

  return out;
}

/**
 * Renders a themed blueprint SVG to a high-resolution PDF and triggers
 * a download. The PDF preserves the blueprint blue background.
 */
function sanitizeSvgXml(svg) {
  if (!svg) return svg;
  return svg.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+);)/g, '&amp;');
}

export async function downloadBlueprintPdf(svgString, filename) {
  const sanitized = sanitizeSvgXml(svgString);
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitized, 'image/svg+xml');
  const svgEl = doc.documentElement;

  const rawXml = new XMLSerializer().serializeToString(svgEl);
  const xml = sanitizeSvgXml(rawXml);
  const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = svgDataUrl;
  });

  const scale = 3;
  const w = 820;
  const h = 580;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0B4A8C';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const png = canvas.toDataURL('image/png');

  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [w * scale, h * scale] });
  pdf.addImage(png, 'PNG', 0, 0, w * scale, h * scale);
  pdf.save(filename);
}