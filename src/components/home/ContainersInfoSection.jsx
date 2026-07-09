import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Package, Snowflake, Home, Boxes, Truck, Phone } from 'lucide-react';

const FEATURE_CARDS = [
  { icon: Package, title: 'Storage Containers & Conex Boxes', desc: 'Lock-tight, weatherproof steel containers built to secure tools, equipment, and inventory against the elements.' },
  { icon: Snowflake, title: 'Refrigerated & Insulated Units', desc: 'Temperature-controlled reefer containers for food, pharmaceuticals, and climate-sensitive freight demanding precision.' },
  { icon: Home, title: 'Container Homes, Cabins & Pools', desc: 'Off-grid getaways, modern backyard offices, and stunning container pools — fully converted and move-in ready.' },
  { icon: Boxes, title: 'Specialty & Open-Top Containers', desc: 'Flat-rack and open-top solutions for oversized, hard-to-move loads and unique industrial requirements.' },
];

export default function ContainersInfoSection({ image }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="py-16 md:py-24 bg-white border-t-2 border-outback-charcoal/10">
      <div className="max-w-7xl mx-auto px-4">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="text-center mb-12"
        >
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Container Solutions</span>
          <h2 className="font-heading font-black text-2xl md:text-4xl lg:text-5xl uppercase text-outback-charcoal mt-3 leading-tight max-w-4xl mx-auto">
            America's Trusted Source for Shipping Containers & Modular Buildings
          </h2>
        </motion.div>

        {/* Split: image + two-column text */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 mb-14 md:mb-16 items-center">
          <motion.div
            initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="relative aspect-[4/3] overflow-hidden hover-lift"
          >
            <img src={image} alt="Shipping container yard" className="w-full h-full object-cover" loading="lazy" />
            <div className="absolute top-0 left-0 w-1 h-full bg-outback-red" />
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-outback-charcoal/80 to-transparent">
              <span className="font-heading font-bold text-white text-sm uppercase tracking-wide">Nationwide Dealer • All 50 States</span>
            </div>
          </motion.div>

          <div className="space-y-5">
            <motion.p
              initial={{ opacity: 0, x: reduceMotion ? 0 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="text-sm md:text-base text-muted-foreground leading-relaxed"
            >
              As a nationwide dealer, <span className="text-outback-charcoal font-semibold">Outback Shipping Containers</span> supplies both new and used inventory across all 50 states. Based in Houston, TX, our logistics network delivers standard Conex boxes, high-cube units, refrigerated trailers, and custom-modified containers directly to your site — on time and on budget.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, x: reduceMotion ? 0 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
              transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
              className="text-sm md:text-base text-muted-foreground leading-relaxed"
            >
              Our inventory includes enclosed cargo trailers, container chassis, and specialty builds — all backed by transparent pricing, full condition reports, and a <span className="text-[#FFD500] font-semibold bg-outback-charcoal px-1.5">wind & watertight guarantee</span>. Whether you need secure storage, a modular office, or a fully converted container home, our team helps you find the right unit.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: reduceMotion ? 0 : 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
              transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
              className="flex flex-wrap gap-3 pt-2"
            >
              <Link to="/shop" className="shine press inline-flex items-center gap-2 h-11 px-6 bg-outback-red hover:bg-red-700 text-white font-heading font-bold text-xs uppercase tracking-wider rounded-none transition-colors">
                Browse Inventory <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/delivery" className="press inline-flex items-center gap-2 h-11 px-6 border-2 border-outback-charcoal/20 hover:border-outback-red text-outback-charcoal font-heading font-bold text-xs uppercase tracking-wider rounded-none transition-colors">
                <Truck className="w-4 h-4" /> Delivery Info
              </Link>
            </motion.div>
          </div>
        </div>

        {/* 4-card grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mb-14">
          {FEATURE_CARDS.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: 'easeOut' }}
              className="group relative bg-outback-concrete border-2 border-outback-charcoal/10 hover:border-outback-red/30 hover-lift shine overflow-hidden p-6"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red to-[#FFD500] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="w-11 h-11 bg-outback-charcoal group-hover:bg-outback-red flex items-center justify-center mb-4 icon-hover transition-colors">
                <card.icon className="w-5 h-5 text-white" strokeWidth={1.5} />
              </div>
              <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-2 leading-tight">{card.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{card.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center bg-outback-charcoal p-8 md:p-10 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-outback-red" />
          <h3 className="font-heading font-bold text-lg md:text-xl text-white uppercase">
            Wondering How Much a Shipping Container Costs?
          </h3>
          <p className="text-white/60 text-sm mt-3 max-w-2xl mx-auto">
            Explore our container grades guide and sizes guide to make an informed decision, or call our team for a free quote.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
            <Link to="/faq" className="shine press inline-flex items-center gap-2 h-11 px-6 bg-[#FFD500] hover:bg-yellow-400 text-outback-charcoal font-heading font-bold text-xs uppercase tracking-wider rounded-none transition-colors">
              Container Guides <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="tel:+18001234567" className="press inline-flex items-center gap-2 h-11 px-6 border-2 border-white/30 hover:border-[#FFD500] text-white font-heading font-bold text-xs uppercase tracking-wider rounded-none transition-colors">
              <Phone className="w-4 h-4" /> 1-800-123-4567
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}