import React, { useState } from 'react';
import { Layers, Download, Loader2, Expand, X, ShieldCheck } from 'lucide-react';
import { generateCrossSectionDetails } from '@/utils/blueprint/crossSectionDetails';
import { applyBlueprintTheme, downloadBlueprintPdf } from '@/utils/blueprint/blueprintTheme';
import { getContainerId } from '@/utils/productIdentity';

export default function CrossSectionSection({ product }) {
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState(false);

  const raw = generateCrossSectionDetails(product);
  const diagram = { ...raw, svg: applyBlueprintTheme(raw.svg) };
  const containerId = getContainerId(product);

  const handleDownload = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await downloadBlueprintPdf(diagram.svg, `OSC-CrossSection-${containerId}.pdf`);
    } catch (e) {
      const w = window.open('', '_blank');
      if (w) { w.document.write(`<title>${diagram.title}</title>${diagram.svg}`); w.document.close(); }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="mt-8 pt-8 border-t-2 border-outback-charcoal/10">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-5">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Layers className="w-5 h-5 text-outback-red" />
              <h3 className="font-heading font-black text-lg uppercase text-outback-charcoal">Cross-Section Structural Diagrams</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
              Detailed cutaway views showing the internal steel framing, insulation layers, and assembly details of <strong className="text-outback-charcoal">{product.name}</strong>. See exactly how the wall, floor, and roof systems are constructed — from the exterior Corten steel shell through insulation and vapor barrier to the interior finish.
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-outback-red" /> AWS D1.1 Welded</span>
              <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-outback-red" /> 4 Detail Views</span>
              <span className="font-mono">Container ID: {containerId}</span>
            </div>
          </div>
          <button
            onClick={handleDownload}
            disabled={busy}
            className="h-11 px-5 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors press shrink-0"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {busy ? 'Generating...' : 'Download Diagram'}
          </button>
        </div>

        {/* Diagram card */}
        <div className="bg-white border-2 border-outback-charcoal/10 hover-lift">
          <div className="flex items-center justify-between px-4 py-2.5 bg-outback-charcoal">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#FFD500]" />
              <span className="font-heading font-bold text-xs uppercase tracking-wider text-white">{diagram.title}</span>
            </div>
            <button
              onClick={() => setZoom(true)}
              className="h-7 w-7 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
              title="Expand diagram"
              aria-label="Expand diagram"
            >
              <Expand className="w-4 h-4" />
            </button>
          </div>
          <div className="bg-[#0B4A8C] overflow-hidden" dangerouslySetInnerHTML={{ __html: diagram.svg }} />
          <div className="p-4">
            <p className="text-xs text-muted-foreground leading-relaxed">{diagram.desc}</p>
          </div>
        </div>
      </div>

      {/* Fullscreen zoom modal */}
      {zoom && (
        <div className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4" onClick={() => setZoom(false)}>
          <div className="bg-white max-w-6xl w-full max-h-[94vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 bg-outback-charcoal sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#FFD500]" />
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