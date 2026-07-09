import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Headset, LayoutGrid, Truck, ShieldCheck } from 'lucide-react';

const SIGNALS = [
  { icon: Headset, label: 'Expert Support', desc: 'Dedicated specialists, 7 days a week' },
  { icon: LayoutGrid, label: 'Wide Selection', desc: 'Hundreds of units in every size' },
  { icon: Truck, label: 'Nationwide Delivery', desc: 'Direct to site, all 50 states' },
  { icon: ShieldCheck, label: 'Built to Last', desc: 'Wind & watertight, guaranteed' },
];

export default function TrustSignalsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative bg-outback-charcoal overflow-hidden">
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-outback-red z-10" />
      {/* Faint diagonal blueprint pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #FFD500, #FFD500 1px, transparent 1px, transparent 24px)' }} />

      <div className="relative max-w-7xl mx-auto px-4 py-10 md:py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/5">
          {SIGNALS.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, margin: '-5% 0px -5% 0px' }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: 'easeOut' }}
              className="group relative flex flex-col items-center text-center px-4 py-6 md:py-7 bg-outback-charcoal"
            >
              {/* Hover top bar */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#FFD500] w-0 group-hover:w-full transition-all duration-500" />

              {/* Icon */}
              <div className="relative mb-4">
                <div className="w-12 h-12 md:w-14 md:h-14 border-2 border-white/15 group-hover:border-[#FFD500]/50 flex items-center justify-center icon-hover transition-colors">
                  <item.icon className="w-5 h-5 md:w-6 md:h-6 text-[#FFD500]" strokeWidth={1.5} />
                </div>
                {/* Corner accent */}
                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-outback-red group-hover:bg-[#FFD500] transition-colors" />
              </div>

              {/* Label */}
              <span className="font-heading font-bold text-xs md:text-sm text-white uppercase tracking-wider">{item.label}</span>
              {/* Description */}
              <span className="text-[10px] md:text-xs text-white/40 mt-1.5 leading-snug max-w-[180px]">{item.desc}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}