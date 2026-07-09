import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const COMPANIES = [
  { name: 'The Home Depot', color: '#FF6900', italic: true },
  { name: "Lowe's", color: '#0049A0' },
  { name: 'Best Buy', color: '#0046BE', tag: true },
  { name: 'Walmart', color: '#0071CE', spark: true },
  { name: 'Costco', color: '#E31E24' },
  { name: 'Amazon', color: '#000000', smile: true },
  { name: 'FedEx', color: '#4D148C', fedex: true },
  { name: 'UPS', color: '#FFB500', bg: '#351C15' },
  { name: 'DHL', color: '#D40511', bg: '#FFCC00' },
  { name: 'U-Haul', color: '#E25C00' },
  { name: 'Penske', color: '#0F4C81', accent: '#C8102E' },
  { name: 'Ryder', color: '#C8102E' },
  { name: 'Caterpillar', color: '#000000', bg: '#FFCD11', cat: true },
  { name: 'United Rentals', color: '#005EB8' },
  { name: 'Sunbelt Rentals', color: '#F47B20' },
  { name: 'Waste Management', color: '#226B47' },
  { name: 'Republic Services', color: '#1A3B5C' },
];

function CompanyLogo({ company }) {
  const { name, color, bg, italic, tag, spark, smile, fedex, cat } = company;
  const textSize = name.length > 12 ? 'text-sm md:text-base' : 'text-lg md:text-xl';

  /* FedEx — purple "Fed" + orange "Ex" */
  if (fedex) {
    return (
      <span className="font-heading font-black text-xl md:text-2xl tracking-tight whitespace-nowrap">
        <span style={{ color: '#4D148C' }}>Fed</span>
        <span style={{ color: '#FF6600' }}>Ex</span>
      </span>
    );
  }

  /* Amazon — lowercase black text with orange smile */
  if (smile) {
    return (
      <div className="flex flex-col items-center">
        <span className="font-heading font-bold text-xl md:text-2xl whitespace-nowrap" style={{ color }}>amazon</span>
        <svg viewBox="0 0 100 15" className="w-14 md:w-16 -mt-0.5">
          <path d="M5 4 Q50 16 95 4" stroke="#FF9900" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M90 1.5 L95 4 L90 6.5" stroke="#FF9900" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="miter" />
        </svg>
      </div>
    );
  }

  /* Walmart — blue text with yellow spark */
  if (spark) {
    return (
      <div className="flex items-center gap-1.5">
        <svg viewBox="0 0 24 24" className="w-4 h-4 md:w-5 md:h-5" fill="#FFC220">
          <path d="M12 2L13.5 9.5L21 11L13.5 12.5L12 20L10.5 12.5L3 11L10.5 9.5Z" />
        </svg>
        <span className="font-heading font-bold text-lg md:text-xl whitespace-nowrap" style={{ color }}>Walmart</span>
      </div>
    );
  }

  /* Caterpillar — "CAT" on yellow background */
  if (cat) {
    return (
      <span className="font-heading font-black text-lg md:text-xl tracking-widest px-3 py-1 whitespace-nowrap" style={{ color, backgroundColor: bg }}>
        CAT
      </span>
    );
  }

  /* Best Buy — blue text with yellow tag accent */
  if (tag) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="w-3 h-3 md:w-4 md:h-4" style={{ backgroundColor: '#FFEA00' }} />
        <span className="font-heading font-black text-base md:text-lg tracking-tight whitespace-nowrap" style={{ color }}>BEST BUY</span>
      </div>
    );
  }

  /* Logos with background (UPS, DHL) */
  if (bg) {
    return (
      <span className="font-heading font-black text-lg md:text-xl px-3 py-1.5 whitespace-nowrap" style={{ color, backgroundColor: bg }}>
        {name}
      </span>
    );
  }

  /* Default wordmark */
  return (
    <span
      className={`font-heading font-bold ${textSize} whitespace-nowrap ${italic ? 'italic' : ''}`}
      style={{ color }}
    >
      {name}
    </span>
  );
}

export default function TrustedBySection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative py-16 md:py-20 bg-white border-t-2 border-b-2 border-outback-charcoal/10 overflow-hidden">
      {/* Faint blueprint grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 80px, rgba(193,18,31,0.02) 80px, rgba(193,18,31,0.02) 81px), repeating-linear-gradient(90deg, transparent, transparent 80px, rgba(21,21,21,0.02) 80px, rgba(21,21,21,0.02) 81px)`,
        }}
      />
      {/* Top accent gradient line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-outback-red via-[#FFD500] to-[#FFD500] z-20" />

      <div className="relative max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="text-center mb-10 md:mb-12"
        >
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Enterprise Clients</span>
          <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-outback-charcoal mt-3 leading-tight">
            Trusted by Leading Companies Nationwide
          </h2>
          <p className="text-muted-foreground mt-4 max-w-3xl mx-auto text-sm md:text-base px-4">
            Trusted by businesses, contractors, retailers, logistics providers, and commercial organizations across the United States for reliable container supply, custom modifications, and nationwide delivery.
          </p>
        </motion.div>

        {/* Logo carousel */}
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}
          className="relative"
        >
          {/* Edge fade gradients */}
          <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

          {/* Scrolling logos — pause on hover */}
          <div className="group overflow-hidden py-4">
            <div
              className="flex animate-ticker group-hover:[animation-play-state:paused] gap-8 md:gap-12 w-max items-center"
              style={{ animationDuration: '45s' }}
            >
              {[...COMPANIES, ...COMPANIES].map((company, i) => (
                <div
                  key={i}
                  className="flex-shrink-0 flex items-center justify-center min-w-[130px] md:min-w-[170px] h-20 hover:scale-110 transition-transform duration-300 cursor-default"
                >
                  <CompanyLogo company={company} />
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Bottom accent */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <div className="h-px w-12 bg-outback-charcoal/20" />
          <span className="font-mono text-[10px] text-muted-foreground tracking-widest uppercase">Nationwide • Since 2020</span>
          <div className="h-px w-12 bg-outback-charcoal/20" />
        </div>
      </div>
    </section>
  );
}