import React, { useState } from 'react';
import { FileText, ArrowRight, Info, Download, Loader2 } from 'lucide-react';
import { generateProductDocument } from '@/utils/productDocuments';
import { downloadProductDoc } from '@/utils/productDocLinks';

export default function PlansDrawings({ plans, product, specGroups, warranty, description, sitePrep }) {
  const [busy, setBusy] = useState(null);

  if (!plans) {
    return (
      <div className="flex items-start gap-3 bg-outback-concrete border-l-4 border-outback-charcoal/30 p-4">
        <Info className="w-5 h-5 text-outback-charcoal/50 shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground">
          Professional architectural and engineering drawings are not applicable for this product. For container homes and custom modular builds, full drawing sets are provided — explore our <a href="/shop?category=container-homes" className="text-outback-red font-medium hover:underline">Container Homes</a> or <a href="/customization" className="text-outback-red font-medium hover:underline">Customization</a> options.
        </p>
      </div>
    );
  }

  const handleDownload = async (plan) => {
    if (busy || !plan.key) return;
    setBusy(plan.key);
    try { await downloadProductDoc(plan.key, product, () => generateProductDocument(plan.key, { product, specGroups, warranty, description, sitePrep })); }
    finally { setBusy(null); }
  };

  return (
    <div>
      <p className="text-sm text-muted-foreground mb-4">{product.name} includes a full set of professional drawings and engineering documents to support your build and permit application. Documents marked with a PDF button are generated for this exact unit.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {plans.map((plan, i) => (
          <div key={i} className="flex items-start gap-3 bg-white border-2 border-outback-charcoal/10 p-4 hover-lift">
            <div className="w-9 h-9 bg-outback-concrete flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-outback-red" />
            </div>
            <div className="flex-1">
              <h3 className="font-heading font-bold text-sm text-outback-charcoal">{plan.name}</h3>
              <p className="text-xs text-muted-foreground mt-1 leading-snug">{plan.desc}</p>
            </div>
            {plan.key && (
              <button
                onClick={() => handleDownload(plan)}
                disabled={!!busy}
                className="h-9 px-3 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white font-heading font-bold uppercase text-[10px] tracking-wider rounded-none flex items-center gap-1.5 transition-colors shrink-0 press"
              >
                {busy === plan.key ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} PDF
              </button>
            )}
          </div>
        ))}
      </div>
      <a href="/contact" className="inline-flex items-center gap-2 mt-4 text-sm font-medium text-outback-red hover:underline">
        Request full drawing set <ArrowRight className="w-4 h-4" />
      </a>
    </div>
  );
}