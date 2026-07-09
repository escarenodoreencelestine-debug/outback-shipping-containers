import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, CheckCircle, MapPin, Award, Truck, Wrench, ShieldCheck, Headphones } from 'lucide-react';
import { REVIEWS, PLATFORM_TABS, FEATURES } from './testimonialsData';

const ICON_MAP = { Award, Truck, Wrench, ShieldCheck, Headphones };
const photoUrl = (g, n) => `https://randomuser.me/api/portraits/${g === 'm' ? 'men' : 'women'}/${n}.jpg`;

const AVATAR_COLORS = ['#C1121F', '#151515', '#1e40af', '#0f766e', '#6d28d9', '#c2410c', '#0e7490', '#9f1239'];
const colorFromName = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};
const getInitials = (name) => name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

function SharpStar({ filled, className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? '#FFD500' : 'none'} stroke="#FFD500" strokeWidth="1.2" strokeLinejoin="miter">
      <path d="M12 2L14.5 8.5L21 9.5L16 14.5L17.5 21L12 17.5L6.5 21L8 14.5L3 9.5L9.5 8.5Z" />
    </svg>
  );
}

function PlatformLogo({ platform, className = 'w-5 h-5' }) {
  switch (platform) {
    case 'LinkedIn':
      return <div className={`${className} bg-[#0A66C2] flex items-center justify-center text-white font-bold text-[9px]`}>in</div>;
    case 'Google':
      return (
        <div className={`${className} bg-white border border-gray-200 flex items-center justify-center`}>
          <svg viewBox="0 0 24 24" className="w-3/5 h-3/5"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07z"/></svg>
        </div>
      );
    case 'Facebook':
      return <div className={`${className} bg-[#1877F2] flex items-center justify-center text-white font-bold text-xs`}>f</div>;
    case 'Pinterest':
      return <div className={`${className} bg-[#E60023] flex items-center justify-center text-white font-bold text-xs`}>P</div>;
    case 'Instagram':
      return (
        <div className={`${className} flex items-center justify-center`} style={{ background: 'linear-gradient(45deg, #405DE6, #833AB4, #C13584, #E1306C, #FCAF45)' }}>
          <svg viewBox="0 0 24 24" className="w-3/5 h-3/5" fill="white"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 100 12.32 6.16 6.16 0 000-12.32zM12 16a4 4 0 110-8 4 4 0 010 8zm6.41-11.85a1.44 1.44 0 100 2.88 1.44 1.44 0 000-2.88z"/></svg>
        </div>
      );
    case 'Twitter':
      return (
        <div className={`${className} bg-black flex items-center justify-center`}>
          <svg viewBox="0 0 24 24" className="w-3/5 h-3/5" fill="white"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
        </div>
      );
    default:
      return <div className={`${className} bg-gray-400`} />;
  }
}

