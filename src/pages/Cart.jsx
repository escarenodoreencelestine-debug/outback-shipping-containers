import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingCart, ChevronRight, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '@/lib/cartStore';
import ZipDeliveryCalculator from '@/components/products/ZipDeliveryCalculator';
import PurchaseDocsBanner from '@/components/shared/PurchaseDocsBanner';
import { MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Cart() {
  const { items, removeItem, updateQuantity, total, count, clearCart } = useCart();
  const [coupon, setCoupon] = useState('');
  const [zipCode, setZipCode] = useState('');

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-outback-concrete flex items-center justify-center px-4">
        <div className="text-center">
          <ShoppingCart className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
          <h1 className="font-heading font-black text-2xl uppercase text-outback-charcoal mb-2">Your Cart is Empty</h1>
          <p className="text-muted-foreground mb-6">Browse our inventory to find the perfect container.</p>
          <Link to="/shop" className="inline-flex items-center gap-2 h-12 px-8 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider rounded-lg transition-colors">
            Shop Containers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-outback-concrete min-h-screen">
      <div className="bg-white border-b-2 border-outback-charcoal/10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-outback-red">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-outback-charcoal font-medium">Cart</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <h1 className="font-heading font-black text-3xl md:text-4xl uppercase text-outback-charcoal mb-8">Shopping Cart ({count})</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-xl border-2 border-outback-charcoal/10 p-4 md:p-6 flex gap-4 md:gap-6"
              >
                <div className="w-24 h-24 md:w-32 md:h-28 rounded-lg overflow-hidden bg-outback-concrete shrink-0">
                  {item.images?.[0] ? (
                    <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingCart className="w-8 h-8 text-muted-foreground/20" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.id}`} className="font-heading font-bold text-sm md:text-base text-outback-charcoal hover:text-outback-red transition-colors line-clamp-1 uppercase">
                    {item.name}
                  </Link>
                  <div className="text-xs text-muted-foreground mt-1">{item.condition} • {item.category}</div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border-2 border-outback-charcoal/10 rounded-lg">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-outback-concrete"><Minus className="w-3 h-3" /></button>
                      <span className="w-8 text-center font-mono text-sm font-semibold">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center hover:bg-outback-concrete"><Plus className="w-3 h-3" /></button>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-heading font-bold text-lg text-outback-charcoal">${((item.sale_price || item.price) * item.quantity).toLocaleString()}</span>
                      <button onClick={() => removeItem(item.id)} className="text-muted-foreground hover:text-outback-red transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="bg-white rounded-xl border-2 border-outback-charcoal/10 p-6">
              <h2 className="font-heading font-bold text-lg uppercase text-outback-charcoal mb-6">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-mono font-semibold">${total.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="font-mono text-xs text-muted-foreground">Calculated at checkout</span></div>
              </div>

              {/* Nationwide Delivery Calculator */}
              <div className="mt-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-outback-red" />
                  <span className="font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal">Nationwide Delivery Estimator</span>
                </div>
                <ZipDeliveryCalculator zipCode={zipCode} setZipCode={setZipCode} price={total} />
              </div>

              {/* Coupon */}
              <div className="mt-4 pt-4 border-t">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      type="text"
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value)}
                      placeholder="Coupon code"
                      className="w-full h-10 pl-9 pr-3 border-2 border-outback-charcoal/10 rounded-lg text-sm outline-none focus:border-outback-red transition-colors"
                    />
                  </div>
                  <button className="h-10 px-4 bg-outback-charcoal text-white text-sm font-medium rounded-lg hover:bg-outback-red transition-colors">Apply</button>
                </div>
              </div>

              <div className="mt-4">
                <PurchaseDocsBanner compact />
              </div>

              <div className="mt-4 pt-4 border-t flex justify-between items-baseline">
                <span className="font-heading font-bold text-base uppercase">Total</span>
                <span className="font-heading font-black text-2xl text-outback-charcoal">${total.toLocaleString()}</span>
              </div>

              <Link
                to="/checkout"
                className="w-full h-12 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors mt-6"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/shop" className="block text-center text-sm text-muted-foreground hover:text-outback-red mt-4 transition-colors">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}