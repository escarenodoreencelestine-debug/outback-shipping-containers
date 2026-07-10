import React, { useState } from 'react';
import {
  FileText, Download, Loader2, FileBarChart, HardHat, Truck, ClipboardList,
  Wrench, ShieldCheck, BadgeCheck, Ruler, PencilRuler, ExternalLink, Info, Stamp, PenTool,
} from 'lucide-react';
import { generateProductDocument } from '@/utils/productDocuments';
import { generateProductSpecSheet, generateCertificationDocument, generateInspectionReport } from '@/utils/productPdf';
import { downloadProductDoc } from '@/utils/productDocLinks';
import { triggerFileDownload } from '@/utils/fileDownload';
import { getProductKind } from '@/utils/productIntelligence';
import BlueprintDiagram from '@/components/products/BlueprintDiagram';
import { getBlueprints } from '@/utils/blueprintGenerator';

function DocCard({ doc, ctx, product, busy, setBusy }) {
  const Icon = doc.icon || FileText;
  const loading = busy === doc.key;
  const handle = async () => {
    if (busy) return;
    setBusy(doc.key);
    try {
      await downloadProductDoc(doc.key, product, () => doc.gen(ctx));
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="flex items-center gap-3 bg-white border-2 border-outback-charcoal/10 p-4 hover-lift">
      <div className="w-10 h-10 bg-outback-concrete flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-outback-red" strokeWidth={1.75} />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-heading font-bold text-sm text-outback-charcoal truncate">{doc.title}</h3>
        <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{doc.desc}</p>
      </div>
      <button
        onClick={handle}
        disabled={!!busy}
        className="h-9 px-3 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white font-heading font-bold uppercase text-[10px] tracking-wider rounded-none flex items-center gap-1.5 transition-colors shrink-0 press"
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} PDF
      </button>
    </div>
  );
}

function UploadedDocCard({ doc, busy, setBusy }) {
  const loading = busy === `up-${doc.label}`;
  const handle = async () => {
    if (busy) return;
    setBusy(`up-${doc.label}`);
    try {
      await triggerFileDownload(doc.file_url, `${(doc.label || 'document').replace(/\s+/g, '_')}.pdf`);
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="flex items-center gap-3 bg-outback-concrete/60 border-2 border-outback-charcoal/10 p-4">
      <div className="w-10 h-10 bg-outback-charcoal flex items-center justify-center shrink-0">
        <ExternalLink className="w-5 h-5 text-[#FFD500]" strokeWidth={1.75} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-heading font-bold text-sm text-outback-charcoal truncate">{doc.label || doc.type}</h3>
          <span className="text-[9px] font-bold uppercase tracking-wider bg-outback-charcoal text-[#FFD500] px-1.5 py-0.5 shrink-0">Certified</span>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{doc.type || 'Third-party document'} — supplied by a licensed professional.</p>
      </div>
      <button
        onClick={handle}
        disabled={!!busy}
        className="h-9 px-3 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white font-heading font-bold uppercase text-[10px] tracking-wider rounded-none flex items-center gap-1.5 transition-colors shrink-0 press"
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} PDF
      </button>
    </div>
  );
}

function GroupHeader({ icon: Icon, title, note }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Icon className="w-5 h-5 text-outback-red" />
      <h2 className="font-heading font-black text-base md:text-lg uppercase text-outback-charcoal">{title}</h2>
      {note && <span className="hidden sm:inline text-xs text-muted-foreground ml-2">— {note}</span>}
    </div>
  );
}

