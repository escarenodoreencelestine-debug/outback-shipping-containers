import React from 'react';
import { Link } from 'react-router-dom';

const SIZES = {
  sm: { badge: 'w-9 h-9', badgeText: 'text-sm', line1: 'text-xs', line2: 'text-[8px]' },
  md: { badge: 'w-10 h-10 md:w-11 md:h-11', badgeText: 'text-base md:text-lg', line1: 'text-sm md:text-base', line2: 'text-[9px] md:text-[10px]' },
  lg: { badge: 'w-14 h-14', badgeText: 'text-xl md:text-2xl', line1: 'text-lg md:text-xl', line2: 'text-xs md:text-sm' },
};

export default function Logo({ variant = 'light', size = 'md', showText = true, to = '/' }) {
  const s = SIZES[size] || SIZES.md;
  const line1Color = variant === 'dark' ? 'text-white' : 'text-outback-charcoal';
  const line2Color = variant === 'dark' ? 'text-[#FFD500]' : 'text-outback-red';

  return (
    <Link to={to} className="flex items-center gap-2.5 md:gap-3 shrink-0">
      {/* OC Badge — sharp edges, yellow inner accent */}
      <div className={`${s.badge} bg-outback-red flex items-center justify-center relative shrink-0`}>
        <span className={`text-white font-heading font-black ${s.badgeText} tracking-tighter relative z-10`}>OC</span>
        <div className="absolute inset-1 border border-[#FFD500]/30" />
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FFD500]/50" />
      </div>
      {showText && (
        <div className="hidden sm:block">
          <div className={`font-heading font-black ${s.line1} ${line1Color} uppercase tracking-tight leading-none`}>Outback</div>
          <div className={`font-heading font-bold ${s.line2} ${line2Color} uppercase tracking-[0.18em] leading-none mt-1`}>Shipping Containers</div>
        </div>
      )}
    </Link>
  );
}