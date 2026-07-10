import React from 'react';
import { Landmark, CreditCard, Shield, Lock, MessageSquare } from 'lucide-react';
import CardLogos, { VisaLogo, MastercardLogo, AmexLogo, DiscoverLogo, BankMethodLogo } from '@/components/checkout/CardLogos';

// Premium, trustworthy payment-method selector. Bank Wire/ACH is recommended
// for high-value container orders; card is supported via a secure agent-sent
// link. Real brand logos — no placeholders.
export default function PaymentMethodSelector({ value, onChange }) {
  return (
    <div className="space-y-3">
      {/* Bank Wire / ACH */}
      <button
        type="button"
        onClick={() => onChange('bank_wire')}
        className={`w-full text-left p-4 rounded-none border-2 transition-all ${value === 'bank_wire' ? 'border-outback-red bg-outback-red/5 shadow-md' : 'border-outback-charcoal/12 hover:border-outback-charcoal/25'}`}
      >
        <div className="flex items-start gap-3">
          <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${value === 'bank_wire' ? 'border-outback-red' : 'border-gray-300'}`}>
            {value === 'bank_wire' && <div className="w-2.5 h-2.5 rounded-full bg-outback-red" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Landmark className="w-4 h-4 text-outback-charcoal" />
              <span className="font-heading font-bold text-sm text-outback-charcoal">Bank Wire Transfer / ACH</span>
              <span className="bg-[#FFD500] text-black text-[10px] font-bold px-2 py-0.5 rounded-none uppercase tracking-wide">Recommended</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">Transfer funds directly from your bank account via wire or ACH. Ideal for high-value container orders — no card processing limits, and you keep full control of the payment.</p>
            <div className="flex gap-2 mt-2.5">
              <div className="h-8 w-[56px] rounded-none border border-outback-charcoal/15 overflow-hidden shadow-sm"><BankMethodLogo label="ACH" className="w-full h-full" /></div>
              <div className="h-8 w-[56px] rounded-none border border-outback-charcoal/15 overflow-hidden shadow-sm"><BankMethodLogo label="WIRE" className="w-full h-full" /></div>
            </div>
            {value === 'bank_wire' && (
              <div className="flex items-start gap-2 mt-3 bg-outback-concrete rounded-none p-3 text-xs text-muted-foreground leading-relaxed">
                <Shield className="w-3.5 h-3.5 text-outback-red shrink-0 mt-0.5" />
                <span>After placing your order, full bank details appear on the confirmation page and are emailed to you. Payment must be completed within 72 hours.</span>
              </div>
            )}
          </div>
        </div>
      </button>

      {/* Credit / Debit Card */}
      <button
        type="button"
        onClick={() => onChange('card')}
        className={`w-full text-left p-4 rounded-none border-2 transition-all ${value === 'card' ? 'border-outback-red bg-outback-red/5 shadow-md' : 'border-outback-charcoal/12 hover:border-outback-charcoal/25'}`}
      >
        <div className="flex items-start gap-3">
          <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${value === 'card' ? 'border-outback-red' : 'border-gray-300'}`}>
            {value === 'card' && <div className="w-2.5 h-2.5 rounded-full bg-outback-red" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <CreditCard className="w-4 h-4 text-outback-charcoal" />
              <span className="font-heading font-bold text-sm text-outback-charcoal">Credit / Debit Card</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">Visa, Mastercard, American Express & Discover.</p>
            <div className="flex gap-2 mt-2.5">
              <div className="h-8 w-[56px] rounded-none border border-outback-charcoal/15 bg-white overflow-hidden flex items-center justify-center p-1 shadow-sm"><VisaLogo className="w-full h-full" /></div>
              <div className="h-8 w-[56px] rounded-none border border-outback-charcoal/15 bg-white overflow-hidden flex items-center justify-center p-1 shadow-sm"><MastercardLogo className="w-full h-full" /></div>
              <div className="h-8 w-[56px] rounded-none border border-outback-charcoal/15 bg-white overflow-hidden flex items-center justify-center p-1 shadow-sm"><AmexLogo className="w-full h-full" /></div>
              <div className="h-8 w-[56px] rounded-none border border-outback-charcoal/15 bg-white overflow-hidden flex items-center justify-center p-1 shadow-sm"><DiscoverLogo className="w-full h-full" /></div>
            </div>
            {value === 'card' && (
              <div className="flex items-start gap-2 mt-3 bg-outback-concrete rounded-none p-3 text-xs text-muted-foreground leading-relaxed">
                <MessageSquare className="w-3.5 h-3.5 text-outback-red shrink-0 mt-0.5" />
                <span>After placing your order, a sales agent will contact you shortly with a secure payment link or invoice so you can complete your payment safely.</span>
              </div>
            )}
          </div>
        </div>
      </button>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
        <CardLogos methods={['visa', 'mastercard', 'amex', 'discover', 'ach', 'wire']} />
        <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Lock className="w-3 h-3" /> SSL Secure Checkout · 256-bit Encryption</span>
      </div>
    </div>
  );
}