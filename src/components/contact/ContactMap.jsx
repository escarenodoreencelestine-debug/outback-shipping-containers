import React from 'react';
import { MapPin, Navigation } from 'lucide-react';

const MAP_QUERY = 'Capital Heights Blvd, Houston, TX 77983';
const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=14&output=embed`;
const DIRECTIONS_URL = 'https://www.google.com/maps/dir/?api=1&destination=Capital+Heights+Blvd+Houston+TX+77983';

export default function ContactMap() {
  return (
    <div className="relative w-full">
      <div className="relative w-full h-[350px] md:h-[450px] bg-outback-concrete border-2 border-outback-charcoal/10 overflow-hidden">
        <iframe
          src={MAP_EMBED_URL}
          className="w-full h-full border-0 grayscale-[0.15]"
          title="Outback Shipping Containers — Houston, TX Location"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />

        {/* Branded marker overlay */}
        <div className="absolute top-4 left-4 right-4 md:right-auto md:max-w-[260px] bg-outback-charcoal/95 backdrop-blur-sm px-4 py-3 border-l-4 border-[#FFD500] pointer-events-none">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-outback-red flex items-center justify-center shrink-0">
              <span className="text-white font-heading font-black text-xs tracking-tighter">OC</span>
            </div>
            <div className="min-w-0">
              <div className="font-heading font-black text-xs uppercase text-white leading-tight tracking-wide">Outback Shipping Containers</div>
              <div className="flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-[#FFD500]" />
                <span className="font-mono text-[10px] text-white/60 uppercase tracking-wider">Houston HQ</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Address + directions panel */}
      <div className="absolute bottom-4 left-4 right-4 md:right-auto md:max-w-xs bg-white border-2 border-outback-charcoal p-4 shadow-lg">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-outback-red/10 border border-outback-red/20 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 text-outback-red" />
          </div>
          <div className="min-w-0">
            <div className="font-heading font-bold text-sm uppercase text-outback-charcoal">Our Headquarters</div>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Capital Heights Blvd<br />Houston, TX 77983</p>
            <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 mt-3 text-xs font-heading font-bold uppercase tracking-wider text-outback-red hover:gap-2.5 transition-all">
              <Navigation className="w-3.5 h-3.5" /> Get Directions
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}