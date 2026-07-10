import React, { useRef, useState } from 'react';
import { Download, Loader2, Expand, X, FileText } from 'lucide-react';
import { downloadBlueprintPdf } from '@/utils/blueprint/blueprintTheme';
import { getContainerId } from '@/utils/productIdentity';

const FILE_LABELS = {
  'bp-floor': 'FloorPlan',
  'bp-electrical': 'Electrical',
  'bp-plumbing': 'Plumbing',
  'bp-structural': 'Structural',
  'bp-foundation': 'Foundation',
  'bp-elevations': 'Elevations',
  'bp-section': 'CrossSection',
};

export default function BlueprintCard({ diagram, product, sheetNum, totalSheets }) {
  const wrapRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState(false);

  const handleDownload = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const ref = getContainerId(product);
      const label = FILE_LABELS[diagram.key] || 'Blueprint';
      await downloadBlueprintPdf(diagram.svg, `OSC-${label}-${ref}.pdf`);
    } catch (e) {
      // fallback: open raw SVG in new window
      const w = window.open('', '_blank');
      if (w) { w.document.write(`<title>${diagram.title}</title>${diagram.svg}`); w.document.close(); }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="bg-white border-2 border-outback-charcoal/10 flex flex-col hover-lift">
        {/* Sheet badge bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-outback-charcoal">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#FFD500]" />
            <span className="font-heading font-bold text-xs uppercase tracking-wider text-white">{diagram.title}</span>
          </div>
          <span className="font-mono text-[10px] text-gray-400">SHEET {sheetNum} / {totalSheets}</span>
        </div>

        {/* Blueprint thumbnail */}
        <div ref={wrapRef} className="relative bg-[#0B4A8C] overflow-hidden" dangerouslySetInnerHTML={{ __html: diagram.svg }} />

        {/* Description + actions */}
        <div className="p-4 flex flex-col gap-3 flex-1">
          <p className="text-xs text-muted-foreground leading-relaxed flex-1">{diagram.desc}</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom(true)}
              className="h-9 w-9 flex items-center justify-center border border-outback-charcoal/20 hover:bg-outback-charcoal hover:text-white transition-colors press"
              title="Expand blueprint"
              aria-label="Expand blueprint"
            >
              <Expand className="w-4 h-4" />
            </button>
            <button
              onClick={handleDownload}
              disabled={busy}
              className="flex-1 h-9 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white font-heading font-bold uppercase text-[11px] tracking-wider flex items-center justify-center gap-2 transition-colors press"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {busy ? 'Generating...' : 'Download PDF'}
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen zoom modal */}
      {zoom && (
        <div className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4" onClick={() => setZoom(false)}>
          <div className="bg-white max-w-6xl w-full max-h-[94vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 bg-outback-charcoal sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#FFD500]" />
                <h3 className="font-heading font-bold text-sm uppercase tracking-wide text-white">{diagram.title}</h3>
              </div>
              <button onClick={() => setZoom(false)} className="h-8 w-8 flex items-center justify-center bg-white text-outback-charcoal press" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#0B4A8C] p-4" dangerouslySetInnerHTML={{ __html: diagram.svg }} />
            <div className="p-4 flex items-center justify-between gap-4 bg-outback-concrete">
              <p className="text-xs text-muted-foreground flex-1">{diagram.desc}</p>
              <button
                onClick={handleDownload}
                disabled={busy}
                className="h-10 px-5 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center gap-2 press shrink-0"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}