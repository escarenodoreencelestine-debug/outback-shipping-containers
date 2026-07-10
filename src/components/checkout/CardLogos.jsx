import React from 'react';

// Premium, brand-accurate payment marks rendered as self-contained SVGs.
// Each mark fills its container (w-full h-full) so the wrapper controls sizing.

export function VisaLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 64 24" className={`w-full h-full ${className}`} role="img" aria-label="Visa" preserveAspectRatio="xMidYMid meet">
      <rect width="64" height="24" rx="3" fill="#fff" />
      <text x="32" y="17" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontStyle="italic" fontSize="14" fill="#1A1F71" letterSpacing="0.5">VISA</text>
    </svg>
  );
}

export function MastercardLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 64 24" className={`w-full h-full ${className}`} role="img" aria-label="Mastercard" preserveAspectRatio="xMidYMid meet">
      <rect width="64" height="24" rx="3" fill="#fff" />
      <circle cx="27" cy="12" r="7" fill="#EB001B" />
      <circle cx="37" cy="12" r="7" fill="#F79E1B" />
      <path d="M32 6.3a7 7 0 0 1 0 11.4 7 7 0 0 1 0-11.4z" fill="#FF5F00" />
    </svg>
  );
}

export function AmexLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 64 24" className={`w-full h-full ${className}`} role="img" aria-label="American Express" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="amex-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2E77BB" />
          <stop offset="1" stopColor="#1F5C99" />
        </linearGradient>
      </defs>
      <rect width="64" height="24" rx="3" fill="url(#amex-grad)" />
      <text x="32" y="16" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="8" fill="#fff" letterSpacing="0.6">AMEX</text>
    </svg>
  );
}

export function DiscoverLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 64 24" className={`w-full h-full ${className}`} role="img" aria-label="Discover" preserveAspectRatio="xMidYMid meet">
      <rect width="64" height="24" rx="3" fill="#fff" />
      <circle cx="50" cy="12" r="7" fill="#F68121" opacity="0.92" />
      <text x="26" y="16" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="7" fill="#111" letterSpacing="0.3">DISCOVER</text>
    </svg>
  );
}

// ACH / Wire / Bank Transfer — premium bank-style mark (Outback charcoal + yellow).
export function BankMethodLogo({ label, className = '' }) {
  return (
    <svg viewBox="0 0 64 24" className={`w-full h-full ${className}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <rect width="64" height="24" rx="3" fill="#151515" />
      <g fill="#FFD500">
        <path d="M13 9 L19 5 L25 9 L24 10 L19 6.6 L14 10 Z" />
        <rect x="14.5" y="10.6" width="9" height="0.9" />
        <rect x="14.5" y="12.2" width="9" height="0.9" />
        <rect x="14.5" y="15.2" width="9" height="1.1" />
      </g>
      <text x="44" y="16" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="7.5" fill="#fff" letterSpacing="0.4">{label.toUpperCase()}</text>
    </svg>
  );
}

export default function CardLogos({ methods = ['visa', 'mastercard', 'amex', 'discover'], className = '' }) {
  const map = {
    visa: <VisaLogo className="w-full h-full" />,
    mastercard: <MastercardLogo className="w-full h-full" />,
    amex: <AmexLogo className="w-full h-full" />,
    discover: <DiscoverLogo className="w-full h-full" />,
    ach: <BankMethodLogo label="ACH" className="w-full h-full" />,
    wire: <BankMethodLogo label="WIRE" className="w-full h-full" />,
    bank: <BankMethodLogo label="BANK" className="w-full h-full" />,
  };
  return (
    <div className={`flex items-center gap-2 flex-wrap ${className}`}>
      {methods.map(m => (
        <div key={m} className="h-8 w-[56px] rounded-none border border-outback-charcoal/15 bg-white overflow-hidden flex items-center justify-center p-1 shadow-sm">
          {map[m]}
        </div>
      ))}
    </div>
  );
}