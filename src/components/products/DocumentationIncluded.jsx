import React, { useState } from 'react';
import { ShieldCheck, ClipboardCheck, FileText, BadgeCheck, Truck, Download, Check, Loader2 } from 'lucide-react';
import { generateProductSpecSheet, generateCertificationDocument, generateInspectionReport } from '@/utils/productPdf';
import { generateProductDocument } from '@/utils/productDocuments';
import { downloadProductDoc } from '@/utils/productDocLinks';

const DOCS = [
  { key: 'certification', title: 'Certification Document', desc: 'CSC, ISO 9001, IICL, DOT & ISPM-15 certifications', icon: ShieldCheck, gen: (ctx) => generateCertificationDocument(ctx) },
  { key: 'inspection', title: 'Inspection Report', desc: '12-point quality & structural inspection record', icon: ClipboardCheck, gen: (ctx) => generateInspectionReport(ctx) },
  { key: 'spec-sheet', title: 'Product Specification Sheet', desc: 'Full technical specifications & dimensions', icon: FileText, gen: (ctx) => generateProductSpecSheet(ctx) },
  { key: 'warranty', title: 'Warranty Information', desc: 'Structural, manufacturing & equipment coverage', icon: BadgeCheck, gen: (ctx) => generateProductDocument('warranty', ctx) },
  { key: 'delivery', title: 'Delivery & Handling Documentation', desc: 'Logistics, handling & site requirements', icon: Truck, gen: (ctx) => generateProductDocument('delivery', ctx) },
];

export default function DocumentationIncluded({ product, specGroups, warranty, description, sitePrep }) {
  const ctx = { product, specGroups, warranty, description, sitePrep };
  const [busy, setBusy] = useState(null);

  const handle = async (doc) => {
    if (busy) return;
    setBusy(doc.key);
    try { await downloadProductDoc(doc.key, product, () => doc.gen(ctx)); } finally { setBusy(null); }
  };

  return (
    <div className="bg-white border-2 border-outback-charcoal/10 p-6 md:p-8">
      <div className="flex items-center gap-2 mb-1">
        <ShieldCheck className="w-5 h-5 text-outback-red" />
        <h2 className="font-heading font-black text-lg md:text-xl uppercase text-outback-charcoal">Included Documentation</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-5">
        Professional certification &amp; inspection documents — generated uniquely for this container and included <span className="font-semibold text-outback-charcoal">free with every purchase</span>.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {DOCS.map((doc) => {
          const Icon = doc.icon;
          const loading = busy === doc.key;
          return (
            <div key={doc.key} className="flex items-center gap-3 bg-outback-concrete/60 border border-outback-charcoal/10 p-4">
              <div className="w-10 h-10 bg-outback-charcoal flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#FFD500]" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-heading font-bold text-sm text-outback-charcoal truncate">{doc.title}</h3>
                  <span className="text-[9px] font-bold uppercase tracking-wider bg-green-100 text-green-700 px-1.5 py-0.5 flex items-center gap-0.5 shrink-0">
                    <Check className="w-2.5 h-2.5" /> Free
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{doc.desc}</p>
              </div>
              <button
                onClick={() => handle(doc)}
                disabled={!!busy}
                className="h-9 px-3 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5 transition-colors shrink-0 press"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} PDF
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}