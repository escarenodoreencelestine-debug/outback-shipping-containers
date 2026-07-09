import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Shield, Lock, BadgeCheck, Building2 } from 'lucide-react';
import Logo from '@/components/Logo';
import SocialIcons from '@/components/layout/SocialIcons';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Shop Containers', path: '/shop' },
  { label: 'About Us', path: '/about' },
  { label: 'Financing', path: '/financing' },
  { label: 'Blog', path: '/blog' },
  { label: "Buyer's Guide & FAQ", path: '/faq' },
  { label: 'Site Preparation', path: '/delivery' },
  { label: 'Container Customization', path: '/customization' },
  { label: 'Contact Us', path: '/contact' },
];

const POLICY_LINKS = [
  { label: 'Privacy Policy', path: '/privacy-policy' },
  { label: 'Terms of Service', path: '/terms-of-service' },
  { label: 'Shipping Policy', path: '/shipping-policy' },
  { label: 'Payment Policy', path: '/payment-policy' },
  { label: 'Sales Tax Policy', path: '/sales-tax-policy' },
  { label: 'Returns & Refund Policy', path: '/refund-policy' },
  { label: 'Warranty Policy', path: '/warranty-policy' },
  { label: 'Cookie Policy', path: '/cookie-policy' },
  { label: 'Accessibility', path: '/accessibility-statement' },
];

const PAYMENTS = ['visa', 'mastercard', 'amex', 'discover', 'bankwire', 'ach'];

function PaymentLogo({ type }) {
  const svgClass = "w-[76px] h-auto";
  switch (type) {
    case 'visa':
      return (
        <svg viewBox="0 0 100 64" className={svgClass} xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="64" fill="#fff" />
          <text x="50" y="41" textAnchor="middle" fontFamily="'Arial Black', Arial, sans-serif" fontSize="22" fontWeight="900" fontStyle="italic" fill="#1A1F71">VISA</text>
        </svg>
      );
    case 'mastercard':
      return (
        <svg viewBox="0 0 100 64" className={svgClass} xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="64" fill="#fff" />
          <circle cx="40" cy="32" r="15" fill="#EB001B" />
          <circle cx="60" cy="32" r="15" fill="#F79E1B" />
          <path d="M50 21C47.5 23.5 46 27.5 46 32s1.5 8.5 4 11c2.5-2.5 4-6.5 4-11s-1.5-8.5-4-11z" fill="#FF5F00" />
        </svg>
      );
    case 'amex':
      return (
        <svg viewBox="0 0 100 64" className={svgClass} xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="64" fill="#016FD0" />
          <text x="50" y="27" textAnchor="middle" fontFamily="'Arial Black', Arial, sans-serif" fontSize="10" fontWeight="900" fill="#fff" letterSpacing="0.6">AMERICAN</text>
          <text x="50" y="44" textAnchor="middle" fontFamily="'Arial Black', Arial, sans-serif" fontSize="10" fontWeight="900" fill="#fff" letterSpacing="0.6">EXPRESS</text>
        </svg>
      );
    case 'discover':
      return (
        <svg viewBox="0 0 100 64" className={svgClass} xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="64" fill="#fff" />
          <text x="50" y="38" textAnchor="middle" fontFamily="'Arial Black', Arial, sans-serif" fontSize="12" fontWeight="900" fill="#231F20" letterSpacing="0.3">DISCOVER</text>
          <circle cx="53" cy="33" r="4.5" fill="#FF6000" />
        </svg>
      );
    case 'bankwire':
      return (
        <svg viewBox="0 0 100 64" className={svgClass} xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="64" fill="#fff" />
          <g transform="translate(38, 8)" fill="#151515">
            <path d="M12 0 L0 5 L0 7 L24 7 L24 5 Z" />
            <rect x="2" y="9" width="2.5" height="10" />
            <rect x="7" y="9" width="2.5" height="10" />
            <rect x="14.5" y="9" width="2.5" height="10" />
            <rect x="19.5" y="9" width="2.5" height="10" />
            <rect x="0" y="22" width="24" height="2.5" />
          </g>
          <text x="50" y="48" textAnchor="middle" fontFamily="'Arial Black', Arial, sans-serif" fontSize="8" fontWeight="800" fill="#151515" letterSpacing="0.5">BANK WIRE</text>
        </svg>
      );
    case 'ach':
      return (
        <svg viewBox="0 0 100 64" className={svgClass} xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="64" fill="#fff" />
          <text x="50" y="30" textAnchor="middle" fontFamily="'Arial Black', Arial, sans-serif" fontSize="18" fontWeight="900" fill="#151515" letterSpacing="3">ACH</text>
          <text x="50" y="44" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="7" fontWeight="600" fill="#888" letterSpacing="0.8">e-Check</text>
        </svg>
      );
    default:
      return null;
  }
}

