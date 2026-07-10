import React from 'react';
import { Boxes, PackageX, AlertTriangle, DollarSign } from 'lucide-react';

export default function InventoryStats({ products }) {
  const totalUnits = products.reduce((s, p) => s + (Number(p.stock_quantity) || 0), 0);
  const totalValue = products.reduce((s, p) => s + (Number(p.stock_quantity) || 0) * (Number(p.sale_price) || Number(p.price) || 0), 0);
  const outOfStock = products.filter(p => (Number(p.stock_quantity) || 0) === 0).length;
  const lowStock = products.filter(p => { const q = Number(p.stock_quantity) || 0; return q > 0 && q <= 5; }).length;

  const cards = [
    { label: 'Total Products', value: products.length.toLocaleString(), icon: Boxes, color: 'text-outback-charcoal' },
    { label: 'Units in Stock', value: totalUnits.toLocaleString(), icon: Boxes, color: 'text-outback-red' },
    { label: 'Inventory Value', value: '$' + Math.round(totalValue).toLocaleString(), icon: DollarSign, color: 'text-green-600' },
    { label: 'Low Stock', value: lowStock.toLocaleString(), icon: AlertTriangle, color: 'text-amber-600' },
    { label: 'Out of Stock', value: outOfStock.toLocaleString(), icon: PackageX, color: 'text-red-600' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
      {cards.map(c => (
        <div key={c.label} className="bg-white rounded-xl border-2 border-outback-charcoal/10 p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-muted-foreground">{c.label}</span>
            <c.icon className={`w-4 h-4 ${c.color}`} />
          </div>
          <div className="font-heading font-black text-xl text-outback-charcoal">{c.value}</div>
        </div>
      ))}
    </div>
  );
}