import React, { useState, useEffect, useCallback } from 'react';
import { Camera, X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Professional, industrial-branded display of customer-uploaded review photos.
// Renders a framed thumbnail grid that opens a full-screen lightbox viewer.
export default function ReviewPhotos({ photos = [], customerName = 'Customer' }) {
  const [active, setActive] = useState(null); // index or null

  const close = useCallback(() => setActive(null), []);
  const prev = useCallback(() => setActive(i => (i === null ? i : (i - 1 + photos.length) % photos.length)), [photos.length]);
  const next = useCallback(() => setActive(i => (i === null ? i : (i + 1) % photos.length)), [photos.length]);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [active, close, prev, next]);

  if (!photos || photos.length === 0) return null;

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2 mb-2.5">
        <Camera className="w-3.5 h-3.5 text-outback-red" />
        <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-outback-charcoal">
          {customerName}'s Photos
        </span>
        <span className="text-[10px] font-bold bg-outback-charcoal text-white px-1.5 py-0.5">{photos.length}</span>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {photos.map((photo, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            className="group relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 overflow-hidden border-2 border-outback-charcoal/15 hover:border-outback-red press"
            aria-label={`Open photo ${i + 1} of ${photos.length}`}
          >
            <img
              src={photo}
              alt={`${customerName} photo ${i + 1}`}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            {/* Brand accent bar */}
            <span className="absolute top-0 left-0 right-0 h-[3px] bg-outback-red opacity-0 group-hover:opacity-100 transition-opacity" />
            {/* Zoom overlay */}
            <span className="absolute inset-0 bg-outback-charcoal/0 group-hover:bg-outback-charcoal/30 transition-colors flex items-center justify-center">
              <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity scale-90 group-hover:scale-100 duration-300" />
            </span>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {active !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] bg-outback-charcoal/95 flex items-center justify-center p-4 sm:p-8"
            onClick={close}
          >
            {/* Top bar */}
            <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-5 py-4 text-white" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 bg-outback-red flex items-center justify-center">
                  <Camera className="w-3.5 h-3.5 text-white" />
                </span>
                <span className="font-heading font-bold uppercase text-xs tracking-wider">{customerName}'s Photo</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-white/70">{active + 1} / {photos.length}</span>
                <button onClick={close} className="w-9 h-9 flex items-center justify-center bg-white/10 hover:bg-outback-red transition-colors press" aria-label="Close">
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            {/* Prev */}
            {photos.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); prev(); }}
                className="absolute left-3 sm:left-6 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-white/10 hover:bg-outback-red text-white transition-colors press z-10"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            )}

            {/* Image */}
            <motion.img
              key={active}
              src={photos[active]}
              alt={`${customerName} photo ${active + 1}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="max-w-full max-h-[80vh] object-contain border-2 border-white/10 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />

            {/* Next */}
            {photos.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); next(); }}
                className="absolute right-3 sm:right-6 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-white/10 hover:bg-outback-red text-white transition-colors press z-10"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            )}

            {/* Bottom accent */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-outback-red" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}