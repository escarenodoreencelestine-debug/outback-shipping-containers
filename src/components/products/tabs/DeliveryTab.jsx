import React from 'react';
import { Truck, Calendar, Clock, Phone, MapPin, Check } from 'lucide-react';
import { DELIVERY_TIMELINE } from '@/lib/deliveryUtils';

export default function DeliveryTab({ product }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <TimelineCard icon={Clock} label="Handling Time" value={DELIVERY_TIMELINE.handling} />
        <TimelineCard icon={Truck} label="Transit Time" value={DELIVERY_TIMELINE.transit} />
        <TimelineCard icon={Calendar} label="Estimated Delivery" value={DELIVERY_TIMELINE.estimated} />
      </div>

      <div>
        <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal mb-3">Delivery Methods</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-white border-2 border-outback-charcoal/10 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Truck className="w-5 h-5 text-outback-red" />
              <span className="font-heading font-bold text-sm text-outback-charcoal">Tilt Bed Truck — $350</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">Tilts the bed to slide the container off directly onto the ground — no crane or forklift required. Ideal for residential and tight-access sites.</p>
          </div>
          <div className="bg-white border-2 border-outback-charcoal/10 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Truck className="w-5 h-5 text-outback-red" />
              <span className="font-heading font-bold text-sm text-outback-charcoal">Flatbed Truck — $450</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">Flatbed delivery — Outback Shipping Containers coordinates and provides the required crane or forklift to unload and place the container at your site. Ideal for commercial and industrial sites.</p>
          </div>
        </div>
      </div>

      <div className="bg-outback-concrete p-4 border-l-4 border-[#FFD500]">
        <div className="flex items-center gap-2 mb-2">
          <Check className="w-4 h-4 text-green-600" />
          <span className="font-heading font-bold text-sm uppercase text-outback-charcoal">Taxes Paid by Outback Shipping Containers</span>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">Applicable sales tax is covered by Outback Shipping Containers — no surprise tax charges added at delivery.</p>
      </div>

      <div className="bg-outback-charcoal text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <MapPin className="w-4 h-4 text-[#FFD500]" />
          <span className="font-heading font-bold text-xs uppercase tracking-wider">International Shipping</span>
        </div>
        <p className="text-sm text-white/70 leading-relaxed">International shipping is available by quotation. Contact our logistics team for a custom delivery quote outside the United States.</p>
      </div>

      <a href="/contact?subject=Delivery Quote" className="inline-flex items-center gap-2 text-sm font-medium text-outback-red hover:underline">
        <Phone className="w-4 h-4" /> Contact us for a delivery quote
      </a>
    </div>
  );
}

function TimelineCard({ icon: Icon, label, value }) {
  return (
    <div className="bg-white border-2 border-outback-charcoal/10 p-4 text-center">
      <Icon className="w-6 h-6 text-outback-red mx-auto mb-2" />
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">{label}</div>
      <div className="font-heading font-black text-base text-outback-charcoal mt-1">{value}</div>
    </div>
  );
}