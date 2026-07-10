import React, { useState } from 'react';
import { FileText, Download, AlertTriangle, CheckCircle2, History, RotateCcw, Save, Trash2, Edit3, ChevronDown, ChevronUp, FileEdit, X } from 'lucide-react';
import { formatFileSize } from '@/utils/documentEditor';

// === ANALYSIS CARD — shown when a document is first analyzed ===
export function DocumentAnalysisCard({ data, fileName, fileType }) {
  return (
    <div className="mt-3 bg-white border-2 border-outback-charcoal/15 p-4">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 bg-outback-charcoal flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-heading font-bold text-sm uppercase text-outback-charcoal">Document Analyzed</span>
            <span className="text-[10px] font-mono bg-outback-concrete px-2 py-0.5 text-muted-foreground uppercase">{fileType}</span>
          </div>
          <p className="text-xs text-muted-foreground font-mono truncate">{fileName}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <InfoCell label="Document Type" value={(data.document_type || 'other').replace(/_/g, ' ')} />
        <InfoCell label="Pages" value={String(data.page_count || 1)} />
        {data.document_number && <InfoCell label="Reference" value={data.document_number} />}
        {data.detected_company && <InfoCell label="Detected Company" value={data.detected_company} />}
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed mb-3">{data.content_summary}</p>

      {data.company_mismatch && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-3 mb-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 leading-relaxed">{data.company_mismatch_warning}</p>
          </div>
        </div>
      )}

      <div className="bg-outback-concrete p-3 border-l-2 border-outback-red">
        <p className="text-xs text-outback-charcoal font-medium">
          ✓ Document ready for editing. Type your correction below — e.g. <em>"Change the customer name to John Smith"</em> or <em>"Update the delivery policy to state Outback handles offloading"</em>.
        </p>
      </div>
    </div>
  );
}

