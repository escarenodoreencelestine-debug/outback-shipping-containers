import React, { useState } from 'react';
import { FileText, Download, Loader2 } from 'lucide-react';
import { generateProductDocument } from '@/utils/productDocuments';
import { downloadProductDoc } from '@/utils/productDocLinks';

export default function DownloadsTab({ downloads, product, specGroups, warranty, description, sitePrep, plans }) {
  const [generating, setGenerating] = useState(null);

  const handleDownload = async (doc) => {
    if (!doc.key || generating) return;
    setGenerating(doc.key);
    try {
      await downloadProductDoc(doc.key, product, () => generateProductDocument(doc.key, { product, specGroups, warranty, description, sitePrep, plans }));
    } finally {
      setGenerating(null);
    }
  };

  return (
    <div>
      <p className="text-sm text-muted-foreground mb-4">
        Professional documents for {product.name}, branded for Outback Shipping Containers. Each document below is generated independently from this product's exact specifications, dimensions, and imagery — unique to {product.name}.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {downloads.map((doc, i) => {
          const busy = generating === doc.key;
          return (
            <div key={i} className="flex items-center gap-3 bg-white border-2 border-outback-charcoal/10 p-4 hover-lift">
              <div className="w-10 h-10 bg-outback-concrete flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-outback-red" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-heading font-bold text-sm text-outback-charcoal truncate">{doc.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{doc.desc}</p>
              </div>
              <button
                onClick={() => handleDownload(doc)}
                disabled={busy}
                className="h-9 px-3 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white font-heading font-bold uppercase text-[10px] tracking-wider rounded-none flex items-center gap-1.5 transition-colors shrink-0 press"
              >
                {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} PDF
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}