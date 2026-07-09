import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Eye, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminTable from '@/components/admin/AdminTable';
import AdminStatusBadge from '@/components/admin/AdminStatusBadge';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const PAY_STATUSES = ['pending', 'paid', 'failed', 'refunded'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const { toast } = useToast();

  const load = () => {
    setLoading(true);
    base44.entities.Order.filter({}, '-created_date', 100).then(setOrders).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, field, value) => {
    try {
      await base44.entities.Order.update(id, { [field]: value });
      toast({ title: 'Updated' });
      load();
      if (viewing?.id === id) setViewing({ ...viewing, [field]: value });
    } catch {
      toast({ title: 'Error', description: 'Could not update.', variant: 'destructive' });
    }
  };

  const columns = [
    { key: 'order_number', label: 'Order #', render: o => <span className="font-mono text-xs font-semibold text-outback-charcoal">{o.order_number || '—'}</span> },
    { key: 'customer_name', label: 'Customer', render: o => <div><div className="font-medium text-outback-charcoal text-sm">{o.customer_name}</div><div className="text-xs">{o.customer_email}</div></div> },
    { key: 'items', label: 'Items', render: o => <span className="text-xs">{o.items?.length || 0} item(s)</span> },
    { key: 'total', label: 'Total', render: o => <span className="font-mono font-semibold text-outback-charcoal">${(o.total || 0).toLocaleString()}</span> },
    { key: 'status', label: 'Status', render: o => (
      <select value={o.status} onChange={e => updateStatus(o.id, 'status', e.target.value)} className="text-xs border border-outback-charcoal/10 rounded px-2 py-1">
        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
    )},
    { key: 'payment_status', label: 'Payment', render: o => <AdminStatusBadge status={o.payment_status} /> },
  ];

  return (
    <div>
      <AdminPageHeader title="Orders" subtitle={`${orders.length} total orders`} />

      <AdminTable
        columns={columns}
        data={orders}
        loading={loading}
        emptyMessage="No orders yet."
        actions={o => (
          <button onClick={() => setViewing(o)} className="w-8 h-8 rounded-lg hover:bg-outback-concrete flex items-center justify-center"><Eye className="w-4 h-4" /></button>
        )}
      />

      {viewing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setViewing(null)}>
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b-2 border-outback-charcoal/10 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="font-heading font-bold text-lg uppercase">Order Details</h2>
              <button onClick={() => setViewing(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="text-xs text-muted-foreground">Order #</span><div className="font-mono font-semibold">{viewing.order_number}</div></div>
                <div><span className="text-xs text-muted-foreground">Date</span><div>{new Date(viewing.created_date).toLocaleString()}</div></div>
                <div><span className="text-xs text-muted-foreground">Customer</span><div className="font-medium">{viewing.customer_name}</div></div>
                <div><span className="text-xs text-muted-foreground">Email</span><div>{viewing.customer_email}</div></div>
                <div><span className="text-xs text-muted-foreground">Phone</span><div>{viewing.customer_phone || '—'}</div></div>
                <div><span className="text-xs text-muted-foreground">Payment Method</span><div className="capitalize">{viewing.payment_method?.replace(/_/g, ' ') || '—'}</div></div>
              </div>
              {viewing.shipping_address && (
                <div><span className="text-xs text-muted-foreground">Shipping Address</span><div className="mt-1">{Object.values(viewing.shipping_address).join(', ')}</div></div>
              )}
              <div>
                <span className="text-xs text-muted-foreground">Items</span>
                <div className="mt-2 space-y-2">
                  {viewing.items?.map((item, i) => (
                    <div key={i} className="flex justify-between bg-outback-concrete rounded-lg p-3">
                      <div><div className="font-medium text-sm">{item.name}</div><div className="text-xs text-muted-foreground">Qty: {item.quantity}</div></div>
                      <div className="font-mono font-semibold">${((item.price || 0) * (item.quantity || 1)).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-between border-t pt-4">
                <span className="font-heading font-bold uppercase">Total</span>
                <span className="font-heading font-black text-xl">${(viewing.total || 0).toLocaleString()}</span>
              </div>
              <div className="flex gap-4">
                <div className="flex-1"><label className="text-xs text-muted-foreground">Status</label><select value={viewing.status} onChange={e => updateStatus(viewing.id, 'status', e.target.value)} className="w-full h-10 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm">{STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                <div className="flex-1"><label className="text-xs text-muted-foreground">Payment</label><select value={viewing.payment_status} onChange={e => updateStatus(viewing.id, 'payment_status', e.target.value)} className="w-full h-10 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm">{PAY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
              </div>
              {viewing.tracking_number && <div><span className="text-xs text-muted-foreground">Tracking #</span><div className="font-mono">{viewing.tracking_number}</div></div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}