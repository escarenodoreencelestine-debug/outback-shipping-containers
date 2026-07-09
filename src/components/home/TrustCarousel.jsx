import React from 'react';
import {
  ShieldCheck, Truck, BadgeDollarSign, Headset, Award,
  Lock, ClipboardCheck, Zap, Wrench,
} from 'lucide-react';

const TRUST_SIGNALS = [
  { icon: ShieldCheck, title: 'Wind & Watertight', desc: 'Guaranteed on every unit' },
  { icon: Truck, title: 'Nationwide Delivery', desc: 'All 50 states served' },
  { icon: BadgeDollarSign, title: 'Flexible Financing', desc: 'Plans from 12–84 months' },
  { icon: Headset, title: 'Expert Support', desc: 'Specialists 7 days a week' },
  { icon: Award, title: 'ISO Certified Containers', desc: 'Industry-grade quality' },
  { icon: Lock, title: 'Secure Checkout', desc: 'SSL encrypted payments' },
  { icon: ClipboardCheck, title: 'Quality Inspected Units', desc: 'Every container checked' },
  { icon: Zap, title: 'Fast Quote Response', desc: 'Within 24 hours' },
  { icon: Wrench, title: 'Custom Container Solutions', desc: 'Built to your spec' },
];

function SignalItem({ icon: Icon, title, desc }) {
  return (
    <div className="group/item flex items-stretch mx-3 md:mx-4 shrink-0">
      <div className="flex items-center gap-3 md:gap-4 bg-white/[0.03] border border-white/10 group-hover/item:border-[#FFD500]/40 group-hover/item:bg-white/[0.06] px-5 md:px-6 py-3.5 md:py-4 rounded-none transition-all duration-300">
        {/* Icon — red sharp container with yellow inner border */}
        <div className="relative w-11 h-11 md:w-12 md:h-12 bg-outback-red rounded-none flex items-center justify-center shrink-0">
          <div className="absolute inset-0 border border-[#FFD500]/50 m-[3px]" />
          <Icon className="w-5 h-5 md:w-[22px] md:h-[22px] text-white relative z-10" strokeWidth={1.5} />
        </div>
        {/* Text */}
        <div className="flex flex-col justify-center">
          <span className="font-heading font-bold text-sm md:text-[15px] uppercase tracking-wide text-white leading-none whitespace-nowrap">
            {title}
          </span>
          <span className="text-[10px] md:text-[11px] text-[#FFD500] uppercase tracking-wider mt-1.5 whitespace-nowrap font-medium">
            {desc}
          </span>
        </div>
      </div>
      {/* Yellow separator dot */}
      <div className="flex items-center px-1 md:px-1.5 shrink-0">
        <span className="w-1.5 h-1.5 bg-[#FFD500]/50 rotate-45" />
      </div>
    </div>
  );
}

export default function TrustCarousel() {
  const items = [...TRUST_SIGNALS, ...TRUST_SIGNALS];
  return (
    <section className="group bg-outback-charcoal border-y-2 border-[#FFD500]/20 overflow-hidden relative">
      {/* Subtle top accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-outback-red to-transparent" />

      {/* Edge fades for premium feel */}
      <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-outback-charcoal to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-outback-charcoal to-transparent z-10 pointer-events-none" />

      {/* Scrolling track — seamless loop, pauses on hover */}
      <div
        className="flex w-max animate-ticker group-hover:[animation-play-state:paused] [animation-duration:50s] py-5 md:py-6"
      >
        {items.map((item, i) => (
          <SignalItem key={i} icon={item.icon} title={item.title} desc={item.desc} />
        ))}
      </div>

      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#FFD500]/40 to-transparent" />
    </section>
  );
}