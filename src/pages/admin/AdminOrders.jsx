import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Eye, X, CheckCircle, Ban, Loader2, FileText, Mail, Download } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminTable from '@/components/admin/AdminTable';
import AdminStatusBadge from '@/components/admin/AdminStatusBadge';
import { sendPaymentReceivedEmail, sendOrderCancelledEmail } from '@/utils/orderEmails';
import { triggerFileDownload } from '@/utils/fileDownload';

const STATUSES = ['on_hold', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const PAY_STATUSES = ['pending', 'paid', 'failed', 'refunded'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [acting, setActing] = useState(false);
  const [bosLoading, setBosLoading] = useState(false);
  const [bosUrl, setBosUrl] = useState(null);
  const [bosEmailed, setBosEmailed] = useState(false);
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

  // Verify payment → On Hold/Pending → Processing, mark paid, email customer.
  const verifyPayment = async (order) => {
    setActing(true);
    try {
      await base44.entities.Order.update(order.id, { status: 'processing', payment_status: 'paid' });
      try { await sendPaymentReceivedEmail({ order }); } catch { /* email best-effort */ }
      toast({ title: 'Payment verified', description: 'Order moved to Processing. Customer emailed.' });
      setViewing(null);
      load();
    } catch {
      toast({ title: 'Error', description: 'Could not verify payment.', variant: 'destructive' });
    }
    setActing(false);
  };

  // Cancel order → release reserved inventory back to stock, email customer.
  const cancelOrder = async (order) => {
    setActing(true);
    try {
      for (const item of order.items || []) {
        if (!item.product_id) continue;
        try {
          const p = await base44.entities.Product.get(item.product_id);
          await base44.entities.Product.update(item.product_id, { stock_quantity: (p.stock_quantity || 0) + (item.quantity || 1) });
        } catch { /* best-effort release */ }
      }
      await base44.entities.Order.update(order.id, { status: 'cancelled', payment_status: 'failed' });
      try { await sendOrderCancelledEmail({ order }); } catch { /* email best-effort */ }
      toast({ title: 'Order cancelled', description: 'Inventory released. Customer emailed.' });
      setViewing(null);
      load();
    } catch {
      toast({ title: 'Error', description: 'Could not cancel order.', variant: 'destructive' });
    }
    setActing(false);
  };

  // Generate a professional, legal Bill of Sale PDF for the order.
  // Optionally emails it to the customer with a themed template.
  const generateBos = async (order, email) => {
    setBosLoading(true);
    try {
      const res = await base44.functions.invoke('generateBillOfSale', {
        order_id: order.id,
        send_email: email,
      });
      const data = res.data || res;
      if (data.error) throw new Error(data.error);
      setBosUrl(data.file_url);
      setBosEmailed(data.emailed);
      if (email && data.emailed) {
        toast({ title: 'Bill of Sale emailed', description: `Sent to ${order.customer_email}` });
      } else if (!email) {
        toast({ title: 'Bill of Sale generated', description: 'Ready to download or email.' });
      }
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Could not generate Bill of Sale.', variant: 'destructive' });
    }
    setBosLoading(false);
  };

  const columns = [
    { key: 'order_number', label: 'Order #', render: o => <span className="font-mono text-xs font-semibold text-outback-charcoal">{o.order_number || '—'}</span> },
    { key: 'customer_name', label: 'Customer', render: o => <div><div className="font-medium text-outback-charcoal text-sm">{o.customer_name}</div><div className="text-xs">{o.customer_email}</div></div> },
    { key: 'items', label: 'Items', render: o => <span className="text-xs">{o.items?.length || 0} item(s)</span> },
    { key: 'total', label: 'Total', render: o => <span className="font-mono font-semibold text-outback-charcoal">${(o.total || 0).toLocaleString()}</span> },
    { key: 'status', label: 'Status', render: o => (
      <select value={o.status} onChange={e => updateStatus(o.id, 'status', e.target.value)} className="text-xs border border-outback-charcoal/10 rounded px-2 py-1 capitalize">
        {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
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
          <button onClick={() => { setViewing(o); setBosUrl(null); setBosEmailed(false); }} className="w-8 h-8 rounded-lg hover:bg-outback-concrete flex items-center justify-center"><Eye className="w-4 h-4" /></button>
        )}
      />

      {viewing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => !acting && setViewing(null)}>
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b-2 border-outback-charcoal/10 flex items-center justify-between sticky top-0 bg-white z-10">
              <h2 className="font-heading font-bold text-lg uppercase text-outback-charcoal">Order Details</h2>
              <button onClick={() => setViewing(null)} disabled={acting}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="text-xs text-muted-foreground">Order #</span><div className="font-mono font-semibold">{viewing.order_number}</div></div>
                <div><span className="text-xs text-muted-foreground">Date</span><div>{new Date(viewing.created_date).toLocaleString()}</div></div>
                <div><span className="text-xs text-muted-foreground">Customer</span><div className="font-medium">{viewing.customer_name}</div></div>
                <div><span className="text-xs text-muted-foreground">Email</span><div>{viewing.customer_email}</div></div>
                <div><span className="text-xs text-muted-foreground">Phone</span><div>{viewing.customer_phone || '—'}</div></div>
                <div><span className="text-xs text-muted-foreground">Payment Method</span><div className="capitalize">{viewing.payment_method?.replace(/_/g, ' ') || '—'}</div></div>
                {viewing.estimated_delivery && <div className="col-span-2"><span className="text-xs text-muted-foreground">Estimated Delivery</span><div className="font-medium">{viewing.estimated_delivery}</div></div>}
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
              <div className="space-y-1 text-sm border-t pt-4">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-mono">${(viewing.subtotal || 0).toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="font-mono">${(viewing.shipping_cost || 0).toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground line-through">Taxes</span><span className="font-mono text-muted-foreground line-through">${(viewing.tax || 0).toLocaleString()}</span></div>
                <div className="flex justify-between border-t pt-2"><span className="font-heading font-bold uppercase">Total</span><span className="font-heading font-black text-xl text-outback-red">${(viewing.total || 0).toLocaleString()}</span></div>
              </div>

              {/* Quick actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={() => verifyPayment(viewing)}
                  disabled={acting || viewing.status === 'processing' || viewing.status === 'shipped' || viewing.status === 'delivered' || viewing.status === 'cancelled'}
                  className="flex-1 h-11 bg-green-600 hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-heading font-bold uppercase text-xs tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  {acting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />} Verify Payment → Processing
                </button>
                <button
                  onClick={() => cancelOrder(viewing)}
                  disabled={acting || viewing.status === 'cancelled'}
                  className="flex-1 h-11 bg-outback-charcoal hover:bg-outback-red disabled:opacity-40 disabled:cursor-not-allowed text-white font-heading font-bold uppercase text-xs tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <Ban className="w-4 h-4" /> Cancel &amp; Release Inventory
                </button>
              </div>

              <div className="flex gap-4 pt-2">
                <div className="flex-1"><label className="text-xs text-muted-foreground">Status</label><select value={viewing.status} onChange={e => updateStatus(viewing.id, 'status', e.target.value)} className="w-full h-10 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm capitalize">{STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}</select></div>
                <div className="flex-1"><label className="text-xs text-muted-foreground">Payment</label><select value={viewing.payment_status} onChange={e => updateStatus(viewing.id, 'payment_status', e.target.value)} className="w-full h-10 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm">{PAY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
              </div>
              {/* Bill of Sale generator */}
              <div className="border-t-2 border-outback-charcoal/10 pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-4 h-4 text-outback-red" />
                  <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal">Bill of Sale</h3>
                </div>
                <p className="text-xs text-muted-foreground mb-3">Generate a legal, professional Bill of Sale PDF for this order. Includes transfer of title, purchase terms, and warranty disclaimer.</p>
                {bosUrl && (
                  <div className="bg-outback-concrete rounded-lg p-3 mb-3 flex items-center gap-3">
                    <FileText className="w-5 h-5 text-outback-red shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-outback-charcoal">Bill of Sale ready</div>
                      {bosEmailed && <div className="text-xs text-green-600 font-medium">✓ Emailed to customer</div>}
                    </div>
                    <button
                      onClick={() => triggerFileDownload(bosUrl, `OSC-BillOfSale-${viewing.order_number}.pdf`)}
                      className="h-8 px-3 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-[10px] tracking-wider rounded-lg flex items-center gap-1.5 shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </div>
                )}
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => generateBos(viewing, false)}
                    disabled={bosLoading}
                    className="flex-1 h-10 bg-outback-charcoal hover:bg-outback-red disabled:opacity-40 text-white font-heading font-bold uppercase text-[11px] tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    {bosLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                    {bosUrl ? 'Regenerate' : 'Generate PDF'}
                  </button>
                  <button
                    onClick={() => generateBos(viewing, true)}
                    disabled={bosLoading}
                    className="flex-1 h-10 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-[11px] tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    {bosLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                    Generate &amp; Email
                  </button>
                </div>
              </div>

              {viewing.tracking_number && <div><span className="text-xs text-muted-foreground">Tracking #</span><div className="font-mono">{viewing.tracking_number}</div></div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}