import React from 'react';

// Clean, brand-accurate SVG marks for payment methods. Each logo is self-
// contained (no external assets) so nothing ever shows broken or placeholder.

export function VisaLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 48 16" className={className} role="img" aria-label="Visa" preserveAspectRatio="xMidYMid meet">
      <rect width="48" height="16" rx="2" fill="#fff" />
      <text x="24" y="12" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontStyle="italic" fontSize="9" fill="#1A1F71" letterSpacing="0.5">VISA</text>
    </svg>
  );
}

export function MastercardLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 48 16" className={className} role="img" aria-label="Mastercard" preserveAspectRatio="xMidYMid meet">
      <rect width="48" height="16" rx="2" fill="#fff" />
      <circle cx="20" cy="8" r="5" fill="#EB001B" />
      <circle cx="28" cy="8" r="5" fill="#F79E1B" />
      <path d="M24 4.2a5 5 0 0 1 0 7.6 5 5 0 0 1 0-7.6z" fill="#FF5F00" />
    </svg>
  );
}

export function AmexLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 48 16" className={className} role="img" aria-label="American Express" preserveAspectRatio="xMidYMid meet">
      <rect width="48" height="16" rx="2" fill="#2E77BB" />
      <text x="24" y="11" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="5.5" fill="#fff" letterSpacing="0.3">AMEX</text>
    </svg>
  );
}

export function DiscoverLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 48 16" className={className} role="img" aria-label="Discover" preserveAspectRatio="xMidYMid meet">
      <rect width="48" height="16" rx="2" fill="#fff" />
      <circle cx="38" cy="8" r="5" fill="#F68121" opacity="0.9" />
      <text x="20" y="11" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="5" fill="#111" letterSpacing="0.2">DISCOVER</text>
    </svg>
  );
}

// ACH / Wire / Bank Transfer — clean professional bank-style marks
export function BankMethodLogo({ label, className = '' }) {
  return (
    <svg viewBox="0 0 48 16" className={className} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <rect width="48" height="16" rx="2" fill="#151515" />
      <g fill="#FFD500">
        <path d="M6 6 L10 3 L14 6 L13 6.6 L10 4.3 L7 6.6 Z" />
        <rect x="6.5" y="7" width="7" height="0.7" />
        <rect x="6.5" y="8.2" width="7" height="0.7" />
        <rect x="6.5" y="10.4" width="7" height="0.8" />
      </g>
      <text x="30" y="11" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="5" fill="#fff" letterSpacing="0.3">{label.toUpperCase()}</text>
    </svg>
  );
}

export default function CardLogos({ methods = ['visa', 'mastercard', 'amex', 'discover'], className = '' }) {
  const map = {
    visa: <VisaLogo />,
    mastercard: <MastercardLogo />,
    amex: <AmexLogo />,
    discover: <DiscoverLogo />,
    ach: <BankMethodLogo label="ACH" />,
    wire: <BankMethodLogo label="WIRE" />,
    bank: <BankMethodLogo label="BANK" />,
  };
  return (
    <div className={`flex items-center gap-1.5 flex-wrap ${className}`}>
      {methods.map(m => (
        <div key={m} className="h-6 w-[42px] rounded border border-outback-charcoal/15 bg-white overflow-hidden flex items-center justify-center px-1 shadow-sm">
          {map[m]}
        </div>
      ))}
    </div>
  );
}