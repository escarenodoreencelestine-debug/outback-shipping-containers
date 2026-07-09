import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Building2, Shield, BadgeCheck, Award, Lock, FileText, ArrowRight, Truck } from 'lucide-react';
import RevealSection from '@/components/RevealSection';
import { POLICY_LIST } from '@/utils/policyData';

const BUSINESS_INFO = [
  { icon: Building2, label: 'Legal Entity', value: 'Outback Shipping Containers LLC' },
  { icon: MapPin, label: 'Headquarters', value: 'Capital Heights Blvd, Houston, TX 77983' },
  { icon: Phone, label: 'Phone', value: '1-800-123-4567', href: 'tel:+18001234567' },
  { icon: Mail, label: 'Email', value: 'sales@outbackshippingcontainers.com', href: 'mailto:sales@outbackshippingcontainers.com' },
  { icon: Clock, label: 'Business Hours', value: 'Mon–Fri: 10:00 AM – 6:00 PM CST' },
];

const TRUST_BADGES = [
  { icon: Shield, label: 'Licensed & Insured' },
  { icon: Lock, label: '256-bit SSL Secured' },
  { icon: BadgeCheck, label: 'BBB A+ Accredited' },
  { icon: Award, label: '5+ Years Established' },
  { icon: Building2, label: 'USA Owned & Operated' },
  { icon: Truck, label: 'Nationwide Delivery' },
];

export default function PolicyBusinessInfo({ currentSlug }) {
  const relatedPolicies = POLICY_LIST.filter(p => p.slug !== currentSlug);

  return (
    <div className="space-y-8">
      {/* Business Information */}
      <div className="bg-white border-2 border-outback-charcoal/10 p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <Building2 className="w-6 h-6 text-outback-red" strokeWidth={1.5} />
          <h2 className="font-heading font-black text-lg uppercase text-outback-charcoal">Business Information</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {BUSINESS_INFO.map(info => (
            <div key={info.label} className="flex items-start gap-3">
              <div className="w-9 h-9 bg-outback-red/10 border border-outback-red/20 flex items-center justify-center shrink-0">
                <info.icon className="w-4 h-4 text-outback-red" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">{info.label}</div>
                {info.href ? (
                  <a href={info.href} className="text-sm font-heading font-bold text-outback-charcoal hover:text-outback-red transition-colors break-words block">{info.value}</a>
                ) : (
                  <div className="text-sm font-heading font-bold text-outback-charcoal break-words">{info.value}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trust Badges */}
      <div className="bg-outback-charcoal p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {TRUST_BADGES.map(badge => (
            <div key={badge.label} className="flex items-center gap-2">
              <badge.icon className="w-4 h-4 text-[#FFD500]" strokeWidth={1.5} />
              <span className="font-heading font-bold text-[11px] uppercase tracking-wider text-white">{badge.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Related Policies */}
      <div className="bg-outback-concrete border-2 border-outback-charcoal/10 p-6 md:p-8">
        <div className="flex items-center gap-3 mb-5">
          <FileText className="w-5 h-5 text-outback-red" strokeWidth={1.5} />
          <h2 className="font-heading font-bold text-base uppercase text-outback-charcoal">Related Policies</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {relatedPolicies.map(p => (
            <Link
              key={p.slug}
              to={`/${p.slug}`}
              className="flex items-center justify-between gap-2 px-4 py-3 bg-white border border-outback-charcoal/10 hover:border-outback-red transition-colors group"
            >
              <span className="text-xs font-heading font-bold uppercase tracking-wider text-outback-charcoal group-hover:text-outback-red transition-colors">{p.title}</span>
              <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-outback-red group-hover:gap-2 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* Contact CTA */}
      <RevealSection>
        <div className="bg-outback-red p-6 md:p-8 text-center">
          <h3 className="font-heading font-black text-lg md:text-xl uppercase text-white">Questions About This Policy?</h3>
          <p className="text-white/80 text-sm mt-2 mb-5">Our team is ready to help. Contact us during business hours.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="tel:+18001234567" className="inline-flex items-center gap-2 h-11 px-6 bg-white text-outback-red font-heading font-bold uppercase text-sm tracking-wider hover:bg-outback-concrete transition-colors">
              <Phone className="w-4 h-4" /> 1-800-123-4567
            </a>
            <a href="mailto:sales@outbackshippingcontainers.com" className="inline-flex items-center gap-2 h-11 px-6 border-2 border-white text-white font-heading font-bold uppercase text-sm tracking-wider hover:border-[#FFD500] hover:text-[#FFD500] transition-colors">
              <Mail className="w-4 h-4" /> Email Us
            </a>
          </div>
        </div>
      </RevealSection>
    </div>
  );
}