// === EDIT RESULT CARD — shown after edits are applied ===
export function DocumentEditResultCard({ data, fileName, fileSize, onSaveToDocs, onDelete, onContinueEdit, versionLabel }) {
  const [showChanges, setShowChanges] = useState(false);

  return (
    <div className="mt-3 bg-white border-2 border-outback-red p-4">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 bg-green-600 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-heading font-bold text-sm uppercase text-outback-charcoal">Corrected PDF Ready</span>
            {versionLabel && <span className="text-[10px] font-heading font-bold bg-outback-red text-white px-2 py-0.5 uppercase">{versionLabel}</span>}
          </div>
          <p className="text-xs text-muted-foreground font-mono truncate">{data.pdf_file_name || fileName}</p>
        </div>
      </div>

      {/* Changes summary */}
      <div className="bg-outback-concrete p-3 mb-3">
        <button onClick={() => setShowChanges(!showChanges)} className="flex items-center justify-between w-full">
          <span className="font-heading font-bold text-xs uppercase text-outback-charcoal">Changes Applied</span>
          {showChanges ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
        </button>
        <p className="text-xs text-muted-foreground leading-relaxed mt-2">{data.changes_summary}</p>
        {showChanges && data.changes_list && data.changes_list.length > 0 && (
          <ul className="mt-2 space-y-1">
            {data.changes_list.map((change, i) => (
              <li key={i} className="text-xs text-outback-charcoal flex items-start gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-green-600 shrink-0 mt-0.5" />
                {change}
              </li>
            ))}
          </ul>
        )}
      </div>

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

      {/* File metadata */}
      <div className="grid grid-cols-4 gap-2 mb-3 text-center">
        <div className="bg-outback-concrete p-2">
          <div className="text-[9px] uppercase text-muted-foreground font-bold">Type</div>
          <div className="text-xs font-mono font-bold text-outback-charcoal">PDF</div>
        </div>
        <div className="bg-outback-concrete p-2">
          <div className="text-[9px] uppercase text-muted-foreground font-bold">Size</div>
          <div className="text-xs font-mono font-bold text-outback-charcoal">{formatFileSize(fileSize || 0)}</div>
        </div>
        <div className="bg-outback-concrete p-2">
          <div className="text-[9px] uppercase text-muted-foreground font-bold">Pages</div>
          <div className="text-xs font-mono font-bold text-outback-charcoal">{data.pages_affected || '—'}</div>
        </div>
        <div className="bg-outback-concrete p-2">
          <div className="text-[9px] uppercase text-muted-foreground font-bold">Date</div>
          <div className="text-xs font-mono font-bold text-outback-charcoal">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <a
          href={data.pdf_url}
          target="_blank"
          rel="noopener noreferrer"
          className="h-10 bg-outback-red hover:bg-outback-charcoal text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-1.5 transition-colors"
        >
          <Download className="w-3.5 h-3.5" /> Download
        </a>
        <button
          onClick={onContinueEdit}
          className="h-10 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-1.5 transition-colors"
        >
          <Edit3 className="w-3.5 h-3.5" /> Another Change
        </button>
        <button
          onClick={onSaveToDocs}
          className="h-10 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-1.5 transition-colors"
        >
          <Save className="w-3.5 h-3.5" /> Save to Docs
        </button>
        <button
          onClick={onDelete}
          className="h-10 bg-white border-2 border-red-200 hover:border-red-500 text-red-600 font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-1.5 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete
        </button>
      </div>
    </div>
  );
}

// === VERSION HISTORY CARD ===
export function DocumentVersionHistory({ versions, onDownload, onRestore, onRename, currentIdx }) {
  const [editingIdx, setEditingIdx] = useState(null);
  const [editLabel, setEditLabel] = useState('');
  if (!versions || versions.length === 0) return null;

  const commitRename = (idx) => {
    if (editLabel.trim() && onRename) onRename(idx, editLabel.trim());
    setEditingIdx(null);
  };

  return (
    <div className="mt-3 bg-white border-2 border-outback-charcoal/10 p-4">
      <div className="flex items-center gap-2 mb-3">
        <History className="w-4 h-4 text-outback-red" />
        <span className="font-heading font-bold text-xs uppercase text-outback-charcoal">Version History</span>
      </div>
      <div className="space-y-1.5">
        {versions.map((v, i) => (
          <div key={i} className={`flex items-center gap-2 p-2 ${i === currentIdx ? 'bg-outback-concrete border-l-2 border-outback-red' : 'bg-white border border-outback-charcoal/5'}`}>
            <div className="w-7 h-7 bg-outback-charcoal text-white text-[10px] font-heading font-bold flex items-center justify-center shrink-0">
              {v.label === 'Original' ? 'ORIG' : 'V' + (i)}
            </div>
            <div className="flex-1 min-w-0">
              {editingIdx === i ? (
                <input
                  autoFocus
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  onBlur={() => commitRename(i)}
                  onKeyDown={(e) => { if (e.key === 'Enter') commitRename(i); if (e.key === 'Escape') setEditingIdx(null); }}
                  className="w-full h-6 px-1.5 text-xs border border-outback-red focus:outline-none"
                />
              ) : (
                <>
                  <div className="text-xs font-medium text-outback-charcoal truncate">{v.label}</div>
                  <div className="text-[10px] text-muted-foreground">
                    {v.date ? new Date(v.date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''}
                    {v.changes ? ' · ' + v.changes.substring(0, 60) + (v.changes.length > 60 ? '...' : '') : ''}
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {v.url && (
                <a href={v.url} target="_blank" rel="noopener noreferrer" className="w-7 h-7 bg-white border border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal flex items-center justify-center" title="Download">
                  <Download className="w-3 h-3" />
                </a>
              )}
              {onRename && i !== 0 && editingIdx !== i && (
                <button onClick={() => { setEditingIdx(i); setEditLabel(v.label); }} className="w-7 h-7 bg-white border border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal flex items-center justify-center" title="Rename version">
                  <Edit3 className="w-3 h-3" />
                </button>
              )}
              {i !== currentIdx && v.url && (
                <button onClick={() => onRestore(i)} className="w-7 h-7 bg-white border border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal flex items-center justify-center" title="Restore this version">
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
              {i === currentIdx && <span className="text-[9px] font-heading font-bold uppercase text-outback-red px-1">Current</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// === DOCUMENT SESSION BANNER — shown above input when a doc is loaded ===
export function DocumentSessionBanner({ fileName, fileType, fileSize, brandKey, onBrandChange, onClear, versionCount }) {
  return (
    <div className="p-3 border-t-2 border-outback-charcoal/10 bg-outback-concrete/50">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 bg-outback-red flex items-center justify-center shrink-0">
            <FileEdit className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-heading font-bold text-outback-charcoal truncate">{fileName}</div>
            <div className="text-[10px] text-muted-foreground">
              {fileType.toUpperCase()} · {formatFileSize(fileSize || 0)}
              {versionCount > 0 && ` · ${versionCount} version${versionCount > 1 ? 's' : ''} generated`}
            </div>
          </div>
        </div>

        {/* Brand selector */}
        <div className="flex items-center gap-1 ml-auto">
          <span className="text-[10px] font-heading font-bold uppercase text-muted-foreground mr-1">Brand:</span>
          {['outback', 'leaselane'].map(key => (
            <button
              key={key}
              onClick={() => onBrandChange(key)}
              className={`px-2 py-1 text-[10px] font-heading font-bold uppercase tracking-wider transition-colors ${brandKey === key ? 'bg-outback-red text-white' : 'bg-white text-outback-charcoal border border-outback-charcoal/15 hover:border-outback-red'}`}
            >
              {key === 'outback' ? 'OC' : 'LL'}
            </button>
          ))}
        </div>

        <button
          onClick={onClear}
          className="h-7 px-3 bg-white border border-outback-charcoal/15 hover:border-red-500 text-muted-foreground hover:text-red-600 text-[10px] font-heading font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
        >
          <X className="w-3 h-3" /> Clear
        </button>
      </div>
      <p className="text-[10px] text-muted-foreground mt-2">
        Your messages will be applied as edits to this document. Type your correction and press Send.
      </p>
    </div>
  );
}

function InfoCell({ label, value }) {
  return (
    <div className="bg-outback-concrete p-2">
      <div className="text-[9px] uppercase text-muted-foreground font-bold tracking-wider">{label}</div>
      <div className="text-xs font-bold text-outback-charcoal capitalize truncate">{value}</div>
    </div>
  );
}