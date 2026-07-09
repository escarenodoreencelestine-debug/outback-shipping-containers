import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Check, Truck, MapPin, ArrowLeft, Shield, Clock, Wrench, Tag } from 'lucide-react';
import { useCart } from '@/lib/cartStore';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { getDeliveryMethod, getEstimatedDeliveryRange } from '@/lib/deliveryUtils';
import { sendOrderConfirmationEmail } from '@/utils/orderEmails';
import PurchaseDocsBanner from '@/components/shared/PurchaseDocsBanner';
import CountryStateSelect from '@/components/checkout/CountryStateSelect';
import PhoneInput from '@/components/checkout/PhoneInput';
import AddressAutocomplete from '@/components/checkout/AddressAutocomplete';
import PaymentMethodSelector from '@/components/checkout/PaymentMethodSelector';

const STEPS = [
  { key: 'information', label: 'Information', icon: MapPin },
  { key: 'shipping', label: 'Shipping', icon: Truck },
  { key: 'payment', label: 'Payment', icon: Shield },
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
    firstName: '', lastName: '', email: '', phone: '', dialCode: '+1',
    country: 'US', address: '', city: '', state: '', zip: '',
    paymentMethod: 'bank_wire',
  });

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const deliveryInfo = getDeliveryMethod(form.zip);
  const shippingCost = deliveryInfo?.cost || 0;
  const tax = Math.round(total * 0.0825); // displayed but covered by Outback — never added to total
  const grandTotal = total + shippingCost - discount;
  const deliveryRange = form.zip ? getEstimatedDeliveryRange(form.zip) : null;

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

  const reserveInventory = async () => {
    for (const item of items) {
      try {
        const p = await base44.entities.Product.get(item.id);
        const newQty = Math.max(0, (p.stock_quantity || 0) - item.quantity);
        await base44.entities.Product.update(item.id, { stock_quantity: newQty });
      } catch { /* best-effort reservation */ }
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const orderNumber = `OSC-${Date.now().toString(36).toUpperCase().slice(-8)}`;
      const now = new Date();
      const due = new Date(now.getTime() + 72 * 60 * 60 * 1000);
      const orderRecord = {
        order_number: orderNumber,
        customer_name: `${form.firstName} ${form.lastName}`,
        customer_email: form.email,
        customer_phone: `${form.dialCode} ${form.phone}`.trim(),
        country: form.country,
        shipping_address: { address: form.address, city: form.city, state: form.state, zip: form.zip, country: form.country },
        items: items.map(i => ({ product_id: i.id, name: i.name, price: i.sale_price || i.price, quantity: i.quantity })),
        subtotal: total,
        shipping_cost: shippingCost,
        discount,
        tax,
        total: grandTotal,
        coupon_code: couponCode || null,
        payment_method: form.paymentMethod,
        delivery_method_key: deliveryInfo?.key || 'tilt_bed',
        estimated_delivery: deliveryRange?.rangeStr || null,
        payment_due_at: due.toISOString(),
        status: 'on_hold',
        payment_status: 'pending',
        notes: `Delivery: ${deliveryInfo?.method || 'TBD'}`,
      };
      await base44.entities.Order.create(orderRecord);
      await reserveInventory();
      try { await sendOrderConfirmationEmail({ order: { ...orderRecord, created_date: now.toISOString() } }); } catch { /* email best-effort */ }
      clearCart();
      navigate(`/order-confirmation?order=${orderNumber}&method=${form.paymentMethod}&delivery=${deliveryInfo?.key || 'tilt_bed'}`);
    } catch {
      toast({ title: 'Error', description: 'Could not place order. Please try again.', variant: 'destructive' });
    }
    setSubmitting(false);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-outback-concrete flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="font-heading font-black text-2xl uppercase mb-2 text-outback-charcoal">No Items in Cart</h1>
          <Link to="/shop" className="text-outback-red font-medium hover:underline">Browse containers →</Link>
        </div>
      </div>
    );
  }

  const inputClass = "w-full h-11 px-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-outback-red transition-colors bg-white";

  return (
    <div className="bg-outback-concrete min-h-screen">
      <div className="bg-white border-b-2 border-outback-charcoal/10">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/cart" className="hover:text-outback-red">Cart</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-outback-charcoal font-medium">Checkout</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 md:py-10">
        {/* Progress */}
        <div className="flex items-center justify-center mb-8 md:mb-12">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.key}>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${i < step ? 'bg-green-600 text-white' : i === step ? 'bg-outback-red text-white' : 'bg-gray-200 text-gray-400'}`}>
                  {i < step ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-xs font-heading font-bold uppercase tracking-wider hidden sm:inline ${i === step ? 'text-outback-charcoal' : 'text-muted-foreground'}`}>{s.label}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`w-8 sm:w-16 h-0.5 mx-1 ${i < step ? 'bg-green-600' : 'bg-gray-200'}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 order-2 lg:order-1">
            {/* Step 0: Information */}
            {step === 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 md:p-7">
                <h2 className="font-heading font-bold text-lg uppercase mb-1 text-outback-charcoal">Information</h2>
                <p className="text-xs text-muted-foreground mb-5">Enter your details. Address suggestions appear as you type.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div><label className="text-xs font-medium text-muted-foreground mb-1 block">First Name *</label><input value={form.firstName} onChange={e => update('firstName', e.target.value)} className={inputClass} /></div>
                  <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Last Name *</label><input value={form.lastName} onChange={e => update('lastName', e.target.value)} className={inputClass} /></div>
                  <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Email *</label><input type="email" value={form.email} onChange={e => update('email', e.target.value)} className={inputClass} /></div>
                  <PhoneInput phone={form.phone} dialCode={form.dialCode} country={form.country} onPhoneChange={v => update('phone', v)} onDialChange={v => update('dialCode', v)} inputClass={inputClass} />
                  <AddressAutocomplete
                    value={form.address}
                    country={form.country}
                    inputClass={inputClass}
                    onChange={v => update('address', v)}
                    onSelect={s => setForm(prev => ({ ...prev, address: s.street || s.label || prev.address, city: s.city || prev.city, state: s.state || prev.state, zip: s.zip || prev.zip, country: s.country === 'US' ? 'US' : prev.country }))}
                  />
                  <div><label className="text-xs font-medium text-muted-foreground mb-1 block">City *</label><input value={form.city} onChange={e => update('city', e.target.value)} className={inputClass} /></div>
                  <CountryStateSelect country={form.country} state={form.state} onCountryChange={v => update('country', v)} onStateChange={v => update('state', v)} inputClass={inputClass} />
                  <div><label className="text-xs font-medium text-muted-foreground mb-1 block">ZIP / Postal Code *</label><input value={form.zip} onChange={e => update('zip', e.target.value)} className={inputClass} inputMode="numeric" /></div>
                </div>
                <button
                  onClick={() => setStep(1)}
                  disabled={!form.firstName || !form.lastName || !form.email || !form.phone || !form.address || !form.city || !form.state || !form.zip}
                  className="w-full h-12 bg-outback-charcoal hover:bg-outback-red disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-heading font-bold uppercase text-sm rounded-lg mt-5 transition-colors"
                >
                  Continue to Shipping
                </button>
              </div>
            )}

            {/* Step 1: Delivery Method — auto-assigned */}
            {step === 1 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 md:p-7">
                <h2 className="font-heading font-bold text-lg uppercase mb-1 text-outback-charcoal">Delivery Method</h2>
                <p className="text-xs text-muted-foreground mb-5">Delivery is auto-assigned based on your ZIP code — no need to choose.</p>
                {form.zip && deliveryInfo ? (
                  <div>
                    <div className="bg-outback-concrete rounded-xl p-4 border-2 border-outback-red/20">
                      <div className="flex items-center justify-between mb-2 gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 bg-outback-red rounded-lg flex items-center justify-center shrink-0">
                            <Truck className="w-5 h-5 text-white" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-heading font-bold text-sm text-outback-charcoal">{deliveryInfo.method}</div>
                            <div className="text-xs text-muted-foreground">Auto-assigned for ZIP {form.zip}</div>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-sm text-outback-charcoal shrink-0">${deliveryInfo.cost}</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{deliveryInfo.desc}</p>
                      <div className="mt-3 pt-3 border-t border-outback-charcoal/10 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-green-600 shrink-0" />
                        <span className="text-sm font-bold text-green-700">Estimated Delivery: {deliveryRange.rangeStr}</span>
                      </div>
                      <div className="mt-2 flex items-start gap-2 text-xs text-muted-foreground">
                        <Wrench className="w-3.5 h-3.5 text-outback-red shrink-0 mt-0.5" />
                        <span>Crane, forklift, or special unloading equipment required? Outback Shipping Containers will coordinate and provide the required delivery support.</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                      <div className="bg-white border border-outback-charcoal/10 rounded-lg p-3">
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Tilt-Bed</div>
                        <div className="text-xs text-outback-charcoal mt-0.5">Assigned most often — slides the container off at your site.</div>
                      </div>
                      <div className="bg-white border border-outback-charcoal/10 rounded-lg p-3">
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Flatbed</div>
                        <div className="text-xs text-outback-charcoal mt-0.5">Assigned only when necessary — crane/forklift coordinated by Outback.</div>
                      </div>
                    </div>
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
                <h2 className="font-heading font-bold text-lg uppercase mb-1 text-outback-charcoal">Payment Method</h2>
                <p className="text-xs text-muted-foreground mb-5">All orders are placed On Hold until payment is confirmed.</p>
                <PaymentMethodSelector value={form.paymentMethod} onChange={v => update('paymentMethod', v)} />
                <div className="flex gap-3 mt-6">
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
              <h3 className="font-heading font-bold text-sm uppercase mb-4 text-outback-charcoal">Order Summary</h3>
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
                <div className="relative flex-1 min-w-0">
                  <Tag className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Coupon" className="w-full h-9 pl-8 pr-2 border border-gray-200 rounded-lg text-xs uppercase outline-none focus:border-outback-red" />
                </div>
                <button onClick={applyCoupon} className="h-9 px-3 bg-outback-charcoal text-white text-xs font-bold rounded-lg shrink-0">Apply</button>
              </div>
              <div className="space-y-2 text-sm border-t pt-3">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-mono">${total.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="font-mono">{deliveryInfo ? `$${shippingCost.toLocaleString()}` : 'TBD'}</span></div>
                {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span className="font-mono">−${discount.toLocaleString()}</span></div>}
                <div className="flex justify-between">
                  <span className="text-muted-foreground line-through">Taxes</span>
                  <span className="font-mono text-muted-foreground line-through">${tax.toLocaleString()}</span>
                </div>
                <div className="text-xs text-green-700 font-bold flex items-center gap-1"><Shield className="w-3 h-3" /> Taxes Paid by Outback Shipping Containers</div>
                <div className="flex justify-between items-baseline border-t pt-2 mt-2">
                  <span className="font-heading font-bold uppercase text-outback-charcoal">Total</span>
                  <span className="font-heading font-black text-xl text-outback-red">${grandTotal.toLocaleString()}</span>
                </div>
                <p className="text-[10px] text-muted-foreground leading-snug">Total includes subtotal + shipping only. Taxes are covered by Outback.</p>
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