import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, ArrowRight, ShoppingBag, MessageSquare } from 'lucide-react';
import RevealSection from '@/components/RevealSection';

export default function BlogContactCTA() {
  return (
    <RevealSection>
      <div className="bg-outback-charcoal border-t-4 border-outback-red">
        <div className="p-6 md:p-10">
          <div className="text-center mb-8">
            <span className="font-mono text-xs text-[#FFD500] font-semibold tracking-widest uppercase">Get Started Today</span>
            <h2 className="font-heading font-black text-2xl md:text-3xl uppercase text-white mt-3">
              Ready to Find Your Perfect Container?
            </h2>
            <p className="text-white/60 mt-3 max-w-2xl mx-auto text-sm">
              Our container specialists are ready to help you choose, customize, and deliver the right container for your project — nationwide.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <Link to="/shop" className="inline-flex items-center gap-2 h-12 px-7 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors w-full sm:w-auto justify-center">
              <ShoppingBag className="w-4 h-4" /> Shop Containers
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 h-12 px-7 bg-[#FFD500] hover:bg-yellow-400 text-outback-charcoal font-heading font-bold uppercase text-sm tracking-wider transition-colors w-full sm:w-auto justify-center">
              <MessageSquare className="w-4 h-4" /> Request a Quote
            </Link>
            <a href="tel:+18001234567" className="inline-flex items-center gap-2 h-12 px-7 border-2 border-white/20 hover:border-[#FFD500] text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors w-full sm:w-auto justify-center">
              <Phone className="w-4 h-4" /> 1-800-123-4567
            </a>
          </div>

          {/* Contact Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-8 border-t border-white/10">
            <a href="tel:+18001234567" className="flex items-start gap-3 group">
              <div className="w-10 h-10 bg-outback-red/20 border border-outback-red/30 flex items-center justify-center shrink-0 group-hover:bg-outback-red transition-colors">
                <Phone className="w-4 h-4 text-[#FFD500] group-hover:text-white transition-colors" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-white/40">Phone</div>
                <div className="text-sm text-white font-technical">1-800-123-4567</div>
              </div>
            </a>
            <a href="mailto:sales@outbackshippingcontainers.com" className="flex items-start gap-3 group">
              <div className="w-10 h-10 bg-outback-red/20 border border-outback-red/30 flex items-center justify-center shrink-0 group-hover:bg-outback-red transition-colors">
                <Mail className="w-4 h-4 text-[#FFD500] group-hover:text-white transition-colors" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-white/40">Email</div>
                <div className="text-sm text-white font-technical truncate">sales@outbackshippingcontainers.com</div>
              </div>
            </a>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-outback-red/20 border border-outback-red/30 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-[#FFD500]" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-white/40">Location</div>
                <div className="text-sm text-white leading-snug">Houston, TX 77983</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-outback-red/20 border border-outback-red/30 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-[#FFD500]" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-white/40">Hours</div>
                <div className="text-sm text-white leading-snug">Mon–Fri: 10AM–6PM CST</div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-8 pt-6 border-t border-white/10">
            {[
              { label: 'About Us', to: '/about' },
              { label: "Buyer's Guide", to: '/faq' },
              { label: 'Container Customization', to: '/customization' },
              { label: 'Delivery Guide', to: '/delivery' },
              { label: 'Financing', to: '/financing' },
            ].map(link => (
              <Link key={link.to} to={link.to} className="flex items-center gap-1.5 text-xs font-heading font-bold uppercase tracking-wider text-white/50 hover:text-[#FFD500] transition-colors group">
                {link.label}
                <ArrowRight className="w-3 h-3 group-hover:gap-2 transition-all" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </RevealSection>
  );
}