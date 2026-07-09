import React from 'react';
import GuideSection from './GuideSection';
import RevealSection from '@/components/RevealSection';
import { Link } from 'react-router-dom';
import { CreditCard, FileText, ShieldCheck, Percent, ArrowRight } from 'lucide-react';

const POINTS = [
  { icon: Percent, title: 'Flexible Terms', desc: 'Repayment terms from 12 to 84 months with competitive rates tailored to your project budget.' },
  { icon: FileText, title: 'Quick Application', desc: 'Apply online in minutes with no impact to your credit score. Get approved fast and start your project sooner.' },
  { icon: ShieldCheck, title: 'Transparent Pricing', desc: 'Honest, upfront pricing with no hidden fees or surprise charges. What we quote is what you pay.' },
  { icon: CreditCard, title: 'Multiple Payment Methods', desc: 'We accept credit cards, bank transfers, ACH, checks, and financing — whatever works best for you.' },
];

const PAYMENT_METHODS = ['Credit Card', 'Bank Transfer', 'ACH', 'Check', 'Financing'];

export default function FinancingGuide() {
  return (
    <GuideSection id="financing" badge="Step 5 · Payment Options" title="Financing & Payment Guide" subtitle="We make purchasing shipping containers affordable with flexible financing options and transparent pricing. No hidden fees, no surprises — just honest value.">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {POINTS.map((p, i) => (
          <RevealSection key={p.title} delay={Math.min(i * 0.08, 0.32)}>
            <div className="bg-outback-concrete p-6 h-full flex items-start gap-4 hover-lift">
              <div className="w-11 h-11 bg-outback-red/10 border border-outback-red/20 flex items-center justify-center shrink-0">
                <p.icon className="w-5 h-5 text-outback-red" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-1.5">{p.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{p.desc}</p>
              </div>
            </div>
          </RevealSection>
        ))}
      </div>
      <RevealSection delay={0.2}>
        <div className="bg-outback-concrete p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-3">Accepted Payment Methods</h3>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map(m => (
                <span key={m} className="px-3 py-1.5 bg-white border-2 border-outback-charcoal/10 text-xs font-heading font-bold uppercase tracking-wider text-outback-charcoal">{m}</span>
              ))}
            </div>
          </div>
          <Link to="/financing" className="inline-flex items-center gap-2 h-11 px-6 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors shrink-0">
            Apply for Financing <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </RevealSection>
    </GuideSection>
  );
}