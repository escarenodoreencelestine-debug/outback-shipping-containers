import React from 'react';
import { Star } from 'lucide-react';

/**
 * Renders 5 stars with accurate partial fill support.
 * A 4.5 rating shows four full stars + one half-filled star.
 * A 3.0 rating shows three full stars + two empty stars.
 *
 * Props:
 *  - rating: number 0–5 (fractional values supported)
 *  - size:   Tailwind size class for each star (e.g. 'w-3.5 h-3.5')
 */
export default function StarDisplay({ rating = 0, size = 'w-3.5 h-3.5' }) {
  return (
    <div className="flex items-center">
      {[1, 2, 3, 4, 5].map(n => {
        const fill = Math.max(0, Math.min(1, rating - (n - 1)));
        return (
          <div key={n} className={`relative ${size}`}>
            {/* Empty background star */}
            <Star className={`absolute top-0 left-0 ${size} text-gray-200 fill-gray-200`} />
            {/* Gold foreground star, clipped to the fill fraction */}
            {fill > 0 && (
              <div className="absolute top-0 left-0 h-full overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className={`${size} text-[#FFD500] fill-[#FFD500] shrink-0`} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}