const TRUST_SIGNALS = [
  { icon: Shield, label: 'Licensed & Insured' },
  { icon: Lock, label: '256-bit SSL' },
  { icon: BadgeCheck, label: 'BBB Accredited' },
  { icon: Building2, label: 'USA Owned' },
];

const HEADING = "font-heading font-bold text-sm uppercase tracking-wider mb-5 text-[#FFD500]";
const LINK = "text-sm text-white/50 hover:text-[#FFD500] hover:underline underline-offset-4 decoration-[#FFD500]/50 transition-colors";

export default function Footer() {
  return (
    <footer className="bg-outback-charcoal text-white relative overflow-hidden">
      {/* Top accent line */}
      <div className="h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-outback-red" />

      <div className="max-w-7xl mx-auto px-4">
        {/* === Row 1: Four Columns === */}
        <div className="py-10 md:py-14 border-b border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10 lg:gap-12 items-start">

            {/* Column 1: Outback Shipping Containers */}
            <div className="flex flex-col">
              <Logo variant="dark" size="lg" />
              <p className="text-white/50 text-sm leading-relaxed mt-5">
                Outback Shipping Containers LLC is a nationwide supplier of new and used shipping containers, modular buildings, and custom container solutions. Based in Houston, TX, we deliver premium-quality Conex boxes, refrigerated units, and custom-fabricated containers to all 50 states — backed by transparent pricing, expert support, and a wind &amp; watertight guarantee.
              </p>
            </div>

            {/* Column 2: Navigation */}
            <div>
              <h4 className={HEADING}>Navigation</h4>
              <ul className="space-y-2.5">
                {NAV_LINKS.map(l => (
                  <li key={l.label}><Link to={l.path} className={LINK}>{l.label}</Link></li>
                ))}
              </ul>
            </div>

            {/* Column 3: Policies */}
            <div>
              <h4 className={HEADING}>Policies</h4>
              <ul className="space-y-2.5">
                {POLICY_LINKS.map(l => (
                  <li key={l.path}><Link to={l.path} className={LINK}>{l.label}</Link></li>
                ))}
              </ul>
            </div>

            {/* Column 4: Contact Us */}
            <div>
              <h4 className={HEADING}>Contact Us</h4>
              <div className="space-y-3">
                <a href="tel:+18001234567" className="flex items-center gap-2.5 text-sm text-white/50 hover:text-[#FFD500] transition-colors">
                  <Phone className="w-4 h-4 shrink-0 text-[#FFD500]" /> 1-800-123-4567
                </a>
                <a href="mailto:sales@outbackshippingcontainers.com" className="flex items-start gap-2.5 text-sm text-white/50 hover:text-[#FFD500] transition-colors break-all">
                  <Mail className="w-4 h-4 shrink-0 mt-0.5 text-[#FFD500]" /> sales@outbackshippingcontainers.com
                </a>
                <div className="flex items-start gap-2.5 text-sm text-white/50">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#FFD500]" /> Capital Heights Blvd, Houston, TX 77983
                </div>
                <div className="flex items-start gap-2.5 text-sm text-white/50">
                  <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#FFD500]" />
                  <div>
                    <p>Mon – Fri: 10:00 AM – 6:00 PM</p>
                    <p>Sat – Sun: Closed</p>
                  </div>
                </div>
              </div>

              {/* Social icons */}
              <div className="mt-6">
                <SocialIcons size="md" />
              </div>
            </div>
          </div>
        </div>

        {/* === Secure Payments === */}
        <div className="py-8 border-b border-white/10">
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#FFD500]" />
              <span className="font-heading font-bold text-sm uppercase tracking-wider text-white">Secure Payments</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {PAYMENTS.map(p => (
                <div
                  key={p}
                  className="bg-white flex items-center justify-center w-[88px] h-[56px] border border-black/5 hover-lift"
                >
                  <PaymentLogo type={p} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* === Bottom Bar === */}
        <div className="py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <span className="text-white/40 text-xs text-center md:text-left">
              © {new Date().getFullYear()} Outback Shipping Containers LLC. All Rights Reserved.
            </span>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              {TRUST_SIGNALS.map(({ icon: Icon, label }) => (
                <span key={label} className="text-white/40 text-xs flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 text-[#FFD500]" /> {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}