import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { PackageCheck, MapPinned, Award, Smile } from 'lucide-react';

const STATS = [
  {
    icon: PackageCheck, value: 5000, suffix: '+', label: 'Containers Delivered',
    bar: 'bg-outback-red', iconBg: 'bg-outback-red', border: 'border-outback-red/30 hover:border-outback-red/60',
  },
  {
    icon: MapPinned, value: 50, suffix: '', label: 'States Served',
    bar: 'bg-[#FFD500]', iconBg: 'bg-[#FFD500]', border: 'border-[#FFD500]/30 hover:border-[#FFD500]/60',
  },
  {
    icon: Award, value: 5, suffix: '+', label: 'Years of Experience',
    bar: 'bg-outback-red', iconBg: 'bg-outback-red', border: 'border-outback-red/30 hover:border-outback-red/60',
  },
  {
    icon: Smile, value: 98, suffix: '%', label: 'Customer Satisfaction',
    bar: 'bg-[#FFD500]', iconBg: 'bg-[#FFD500]', border: 'border-[#FFD500]/30 hover:border-[#FFD500]/60',
  },
];

function AnimatedNumber({ value, suffix }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * value));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, value]);

  return (
    <span ref={ref} className="block text-center font-heading font-black text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-white leading-none whitespace-nowrap">
      {count.toLocaleString()}{suffix}
    </span>
  );
}

export default function StatsSection({ bgImage }) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] });
  const bgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1.25, 1.1]);

  return (
    <section ref={sectionRef} className="relative py-20 md:py-28 overflow-hidden">
      {/* Background image with parallax zoom */}
      <motion.div
        style={{ scale: reduceMotion ? 1.15 : bgScale }}
        className="absolute inset-0"
      >
        <img
          src={bgImage}
          alt="Shipping container yard at dusk"
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </motion.div>

      {/* Dark overlays */}
      <div className="absolute inset-0 bg-outback-charcoal/88" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40" />

      {/* Red & yellow accent strips */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-[#FFD500]" />

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="text-center mb-10 md:mb-16"
        >
          <span className="font-mono text-xs text-[#FFD500] font-semibold tracking-widest uppercase">Our Achievements</span>
          <h2 className="font-heading font-black text-3xl md:text-5xl uppercase text-white mt-3">By The Numbers</h2>
        </motion.div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 auto-rows-fr">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
              transition={{ duration: 0.6, delay: i * 0.12, ease: 'easeOut' }}
              className={`group relative bg-white/5 backdrop-blur-sm border-2 ${stat.border} p-4 sm:p-6 md:p-8 text-center flex flex-col justify-center items-center h-full hover-lift shine`}
            >
              {/* Animated top accent bar */}
              <div className={`absolute top-0 left-0 h-1 ${stat.bar} w-0 group-hover:w-full transition-all duration-500`} />

              {/* Icon */}
              <motion.div
                initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
                transition={{ duration: 0.4, delay: i * 0.12 + 0.3, ease: 'easeOut' }}
                className={`w-12 h-12 sm:w-14 sm:h-14 mx-auto mb-3 sm:mb-4 ${stat.iconBg} flex items-center justify-center icon-hover shrink-0`}
              >
                <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white relative z-10" strokeWidth={1.5} />
              </motion.div>

              {/* Number */}
              <AnimatedNumber value={stat.value} suffix={stat.suffix} />
              <div className="font-heading font-bold text-[10px] sm:text-xs md:text-sm uppercase tracking-widest text-white/70 mt-2 sm:mt-3">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}