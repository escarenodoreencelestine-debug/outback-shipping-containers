import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Search, ArrowRight, Phone, MessageCircle, Check, HelpCircle, X,
  Truck, MapPin, CreditCard, Receipt, Package, Ruler, Layers,
  Home, Waves, Wrench, Landmark, ShieldCheck, RotateCcw, HardHat,
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const FAQS = [
  {
    cat: 'Delivery', icon: Truck, q: 'How long does delivery take?',
    a: {
      text: 'Delivery typically takes 5-10 business days from order confirmation.',
      bullets: ['Handling Time: 1-3 Business Days', 'Transit Time: 4-7 Business Days', 'Estimated Delivery: 5-10 Business Days'],
      note: 'We serve all 50 states with our nationwide logistics network.',
    },
  },
  {
    cat: 'Delivery', icon: MapPin, q: 'Do you deliver to all 50 states?',
    a: {
      text: 'Yes! Outback Shipping Containers delivers to all 50 United States. We also offer international shipping worldwide — contact us for a custom quote.',
    },
  },
  {
    cat: 'Delivery', icon: Truck, q: 'What are your delivery options and costs?',
    a: {
      text: 'We offer two domestic delivery methods, intelligently assigned based on your ZIP code:',
      bullets: [
        'Tilt Bed Truck Delivery — $350 flat rate (container placed directly on ground, no crane needed)',
        'Flatbed Truck Delivery — $450 flat rate (crane or forklift required at site)',
        'International Shipping — quote provided upon request',
      ],
      note: 'Enter your ZIP code on any product page or at checkout to see your auto-assigned delivery method and estimated delivery date.',
    },
  },
  {
    cat: 'Payments', icon: CreditCard, q: 'What payment methods do you accept?',
    a: {
      text: 'We accept multiple payment methods for your convenience:',
      bullets: [
        'Bank Wire Transfer / ACH (recommended for high-value orders)',
        'Credit / Debit Card via Stripe (Visa, Mastercard, Amex, Discover)',
      ],
      note: 'After placing your order, you\u2019ll receive secure payment instructions by email.',
    },
  },
  {
    cat: 'Payments', icon: Receipt, q: 'Are taxes included in the price?',
    a: {
      text: 'All applicable taxes are calculated transparently and displayed during checkout.',
      highlight: 'Taxes are paid by Outback Shipping Containers \u2014 they do not increase your total.',
    },
  },
  {
    cat: 'Shipping Containers', icon: Package, q: 'What condition are your used containers in?',
    a: {
      text: 'All our used containers are thoroughly inspected and graded before sale.',
      bullets: ['Wind & watertight (WWT) guaranteed', 'Functioning doors and intact floors', 'No holes or structural damage', 'Detailed photos and condition reports provided'],
    },
  },
  {
    cat: 'Shipping Containers', icon: Ruler, q: 'What sizes do you carry?',
    a: {
      text: 'We carry containers in multiple sizes and configurations:',
      bullets: ['Sizes: 10ft, 20ft, 40ft, 45ft, and 53ft', 'Types: Standard, High Cube, Open Side, Double Door, Open Top, Reefer, Flat Rack'],
    },
  },
  {
    cat: 'Shipping Containers', icon: Layers, q: 'What is the difference between Standard and High Cube?',
    a: {
      text: 'Standard containers are 8\u20196\u201d tall, while High Cube containers are 9\u20196\u201d tall \u2014 providing an extra foot of headroom.',
      note: 'High Cube containers are ideal for conversions and tall cargo.',
    },
  },
  {
    cat: 'Container Homes', icon: Home, q: 'Can containers be converted into homes?',
    a: {
      text: 'Absolutely! We specialize in container home conversions, from compact cabins to full-sized luxury homes.',
      bullets: ['Fully insulated and climate-controlled', 'Electrical, plumbing, and HVAC installed', 'Custom floor plans and premium finishes', 'Permit-ready documentation available'],
      note: 'Contact us for a custom quote and architectural plans.',
    },
  },
  {
    cat: 'Container Pools', icon: Waves, q: 'Do you offer shipping container pools?',
    a: {
      text: 'Yes! Our container pools are a stunning, cost-effective alternative to traditional pools.',
      bullets: ['Available in 20ft and 40ft lengths', 'Fully lined and waterproofed', 'Optional glass viewing windows', 'Filtration and heating systems included'],
    },
  },
  {
    cat: 'Custom Orders', icon: Wrench, q: 'Can I customize my container?',
    a: {
      text: 'We offer a full range of modifications and custom fabrication:',
      bullets: ['Painting and branding', 'Roll-up doors, windows, and skylights', 'Insulation and interior finishing', 'Electrical, plumbing, and HVAC', 'Complete office or home conversions'],
      note: 'Contact us for a custom quote tailored to your project.',
    },
  },
  {
    cat: 'Financing', icon: Landmark, q: 'Do you offer financing?',
    a: {
      text: 'Yes! We offer flexible financing options exclusively for Container Homes through our lending partners.',
      bullets: ['Available for Container Homes only', 'Terms from 12 to 84 months', 'Competitive rates', 'No impact on your credit score to check your rate'],
      highlight: 'Financing is not available for standard shipping containers, offices, pools, or other products.',
    },
  },
  {
    cat: 'Warranty', icon: ShieldCheck, q: 'Do containers come with a warranty?',
    a: {
      text: 'New containers include a manufacturer warranty. Used containers are sold with our quality guarantee.',
      highlight: 'If your container doesn\u2019t match the described condition, we make it right.',
    },
  },
  {
    cat: 'Returns', icon: RotateCcw, q: 'What is your return policy?',
    a: {
      text: 'We stand behind every container we sell. If your container doesn\u2019t match the described condition:',
      bullets: ['Contact us within 48 hours of delivery', 'Full resolution including replacement or refund'],
    },
  },
  {
    cat: 'Site Preparation', icon: HardHat, q: 'How do I prepare my site for delivery?',
    a: {
      text: 'Proper site preparation ensures smooth delivery. Your site needs:',
      bullets: ['Level ground surface for container placement', 'Minimum 12ft wide access for truck entry', 'Minimum 75ft straight approach for the trailer', 'No overhead power lines in the delivery path', 'Ground that supports heavy equipment weight'],
      note: 'Our team will walk you through specific requirements for your delivery.',
    },
  },
];