function ReviewCard({ review, index }) {
  const [imgError, setImgError] = useState(false);
  return (
    <motion.div
      key={`${review.n}-${index}`}
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: 'easeOut' }}
      className="group bg-white border-2 border-outback-charcoal/10 hover:border-outback-red/30 hover-lift shine overflow-hidden h-full flex flex-col"
    >
      {/* Animated top accent bar */}
      <div className="h-1 bg-outback-red w-0 group-hover:w-full transition-all duration-500" />

      <div className="p-6 flex flex-col flex-1">
        {/* Header: photo + name + platform */}
        <div className="flex items-start gap-3 mb-4">
          <div className="relative flex-shrink-0">
            {imgError ? (
              <div
                className="w-12 h-12 border-2 border-outback-charcoal/10 flex items-center justify-center font-heading font-black text-sm text-white"
                style={{ backgroundColor: colorFromName(review.n) }}
              >
                {getInitials(review.n)}
              </div>
            ) : (
              <img
                src={photoUrl(review.g, review.p)}
                alt={review.n}
                onError={() => setImgError(true)}
                className="w-12 h-12 object-cover border-2 border-outback-charcoal/10 group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            )}
            <div className="absolute -bottom-1 -right-1">
              <PlatformLogo platform={review.pl} className="w-5 h-5 border-2 border-white" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-heading font-bold text-sm text-outback-charcoal truncate">{review.n}</div>
            <div className="text-xs text-muted-foreground">{review.r}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" /> {review.l}
            </div>
          </div>
        </div>

        {/* Stars + time */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex gap-0.5">
            {[...Array(5)].map((_, j) => (
              <SharpStar key={j} filled={j < review.s} className="w-3.5 h-3.5" />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">{review.t}</span>
        </div>

        {/* Verified badge */}
        <div className="flex items-center gap-1.5 mb-3">
          <CheckCircle className="w-3.5 h-3.5 text-green-600" strokeWidth={2} />
          <span className="text-[10px] font-bold text-green-700 uppercase tracking-wide">Verified Customer</span>
        </div>

        {/* Review text */}
        <p className="text-sm text-outback-charcoal/80 leading-relaxed flex-1">"{review.tx}"</p>
      </div>
    </motion.div>
  );
}

export default function TestimonialsSection() {
  const reduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState('All Reviews');
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const filtered = activeTab === 'All Reviews' ? REVIEWS : REVIEWS.filter(r => r.pl === activeTab);
  const visible = filtered.length > 0 ? filtered : REVIEWS;
  const cardsToShow = 3;
  const reviewsToShow = visible.slice(current, current + cardsToShow)
    .concat(visible.slice(0, Math.max(0, current + cardsToShow - visible.length)))
    .slice(0, cardsToShow);

  const next = () => setCurrent(prev => (prev + 1) % visible.length);
  const prev = () => setCurrent(prev => (prev - 1 + visible.length) % visible.length);

  // Auto-slide right to left
  useEffect(() => {
    if (isPaused || reduceMotion) return;
    const interval = setInterval(() => {
      setCurrent(prev => (prev + 1) % visible.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, reduceMotion, visible.length]);

  // Reset current when tab changes
  useEffect(() => {
    setCurrent(0);
  }, [activeTab]);

  return (
    <section className="py-16 md:py-24 bg-[#FFFFFF]">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center mb-10"
        >
          <span className="text-xs text-muted-foreground font-medium tracking-widest uppercase">Customer Testimonials</span>
          <h2 className="font-heading font-black text-3xl md:text-4xl lg:text-5xl text-outback-charcoal mt-3 leading-tight">
            Trusted by Container Buyers Nationwide
          </h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-sm md:text-base px-2">
            Real reviews from real customers. See why homeowners, business owners, and developers across the USA trust Outback Shipping Containers.
          </p>

          {/* Rating */}
          <motion.div
            initial={{ opacity: 0, y: reduceMotion ? 0 : 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
            className="flex items-center justify-center gap-2 mt-5 flex-wrap"
          >
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0, rotate: -45 }}
                  whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                  viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
                  transition={{ delay: 0.3 + i * 0.08, duration: 0.4, ease: 'easeOut' }}
                >
                  <SharpStar filled={true} className="w-5 h-5" />
                </motion.div>
              ))}
            </div>
            <span className="font-heading font-bold text-lg text-outback-charcoal">
              4.7 <span className="font-medium text-muted-foreground text-sm">OUT OF 5.0</span>
            </span>
          </motion.div>
          <p className="text-sm text-muted-foreground mt-1">44 Verified Customer Reviews</p>
        </motion.div>

        {/* Platform filter buttons */}
        <div className="flex items-center justify-center gap-2 mb-10 flex-wrap px-2">
          {PLATFORM_TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`press inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-none transition-colors ${
                activeTab === tab
                  ? 'bg-outback-charcoal text-white border-2 border-outback-red'
                  : 'bg-white text-muted-foreground hover:bg-outback-concrete border-2 border-outback-charcoal/10 hover:border-outback-red/30'
              }`}
            >
              {tab !== 'All Reviews' && <PlatformLogo platform={tab} className="w-4 h-4" />}
              {tab}
            </button>
          ))}
        </div>

        {/* Carousel */}
        <div
          className="relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <AnimatePresence mode="wait">
              {reviewsToShow.map((review, i) => (
                <ReviewCard key={`${current}-${i}-${review.n}`} review={review} index={i} />
              ))}
            </AnimatePresence>
          </div>

          {/* Navigation arrows */}
          <button
            onClick={prev}
            className="press absolute -left-2 md:-left-5 top-1/2 -translate-y-1/2 w-10 h-10 bg-white border-2 border-outback-charcoal/10 hover:border-outback-red/40 hover:bg-outback-concrete flex items-center justify-center transition-colors z-10"
          >
            <ChevronLeft className="w-5 h-5 text-outback-charcoal" />
          </button>
          <button
            onClick={next}
            className="press absolute -right-2 md:-right-5 top-1/2 -translate-y-1/2 w-10 h-10 bg-white border-2 border-outback-charcoal/10 hover:border-outback-red/40 hover:bg-outback-concrete flex items-center justify-center transition-colors z-10"
          >
            <ChevronRight className="w-5 h-5 text-outback-charcoal" />
          </button>
        </div>

        {/* Pagination lines — one per review section */}
        <div className="flex items-center justify-center gap-1.5 mt-8 md:mt-10 flex-wrap">
          {Array.from({ length: Math.ceil(visible.length / cardsToShow) }).map((_, i) => {
            const isActive = Math.floor(current / cardsToShow) === i;
            return (
              <button
                key={i}
                onClick={() => setCurrent(i * cardsToShow)}
                className={`h-1 transition-all duration-300 ${
                  isActive
                    ? 'w-8 bg-outback-red'
                    : 'w-4 bg-outback-charcoal/20 hover:bg-outback-charcoal/40'
                }`}
                aria-label={`Go to review section ${i + 1}`}
              />
            );
          })}
        </div>

        {/* Feature cards — redesigned premium section */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-14 md:mt-20">
          {FEATURES.map((f, i) => {
            const Icon = ICON_MAP[f.icon];
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: 'easeOut' }}
                className="group relative bg-white border-2 border-outback-charcoal/10 hover:border-outback-red/30 hover-lift shine overflow-hidden p-6 text-center"
              >
                {/* Gradient accent bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-outback-red via-[#FFD500] to-[#FFD500] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <motion.div
                  initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: false, margin: '-10% 0px -10% 0px' }}
                  transition={{ duration: 0.4, delay: i * 0.1 + 0.2, ease: 'easeOut' }}
                  className="w-12 h-12 mx-auto mb-3 bg-outback-charcoal group-hover:bg-outback-red flex items-center justify-center icon-hover transition-colors"
                >
                  <Icon className="w-5 h-5 text-white relative z-10" strokeWidth={1.5} />
                </motion.div>
                <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-1.5">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}