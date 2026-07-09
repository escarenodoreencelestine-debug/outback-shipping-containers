import React from 'react';
import { FileText, Download, ShieldCheck, ClipboardCheck, FileCheck } from 'lucide-react';
import { triggerFileDownload } from '@/utils/fileDownload';

const DOCS = [
  { key: 'spec-sheet', label: 'Spec Sheet', icon: FileText },
  { key: 'warranty', label: 'Warranty', icon: ShieldCheck },
  { key: 'certification', label: 'Certification', icon: FileCheck },
  { key: 'inspection', label: 'Inspection', icon: ClipboardCheck },
];

const LABELS = {
  'spec-sheet': 'SpecSheet',
  'warranty': 'Warranty',
  'certification': 'Certification',
  'inspection': 'Inspection',
};

// Side-by-side documentation cell for the comparison tool. Each available
// product-specific PDF is a download button that saves the file to disk;
// unavailable documents show a muted placeholder.
export default function CompareDocs({ product }) {
  const docs = (product && product.documents) || {};
  const hasAny = DOCS.some(d => docs[d.key]);
  const ref = (product && (product.container_id || (product.id ? product.id.slice(-8).toUpperCase() : null))) || 'DOC';

  const download = (key) => {
    const url = docs[key];
    if (!url) return;
    triggerFileDownload(url, `OSC-${LABELS[key] || 'Document'}-${ref}.pdf`);
  };

  return (
    <div className="space-y-2">
      {DOCS.map(d => {
        const url = docs[d.key];
        const Icon = d.icon;
        return url ? (
          <button
            key={d.key}
            onClick={() => download(d.key)}
            className="group w-full flex items-center gap-2 h-9 px-3 border-2 border-outback-charcoal/15 hover:border-outback-red hover:bg-outback-concrete transition-colors press"
          >
            <Icon className="w-3.5 h-3.5 text-outback-red shrink-0" />
            <span className="text-[11px] font-heading font-bold uppercase tracking-wide text-outback-charcoal truncate">
              {d.label}
            </span>
            <Download className="w-3 h-3 text-muted-foreground ml-auto group-hover:text-outback-red transition-colors" />
          </button>
        ) : (
          <div
            key={d.key}
            className="flex items-center gap-2 h-9 px-3 border-2 border-dashed border-outback-charcoal/10"
          >
            <Icon className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
            <span className="text-[11px] font-heading uppercase tracking-wide text-muted-foreground/60">
              {d.label}
            </span>
          </div>
        );
      })}
      {!hasAny && (
        <p className="text-[10px] text-muted-foreground/70 leading-snug pt-1">
          Documents are generated automatically for each product on import.
        </p>
      )}
    </div>
  );
}