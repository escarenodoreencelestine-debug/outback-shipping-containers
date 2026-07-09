import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, Award, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const PILLARS = [
  { icon: ShieldCheck, title: 'Quality First', desc: 'Every container is inspected, certified, and guaranteed wind & watertight before delivery.' },
  { icon: Truck, title: 'Nationwide Delivery', desc: 'We deliver to all 50 states with professional logistics and tilt-tray trucks.' },
  { icon: Award, title: 'Custom Solutions', desc: 'From luxury homes to offices and pools — we fabricate to your exact specifications.' },
  { icon: Users, title: 'Customer Focused', desc: 'Dedicated specialists guide you from quote to delivery with transparent pricing.' },
];

export default function AboutSection({ aboutImage }) {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-16 items-center">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, margin: '-100px' }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="relative order-2 lg:order-1"
          >
            <div className="relative aspect-[4/3] rounded-none overflow-hidden border-2 border-outback-charcoal/10">
              <img
                src={aboutImage}
                alt="Outback Shipping Containers depot yard"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Floating stat badge — sharp edges, brand red */}
            <div className="absolute -bottom-6 -right-2 md:-right-6">
              {/* Hanging verified tag */}
              <motion.div
                initial={{ opacity: 0, x: -50, rotate: -30 }}
                whileInView={{ opacity: 1, x: 0, rotate: -8 }}
                viewport={{ once: false, margin: '-100px' }}
                transition={{ duration: 0.7, delay: 0.8, ease: 'easeOut' }}
                className="absolute -top-9 -left-3 md:-left-4 z-20"
                style={{ transformOrigin: 'top center' }}
              >
                <motion.div
                  animate={{ rotate: [-8, 4, -8] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                  style={{ transformOrigin: 'top center' }}
                >
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-outback-charcoal border-2 border-[#FFD500] shadow-sm" />
                    <div className="bg-[#FFD500] text-outback-charcoal px-3 py-1.5 shadow-xl border border-outback-charcoal/30 -mt-0.5 rounded-none">
                      <div className="font-heading font-black text-[10px] uppercase tracking-widest leading-none">Verified</div>
                      <div className="font-heading font-bold text-[8px] uppercase tracking-wider leading-none mt-1 text-outback-charcoal/80">Delivery</div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              {/* Red badge */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: '-100px' }}
                transition={{ duration: 0.7, delay: 0.4, ease: 'easeOut' }}
                className="bg-outback-red text-white rounded-none p-5 md:p-6 shadow-2xl border-2 border-[#FFD500]/40"
              >
                <div className="font-heading font-black text-3xl md:text-4xl text-white leading-none">5,000+</div>
                <div className="text-xs uppercase tracking-wider mt-1.5 text-white/80">Containers Delivered</div>
              </motion.div>
            </div>
          </motion.div>

          {/* Text content */}
          <motion.div
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, margin: '-100px' }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="order-1 lg:order-2"
          >
            <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">About Us</span>
            <h2 className="font-heading font-black text-3xl md:text-4xl lg:text-5xl uppercase text-outback-charcoal mt-3 leading-tight">
              About Outback Shipping Containers
            </h2>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed mt-5">
              Founded in 2020, Outback Shipping Containers is America's trusted supplier of premium shipping containers,
              luxury container homes, and custom modular buildings. We source, inspect, and deliver the highest quality
              containers nationwide — combining industrial-grade durability with modern design.
            </p>
            <p className="text-muted-foreground text-sm md:text-base leading-relaxed mt-4">
              Whether you need a single 20ft storage unit, a fully outfitted container office, or a turnkey luxury
              container home, our team handles everything from fabrication to final delivery with unmatched expertise
              and transparent pricing.
            </p>

            {/* Pillars grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5 mt-8">
              {PILLARS.map((p, i) => (
                <motion.div
                  key={p.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, margin: '-80px' }}
                  transition={{ duration: 0.5, delay: i * 0.1, ease: 'easeOut' }}
                  className="flex gap-3"
                >
                  <div className="w-10 h-10 rounded-none bg-outback-red/10 border border-outback-red/20 flex items-center justify-center flex-shrink-0">
                    <p.icon className="w-5 h-5 text-outback-red" strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className="font-heading font-bold text-sm text-outback-charcoal">{p.title}</div>
                    <div className="text-xs text-muted-foreground mt-1 leading-relaxed">{p.desc}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            <Link
              to="/about"
              className="inline-flex items-center gap-2 mt-8 text-sm font-heading font-bold uppercase text-outback-red hover:text-red-700 transition-colors"
            >
              Learn More About Us <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}