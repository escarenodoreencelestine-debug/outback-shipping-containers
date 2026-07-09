import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Check, Truck, CreditCard, MapPin, Lock, ArrowLeft, Shield, Clock } from 'lucide-react';
import { useCart } from '@/lib/cartStore';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { getDeliveryMethod } from '@/lib/deliveryUtils';
import PurchaseDocsBanner from '@/components/shared/PurchaseDocsBanner';

const STEPS = [
  { key: 'information', label: 'Information', icon: MapPin },
  { key: 'shipping', label: 'Shipping', icon: Truck },
  { key: 'payment', label: 'Payment', icon: CreditCard },
];

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', city: '', state: '', zip: '',
    paymentMethod: 'bank_wire',
    deliveryMethod: 'tilt-bed',
  });

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const deliveryInfo = getDeliveryMethod(form.zip);
  const shippingCost = deliveryInfo?.cost || 0;
  const tax = Math.round(total * 0.08);
  const grandTotal = total + shippingCost - discount;

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const coupons = await base44.entities.Coupon.filter({ code: couponCode.trim().toUpperCase(), active: true });
      if (coupons.length > 0) {
        const c = coupons[0];
        const disc = c.discount_type === 'percentage' ? Math.round(total * c.discount_value / 100) : c.discount_value;
        setDiscount(disc);
        toast({ title: 'Coupon applied!', description: `You saved $${disc.toLocaleString()}` });
      } else {
        toast({ title: 'Invalid coupon', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Error', description: 'Could not apply coupon.', variant: 'destructive' });
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const orderNumber = `OSC-${Date.now().toString(36).toUpperCase().slice(-8)}`;
      await base44.entities.Order.create({
        order_number: orderNumber,
        customer_name: `${form.firstName} ${form.lastName}`,
        customer_email: form.email,
        customer_phone: form.phone,
        shipping_address: { address: form.address, city: form.city, state: form.state, zip: form.zip },
        items: items.map(i => ({ product_id: i.id, name: i.name, price: i.sale_price || i.price, quantity: i.quantity })),
        subtotal: total,
        shipping_cost: shippingCost,
        discount,
        tax,
        total: grandTotal,
        coupon_code: couponCode || null,
        payment_method: form.paymentMethod,
        status: 'pending',
        payment_status: 'pending',
        notes: `Delivery: ${deliveryInfo?.method || 'TBD'}`,
      });
      clearCart();
      navigate(`/order-confirmation?order=${orderNumber}&email=${encodeURIComponent(form.email)}&total=${grandTotal}&delivery=${deliveryInfo?.key || 'tilt_bed'}`);
    } catch {
      toast({ title: 'Error', description: 'Could not place order. Please try again.', variant: 'destructive' });
    }
    setSubmitting(false);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="font-heading font-black text-2xl uppercase mb-2">No Items in Cart</h1>
          <Link to="/shop" className="text-outback-red font-medium hover:underline">Browse containers →</Link>
        </div>
      </div>
    );
  }

  const inputClass = "w-full h-11 px-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-outback-red transition-colors bg-white";

  return (
    <div className="bg-[#F7F7F7] min-h-screen">
      <div className="max-w-5xl mx-auto px-4 py-6 md:py-10">
        {/* Progress */}
        <div className="flex items-center justify-center mb-8 md:mb-12">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.key}>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${i < step ? 'bg-green-500 text-white' : i === step ? 'bg-outback-red text-white' : 'bg-gray-200 text-gray-400'}`}>
                  {i < step ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-xs font-heading font-bold uppercase tracking-wider hidden sm:inline ${i === step ? 'text-outback-charcoal' : 'text-muted-foreground'}`}>{s.label}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`w-8 sm:w-16 h-0.5 mx-1 ${i < step ? 'bg-green-500' : 'bg-gray-200'}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 order-2 lg:order-1">
            {/* Step 0: Information */}
            {step === 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 md:p-7">
                <h2 className="font-heading font-bold text-lg uppercase mb-5">Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div><label className="text-xs font-medium text-muted-foreground mb-1 block">First Name *</label><input value={form.firstName} onChange={e => update('firstName', e.target.value)} className={inputClass} /></div>
                  <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Last Name *</label><input value={form.lastName} onChange={e => update('lastName', e.target.value)} className={inputClass} /></div>
                  <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Email *</label><input type="email" value={form.email} onChange={e => update('email', e.target.value)} className={inputClass} /></div>
                  <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Phone *</label><input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} className={inputClass} /></div>
                  <div className="md:col-span-2"><label className="text-xs font-medium text-muted-foreground mb-1 block">Delivery Address *</label><input value={form.address} onChange={e => update('address', e.target.value)} className={inputClass} /></div>
                  <div><label className="text-xs font-medium text-muted-foreground mb-1 block">City *</label><input value={form.city} onChange={e => update('city', e.target.value)} className={inputClass} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="text-xs font-medium text-muted-foreground mb-1 block">State *</label><input value={form.state} onChange={e => update('state', e.target.value)} className={inputClass} /></div>
                    <div><label className="text-xs font-medium text-muted-foreground mb-1 block">ZIP *</label><input value={form.zip} onChange={e => update('zip', e.target.value)} className={inputClass} /></div>
                  </div>
                </div>
                <button
                  onClick={() => setStep(1)}
                  disabled={!form.firstName || !form.lastName || !form.email || !form.address || !form.city || !form.state || !form.zip}
                  className="w-full h-12 bg-outback-charcoal hover:bg-outback-red disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-heading font-bold uppercase text-sm rounded-lg mt-5 transition-colors"
                >
                  Continue to Shipping
                </button>
              </div>
            )}

            {/* Step 1: Shipping — auto-assigned */}
            {step === 1 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 md:p-7">
                <h2 className="font-heading font-bold text-lg uppercase mb-5">Delivery Method</h2>
                {form.zip && deliveryInfo ? (
                  <div>
                    <div className="bg-outback-concrete rounded-lg p-4 border-2 border-outback-red/20">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <Truck className="w-5 h-5 text-outback-red" />
                          <div>
                            <div className="font-heading font-bold text-sm">{deliveryInfo.method}</div>
                            <div className="text-xs text-muted-foreground">Auto-assigned for ZIP {form.zip}</div>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-sm">${deliveryInfo.cost}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{deliveryInfo.desc}</p>
                      <div className="mt-3 pt-3 border-t border-outback-charcoal/10 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-bold text-green-600">Estimated Delivery: 5-10 Business Days</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-3">Our system intelligently assigns the most suitable delivery method based on your location. No need to choose — we handle it for you.</p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground bg-[#FFD500]/10 border border-[#FFD500]/30 rounded-lg p-4">Please enter a valid ZIP code in the Information step to see your delivery method.</p>
                )}
                <div className="flex gap-3 mt-5">
                  <button onClick={() => setStep(0)} className="h-12 px-5 border-2 border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center gap-1.5"><ArrowLeft className="w-4 h-4" /> Back</button>
                  <button onClick={() => setStep(2)} className="flex-1 h-12 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-sm rounded-lg transition-colors">Continue to Payment</button>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 md:p-7">
                <h2 className="font-heading font-bold text-lg uppercase mb-5">Payment Method</h2>
                <div className="space-y-3">
                  {/* Bank Wire */}
                  <button onClick={() => update('paymentMethod', 'bank_wire')} className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${form.paymentMethod === 'bank_wire' ? 'border-outback-red bg-outback-red/5' : 'border-gray-200 hover:border-gray-300'}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${form.paymentMethod === 'bank_wire' ? 'border-outback-red' : 'border-gray-300'}`}>
                        {form.paymentMethod === 'bank_wire' && <div className="w-2.5 h-2.5 rounded-full bg-outback-red" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-heading font-bold text-sm">Bank Wire Transfer / ACH</span>
                          <span className="bg-[#FFD500] text-black text-[10px] font-bold px-2 py-0.5 rounded">RECOMMENDED</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Transfer funds directly from your bank account via wire or ACH. Ideal for high-value container orders — no card processing limits, and you keep full control of the payment.</p>
                        {form.paymentMethod === 'bank_wire' && (
                          <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                            <div className="bg-gray-50 rounded p-2"><span className="text-muted-foreground">Account Holder</span><div className="font-medium text-gray-400">Provided on confirmation</div></div>
                            <div className="bg-gray-50 rounded p-2"><span className="text-muted-foreground">Account Number</span><div className="font-medium text-gray-400">Provided on confirmation</div></div>
                            <div className="bg-gray-50 rounded p-2"><span className="text-muted-foreground">Routing / ACH</span><div className="font-medium text-gray-400">Provided on confirmation</div></div>
                            <div className="bg-gray-50 rounded p-2"><span className="text-muted-foreground">SWIFT / BIC</span><div className="font-medium text-gray-400">Provided on confirmation</div></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                  {/* Credit Card */}
                  <button onClick={() => update('paymentMethod', 'card')} className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${form.paymentMethod === 'card' ? 'border-outback-red bg-outback-red/5' : 'border-gray-200 hover:border-gray-300'}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${form.paymentMethod === 'card' ? 'border-outback-red' : 'border-gray-300'}`}>
                        {form.paymentMethod === 'card' && <div className="w-2.5 h-2.5 rounded-full bg-outback-red" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-heading font-bold text-sm">Credit / Debit Card</span>
                          <span className="text-[10px] text-muted-foreground font-medium">VIA STRIPE</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Visa, Mastercard, American Express & Discover. After placing your order, you'll receive a secure Stripe payment link by email to complete your card transaction safely.</p>
                        <div className="flex gap-1.5 mt-2">
                          {['VISA', 'MC', 'AMEX', 'DISCOVER'].map(c => <span key={c} className="px-2 py-0.5 bg-gray-100 rounded text-[10px] font-bold text-gray-500">{c}</span>)}
                        </div>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Payment badges */}
                <div className="flex flex-wrap gap-2 mt-5">
                  {['SSL Secure Checkout', '256-bit Encryption', 'PCI-Compliant', 'Secure Stripe'].map(b => (
                    <span key={b} className="text-[10px] text-muted-foreground flex items-center gap-1"><Shield className="w-3 h-3" /> {b}</span>
                  ))}
                </div>

                <div className="flex gap-3 mt-5">
                  <button onClick={() => setStep(1)} className="h-12 px-5 border-2 border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center gap-1.5"><ArrowLeft className="w-4 h-4" /> Back</button>
                  <button onClick={handleSubmit} disabled={submitting} className="flex-1 h-12 bg-outback-red hover:bg-red-700 disabled:opacity-50 text-white font-heading font-bold uppercase text-sm rounded-lg transition-colors">
                    {submitting ? 'Placing Order...' : `Place Order — $${grandTotal.toLocaleString()}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1 order-1 lg:order-2">
            <div className="bg-white rounded-xl border border-gray-200 p-5 lg:sticky lg:top-6">
              <h3 className="font-heading font-bold text-sm uppercase mb-4">Order Summary</h3>
              <div className="space-y-3 max-h-48 overflow-y-auto mb-4">
                {items.map(item => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                      {item.images?.[0] && <img src={item.images[0]} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium line-clamp-2 text-outback-charcoal">{item.name}</div>
                      <div className="text-xs text-muted-foreground">Qty: {item.quantity}</div>
                      <div className="font-mono text-xs font-semibold text-outback-charcoal">${((item.sale_price || item.price) * item.quantity).toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
              {/* Coupon */}
              <div className="flex gap-2 mb-4">
                <input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Coupon code" className="flex-1 h-9 px-3 border border-gray-200 rounded-lg text-xs uppercase outline-none focus:border-outback-red" />
                <button onClick={applyCoupon} className="h-9 px-3 bg-outback-charcoal text-white text-xs font-bold rounded-lg">Apply</button>
              </div>
              <div className="space-y-2 text-sm border-t pt-3">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-mono">${total.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="font-mono">{deliveryInfo ? `$${shippingCost.toLocaleString()}` : 'TBD'}</span></div>
                {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span className="font-mono">−${discount.toLocaleString()}</span></div>}
                <div className="flex justify-between"><span className="text-muted-foreground">Taxes</span><span className="font-mono">${tax.toLocaleString()}</span></div>
                <div className="text-xs text-green-600 font-medium flex items-center gap-1"><Shield className="w-3 h-3" /> Taxes Paid by Outback Shipping Containers</div>
                <div className="flex justify-between items-baseline border-t pt-2 mt-2">
                  <span className="font-heading font-bold uppercase">Total</span>
                  <span className="font-heading font-black text-xl text-outback-red">${grandTotal.toLocaleString()}</span>
                </div>
              </div>
              <div className="mt-4">
                <PurchaseDocsBanner compact />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}