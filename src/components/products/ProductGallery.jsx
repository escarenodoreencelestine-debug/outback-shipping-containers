import React, { useState } from 'react';
import { Package, X, ZoomIn, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BADGE_STYLES } from '@/utils/productBadges';

export default function ProductGallery({ product, badges }) {
  const images = product.images?.length ? product.images : [];
  const [selected, setSelected] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const go = (dir) => {
    if (!images.length) return;
    setSelected((prev) => (prev + dir + images.length) % images.length);
  };

  const touchStart = (e) => { e.currentTarget.dataset.x = e.touches[0].clientX; };
  const touchEnd = (e) => {
    const start = Number(e.currentTarget.dataset.x || 0);
    const diff = e.changedTouches[0].clientX - start;
    if (Math.abs(diff) > 40) go(diff < 0 ? 1 : -1);
  };

  return (
    <div className="bg-white border-2 border-outback-charcoal/10 overflow-hidden">
      <div
        className="aspect-[4/3] relative overflow-hidden bg-outback-concrete group"
        onTouchStart={touchStart}
        onTouchEnd={touchEnd}
      >
        {images[selected] ? (
          <>
            <motion.div
              key={selected}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="w-full h-full"
            >
              <img
                src={images[selected]}
                alt={`${product.name} — image ${selected + 1}`}
                className="w-full h-full object-cover transition-transform duration-300 md:group-hover:scale-110"
              />
            </motion.div>
            <button
              onClick={() => setZoomOpen(true)}
              className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm flex items-center justify-center hover:bg-outback-red hover:text-white transition-colors press"
              aria-label="Zoom image"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-16 h-16 text-muted-foreground/20" />
          </div>
        )}

        {badges?.length > 0 && (
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start max-w-[65%]">
            {badges.slice(0, 5).map((b, i) => (
              <span key={i} className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-none ${BADGE_STYLES[b.style]}`}>{b.label}</span>
            ))}
          </div>
        )}

        {images.length > 1 && (
          <>
            <button onClick={() => go(-1)} className="md:hidden absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 flex items-center justify-center press" aria-label="Previous image">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => go(1)} className="md:hidden absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 flex items-center justify-center press" aria-label="Next image">
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 p-3 overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setSelected(i)}
              className={`w-20 h-16 overflow-hidden border-2 shrink-0 transition-colors ${i === selected ? 'border-outback-red' : 'border-transparent hover:border-outback-charcoal/20'}`}
            >
              <img src={img} alt={`${product.name} thumbnail ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {zoomOpen && images[selected] && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4"
            onClick={() => setZoomOpen(false)}
          >
            <button className="absolute top-4 right-4 w-10 h-10 bg-white/10 text-white flex items-center justify-center hover:bg-white/20">
              <X className="w-5 h-5" />
            </button>
            <img src={images[selected]} alt={`${product.name} — full view`} className="max-w-full max-h-full object-contain" onClick={(e) => e.stopPropagation()} />
            {images.length > 1 && (
              <>
                <button onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 text-white flex items-center justify-center hover:bg-white/20" aria-label="Previous image">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 text-white flex items-center justify-center hover:bg-white/20" aria-label="Next image">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}