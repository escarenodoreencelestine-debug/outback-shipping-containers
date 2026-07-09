import React, { useState, useRef } from 'react';
import { Upload, Loader2, X, FileCheck2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const TYPES = [
  'Engineering Certification',
  'CSC Certificate',
  'Surveyor Report',
  'Structural Stamp',
  'Other',
];

export default function UploadedDocumentsEditor({ documents, onChange }) {
  const [type, setType] = useState(TYPES[0]);
  const [label, setLabel] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const docs = documents || [];

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      alert('File too large — max 25MB.');
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const res = await base44.integrations.Core.UploadFile({ file });
      const file_url = res?.file_url;
      if (!file_url) throw new Error('No file URL returned.');
      onChange([...docs, { type, label: (label || type).trim(), file_url }]);
      setLabel('');
    } catch (err) {
      alert('Upload failed: ' + (err?.message || 'unknown error'));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const remove = (i) => onChange(docs.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground mb-1 block">Third-Party Documents (Certified)</label>
      <p className="text-[11px] text-muted-foreground mb-2">Upload engineering certifications, CSC certificates, surveyor reports, or structural stamps from licensed professionals. These appear in the product's Legal &amp; Warranty section.</p>

      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        <select value={type} onChange={(e) => setType(e.target.value)} className="h-10 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm outline-none focus:border-outback-red bg-white">
          {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label (optional, defaults to type)" className="flex-1 h-10 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm outline-none focus:border-outback-red" />
        <input ref={fileRef} type="file" accept="application/pdf" onChange={handleFile} className="hidden" id="admin-doc-upload" />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="h-10 px-4 bg-outback-charcoal hover:bg-outback-red disabled:opacity-60 text-white rounded-lg text-sm font-heading font-bold uppercase flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload PDF
        </button>
      </div>

      {docs.length > 0 ? (
        <div className="space-y-2">
          {docs.map((d, i) => (
            <div key={i} className="flex items-center gap-3 bg-outback-concrete rounded-lg p-3">
              <FileCheck2 className="w-5 h-5 text-outback-red shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-outback-charcoal truncate">{d.label || d.type}</div>
                <div className="text-[10px] font-mono text-muted-foreground truncate">{d.type} · {d.file_url}</div>
              </div>
              <button type="button" onClick={() => remove(i)} className="w-7 h-7 rounded hover:bg-red-50 hover:text-red-600 flex items-center justify-center shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[11px] text-muted-foreground italic">No third-party documents attached yet.</p>
      )}
    </div>
  );
}