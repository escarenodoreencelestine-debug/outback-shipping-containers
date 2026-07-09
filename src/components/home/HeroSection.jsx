import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Package, Phone } from 'lucide-react';
import { motion } from 'framer-motion';

const HERO_BG = 'https://images.unsplash.com/photo-1605281317010-ed5f2b3e1b8b?auto=format&fit=crop&w=2000&q=80';

const STATS = [
  { icon: Package, value: '5,000+', label: 'Units Delivered' },
  { icon: MapPin, value: '50+', label: 'States Covered' },
];

export default function HeroSection({ heroImage }) {
  return (
    <section className="relative">
      {/* Background image + overlay — slides in on load */}
      <motion.div
        initial={{ scale: 1.15, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        className="absolute inset-0 overflow-hidden"
      >
        <img
          src={heroImage || HERO_BG}
          alt="Modular shipping container building at dusk"
          className="w-full h-full object-cover"
          fetchpriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
      </motion.div>

      {/* Content */}
      <div className="relative min-h-[88svh] md:min-h-[92svh] flex flex-col justify-center">
        <div className="px-4 sm:px-6 md:px-12 lg:px-20 py-16 md:py-24 w-full max-w-4xl">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
            className="inline-block mb-5 md:mb-6"
          >
            <span className="inline-flex items-center gap-2.5 px-4 py-2 border border-[#FFD500]/60 text-[#FFD500] font-heading font-bold text-[10px] md:text-xs tracking-widest uppercase rounded-none">
              <span className="w-2 h-2 bg-[#FFD500] rounded-full animate-blink" />
              Est. 2020 • Licensed &amp; Insured
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease: 'easeOut' }}
            className="font-heading font-black uppercase leading-[0.92] text-white text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-5 md:mb-7"
          >
            America's Trusted{' '}
            <span className="text-[#FFD500]">Shipping Container</span>{' '}
            &amp; Modular Building Supplier
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease: 'easeOut' }}
            className="text-white/75 text-sm md:text-base lg:text-lg leading-relaxed mb-8 md:mb-10 max-w-2xl"
          >
            New &amp; Used Shipping Containers, Luxury Container Homes, Container Pools, Offices,
            Storage Solutions &amp; Custom Fabrication Delivered Nationwide.
          </motion.p>

          {/* CTA Buttons — full width on mobile, auto on desktop */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.75, ease: 'easeOut' }}
            className="flex flex-col md:flex-row md:flex-wrap gap-3 md:gap-4 mb-9 md:mb-12"
          >
            <Link
              to="/shop"
              className="shine press w-full md:w-auto inline-flex items-center justify-center gap-2 h-14 px-8 md:px-10 bg-[#B32E2E] hover:bg-[#9a2424] text-white font-heading font-bold uppercase text-sm md:text-base tracking-wider rounded-none transition-colors"
            >
              Shop Containers <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/shop?category=Container+Homes"
              className="press w-full md:w-auto inline-flex items-center justify-center gap-2 h-14 px-8 md:px-10 border-2 border-white/70 hover:border-white hover:bg-white/10 text-white font-heading font-bold uppercase text-sm md:text-base tracking-wider rounded-none transition-colors"
            >
              Browse Container Homes
            </Link>
            <a
              href="tel:+18001234567"
              className="press w-full md:w-auto inline-flex items-center justify-center gap-2 h-14 px-8 md:px-10 border-2 border-[#FFD500]/70 hover:border-[#FFD500] hover:bg-[#FFD500]/10 text-[#FFD500] font-heading font-bold uppercase text-sm md:text-base tracking-wider rounded-none transition-colors"
            >
              <Phone className="w-4 h-4" /> Call Now
            </a>
          </motion.div>

          {/* Footer stats */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.9, ease: 'easeOut' }}
            className="flex items-center gap-8 md:gap-14 pt-7 md:pt-9 border-t border-white/15 max-w-lg"
          >
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col">
                <div className="font-heading font-black text-white text-2xl md:text-3xl leading-none">{s.value}</div>
                <div className="text-[10px] md:text-xs text-white/60 uppercase tracking-wider mt-1.5">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}