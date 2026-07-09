import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ShieldCheck, Truck, Wrench, Zap, Users, CreditCard } from 'lucide-react';

const FEATURES = [
  { icon: ShieldCheck, title: 'Premium Quality', desc: 'Every container is inspected, certified, and guaranteed wind & watertight before it reaches you.' },
  { icon: Truck, title: 'Nationwide Delivery', desc: 'Professional logistics network delivering to all 50 states with tilt-tray trucks.' },
  { icon: Wrench, title: 'Custom Modifications', desc: 'From luxury homes to offices and pools — fabricated to your exact specifications.' },
  { icon: Zap, title: 'Fast Turnaround', desc: 'Industry-leading turnaround times. Custom builds completed in weeks, not months.' },
  { icon: Users, title: 'Experienced Team', desc: 'Dedicated specialists guiding you from quote to delivery with transparent pricing.' },
  { icon: CreditCard, title: 'Financing Options', desc: 'Flexible payment plans and competitive rates. Get approved in minutes.' },
];

export default function WhyChooseUs({ sectionImage }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="py-16 md:py-24 bg-[#F9F9F7] border-t-2 border-outback-charcoal/10">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header — editorial left-aligned */}
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="mb-10 md:mb-14 max-w-2xl"
        >
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Why Outback</span>
          <h2 className="font-heading font-black text-3xl md:text-5xl uppercase text-outback-charcoal mt-3 leading-tight">
            Why Choose Outback<br />Shipping Containers
          </h2>
          <p className="text-muted-foreground mt-4 text-sm md:text-base">
            We combine industrial strength with uncompromising quality and service to deliver the best container solutions in America.
          </p>
        </motion.div>

        {/* Split layout — large image + feature cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          {/* Large image with floating badge */}
          <motion.div
            initial={{ opacity: 0, x: reduceMotion ? 0 : -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="lg:col-span-5 relative"
          >
            <div className="relative aspect-[4/5] lg:aspect-auto lg:h-full min-h-[400px] overflow-hidden bg-outback-charcoal border-2 border-outback-charcoal/10 group">
              <img
                src={sectionImage}
                alt="Professional container installation by Outback Shipping Containers"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

              {/* Red accent corner */}
              <div className="absolute top-0 left-0 w-14 h-14 bg-outback-red" />
              <div className="absolute top-0 left-0 w-14 h-1.5 bg-[#FFD500]" />

              {/* Floating badge */}
              <div className="absolute bottom-6 left-6 right-6">
                <div className="bg-outback-red text-white p-5 md:p-6 border-l-4 border-[#FFD500] shadow-2xl">
                  <div className="font-heading font-black text-2xl md:text-3xl leading-none">Est. 2020</div>
                  <div className="text-xs uppercase tracking-wider text-white/80 mt-1.5">Built on Strength &amp; Trust</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Feature cards grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: 'easeOut' }}
                className="group relative bg-white border-2 border-outback-charcoal/10 hover:border-outback-red/30 hover-lift overflow-hidden"
              >
                {/* Animated top accent bar */}
                <div className="absolute top-0 left-0 h-0.5 bg-outback-red w-0 group-hover:w-full transition-all duration-500" />

                <div className="p-5 md:p-6">
                  <div className="flex items-start gap-4">
                    {/* Icon badge */}
                    <motion.div
                      initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.5 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
                      transition={{ duration: 0.4, delay: i * 0.1 + 0.3, ease: 'easeOut' }}
                      className="w-12 h-12 bg-outback-charcoal group-hover:bg-outback-red flex items-center justify-center flex-shrink-0 icon-hover transition-colors shine"
                    >
                      <feature.icon className="w-5 h-5 text-white relative z-10" strokeWidth={1.5} />
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-2">{feature.title}</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}