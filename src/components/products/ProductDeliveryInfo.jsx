import React from 'react';
import { Truck, Calendar, Shield, CreditCard } from 'lucide-react';
import { getDeliveryMethod, addBusinessDays } from '@/lib/deliveryUtils';

export default function ProductDeliveryInfo({ product, zipCode }) {
  const deliveryMethod = zipCode && /^\d{5}$/.test(zipCode) ? getDeliveryMethod(zipCode) : null;
  const estDate = deliveryMethod ? addBusinessDays(5).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : null;

  return (
    <div className="bg-white border-2 border-outback-charcoal/10 p-5 md:p-6">
      <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-muted-foreground mb-3">Product Information</h3>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <InfoRow icon={Calendar} label="Est. Delivery" value={estDate ? estDate : '5–10 business days'} />
        <InfoRow icon={Truck} label="Delivery Method" value={deliveryMethod ? deliveryMethod.method.replace(' Delivery', '') : 'Tilt-bed or Flatbed'} />
        <InfoRow icon={Shield} label="Condition" value={product.condition || 'New'} />
        <InfoRow icon={CreditCard} label="Payment" value="Card · Wire · ACH" />
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="bg-outback-concrete p-2.5">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="w-3 h-3 text-outback-red" />
        <span className="text-[10px] uppercase tracking-wider font-bold">{label}</span>
      </div>
      <div className="font-heading font-bold text-xs text-outback-charcoal mt-0.5">{value}</div>
    </div>
  );
}