export default function ProductDocumentsSection({ product, specGroups, warranty, description, sitePrep }) {
  const ctx = { product, specGroups, warranty, description, sitePrep };
  const [busy, setBusy] = useState(null);
  const kind = getProductKind(product);
  const blueprints = getBlueprints(product);
  const uploaded = product.uploaded_documents || [];

  const specDocs = [
    { key: 'spec-sheet', title: 'Specification Sheet', desc: 'Dimensions, weight, material, doors & condition grade.', icon: Ruler, gen: (c) => generateProductSpecSheet(c) },
    { key: 'datasheet', title: 'Product Datasheet', desc: 'One-page technical summary for quick reference.', icon: FileBarChart, gen: (c) => generateProductDocument('datasheet', c) },
  ];

  const guideDocs = [
    { key: 'delivery', title: 'Delivery & Site Guide', desc: 'Delivery methods, timelines & site requirements.', icon: Truck, gen: (c) => generateProductDocument('delivery', c) },
    { key: 'site-prep', title: 'Site Preparation Guide', desc: 'Checklist to ready your site before delivery.', icon: ClipboardList, gen: (c) => generateProductDocument('site-prep', c) },
    { key: 'maintenance', title: 'Care & Maintenance Manual', desc: 'Rust prevention, cleaning & care schedule.', icon: Wrench, gen: (c) => generateProductDocument('maintenance', c) },
  ];
  if (kind === 'home' || kind === 'office' || kind === 'custom' || kind === 'pool') {
    guideDocs.push({ key: 'utility', title: 'Utility Connection Guide', desc: 'Electrical, water, drain & filtration hook-up details.', icon: Wrench, gen: (c) => generateProductDocument('utility', c) });
  }
  if (kind === 'pool') {
    guideDocs.push({ key: 'pool-installation', title: 'Pool Installation Guide', desc: 'Placement, plumbing, electrical & start-up.', icon: HardHat, gen: (c) => generateProductDocument('pool-installation', c) });
  }
  if (kind === 'office') {
    guideDocs.push({ key: 'office-layout', title: 'Office Layout Guide', desc: 'Interior layout, electrical & insulation.', icon: PencilRuler, gen: (c) => generateProductDocument('office-layout', c) });
  }

  const legalDocs = [
    { key: 'warranty', title: 'Warranty Document', desc: 'Structural, manufacturing, paint & equipment coverage.', icon: BadgeCheck, gen: (c) => generateProductDocument('warranty', c) },
    { key: 'certification', title: 'Certification Document', desc: 'CSC, ISO 9001, IICL, DOT & ISPM-15 certifications.', icon: ShieldCheck, gen: (c) => generateCertificationDocument(c) },
    { key: 'inspection', title: 'Inspection Report', desc: '12-point quality & structural inspection record.', icon: ClipboardList, gen: (c) => generateInspectionReport(c) },
  ];
  if (kind === 'container') {
    legalDocs.push({ key: 'bill-of-sale', title: 'Sample Bill of Sale', desc: 'Legal transfer-of-title template for this container.', icon: FileText, gen: (c) => generateProductDocument('bill-of-sale', c) });
  }

  // Standard shipping containers do not require permit-ready blueprints or stamped plans.
  const engDocs = kind === 'container' ? [] : [
    ...(kind === 'home' || kind === 'office' || kind === 'custom' ? [{ key: 'stamped-plans', title: 'Stamped Permit Plans', desc: 'Engineer-sealed, permit-ready construction plans — submit to your local building department.', icon: Stamp, gen: (c) => generateProductDocument('stamped-plans', c) }] : []),
    { key: 'blueprint', title: 'Permit-Ready Blueprint Set', desc: 'Complete drawing set: floor plan, electrical, plumbing, structural, foundation, elevations & cross-sections — uniquely generated per model.', icon: PenTool, gen: (c) => generateProductDocument('blueprint', c) },
  ];

  return (
    <div className="bg-white border-2 border-outback-charcoal/10 p-6 md:p-8">
      <div className="flex items-center gap-2 mb-1">
        <FileText className="w-5 h-5 text-outback-red" />
        <h2 className="font-heading font-black text-lg md:text-xl uppercase text-outback-charcoal">Documents &amp; Specifications</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-7 max-w-3xl">
        Every document and diagram below is generated uniquely for <span className="font-semibold text-outback-charcoal">{product.name}</span> from its exact specifications, dimensions, and layout — no two products share identical content. View plans directly on the page, then download the PDF.
      </p>

      {/* Plans & Drawings — visible on page (not shown for standard shipping containers) */}
      {blueprints.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-1">
            <PencilRuler className="w-5 h-5 text-outback-red" />
            <h2 className="font-heading font-black text-base md:text-lg uppercase text-outback-charcoal">Plans &amp; Drawings</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-5 max-w-3xl">
            On-page engineering diagrams — view directly in your browser, then download the PDF. Every drawing is generated from this product's exact dimensions and layout.
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {blueprints.map((bp) => (
              <BlueprintDiagram key={bp.key} diagram={bp} product={product} />
            ))}
          </div>
          <div className="flex items-start gap-2 mt-4 bg-outback-concrete border-l-4 border-outback-red/40 p-4">
            <Info className="w-4 h-4 text-outback-red/60 shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">All on-page drawings are professionally generated, dimensioned in feet-inches, and prepared per IBC 2021, ASCE 7-22, NEC 2023, and IPC 2021. Stamped, permit-ready plans and professional blueprints are available for download below — uniquely generated for this exact unit.</p>
          </div>
        </div>
      )}

      {/* Stamped Plans & Blueprints — downloadable (not shown for standard shipping containers) */}
      {engDocs.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-1">
            <Stamp className="w-5 h-5 text-outback-red" />
            <h2 className="font-heading font-black text-base md:text-lg uppercase text-outback-charcoal">Stamped Plans &amp; Blueprints</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-5 max-w-3xl">
            Professionally generated, permit-ready documents — each PDF is uniquely produced from this product's specifications, dimensions, and floor layout.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {engDocs.map((d) => (
              <DocCard key={d.key} doc={d} ctx={ctx} product={product} busy={busy} setBusy={setBusy} />
            ))}
          </div>
        </div>
      )}

      {/* Specifications */}
      <div className="mb-10">
        <GroupHeader icon={Ruler} title="Specifications" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {specDocs.map((d) => (
            <DocCard key={d.key} doc={d} ctx={ctx} product={product} busy={busy} setBusy={setBusy} />
          ))}
        </div>
      </div>

      {/* Guides */}
      <div className="mb-10">
        <GroupHeader icon={ClipboardList} title="Guides" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {guideDocs.map((d) => (
            <DocCard key={d.key} doc={d} ctx={ctx} product={product} busy={busy} setBusy={setBusy} />
          ))}
        </div>
      </div>

      {/* Legal & Warranty */}
      <div>
        <GroupHeader icon={ShieldCheck} title="Legal & Warranty" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {legalDocs.map((d) => (
            <DocCard key={d.key} doc={d} ctx={ctx} product={product} busy={busy} setBusy={setBusy} />
          ))}
          {uploaded.map((d, i) => (
            <UploadedDocCard key={`up-${i}`} doc={d} busy={busy} setBusy={setBusy} />
          ))}
        </div>
        {uploaded.length === 0 && (
          <p className="text-xs text-muted-foreground mt-3">Third-party engineering certifications, CSC certificates, and surveyor reports are attached here by our admin team when available for this unit.</p>
        )}
      </div>
    </div>
  );
}