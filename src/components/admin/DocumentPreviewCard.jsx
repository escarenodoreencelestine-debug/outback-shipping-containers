import React from 'react';
import { Sparkles, AlertTriangle, CheckCircle2, X, Loader2 } from 'lucide-react';

export default function DocumentPreviewCard({ data, fileName, onGenerate, onCancel, generating }) {
  return (
    <div className="mt-3 bg-white border-2 border-outback-charcoal/15 p-4">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 bg-outback-charcoal flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-heading font-bold text-sm uppercase text-outback-charcoal">Proposed Changes</span>
            <span className="text-[10px] font-mono bg-outback-concrete px-2 py-0.5 text-muted-foreground uppercase">Preview</span>
          </div>
          <p className="text-xs text-muted-foreground font-mono truncate">{fileName}</p>
        </div>
      </div>

      {/* Summary info */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-outback-concrete p-2">
          <div className="text-[9px] uppercase text-muted-foreground font-bold tracking-wider">Document Type</div>
          <div className="text-xs font-bold text-outback-charcoal capitalize">{(data.document_type || 'other').replace(/_/g, ' ')}</div>
        </div>
        <div className="bg-outback-concrete p-2">
          <div className="text-[9px] uppercase text-muted-foreground font-bold tracking-wider">Pages Affected</div>
          <div className="text-xs font-bold text-outback-charcoal">{data.pages_affected || '1'}</div>
        </div>
      </div>

      {/* Requested modifications */}
      <div className="bg-outback-concrete p-3 mb-3">
        <p className="text-xs font-heading font-bold uppercase text-outback-charcoal mb-2">Requested Modifications</p>
        <p className="text-xs text-muted-foreground leading-relaxed mb-2">{data.changes_summary}</p>
        {data.changes_list && data.changes_list.length > 0 && (
          <ul className="space-y-1">
            {data.changes_list.map((change, i) => (
              <li key={i} className="text-xs text-outback-charcoal flex items-start gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-green-600 shrink-0 mt-0.5" />
                {change}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Unverified info */}
      {data.unverified_info && data.unverified_info.length > 0 && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-3">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-xs font-heading font-bold uppercase text-blue-800">Could Not Verify</span>
          </div>
          {data.unverified_info.map((info, i) => (
            <p key={i} className="text-xs text-blue-800 leading-relaxed">• {info}</p>
          ))}
        </div>
      )}

      {/* Warnings */}
      {data.warnings && data.warnings.length > 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-3 mb-3">
          {data.warnings.map((warning, i) => (
            <div key={i} className="flex items-start gap-2 mb-1 last:mb-0">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800 leading-relaxed">{warning}</p>
            </div>
          ))}
        </div>
      )}

      {/* Company mismatch */}
      {data.company_mismatch && data.company_mismatch_warning && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-3 mb-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 leading-relaxed">{data.company_mismatch_warning}</p>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onGenerate}
          disabled={generating}
          className="h-10 bg-outback-red hover:bg-red-700 disabled:opacity-50 text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-1.5 transition-colors"
        >
          {generating ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating...</> : <><CheckCircle2 className="w-3.5 h-3.5" /> Generate Corrected PDF</>}
        </button>
        <button
          onClick={onCancel}
          disabled={generating}
          className="h-10 bg-white border-2 border-outback-charcoal/15 hover:border-red-500 text-outback-charcoal hover:text-red-600 font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-1.5 transition-colors"
        >
          <X className="w-3.5 h-3.5" /> Cancel &amp; Revise
        </button>
      </div>
    </div>
  );
}