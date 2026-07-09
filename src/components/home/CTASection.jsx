import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Phone } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

export default function CTASection({ bgImage }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative py-20 md:py-32 overflow-hidden">
      {bgImage && (
        <img src={bgImage} alt="Shipping container yard" className="absolute inset-0 w-full h-full object-cover" />
      )}
      {/* Lighter gradient overlay — darker at bottom for text readability, brighter at top */}
      <div className="absolute inset-0 bg-gradient-to-b from-outback-charcoal/30 via-outback-charcoal/50 to-outback-charcoal/70" />
      {/* Red-to-yellow accent line at top */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-outback-red z-10" />

      <div className="relative max-w-4xl mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <span className="font-mono text-xs text-[#FFD500] font-semibold tracking-widest uppercase [text-shadow:0_2px_8px_rgba(0,0,0,0.6)]">Get Started Today</span>
          <h2 className="font-heading font-black text-3xl md:text-5xl lg:text-6xl uppercase text-white mt-4 leading-tight [text-shadow:0_4px_20px_rgba(0,0,0,0.7)]">
            Ready to Find Your <span className="text-[#FFD500]">Perfect Container?</span>
          </h2>
          <p className="text-white/90 mt-6 text-base md:text-lg max-w-2xl mx-auto [text-shadow:0_2px_8px_rgba(0,0,0,0.5)]">
            Browse our inventory of premium shipping containers or speak with a container specialist to find the right solution for your project.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <Link
              to="/shop"
              className="shine press inline-flex items-center gap-2 h-14 px-10 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider rounded-none transition-colors"
            >
              Shop Containers <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="tel:+18001234567"
              className="press inline-flex items-center gap-2 h-14 px-10 border-2 border-white/40 hover:border-[#FFD500] hover:text-[#FFD500] text-white font-heading font-bold uppercase text-sm tracking-wider rounded-none transition-colors [text-shadow:0_2px_8px_rgba(0,0,0,0.5)]"
            >
              <Phone className="w-4 h-4" /> 1-800-123-4567
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}