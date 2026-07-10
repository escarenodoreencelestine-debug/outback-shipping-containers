import React from 'react';

const CONFIDENCE_STYLES = {
  confirmed: { label: 'Confirmed', cls: 'bg-green-50 text-green-700 border-green-200' },
  likely: { label: 'Likely', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  unclear: { label: 'Unclear', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  missing: { label: 'Not confirmed — admin review required', cls: 'bg-red-50 text-red-700 border-red-200' },
};

export default function ConfidenceBadge({ level }) {
  const style = CONFIDENCE_STYLES[level] || CONFIDENCE_STYLES.missing;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 border text-[10px] font-heading font-bold uppercase tracking-wide ${style.cls}`}>
      {style.label}
    </span>
  );
}