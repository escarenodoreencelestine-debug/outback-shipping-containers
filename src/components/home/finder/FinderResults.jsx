import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check, ArrowRight, RefreshCw, Lightbulb, Truck, DollarSign, ShoppingCart, Wrench, Ruler, Package,
} from 'lucide-react';
import { useCart } from '@/lib/cartStore';
import { CATEGORIES, QUESTION_SETS } from '@/components/home/finderData';
import { CATEGORY_TO_CONFIG } from '@/components/home/finderMatch';
import { getCardBadges, BADGE_STYLES } from '@/utils/productBadges';

export default function FinderResults({ results, answers, category, contact, onRestart }) {
  const { addItem } = useCart();
  const questions = QUESTION_SETS[category] || [];
  const catLabel = CATEGORIES.find(c => c.value === category)?.label || category;

  const buildQuoteUrl = () => {
    const params = new URLSearchParams();
    params.set('subject', 'Custom Container Quote Request');
    const lines = [
      'I completed the Container Finder consultation and would like a custom quote.',
      '',
      `Category: ${catLabel}`,
      '',
      'My Specifications:',
      ...questions.map(q => {
        const val = answers[q.key];
        if (!val || val === 'either') return null;
        if (Array.isArray(val)) {
          if (val.length === 0) return null;
          const labels = val.map(v => q.options.find(o => o.value === v)?.label || v);
          return `• ${q.question}: ${labels.join(', ')}`;
        }
        const label = q.options?.find(o => o.value === val)?.label || val;
        return `• ${q.question}: ${label}`;
      }).filter(Boolean),
    ];
    if (contact.name) lines.push('', `Name: ${contact.name}`);
    if (contact.email) lines.push(`Email: ${contact.email}`);
    if (contact.phone) lines.push(`Phone: ${contact.phone}`);
    params.set('message', lines.join('\n'));
    return `/contact?${params.toString()}`;
  };

  const customizationUrl = `/customization?category=${CATEGORY_TO_CONFIG[category] || 'container'}`;

  // === NO CLOSE MATCH → BUILD IT FOR YOU ===
  if (results.length === 0) {
    return (
      <div className="text-center py-4">
        <div className="w-14 h-14 mx-auto mb-4 bg-outback-red flex items-center justify-center">
          <Wrench className="w-7 h-7 text-white" strokeWidth={1.5} />
        </div>
        <h3 className="font-heading font-black text-xl md:text-2xl uppercase text-white mb-3">
          We Can Build It For You
        </h3>
        <p className="text-white/50 text-sm max-w-md mx-auto mb-6">
          We couldn't find an exact match in our current inventory, but our team can custom-build exactly what you need. Continue designing your {catLabel.toLowerCase()} — your consultation answers carry over automatically.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link to={customizationUrl} className="shine press inline-flex items-center gap-2 h-12 px-8 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors">
            Customize Your Container <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to={buildQuoteUrl()} className="press inline-flex items-center gap-2 h-12 px-6 border-2 border-[#FFD500] text-[#FFD500] hover:bg-[#FFD500] hover:text-outback-charcoal font-heading font-bold text-xs uppercase tracking-wider transition-colors">
            Request a Custom Quote <ArrowRight className="w-4 h-4" />
          </Link>
          <button onClick={onRestart} className="press inline-flex items-center gap-2 h-12 px-6 border-2 border-white/20 text-white/70 hover:text-white hover:border-white/40 font-heading font-bold text-xs uppercase tracking-wider transition-colors">
            <RefreshCw className="w-4 h-4" /> Start Over
          </button>
        </div>
      </div>
    );
  }

  // === MATCHES FOUND ===
  return (
    <div>
      <div className="text-center mb-6">
        <div className="w-12 h-12 mx-auto mb-3 bg-outback-red flex items-center justify-center">
          <Check className="w-6 h-6 text-white" strokeWidth={2.5} />
        </div>
        <h3 className="font-heading font-black text-xl md:text-2xl uppercase text-white">We Found Your Best Matches</h3>
        <p className="text-white/50 text-sm mt-2 max-w-md mx-auto">
          We found the following products that best match your requirements. Each is scored by how closely it fits your answers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {results.map((match, i) => {
          const p = match.product;
          const price = p.sale_price || p.price;
          const { topBadges, bottomBadge } = getCardBadges(p);
          const isBest = i === 0 && match.matchPercent >= 70;
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className="bg-white/5 border border-white/10 hover:border-white/25 transition-colors overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-outback-concrete/10">
                <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
                  <span className={`text-xs font-heading font-black px-2.5 py-1 uppercase tracking-wider ${isBest ? 'bg-[#FFD500] text-outback-charcoal' : 'bg-outback-red text-white'}`}>
                    {isBest ? 'Best Match' : `${match.matchPercent}% Match`}
                  </span>
                  {!isBest && <span className="text-[10px] font-mono text-white/70 bg-outback-charcoal/80 px-1.5 py-0.5">{match.matchPercent}% Match</span>}
                </div>
                {p.images?.[0] ? (
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-12 h-12 text-white/10" />
                  </div>
                )}
              </div>

              <div className="p-4 flex flex-col flex-1">
                <div className="text-xs text-[#FFD500] font-mono uppercase tracking-wider mb-1">{p.category}</div>
                <h4 className="font-heading font-bold text-white text-sm leading-tight mb-2 line-clamp-2">{p.name}</h4>

                {/* Key specs */}
                <div className="flex flex-wrap gap-2 mb-3 text-[10px] text-white/60">
                  {p.size && <span className="flex items-center gap-1 bg-white/5 px-2 py-1"><Ruler className="w-3 h-3 text-outback-red" /> {p.size}</span>}
                  {p.condition && <span className="flex items-center gap-1 bg-white/5 px-2 py-1"><Check className="w-3 h-3 text-outback-red" /> {p.condition}</span>}
                  {p.container_type && <span className="flex items-center gap-1 bg-white/5 px-2 py-1"><Package className="w-3 h-3 text-outback-red" /> {p.container_type}</span>}
                </div>

                {/* Badges */}
                {topBadges.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {topBadges.slice(0, 4).map((b, bi) => (
                      <span key={bi} className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 ${BADGE_STYLES[b.style] || BADGE_STYLES.dark}`}>{b.label}</span>
                    ))}
                  </div>
                )}

                {match.reasons.length > 0 && (
                  <div className="space-y-1.5 mb-4">
                    {match.reasons.map((reason, ri) => (
                      <div key={ri} className="flex items-start gap-2 text-xs text-white/60">
                        <Check className="w-3.5 h-3.5 text-[#FFD500] shrink-0 mt-0.5" strokeWidth={2.5} />
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-4 mb-4 text-xs">
                  <span className="flex items-center gap-1.5 text-white/50">
                    <Truck className="w-3.5 h-3.5 text-[#FFD500]" /> {p.delivery_estimate || '2–4 weeks'}
                  </span>
                  <span className="flex items-center gap-1.5 text-white font-semibold">
                    <DollarSign className="w-3.5 h-3.5 text-[#FFD500]" /> ${(price || 0).toLocaleString()}
                  </span>
                </div>

                <div className="flex gap-2 mt-auto">
                  <Link to={`/product/${p.id}`} className="flex-1 h-10 border-2 border-white/20 hover:border-white/40 text-white/80 hover:text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center transition-colors">
                    View Product
                  </Link>
                  <button onClick={() => addItem(p)} className="flex-1 h-10 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-1.5 transition-colors">
                    <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-3 flex-wrap">
        <button onClick={onRestart} className="press inline-flex items-center gap-2 h-11 px-6 border-2 border-white/20 text-white/70 hover:text-white hover:border-white/40 font-heading font-bold text-xs uppercase tracking-wider transition-colors">
          <RefreshCw className="w-4 h-4" /> Start Over
        </button>
        <Link to="/shop" className="press inline-flex items-center gap-2 h-11 px-6 border-2 border-white/20 text-white/70 hover:text-white hover:border-white/40 font-heading font-bold text-xs uppercase tracking-wider transition-colors">
          Browse All <ArrowRight className="w-4 h-4" />
        </Link>
        <Link to={customizationUrl} className="press inline-flex items-center gap-2 h-11 px-6 bg-white/10 hover:bg-white/20 text-white font-heading font-bold text-xs uppercase tracking-wider transition-colors">
          <Lightbulb className="w-4 h-4 text-[#FFD500]" /> Or Customize Your Own
        </Link>
      </div>
    </div>
  );
}