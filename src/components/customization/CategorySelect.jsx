import React from 'react';
import { motion } from 'framer-motion';
import { Package, Home, Building2, Waves, ArrowRight } from 'lucide-react';
import { CATEGORIES } from '@/utils/configuratorData';

const ICON_MAP = { Package, Home, Building2, Waves };

export default function CategorySelect({ onSelect }) {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-10">
        <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">Step 1 — Choose Your Build</span>
        <h2 className="font-heading font-black text-3xl md:text-5xl uppercase text-outback-charcoal mt-3">What Would You Like to Customize?</h2>
        <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-sm md:text-base">
          Select a category to begin. Each configurator is tailored with its own options, pricing, and specifications.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {CATEGORIES.map((cat, i) => {
          const Icon = ICON_MAP[cat.icon] || Package;
          return (
            <motion.button
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={() => onSelect(cat.id)}
              className="group relative bg-white border-2 border-outback-charcoal/10 hover:border-outback-red overflow-hidden text-left hover-lift"
            >
              <div className="aspect-[16/9] overflow-hidden bg-outback-concrete relative">
                <img src={cat.image} alt={cat.label} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-outback-charcoal/80 via-outback-charcoal/20 to-transparent" />
                <div className="absolute top-3 left-3 w-11 h-11 bg-outback-red flex items-center justify-center">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="absolute bottom-3 left-4 right-4">
                  <span className="font-mono text-[10px] text-[#FFD500] uppercase tracking-widest">{cat.tagline}</span>
                  <h3 className="font-heading font-black text-xl md:text-2xl uppercase text-white leading-tight">{cat.label}</h3>
                </div>
              </div>
              <div className="p-4 md:p-5 flex items-center justify-between">
                <p className="text-xs md:text-sm text-muted-foreground leading-snug pr-3">{cat.description}</p>
                <span className="shrink-0 w-9 h-9 bg-outback-concrete group-hover:bg-outback-red flex items-center justify-center transition-colors">
                  <ArrowRight className="w-4 h-4 text-outback-charcoal group-hover:text-white transition-colors" />
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}