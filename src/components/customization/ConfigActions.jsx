import React from 'react';
import { FileText, FileSpreadsheet, Mail, Save, Phone, RotateCcw } from 'lucide-react';

export default function ConfigActions({ onSpecSheet, onBrochure, onEmail, onSave, onNewDesign }) {
  const actions = [
    { icon: FileText, label: 'Specification Sheet', desc: 'Download branded PDF', onClick: onSpecSheet, primary: true },
    { icon: FileSpreadsheet, label: 'Brochure', desc: 'Download branded PDF', onClick: onBrochure },
    { icon: Mail, label: 'Email My Design', desc: 'Send to your inbox', onClick: onEmail },
    { icon: Save, label: 'Save Configuration', desc: 'Store for later', onClick: onSave },
    { icon: Phone, label: 'Contact a Specialist', desc: 'Talk to our team', onClick: () => { window.location.href = '/contact'; } },
    { icon: RotateCcw, label: 'Start a New Design', desc: 'Begin again', onClick: onNewDesign },
  ];

  return (
    <div className="bg-white border-2 border-outback-charcoal/10 p-5 md:p-6">
      <h3 className="font-heading font-black text-sm uppercase tracking-wider text-outback-charcoal mb-4">Your Configuration Actions</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {actions.map((a, i) => (
          <button key={i} onClick={a.onClick}
            className={`flex flex-col items-start gap-2 p-4 border-2 transition-all hover-lift text-left ${a.primary ? 'border-outback-red bg-outback-red/5 hover:border-outback-red' : 'border-outback-charcoal/10 hover:border-outback-charcoal/30'}`}>
            <div className={`w-9 h-9 flex items-center justify-center ${a.primary ? 'bg-outback-red text-white' : 'bg-outback-concrete text-outback-red'}`}>
              <a.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="font-heading font-bold text-xs uppercase text-outback-charcoal leading-tight">{a.label}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">{a.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}