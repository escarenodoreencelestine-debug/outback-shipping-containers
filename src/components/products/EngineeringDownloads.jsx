import React, { useState } from 'react';
import { PenTool, Stamp, Download, Loader2, FileText } from 'lucide-react';
import { generateProductDocument } from '@/utils/productDocuments';
import { downloadProductDoc } from '@/utils/productDocLinks';
import { getProductKind } from '@/utils/productIntelligence';

export default function EngineeringDownloads({ product, specGroups, warranty, description, sitePrep }) {
  const ctx = { product, specGroups, warranty, description, sitePrep };
  const [busy, setBusy] = useState(null);
  const kind = getProductKind(product);
  // Standard shipping containers do not require permit-ready blueprints or stamped plans.
  if (kind === 'container') return null;

  const showStampedPlans = kind === 'home' || kind === 'office' || kind === 'custom';

  const docs = [
    ...(showStampedPlans ? [{
      key: 'stamped-plans',
      title: 'Stamped Permit Plans',
      desc: "Permit-ready construction plans with engineer's seal — submit to your local building department for permit approval.",
      icon: Stamp,
    }] : []),
    {
      key: 'blueprint',
      title: 'Professional Blueprint Set',
      desc: 'Complete permit-ready drawing set: floor plan, electrical, plumbing, structural, foundation, elevations & cross-sections — uniquely generated per model per IBC 2021 & ASCE 7-22.',
      icon: PenTool,
    },
  ];

  const handle = async (doc) => {
    if (busy) return;
    setBusy(doc.key);
    try { await downloadProductDoc(doc.key, product, () => generateProductDocument(doc.key, ctx)); }
    finally { setBusy(null); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 pb-16">
      <div className="bg-outback-charcoal p-6 md:p-8">
        <div className="flex items-center gap-3 mb-1">
          <FileText className="w-6 h-6 text-[#FFD500]" />
          <h2 className="font-heading font-black text-lg md:text-xl uppercase text-white">Engineering Document Portal</h2>
        </div>
        <p className="text-sm text-gray-400 mb-6 max-w-3xl">
          Professionally generated, model-specific engineering documents. Each PDF is uniquely produced from this product's exact specifications, dimensions, and layout.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docs.map((doc) => {
            const Icon = doc.icon;
            const loading = busy === doc.key;
            return (
              <div key={doc.key} className="bg-white p-5 hover-lift group">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-outback-red flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6 text-white" strokeWidth={1.5} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-heading font-bold text-base text-outback-charcoal">{doc.title}</h3>
                      <span className="text-[9px] font-bold uppercase tracking-wider bg-outback-charcoal text-[#FFD500] px-1.5 py-0.5 shrink-0">PDF</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{doc.desc}</p>
                  </div>
                </div>
                <button
                  onClick={() => handle(doc)}
                  disabled={!!busy}
                  className="w-full mt-4 h-10 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors press"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  {loading ? 'Generating...' : 'Download PDF'}
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-2 mt-5 pt-5 border-t border-white/10">
          <FileText className="w-4 h-4 text-[#FFD500]/60 shrink-0" />
          <p className="text-xs text-gray-500">
            All engineering documents are generated on-demand from this product's specifications and are unique to {product.name}. Documents are illustrative and for reference; final permit sets require review by a local licensed engineer.
          </p>
        </div>
      </div>
    </div>
  );
}