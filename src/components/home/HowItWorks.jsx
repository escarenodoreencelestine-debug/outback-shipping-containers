import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Boxes, Ruler, Package, CreditCard, Calendar, Truck,
  Home, MousePointerClick, FileText, ShoppingCart, Factory,
  ClipboardList, Upload, MessageSquare, Receipt, CheckCircle, Hammer,
  ArrowRight, HardHat, Wrench,
} from 'lucide-react';

const ACCENT = {
  red: {
    bar: 'bg-outback-red',
    number: 'text-outback-red/10',
    headerIconBg: 'bg-outback-red',
    stepNum: 'bg-outback-red text-white border-outback-red',
    line: 'bg-outback-red/25',
    link: 'text-outback-red',
    glow: 'group-hover:border-outback-red/40',
  },
  yellow: {
    bar: 'bg-[#FFD500]',
    number: 'text-[#FFD500]/10',
    headerIconBg: 'bg-[#FFD500]',
    stepNum: 'bg-[#FFD500] text-outback-charcoal border-[#FFD500]',
    line: 'bg-[#FFD500]/25',
    link: 'text-[#FFD500]',
    glow: 'group-hover:border-[#FFD500]/50',
  },
  charcoal: {
    bar: 'bg-outback-charcoal',
    number: 'text-outback-charcoal/5',
    headerIconBg: 'bg-outback-charcoal',
    stepNum: 'bg-outback-charcoal text-white border-outback-charcoal',
    line: 'bg-outback-charcoal/15',
    link: 'text-outback-charcoal',
    glow: 'group-hover:border-outback-charcoal/40',
  },
};

const CARDS = [
  {
    num: '01',
    title: 'Order Standard Containers',
    icon: Boxes,
    accent: 'red',
    link: '/shop',
    linkText: 'Browse Inventory',
    featured: true,
    steps: [
      { icon: Boxes, text: 'Browse all sizes — 10ft, 20ft, 40ft, 45ft & 53ft' },
      { icon: Package, text: 'Choose type — standard, high cube, reefer, double door, open side' },
      { icon: Ruler, text: 'Select condition — new, used, or like new' },
      { icon: CreditCard, text: 'Checkout securely online' },
      { icon: Calendar, text: 'Schedule delivery to your site' },
      { icon: Truck, text: 'Receive your container — ready to use' },
    ],
  },
  {
    num: '02',
    title: 'Order Modular Units',
    icon: Home,
    accent: 'yellow',
    link: '/shop?category=container-homes',
    linkText: 'Explore Models',
    steps: [
      { icon: Home, text: 'Browse homes, offices or pools' },
      { icon: MousePointerClick, text: 'Choose your preferred model' },
      { icon: FileText, text: 'Review specifications and floor plans' },
      { icon: ShoppingCart, text: 'Place your order' },
      { icon: Factory, text: 'Production & quality inspection' },
      { icon: Truck, text: 'Delivery and installation' },
    ],
  },
  {
    num: '03',
    title: 'Custom Container Projects',
    icon: HardHat,
    accent: 'charcoal',
    link: '/contact',
    linkText: 'Start Your Project',
    steps: [
      { icon: ClipboardList, text: 'Submit your requirements' },
      { icon: Upload, text: 'Upload sketches or ideas (optional)' },
      { icon: MessageSquare, text: 'Receive consultation' },
      { icon: Receipt, text: 'Receive quotation' },
      { icon: CheckCircle, text: 'Approve design' },
      { icon: Hammer, text: 'Manufacturing begins' },
      { icon: Truck, text: 'Delivery' },
    ],
    note: 'Every custom project is professionally engineered before production.',
  },
];

