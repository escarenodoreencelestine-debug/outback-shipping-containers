import React, { useState, useEffect } from 'react';
import { Receipt, Download, Loader2, Mail, Eye, Copy, Building2, ChevronRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { triggerFileDownload } from '@/utils/fileDownload';
import AdminPageHeader from '@/components/admin/AdminPageHeader';

const BRAND_LABELS = { outback: 'Outback Shipping Containers', leaselane: 'Lease Lane Containers' };
const BRAND_BADGE = { outback: 'bg-outback-red', leaselane: 'bg-[#E20B13]' };

export default function AdminInvoices() {
  const { toast } = useToast();
  const [brandKey, setBrandKey] = useState('outback');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [emailModal, setEmailModal] = useState(false);
  const [clientEmail, setClientEmail] = useState('');
  const [emailing, setEmailing] = useState(false);
  const [search, setSearch] = useState('');
  const [paySettings, setPaySettings] = useState(null);
  const [paySaving, setPaySaving] = useState(false);

  useEffect(() => {
    base44.entities.Order.filter({}, '-created_date', 100)
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
    base44.entities.PaymentSetting.list()
      .then(list => { if (list[0]) setPaySettings(list[0]); })
      .catch(() => {});
  }, []);

  const savePaySettings = async () => {
    if (!paySettings) return;
    setPaySaving(true);
    try {
      if (paySettings.id) {
        await base44.entities.PaymentSetting.update(paySettings.id, {
          bank_name: paySettings.bank_name,
          account_name: paySettings.account_name,
          account_number: paySettings.account_number,
          routing_number: paySettings.routing_number,
          payment_window_hours: Number(paySettings.payment_window_hours) || 72,
          notification_email: paySettings.notification_email,
        });
      } else {
        const created = await base44.entities.PaymentSetting.create({
          bank_name: paySettings.bank_name,
          account_name: paySettings.account_name,
          account_number: paySettings.account_number,
          routing_number: paySettings.routing_number,
          payment_window_hours: Number(paySettings.payment_window_hours) || 72,
          notification_email: paySettings.notification_email,
        });
        setPaySettings(created);
      }
      toast({ title: 'Payment details saved' });
    } catch (e) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
    setPaySaving(false);
  };

  const payField = (key, label, type = 'text') => (
    <div>
      <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">{label}</label>
      <input
        type={type}
        value={paySettings?.[key] ?? ''}
        onChange={e => setPaySettings(prev => ({ ...prev, [key]: e.target.value }))}
        className="w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none"
      />
    </div>
  );

  const filtered = orders.filter(o => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (o.order_number || '').toLowerCase().includes(q) ||
      (o.customer_name || '').toLowerCase().includes(q) ||
      (o.customer_email || '').toLowerCase().includes(q);
  });

  const generateInvoice = async (sendEmail = false, email = '') => {
    if (!selected) { toast({ title: 'Select an order first', variant: 'destructive' }); return; }
    setGenerating(true);
    if (sendEmail) setEmailing(true);
    try {
      const payload = { order_id: selected.id, brand_key: brandKey };
      if (sendEmail && email) { payload.send_email = true; payload.client_email = email; }
      const res = await base44.functions.invoke('generateInvoice', payload);
      const data = res.data || res;
      if (data.error) throw new Error(data.error);
      setResult(data);
      if (sendEmail) {
        toast({ title: 'Invoice generated & emailed', description: `Sent to ${email}` });
        setEmailModal(false);
        setClientEmail('');
      } else {
        toast({ title: 'Invoice generated', description: data.invoice_number });
      }
    } catch (e) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
    setGenerating(false);
    setEmailing(false);
  };

  const copyLink = () => {
    if (result?.file_url) {
      navigator.clipboard.writeText(result.file_url);
      toast({ title: 'Link copied to clipboard' });
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Invoice Generator" subtitle="Generate professional branded PDF invoices from any order — download or email directly to clients." icon={Receipt} />

      {/* Brand toggle */}
      <div className="bg-white border-2 border-outback-charcoal/10 p-5">
        <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-4">Select Brand</h3>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(BRAND_LABELS).map(([key, label]) => {
            const isActive = brandKey === key;
            return (
              <button key={key} onClick={() => { setBrandKey(key); setResult(null); }} className={`flex items-center gap-3 p-4 border-2 transition-all ${isActive ? 'border-outback-red bg-outback-concrete' : 'border-outback-charcoal/10 hover:border-outback-charcoal/30'}`}>
                <div className={`w-12 h-12 ${BRAND_BADGE[key]} text-white font-heading font-black text-base flex items-center justify-center shrink-0`}>
                  {key === 'outback' ? 'OC' : 'LL'}
                </div>
                <div className="text-left">
                  <div className={`font-heading font-black text-sm uppercase ${isActive ? 'text-outback-red' : 'text-outback-charcoal'}`}>{label}</div>
                  <div className="text-xs text-muted-foreground">{key === 'outback' ? 'Outback Shipping Containers LLC' : 'Lease Lane Containers LLC'}</div>
                </div>
                {isActive && <div className="ml-auto w-5 h-5 bg-outback-red text-white rounded-full flex items-center justify-center text-xs shrink-0">&#10003;</div>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Payment details editor */}
      <div className="bg-white border-2 border-outback-charcoal/10 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-black text-base uppercase text-outback-charcoal">Payment Details</h3>
          <button onClick={savePaySettings} disabled={!paySettings || paySaving} className="h-9 px-5 bg-outback-charcoal hover:bg-outback-red disabled:opacity-40 text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center gap-2 transition-colors">
            {paySaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null} Save
          </button>
        </div>
        <p className="text-xs text-muted-foreground mb-4">These details appear on every generated invoice. Edit anytime — changes apply to future invoices.</p>
        {!paySettings ? (
          <div className="flex items-center justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-outback-red" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {payField('bank_name', 'Bank Name')}
            {payField('account_name', 'Account Name')}
            {payField('account_number', 'Account Number')}
            {payField('routing_number', 'Routing Number (Wire)')}
            <div>
              <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Payment Window (Hours)</label>
              <input
                type="number"
                value={paySettings.payment_window_hours ?? 72}
                onChange={e => setPaySettings(prev => ({ ...prev, payment_window_hours: e.target.value }))}
                className="w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none"
              />
            </div>
            {payField('notification_email', 'Notification Email', 'email')}
          </div>
        )}
      </div>

      {/* Order selection */}
      <div className="bg-white border-2 border-outback-charcoal/10 p-5">
        <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-4">Select Order</h3>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by order #, customer name, or email..."
          className="w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none mb-3"
        />
        {loading ? (
          <div className="flex items-center justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-outback-red" /></div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No orders found.</p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {filtered.map(o => {
              const isSel = selected?.id === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => { setSelected(o); setResult(null); }}
                  className={`w-full flex items-center gap-3 p-3 border-2 text-left transition-all ${isSel ? 'border-outback-red bg-outback-concrete' : 'border-outback-charcoal/10 hover:border-outback-charcoal/30'}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-outback-charcoal">{o.order_number || '—'}</span>
                      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 ${o.payment_status === 'paid' ? 'bg-green-100 text-green-700' : o.payment_status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>{o.payment_status || 'pending'}</span>
                    </div>
                    <div className="text-sm font-medium text-outback-charcoal mt-1">{o.customer_name}</div>
                    <div className="text-xs text-muted-foreground">{o.customer_email}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-bold text-sm text-outback-red">${(o.total || 0).toLocaleString()}</div>
                    <div className="text-[10px] text-muted-foreground">{o.items?.length || 0} item(s)</div>
                  </div>
                  {isSel && <ChevronRight className="w-4 h-4 text-outback-red shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected order summary + generate */}
      {selected && !result && (
        <div className="bg-white border-2 border-outback-charcoal/10 p-5">
          <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-4">Invoice Preview</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div><span className="text-xs text-muted-foreground">Order #</span><div className="font-mono font-semibold text-sm">{selected.order_number || selected.id}</div></div>
            <div><span className="text-xs text-muted-foreground">Date</span><div className="text-sm">{new Date(selected.created_date).toLocaleDateString()}</div></div>
            <div><span className="text-xs text-muted-foreground">Customer</span><div className="font-medium text-sm">{selected.customer_name}</div></div>
            <div><span className="text-xs text-muted-foreground">Payment Status</span><div className="text-sm capitalize">{(selected.payment_status || 'pending').replace(/_/g, ' ')}</div></div>
          </div>
          <div className="space-y-1.5 mb-4">
            {selected.items?.map((item, i) => (
              <div key={i} className="flex justify-between bg-outback-concrete p-2.5 text-sm">
                <span>{item.name} <span className="text-muted-foreground">×{item.quantity || 1}</span></span>
                <span className="font-mono font-semibold">${(((item.price || 0) * (item.quantity || 1))).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t-2 border-outback-charcoal/10 pt-3 mb-4">
            <span className="font-heading font-bold uppercase text-sm">Total</span>
            <span className="font-heading font-black text-xl text-outback-red">${(selected.total || 0).toLocaleString()}</span>
          </div>
          <button onClick={() => generateInvoice(false)} disabled={generating} className="w-full h-14 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-sm tracking-wider flex items-center justify-center gap-3 transition-colors">
            {generating ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating Invoice...</> : <><Receipt className="w-5 h-5" /> Generate {BRAND_LABELS[brandKey]} Invoice</>}
          </button>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="bg-white border-2 border-outback-red p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 flex items-center justify-center"><span className="text-green-600 text-xl">&#10003;</span></div>
            <div>
              <h3 className="font-heading font-black text-lg uppercase text-outback-charcoal">Invoice Ready</h3>
              <p className="text-sm text-muted-foreground">
                {result.invoice_number} · Total: <span className="font-bold text-outback-red">${result.total.toLocaleString()}</span> · Due: {result.due_date}
                {result.emailed && <span className="text-green-600 font-medium ml-2">· Emailed</span>}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button onClick={() => triggerFileDownload(result.file_url, `Invoice-${result.invoice_number}.pdf`)} className="h-11 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Download className="w-4 h-4" /> Download PDF</button>
            <button onClick={() => window.open(result.file_url, '_blank')} className="h-11 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Eye className="w-4 h-4" /> Preview</button>
            <button onClick={copyLink} className="h-11 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Copy className="w-4 h-4" /> Copy Link</button>
            <button onClick={() => { setClientEmail(selected?.customer_email || ''); setEmailModal(true); }} className="h-11 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Mail className="w-4 h-4" /> Email to Client</button>
          </div>
          <button onClick={() => setResult(null)} className="w-full h-10 mt-3 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors">Back to Order</button>
        </div>
      )}

      {/* Email modal */}
      {emailModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setEmailModal(false)}>
          <div className="bg-white max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-4">Email Invoice to Client</h3>
            <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Client Email Address</label>
            <input type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} placeholder="client@example.com" className="w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setEmailModal(false)} className="flex-1 h-10 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider transition-colors">Cancel</button>
              <button onClick={() => generateInvoice(true, clientEmail)} disabled={!clientEmail || emailing} className="flex-1 h-10 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors">
                {emailing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}