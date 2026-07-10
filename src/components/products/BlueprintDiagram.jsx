import React, { useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, Loader2, Expand, X } from 'lucide-react';
import { getContainerId } from '@/utils/productIdentity';

const LABELS = {
  'bp-floor': 'FloorPlan',
  'bp-roof': 'RoofPlan',
  'bp-electrical': 'Electrical',
  'bp-plumbing': 'Plumbing',
  'bp-structural': 'Structural',
  'bp-foundation': 'Foundation',
  'bp-elevations': 'Elevations',
  'bp-section': 'CrossSection',
};

export default function BlueprintDiagram({ diagram, product }) {
  const wrapRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState(false);

  const handleDownload = async () => {
    if (busy) return;
    const svgEl = wrapRef.current && wrapRef.current.querySelector('svg');
    if (!svgEl) return;
    setBusy(true);
    try {
      const xml = new XMLSerializer().serializeToString(svgEl);
      const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = svgDataUrl;
      });
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = 820 * scale;
      canvas.height = 580 * scale;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const png = canvas.toDataURL('image/png');
      const doc = new jsPDF({ orientation: 'landscape', unit: 'px', format: [820 * scale, 580 * scale] });
      doc.addImage(png, 'PNG', 0, 0, 820 * scale, 580 * scale);
      const ref = getContainerId(product);
      doc.save(`OSC-${LABELS[diagram.key] || 'Drawing'}-${ref}.pdf`);
    } catch (e) {
      // fall back to opening the raw SVG
      const w = window.open('', '_blank');
      if (w) { w.document.write(`<title>${diagram.title}</title>${wrapRef.current.innerHTML}`); w.document.close(); }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white border-2 border-outback-charcoal/10 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b-2 border-outback-charcoal/10 bg-outback-concrete">
        <h3 className="font-heading font-bold text-sm uppercase tracking-wide text-outback-charcoal">{diagram.title}</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom(true)}
            className="h-8 w-8 flex items-center justify-center border border-outback-charcoal/20 hover:bg-outback-charcoal hover:text-white transition-colors press"
            title="Expand diagram"
            aria-label="Expand diagram"
          >
            <Expand className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleDownload}
            disabled={busy}
            className="h-8 px-3 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5 transition-colors press"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} PDF
          </button>
        </div>
      </div>

      <div ref={wrapRef} className="p-3 bg-white overflow-hidden" dangerouslySetInnerHTML={{ __html: diagram.svg }} />

      {diagram.desc && (
        <p className="px-4 pb-3 text-xs text-muted-foreground leading-snug">{diagram.desc}</p>
      )}

      {zoom && (
        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4" onClick={() => setZoom(false)}>
          <div className="bg-white max-w-6xl w-full max-h-[92vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b-2 border-outback-charcoal/10 bg-outback-concrete sticky top-0">
              <h3 className="font-heading font-bold text-sm uppercase tracking-wide text-outback-charcoal">{diagram.title}</h3>
              <button onClick={() => setZoom(false)} className="h-8 w-8 flex items-center justify-center bg-outback-charcoal text-white press" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4" dangerouslySetInnerHTML={{ __html: diagram.svg }} />
            <div className="p-4 flex justify-end">
              <button onClick={handleDownload} disabled={busy} className="h-10 px-5 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center gap-2 press">
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}