function HowItWorksCard({ card, index }) {
  const reduceMotion = useReducedMotion();
  const a = ACCENT[card.accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
      transition={{ duration: 0.6, delay: index * 0.15, ease: 'easeOut' }}
      className={`group relative bg-white border-2 border-outback-charcoal/10 hover-lift shine ${a.glow} ${card.featured ? 'ring-1 ring-[#FFD500]/40 shadow-xl shadow-[#FFD500]/5' : ''}`}
    >
      {/* Animated top accent bar */}
      <div className={`absolute top-0 left-0 h-1 ${a.bar} ${card.featured ? 'w-full' : 'w-1/4'} group-hover:w-full transition-all duration-500`} />

      {/* Featured badge */}
      {card.featured && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.4, delay: index * 0.15 + 0.2, ease: 'easeOut' }}
          className="absolute top-0 left-0 z-20 bg-[#FFD500] text-outback-charcoal font-heading font-black text-[9px] uppercase tracking-widest px-3 py-1"
        >
          Start Here
        </motion.div>
      )}

      {/* Large faded number */}
      <div className={`absolute top-4 right-5 font-heading font-black text-5xl ${a.number} select-none leading-none`}>
        {card.num}
      </div>

      {/* Card header */}
      <div className="p-6 md:p-7 border-b border-outback-charcoal/10">
        <div className="flex items-center gap-4">
          <motion.div
            initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.5, rotate: reduceMotion ? 0 : -10 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
            transition={{ duration: 0.5, delay: index * 0.15 + 0.15, ease: 'easeOut' }}
            className={`w-12 h-12 ${a.headerIconBg} flex items-center justify-center flex-shrink-0 icon-hover`}
          >
            <card.icon className="w-6 h-6 text-white" strokeWidth={1.5} />
          </motion.div>
          <h3 className="font-heading font-black text-lg md:text-xl uppercase text-outback-charcoal leading-tight pr-10">
            {card.title}
          </h3>
        </div>
      </div>

      {/* Steps timeline */}
      <div className="p-6 md:p-7">
        <div className="relative">
          {/* Vertical connector line — grows on scroll */}
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
            transition={{ duration: 0.9, delay: index * 0.15 + 0.3, ease: 'easeOut' }}
            className={`absolute left-[15px] top-3 bottom-3 w-0.5 origin-top ${a.line}`}
          />

          {card.steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: reduceMotion ? 0 : -15 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
              transition={{ duration: 0.4, delay: index * 0.15 + 0.3 + i * 0.07, ease: 'easeOut' }}
              className="relative flex items-start gap-3 pb-3.5 last:pb-0"
            >
              {/* Step number circle */}
              <div className={`relative z-10 w-8 h-8 ${a.stepNum} border-2 flex items-center justify-center font-heading font-black text-[11px] flex-shrink-0`}>
                {i + 1}
              </div>
              {/* Step text + icon */}
              <div className="flex items-center gap-2 pt-1">
                <step.icon className="w-4 h-4 text-outback-charcoal/50 flex-shrink-0" strokeWidth={1.5} />
                <span className="text-sm text-outback-charcoal/80 leading-snug">{step.text}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Note for custom projects */}
        {card.note && (
          <div className="mt-4 pt-4 border-t border-outback-charcoal/10 flex items-start gap-2">
            <Wrench className="w-4 h-4 text-[#FFD500] flex-shrink-0 mt-0.5" strokeWidth={1.5} />
            <p className="text-xs text-outback-charcoal/60 leading-relaxed">{card.note}</p>
          </div>
        )}

        {/* CTA link */}
        <Link
          to={card.link}
          className={`press mt-5 inline-flex items-center gap-2 text-sm font-heading font-bold uppercase ${a.link} hover:opacity-80 transition-opacity`}
        >
          {card.linkText}
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
}

export default function HowItWorks() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="py-16 md:py-24 bg-outback-charcoal relative overflow-hidden">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-outback-charcoal via-outback-charcoal to-black/40 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="text-center mb-12 md:mb-16"
        >
          <span className="font-mono text-xs text-[#FFD500] font-semibold tracking-widest uppercase">Simple Process</span>
          <h2 className="font-heading font-black text-3xl md:text-5xl uppercase text-white mt-3">How It Works</h2>
          <p className="text-white/60 mt-4 max-w-2xl mx-auto text-sm md:text-base">
            Choose the process that matches your project. We've made ordering simple, transparent, and fast.
          </p>
        </motion.div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {CARDS.map((card, i) => (
            <HowItWorksCard key={card.num} card={card} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}