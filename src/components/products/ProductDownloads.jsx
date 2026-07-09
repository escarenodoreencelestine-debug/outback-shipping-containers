import React, { useState } from 'react';
import { FileText, Download, Loader2 } from 'lucide-react';
import { generateProductSpecSheet, generateProductBrochure } from '@/utils/productPdf';
import { downloadProductDoc } from '@/utils/productDocLinks';

export default function ProductDownloads({ product, specGroups, warranty, description }) {
  const [busy, setBusy] = useState(null);

  const run = async (which, key, fn) => {
    if (busy) return;
    setBusy(which);
    try { await downloadProductDoc(key, product, fn); } finally { setBusy(null); }
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        onClick={() => run('spec', 'spec-sheet', () => generateProductSpecSheet({ product, specGroups, warranty, description }))}
        disabled={!!busy}
        className="h-11 border-2 border-outback-charcoal/15 hover:border-outback-charcoal/40 hover:bg-outback-concrete disabled:opacity-60 text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider rounded-none flex items-center justify-center gap-1.5 transition-colors press"
      >
        {busy === 'spec' ? <Loader2 className="w-4 h-4 text-outback-red shrink-0 animate-spin" /> : <FileText className="w-4 h-4 text-outback-red shrink-0" />} Download Spec Sheet
      </button>
      <button
        onClick={() => run('brochure', 'brochure', () => generateProductBrochure({ product, specGroups, warranty, description }))}
        disabled={!!busy}
        className="h-11 border-2 border-outback-charcoal/15 hover:border-outback-charcoal/40 hover:bg-outback-concrete disabled:opacity-60 text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider rounded-none flex items-center justify-center gap-1.5 transition-colors press"
      >
        {busy === 'brochure' ? <Loader2 className="w-4 h-4 text-outback-red shrink-0 animate-spin" /> : <Download className="w-4 h-4 text-outback-red shrink-0" />} Download Brochure
      </button>
    </div>
  );
}