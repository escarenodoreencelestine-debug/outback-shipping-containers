import React from 'react';
import {
  Truck, ShieldCheck, CreditCard, Headset, BadgeCheck,
  Home, HardHat, Building2, Landmark, Construction, Wheat, Package, ShoppingCart, Factory,
} from 'lucide-react';
import { motion } from 'framer-motion';

const TRUST_ITEMS = [
  { icon: Truck, label: 'Nationwide Delivery', desc: 'All 50 states' },
  { icon: ShieldCheck, label: 'Secure Checkout', desc: 'SSL encrypted' },
  { icon: CreditCard, label: 'Financing Available', desc: 'Flexible plans' },
  { icon: BadgeCheck, label: 'Quality Guaranteed', desc: 'Inspected units' },
  { icon: Headset, label: 'Expert Support', desc: '7 days a week' },
];

const TRUSTED_BY = [
  { icon: Home, label: 'Homeowners' },
  { icon: HardHat, label: 'Contractors' },
  { icon: Building2, label: 'Businesses' },
  { icon: Landmark, label: 'Government' },
  { icon: Construction, label: 'Construction' },
  { icon: Wheat, label: 'Agriculture' },
  { icon: Package, label: 'Logistics' },
  { icon: ShoppingCart, label: 'Retail' },
  { icon: Factory, label: 'Manufacturing' },
];

export default function TrustBar() {
  return (
    <section className="bg-outback-concrete">
      {/* Trusted by — with professional icons */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="bg-outback-charcoal border-b-2 border-[#FFD500]/20"
      >
        <div className="max-w-7xl mx-auto px-4 py-8 md:py-10">
          <div className="text-center mb-6">
            <span className="font-heading font-bold text-[#FFD500] uppercase tracking-widest text-xs md:text-sm">Trusted By Clients Nationwide</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3 md:gap-4">
            {TRUSTED_BY.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.05, ease: 'easeOut' }}
                className="flex flex-col items-center text-center gap-2 p-3 border border-white/10 rounded-none hover:border-[#FFD500]/40 transition-colors"
              >
                <item.icon className="w-5 h-5 md:w-6 md:h-6 text-[#FFD500]" strokeWidth={1.5} />
                <span className="text-white/70 font-medium text-[10px] md:text-xs uppercase tracking-wide">{item.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Trust badges */}
      <div className="bg-outback-concrete">
        <div className="max-w-7xl mx-auto px-4 py-10 md:py-14">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-3">
            {TRUST_ITEMS.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: 'easeOut' }}
                className="group flex flex-col items-center text-center bg-white border border-outback-charcoal/10 rounded-none p-5 md:p-6 hover:border-outback-red/30 hover-lift"
              >
                <div className="w-14 h-14 bg-outback-red rounded-none flex items-center justify-center mb-4 relative icon-hover">
                  <div className="absolute inset-0 border border-[#FFD500]/40 m-1.5" />
                  <item.icon className="w-6 h-6 text-white relative z-10" strokeWidth={1.5} />
                </div>
                <span className="font-heading font-bold text-sm text-outback-charcoal uppercase tracking-wide">{item.label}</span>
                <span className="text-xs text-muted-foreground mt-1">{item.desc}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}