import React from 'react';

export default function AdminPageHeader({ title, subtitle, action, children }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
      <div>
        <h1 className="font-heading font-black text-2xl md:text-3xl uppercase text-outback-charcoal">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {action || children}
    </div>
  );
}
