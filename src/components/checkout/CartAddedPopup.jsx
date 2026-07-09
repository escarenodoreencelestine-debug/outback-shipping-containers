import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, ShoppingCart, ArrowRight, X } from 'lucide-react';

// Global popup shown after any "Add to Cart". Listens for the 'cart-added'
// window event dispatched by cartStore.addItem and offers a direct "View Cart"
// action. Auto-dismisses after 6 seconds; hover pauses the timer.
export default function CartAddedPopup() {
  const [product, setProduct] = useState(null);
  const [paused, setPaused] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => setProduct(e.detail);
    window.addEventListener('cart-added', handler);
    return () => window.removeEventListener('cart-added', handler);
  }, []);

  useEffect(() => {
    if (!product || paused) return;
    const t = setTimeout(() => setProduct(null), 6000);
    return () => clearTimeout(t);
  }, [product, paused]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0, y: 40, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 20, x: '-50%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="fixed bottom-5 left-1/2 z-[60] w-[calc(100vw-2rem)] max-w-md bg-white border-2 border-outback-charcoal/10 shadow-2xl rounded-xl overflow-hidden"
        >
          <div className="flex items-stretch">
            <div className="w-20 h-20 shrink-0 bg-outback-concrete overflow-hidden">
              {product.images?.[0] ? (
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingCart className="w-6 h-6 text-muted-foreground/30" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0 p-3 pr-2">
              <div className="flex items-center gap-1.5 text-green-600 mb-0.5">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span className="font-heading font-bold text-xs uppercase tracking-wide">Added to Cart</span>
              </div>
              <div className="text-sm font-heading font-bold text-outback-charcoal line-clamp-1 uppercase">{product.name}</div>
              <div className="font-mono text-xs text-muted-foreground">${(product.sale_price || product.price || 0).toLocaleString()}</div>
            </div>
            <button onClick={() => setProduct(null)} className="p-2 text-muted-foreground hover:text-outback-red self-start" aria-label="Dismiss">
              <X className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => { setProduct(null); navigate('/cart'); }}
            className="w-full h-11 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors press"
          >
            <ShoppingCart className="w-4 h-4" /> View Cart <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}