const CATEGORIES = ['All', 'Delivery', 'Payments', 'Shipping Containers', 'Container Homes', 'Container Pools', 'Custom Orders', 'Financing', 'Warranty', 'Returns', 'Site Preparation'];

function AnswerContent({ a }) {
  return (
    <div className="space-y-3">
      {a.text && <p className="text-white/70 text-sm leading-relaxed">{a.text}</p>}
      {a.bullets && (
        <ul className="space-y-2">
          {a.bullets.map((b, j) => (
            <li key={j} className="flex items-start gap-2.5 text-white/70 text-sm leading-relaxed">
              <Check className="w-4 h-4 text-[#FFD500] shrink-0 mt-0.5" strokeWidth={2.5} />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}
      {a.highlight && (
        <div className="bg-[#FFD500]/10 border-l-2 border-[#FFD500] px-4 py-2.5 text-sm text-white font-medium">
          {a.highlight}
        </div>
      )}
      {a.note && (
        <p className="text-xs text-white/40 italic flex items-start gap-2">
          <ArrowRight className="w-3 h-3 mt-0.5 shrink-0 text-outback-red" /> {a.note}
        </p>
      )}
    </div>
  );
}

export default function FAQSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      return FAQS.filter(faq => {
        const searchText = [
          faq.q,
          faq.a.text,
          faq.a.bullets?.join(' '),
          faq.a.highlight,
          faq.a.note,
        ].filter(Boolean).join(' ').toLowerCase();
        return searchText.includes(q);
      });
    }
    return FAQS.filter(faq => activeCategory === 'All' || faq.cat === activeCategory);
  }, [searchQuery, activeCategory]);

  return (
    <section className="relative py-16 md:py-24 bg-outback-charcoal overflow-hidden">
      {/* Decorative grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-outback-red" />

      <div className="relative max-w-4xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="text-center mb-10 md:mb-12"
        >
          <span className="inline-flex items-center gap-2 font-mono text-xs text-[#FFD500] font-semibold tracking-widest uppercase">
            <HelpCircle className="w-4 h-4" /> Support Center
          </span>
          <h2 className="font-heading font-black text-3xl md:text-5xl lg:text-6xl uppercase text-white mt-4 leading-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-white/50 text-sm md:text-base mt-4 max-w-2xl mx-auto px-2">
            Find answers to common questions about delivery, financing, container specs, and more.
          </p>
        </motion.div>

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
          className="relative max-w-2xl mx-auto mb-8"
        >
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions..."
            className="w-full h-12 pl-12 pr-10 bg-white/5 border-2 border-white/15 focus:border-outback-red text-white text-sm outline-none transition-colors rounded-none placeholder:text-white/30"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </motion.div>

        {/* Category tabs */}
        {!searchQuery && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
            transition={{ duration: 0.5, delay: 0.25, ease: 'easeOut' }}
            className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 -mx-4 px-4"
            style={{ scrollbarWidth: 'none' }}
          >
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-4 py-2 text-xs font-heading font-bold uppercase tracking-wider rounded-none whitespace-nowrap transition-all press ${
                  activeCategory === cat
                    ? 'bg-outback-red text-white border-2 border-outback-red'
                    : 'bg-white/5 text-white/50 border-2 border-white/10 hover:border-white/25 hover:text-white/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </motion.div>
        )}

        {/* FAQ accordion list */}
        {filtered.length > 0 ? (
          <Accordion type="single" collapsible className="space-y-3">
            {filtered.map((faq, i) => (
              <motion.div
                key={faq.q}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: '-5% 0px -5% 0px' }}
                transition={{ duration: 0.5, delay: Math.min(i * 0.06, 0.36), ease: 'easeOut' }}
              >
                <AccordionItem
                  value={`faq-${i}`}
                  className="group border-b-0 bg-white/5 backdrop-blur-sm border border-white/10 hover:border-outback-red/30 data-[state=open]:border-outback-red/40 data-[state=open]:bg-white/8 transition-all shine overflow-hidden"
                >
                  <AccordionTrigger className="hover:no-underline px-5 sm:px-6 py-4 sm:py-5">
                    <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 bg-white/8 group-data-[state=open]:bg-outback-red flex items-center justify-center shrink-0 transition-colors">
                        <faq.icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFD500] group-data-[state=open]:text-white transition-colors" strokeWidth={1.5} />
                      </div>
                      <span className="font-heading font-bold text-sm sm:text-base text-white/90 text-left leading-tight">{faq.q}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-5 sm:px-6">
                    <div className="pl-12 sm:pl-14 pb-5 space-y-3">
                      <AnswerContent a={faq.a} />
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        ) : (
          <div className="text-center py-12 bg-white/5 border border-white/10">
            <HelpCircle className="w-10 h-10 text-white/20 mx-auto mb-3" />
            <p className="text-white/60 text-sm">
              No matching questions found. Please <Link to="/contact" className="text-[#FFD500] font-medium hover:underline">contact our team</Link> and we{"\u2019"}ll be happy to help.
            </p>
          </div>
        )}

        {/* View all FAQs link */}
        <div className="text-center mt-8">
          <Link to="/faq" className="inline-flex items-center gap-2 text-sm font-heading font-bold uppercase text-[#FFD500] hover:text-white transition-colors">
            View All FAQs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Support CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mt-10 md:mt-14 relative bg-gradient-to-br from-outback-red/20 via-white/5 to-transparent border border-white/10 p-6 md:p-8 text-center overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-outback-red" />
          <h3 className="font-heading font-black text-xl md:text-2xl uppercase text-white">Still Have Questions?</h3>
          <p className="text-white/60 text-sm mt-2 max-w-xl mx-auto px-2">
            Our container specialists are available to help you choose the perfect unit.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
            <Link
              to="/contact"
              className="shine press inline-flex items-center justify-center gap-2 h-11 px-6 bg-outback-red hover:bg-red-700 text-white font-heading font-bold text-xs uppercase tracking-wider rounded-none transition-colors w-full sm:w-auto"
            >
              Request a Quote <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="tel:+18001234567"
              className="press inline-flex items-center justify-center gap-2 h-11 px-6 border-2 border-white/20 hover:border-[#FFD500] text-white font-heading font-bold text-xs uppercase tracking-wider rounded-none transition-colors w-full sm:w-auto"
            >
              <Phone className="w-4 h-4" /> Contact Sales
            </a>
            <Link
              to="/help"
              className="press inline-flex items-center justify-center gap-2 h-11 px-6 border-2 border-[#FFD500]/40 hover:border-[#FFD500] hover:bg-[#FFD500]/10 text-[#FFD500] font-heading font-bold text-xs uppercase tracking-wider rounded-none transition-colors w-full sm:w-auto"
            >
              <MessageCircle className="w-4 h-4" /> Live Chat
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}