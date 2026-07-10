import React, { useState } from 'react';
import { Info, PenTool, Download, Loader2, FileText, ShieldCheck } from 'lucide-react';
import { getBlueprints } from '@/utils/blueprintGenerator';
import { applyBlueprintTheme, downloadBlueprintPdf } from '@/utils/blueprint/blueprintTheme';
import { getContainerId } from '@/utils/productIdentity';
import BlueprintCard from '@/components/products/tabs/BlueprintCard';

export default function BlueprintsTab({ product }) {
  const rawBlueprints = getBlueprints(product);
  const [downloadingAll, setDownloadingAll] = useState(false);

  // No blueprints for standard shipping containers
  if (!rawBlueprints || rawBlueprints.length === 0) {
    return (
      <div className="flex items-start gap-3 bg-outback-concrete border-l-4 border-outback-charcoal/30 p-4">
        <Info className="w-5 h-5 text-outback-charcoal/50 shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground">
          Professional architectural blueprints are not applicable for this standard shipping container. Full permit-ready drawing sets are included with our container homes, offices, and custom modular builds — explore our <a href="/shop?category=container-homes" className="text-outback-red font-medium hover:underline">Container Homes</a> or <a href="/customization" className="text-outback-red font-medium hover:underline">Customization</a> options.
        </p>
      </div>
    );
  }

  // Apply the classic blueprint blue theme to each diagram
  const blueprints = rawBlueprints.map(bp => ({
    ...bp,
    svg: applyBlueprintTheme(bp.svg),
  }));

  const totalSheets = blueprints.length;
  const containerId = getContainerId(product);

  const handleDownloadAll = async () => {
    if (downloadingAll) return;
    setDownloadingAll(true);
    try {
      // Download each blueprint sequentially (browser limitation on concurrent downloads)
      for (const bp of blueprints) {
        const label = bp.title.replace(/[^a-zA-Z0-9]/g, '');
        await downloadBlueprintPdf(bp.svg, `OSC-Blueprint-${label}-${containerId}.pdf`);
        // small delay between downloads
        await new Promise(r => setTimeout(r, 600));
      }
    } catch (e) {
      // silent fallback
    } finally {
      setDownloadingAll(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6 pb-6 border-b-2 border-outback-charcoal/10">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <PenTool className="w-5 h-5 text-outback-red" />
            <h3 className="font-heading font-black text-lg uppercase text-outback-charcoal">Permit-Ready Blueprint Set</h3>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
            A complete set of {totalSheets} professional, permit-ready blueprints uniquely generated from <strong className="text-outback-charcoal">{product.name}</strong>'s exact dimensions, layout, and specifications. Each drawing is produced per IBC 2021, IRC 2021, NEC 2023, IPC 2021, and ASCE 7-22 design loads — ready for submittal to your local building department (AHJ review required).
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-outback-red" /> {totalSheets} Sheets</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-outback-red" /> Code-Compliant</span>
            <span className="font-mono">Container ID: {containerId}</span>
          </div>
        </div>
        <button
          onClick={handleDownloadAll}
          disabled={downloadingAll}
          className="h-11 px-5 bg-outback-red hover:bg-outback-charcoal disabled:opacity-60 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors press shrink-0"
        >
          {downloadingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          {downloadingAll ? 'Generating...' : 'Download Full Set'}
        </button>
      </div>

      {/* Blueprint grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {blueprints.map((diagram, i) => (
          <BlueprintCard
            key={i}
            diagram={diagram}
            product={product}
            sheetNum={i + 1}
            totalSheets={totalSheets}
          />
        ))}
      </div>

      {/* Footer disclaimer */}
      <div className="flex items-start gap-3 mt-6 pt-6 border-t-2 border-outback-charcoal/10">
        <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          All blueprints are generated on-demand from this product's specifications and are unique to {product.name}. Dimensions, fixture placements, and engineering data reflect the actual product configuration. Documents are illustrative and for permit submittal reference; final stamped permit sets require review and seal by a licensed professional engineer (PE) registered in your jurisdiction.
        </p>
      </div>
    </div>
  );
}