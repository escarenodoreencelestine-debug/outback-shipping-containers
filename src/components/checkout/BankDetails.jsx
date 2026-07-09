import React, { useState } from 'react';
import { Copy, Check, Building2, User, Hash, Hash as HashIcon, Landmark } from 'lucide-react';

// Clean bank-details block: exactly the five fields customers need, each with
// a copy button, plus the standard payment-instructions notice.
const FIELDS = [
  { key: 'bank_name', label: 'Bank Name', icon: Building2 },
  { key: 'account_name', label: 'Account Name', icon: User },
  { key: 'account_number', label: 'Account Number', icon: Hash },
  { key: 'routing_number', label: 'Routing Number (Wire)', icon: HashIcon },
  { key: 'ach_routing_number', label: 'ACH Routing Number', icon: Landmark },
];

const INSTRUCTIONS = [
  'Please send your payment using the bank details above.',
  'Include your Order Number as the payment reference.',
  'After making payment, please email a screenshot of your payment confirmation to us for verification.',
  'Payment must be completed within 72 hours (3 days) of placing the order.',
  'If payment is not received within 72 hours, the order will be automatically cancelled.',
];

export default function BankDetails({ settings, orderNumber, notificationEmail }) {
  const [copied, setCopied] = useState(null);

  const copy = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value || '');
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    } catch { /* clipboard unavailable */ }
  };

  return (
    <div>
      <div className="space-y-2">
        {FIELDS.map(f => {
          const Icon = f.icon;
          const val = settings?.[f.key] || '—';
          const isCopied = copied === f.key;
          return (
            <div key={f.key} className="flex items-center gap-3 bg-white border border-outback-charcoal/10 rounded-lg px-3 py-2.5">
              <Icon className="w-4 h-4 text-outback-red shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">{f.label}</div>
                <div className="font-mono text-sm font-bold text-outback-charcoal truncate">{val}</div>
              </div>
              <button
                onClick={() => copy(f.key, val)}
                className={`h-8 px-2.5 rounded text-[11px] font-heading font-bold uppercase tracking-wide flex items-center gap-1 transition-colors shrink-0 press ${
                  isCopied ? 'bg-green-600 text-white' : 'bg-outback-charcoal hover:bg-outback-red text-white'
                }`}
              >
                {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {isCopied ? 'Copied' : 'Copy'}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-4 bg-outback-concrete border-l-4 border-outback-red rounded-r-lg p-4">
        <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal mb-2">Payment Instructions</h3>
        <ul className="space-y-1.5">
          {INSTRUCTIONS.map((line, i) => (
            <li key={i} className="text-xs text-outback-charcoal/80 leading-snug flex gap-2">
              <span className="text-outback-red font-bold mt-0.5">•</span>
              <span>{i === 1 ? <>Include your Order Number <span className="font-mono font-bold text-outback-red">{orderNumber}</span> as the payment reference.</> : line}</span>
            </li>
          ))}
        </ul>
        {notificationEmail && (
          <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-outback-charcoal/10">
            Email your payment confirmation screenshot to{' '}
            <a href={`mailto:${notificationEmail}`} className="text-outback-red font-medium">{notificationEmail}</a>
          </p>
        )}
      </div>
    </div>
  );
}