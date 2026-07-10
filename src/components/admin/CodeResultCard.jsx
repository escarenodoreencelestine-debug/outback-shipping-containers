import React, { useState } from 'react';
import { Download, Copy, Check, Code2 } from 'lucide-react';
import { downloadCodeFile } from '@/utils/assistantCodegen';

export default function CodeResultCard({ language, code, filename, explanation }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-3 bg-white border-2 border-outback-charcoal/15">
      <div className="flex items-center justify-between bg-outback-charcoal px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <Code2 className="w-4 h-4 text-white shrink-0" />
          <span className="text-white font-heading font-bold text-xs uppercase shrink-0">{language}</span>
          <span className="text-white/60 text-xs font-mono truncate">{filename}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2 py-1 bg-white/10 hover:bg-white/20 text-white text-[10px] font-heading font-bold uppercase transition-colors"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            onClick={() => downloadCodeFile(code, filename, language)}
            className="flex items-center gap-1 px-2 py-1 bg-outback-red hover:bg-outback-red/80 text-white text-[10px] font-heading font-bold uppercase transition-colors"
          >
            <Download className="w-3 h-3" />
            Download
          </button>
        </div>
      </div>
      {explanation && (
        <p className="px-3 py-2 text-xs text-muted-foreground bg-outback-concrete/50 border-b border-outback-charcoal/10">{explanation}</p>
      )}
      <pre className="p-3 overflow-x-auto max-h-96 text-xs font-mono text-outback-charcoal bg-outback-concrete/30 leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}