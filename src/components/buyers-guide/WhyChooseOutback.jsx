import React from 'react';
import RevealSection from '@/components/RevealSection';
import { Link } from 'react-router-dom';
import { Shield, Truck, Award, Headphones, BadgeCheck, DollarSign, Package, Clock, ArrowRight } from 'lucide-react';

const REASONS = [
  {
    icon: Shield,
    title: 'Wind & Watertight Guarantee',
    desc: 'Every container is inspected and certified WWT before delivery. If it doesn\'t match the described condition, we make it right within 48 hours.',
  },
  {
    icon: Truck,
    title: 'Nationwide Delivery',
    desc: 'We deliver to all 50 states with tilt-bed, crane, and specialized transport. Site placement is always included — no surprise fees.',
  },
  {
    icon: DollarSign,
    title: 'Transparent Pricing',
    desc: 'No hidden costs. You see the container price, delivery cost, and total upfront. Volume discounts available for multi-container orders.',
  },
  {
    icon: Award,
    title: '5+ Years of Expertise',
    desc: 'Founded in 2020, we\'ve delivered 5,000+ containers nationwide. Our specialists guide you from selection through site placement.',
  },
  {
    icon: Headphones,
    title: 'Expert Support',
    desc: 'Real container experts — not call centers. We answer sizing, permit, site-prep, and modification questions in plain English.',
  },
  {
    icon: BadgeCheck,
    title: 'Licensed & BBB Accredited',
    desc: 'Fully licensed, insured for transport and liability, BBB A+ rated, and American-owned. Your purchase is protected end-to-end.',
  },
];

export default function WhyChooseOutback() {
  return (
    <section id="why-us" className="bg-outback-charcoal border-b-2 border-white/5">
      <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
        <RevealSection className="text-center mb-12 max-w-2xl mx-auto">
          <span className="font-mono text-xs text-[#FFD500] font-semibold tracking-widest uppercase">Why Outback</span>
          <h2 className="font-heading font-black text-2xl md:text-4xl uppercase text-white mt-3">Why Choose Outback Shipping Containers</h2>
          <p className="text-white/60 mt-4 text-sm md:text-base">
            We\'re more than a container dealer — we\'re your partner from first question to final placement. Here\'s what sets us apart.
          </p>
        </RevealSection>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {REASONS.map((r, i) => (
            <RevealSection key={r.title} delay={Math.min(i * 0.08, 0.4)}>
              <div className="bg-white/5 border border-white/10 p-6 h-full hover:border-outback-red/40 transition-colors">
                <div className="w-11 h-11 bg-outback-red/20 border border-outback-red/30 flex items-center justify-center mb-4">
                  <r.icon className="w-5 h-5 text-[#FFD500]" strokeWidth={1.5} />
                </div>
                <h3 className="font-heading font-bold text-sm uppercase text-white mb-2">{r.title}</h3>
                <p className="text-xs text-white/60 leading-relaxed">{r.desc}</p>
              </div>
            </RevealSection>
          ))}
        </div>

        {/* Quick stats strip */}
        <RevealSection delay={0.2}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10">
            {[
              { icon: Package, value: '5,000+', label: 'Containers Delivered' },
              { icon: Truck, value: '50', label: 'States Served' },
              { icon: Award, value: '98%', label: 'Satisfaction Rate' },
              { icon: Clock, value: '24hr', label: 'Response Time' },
            ].map(stat => (
              <div key={stat.label} className="bg-outback-charcoal p-5 text-center">
                <stat.icon className="w-5 h-5 text-[#FFD500] mx-auto mb-2" strokeWidth={1.5} />
                <div className="font-heading font-black text-xl text-white">{stat.value}</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/40">{stat.label}</div>
              </div>
            ))}
          </div>
        </RevealSection>

        <RevealSection delay={0.3} className="text-center mt-10">
          <Link
            to="/about"
            className="inline-flex items-center gap-2 h-11 px-6 border-2 border-white/20 hover:border-[#FFD500] text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors"
          >
            Learn More About Us <ArrowRight className="w-4 h-4" />
          </Link>
        </RevealSection>
      </div>
    </section>
  );
}