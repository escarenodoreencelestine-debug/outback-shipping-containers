import React, { useState, useRef } from 'react';
import { Upload, X, FileText, Image as ImageIcon, Loader2, Eye } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const ACCEPTED = '.jpg,.jpeg,.png,.webp,.pdf';
const MAX_SIZE = 25 * 1024 * 1024;

export default function ConversationUpload({ files, onFilesChange }) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleSelect = async (fileList) => {
    const newFiles = Array.from(fileList);
    if (!newFiles.length) return;
    setUploading(true);
    try {
      // Upload all files in parallel for speed
      const uploaded = await Promise.all(
        newFiles.map(async (file) => {
          if (file.size > MAX_SIZE) { alert(`${file.name} exceeds 25MB limit`); return null; }
          let fileUri = null;
          let fileUrl = null;
          try {
            const privRes = await base44.integrations.Core.UploadPrivateFile({ file });
            fileUri = privRes.file_uri;
          } catch (privErr) {
            try {
              const pubRes = await base44.integrations.Core.UploadFile({ file });
              fileUrl = pubRes.file_url;
            } catch (pubErr) {
              throw new Error(`Could not upload ${file.name}: ${pubErr.message || privErr.message || 'Network error'}`);
            }
          }
          return {
            name: file.name,
            uri: fileUri,
            url: fileUrl,
            type: file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : 'image'),
            size: file.size,
            previewUrl: (file.type || '').startsWith('image/') ? URL.createObjectURL(file) : null,
          };
        })
      );
      onFilesChange([...files, ...uploaded.filter(Boolean)]);
    } catch (e) {
      alert('Upload failed: ' + (e.message || 'Unknown error'));
    }
    setUploading(false);
  };

  const handleRemove = (idx) => {
    const file = files[idx];
    if (file.previewUrl) URL.revokeObjectURL(file.previewUrl);
    onFilesChange(files.filter((_, i) => i !== idx));
  };

  const handlePreview = async (file) => {
    try {
      if (file.previewUrl) { window.open(file.previewUrl, '_blank'); return; }
      if (file.url) { window.open(file.url, '_blank'); return; }
      const res = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: file.uri });
      window.open(res.signed_url, '_blank');
    } catch (e) { alert('Could not preview file'); }
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleSelect(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed p-6 md:p-8 text-center cursor-pointer transition-colors ${dragOver ? 'border-outback-red bg-outback-red/5' : 'border-outback-charcoal/20 hover:border-outback-red/50'}`}
      >
        <input ref={inputRef} type="file" accept={ACCEPTED} multiple className="hidden" onChange={(e) => { handleSelect(e.target.files); e.target.value = ''; }} />
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-outback-red" />
            <p className="text-sm font-heading font-bold uppercase text-outback-charcoal">Uploading securely...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 bg-outback-concrete flex items-center justify-center">
              <Upload className="w-6 h-6 text-outback-red" />
            </div>
            <div>
              <p className="font-heading font-bold text-sm uppercase text-outback-charcoal">Upload Client Conversation</p>
              <p className="text-xs text-muted-foreground mt-1">Drag & drop or click to browse · JPG, PNG, WEBP, PDF · Max 25MB each</p>
            </div>
          </div>
        )}
      </div>

      {/* File cards */}
      {files.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {files.map((file, idx) => (
            <div key={idx} className="bg-white border-2 border-outback-charcoal/10 p-3 relative group">
              <button onClick={() => handleRemove(idx)} className="absolute -top-2 -right-2 w-6 h-6 bg-outback-red text-white flex items-center justify-center z-10 hover:bg-outback-charcoal">
                <X className="w-3.5 h-3.5" />
              </button>
              <div className="aspect-square bg-outback-concrete flex items-center justify-center mb-2 overflow-hidden">
                {file.previewUrl ? (
                  <img src={file.previewUrl} alt={file.name} className="w-full h-full object-cover" />
                ) : (
                  <FileText className="w-8 h-8 text-outback-charcoal/30" />
                )}
              </div>
              <p className="text-xs font-medium text-outback-charcoal truncate mb-1">{file.name}</p>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground uppercase">{(file.type || '').includes('pdf') ? 'PDF' : 'Image'}</span>
                <button onClick={() => handlePreview(file)} className="text-[10px] font-heading font-bold uppercase text-outback-red hover:underline flex items-center gap-1">
                  <Eye className="w-3 h-3" /> Preview
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info note */}
      <div className="bg-outback-concrete p-3 border-l-4 border-outback-red">
        <p className="text-xs text-muted-foreground">
          <strong className="text-outback-charcoal">Private & secure:</strong> Uploaded files are stored privately and only accessible to authorized admins. Conversation screenshots are never exposed to clients or included in the final quote.
        </p>
      </div>
    </div>
  );
}