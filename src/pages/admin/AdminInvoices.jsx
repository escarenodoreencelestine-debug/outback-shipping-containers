import React, { useState, useEffect } from 'react';
import { Receipt, Download, Loader2, Mail, Eye, Copy, Building2, ChevronRight, Plus, Trash2, X, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { triggerFileDownload } from '@/utils/fileDownload';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import OrderLineItemSearch from '@/components/admin/OrderLineItemSearch';
import ConversationUpload from '@/components/admin/ConversationUpload';
import QuoteProductSearch from '@/components/admin/QuoteProductSearch';
import { INVOICE_ANALYSIS_SCHEMA, buildInvoiceAnalysisPrompt } from '@/utils/documentAnalysis';
import DocumentHistoryLog from '@/components/admin/DocumentHistoryLog';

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
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newOrder, setNewOrder] = useState({
    customer_name: '', customer_email: '', customer_phone: '',
    items: [{ name: '', quantity: 1, price: 0 }],
    shipping_cost: 0, tax: 0, notes: '',
  });
  const [conversationFiles, setConversationFiles] = useState([]);
  const [aiProduct, setAiProduct] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showAiBuilder, setShowAiBuilder] = useState(false);
  const [historyKey, setHistoryKey] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('wire');
  const [depositType, setDepositType] = useState('full');
  const [depositAmount, setDepositAmount] = useState(0);
  const [balanceDueDate, setBalanceDueDate] = useState('');

  useEffect(() => {
    base44.entities.Order.filter({}, '-created_date', 100)
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    base44.entities.PaymentSetting.filter({ brand_key: brandKey })
      .then(list => { setPaySettings(list[0] || { brand_key: brandKey, bank_name: '', account_name: '', account_number: '', routing_number: '', ach_routing_number: '', payment_window_hours: 72, notification_email: '' }); })
      .catch(() => { setPaySettings({ brand_key: brandKey, bank_name: '', account_name: '', account_number: '', routing_number: '', ach_routing_number: '', payment_window_hours: 72, notification_email: '' }); });
  }, [brandKey]);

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
          ach_routing_number: paySettings.ach_routing_number,
          payment_window_hours: Number(paySettings.payment_window_hours) || 72,
          notification_email: paySettings.notification_email,
          brand_key: brandKey,
        });
      } else {
        const created = await base44.entities.PaymentSetting.create({
          brand_key: brandKey,
          bank_name: paySettings.bank_name,
          account_name: paySettings.account_name,
          account_number: paySettings.account_number,
          routing_number: paySettings.routing_number,
          ach_routing_number: paySettings.ach_routing_number,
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

  const newItemTotal = (item) => (Number(item.price) || 0) * (Number(item.quantity) || 1);
  const newSubtotal = () => newOrder.items.reduce((s, i) => s + newItemTotal(i), 0);
  const newTotal = () => newSubtotal() + (Number(newOrder.shipping_cost) || 0) + (Number(newOrder.tax) || 0);

  const updateItem = (idx, key, val) => {
    setNewOrder(prev => ({ ...prev, items: prev.items.map((it, i) => i === idx ? { ...it, [key]: val } : it) }));
  };
  const addItem = () => setNewOrder(prev => ({ ...prev, items: [...prev.items, { name: '', quantity: 1, price: 0 }] }));
  const removeItem = (idx) => setNewOrder(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }));

  const resetNewOrder = () => {
    setNewOrder({ customer_name: '', customer_email: '', customer_phone: '', items: [{ name: '', quantity: 1, price: 0 }], shipping_cost: 0, tax: 0, notes: '' });
  };

  const analyzeAndCreateOrder = async () => {
    if (conversationFiles.length === 0) {
      toast({ title: 'Upload conversation files first', variant: 'destructive' });
      return;
    }
    setAnalyzing(true);
    try {
      const signedUrls = [];
      for (const file of conversationFiles) {
        const res = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: file.uri });
        signedUrls.push(res.signed_url);
      }
      const llmRes = await base44.integrations.Core.InvokeLLM({
        prompt: buildInvoiceAnalysisPrompt(aiProduct, { company_name: BRAND_LABELS[brandKey] }),
        file_urls: signedUrls,
        response_json_schema: INVOICE_ANALYSIS_SCHEMA,
        model: 'claude_sonnet_4_6',
      });
      const ci = llmRes.client_info || {};
      const items = (llmRes.line_items || []).map(i => ({
        name: i.name || 'Item',
        quantity: Number(i.quantity) || 1,
        price: Number(i.price) || 0,
      }));
      const orderNum = 'OSC-' + Date.now().toString().slice(-6);
      const created = await base44.entities.Order.create({
        order_number: orderNum,
        customer_name: ci.name || 'Client',
        customer_email: ci.email || '',
        customer_phone: ci.phone || '',
        items: items.length ? items : [{ name: aiProduct?.name || 'Item', quantity: 1, price: aiProduct?.sale_price || aiProduct?.price || 0 }],
        subtotal: (items.length ? items : [{ name: aiProduct?.name || 'Item', quantity: 1, price: aiProduct?.sale_price || aiProduct?.price || 0 }]).reduce((s, i) => s + (i.price * i.quantity), 0),
        shipping_cost: Number(llmRes.shipping_cost) || 0,
        tax: Number(llmRes.tax) || 0,
        total: Number(llmRes.total) || (items.reduce((s, i) => s + (i.price * i.quantity), 0) + (Number(llmRes.shipping_cost) || 0) + (Number(llmRes.tax) || 0)),
        status: 'pending',
        payment_status: 'pending',
        payment_method: 'invoice',
        notes: llmRes.notes || '',
      });
      setOrders(prev => [created, ...prev]);
      setSelected(created);
      setResult(null);
      setShowAiBuilder(false);
      setConversationFiles([]);
      setAiProduct(null);
      toast({ title: 'Order created from chat analysis', description: orderNum + ' — ready to invoice' });
    } catch (e) {
      toast({ title: 'Analysis failed', description: e.message, variant: 'destructive' });
    }
    setAnalyzing(false);
  };

  const createOrder = async () => {
    if (!newOrder.customer_name || !newOrder.customer_email) {
      toast({ title: 'Missing info', description: 'Name and email are required.', variant: 'destructive' });
      return;
    }
    if (newOrder.items.some(i => !i.name)) {
      toast({ title: 'Missing item name', description: 'Every line item needs a name.', variant: 'destructive' });
      return;
    }
    setCreating(true);
    try {
      const orderNum = 'OSC-' + Date.now().toString().slice(-6);
      const created = await base44.entities.Order.create({
        order_number: orderNum,
        customer_name: newOrder.customer_name,
        customer_email: newOrder.customer_email,
        customer_phone: newOrder.customer_phone,
        items: newOrder.items.map(i => ({ name: i.name, quantity: Number(i.quantity) || 1, price: Number(i.price) || 0 })),
        subtotal: newSubtotal(),
        shipping_cost: Number(newOrder.shipping_cost) || 0,
        tax: Number(newOrder.tax) || 0,
        total: newTotal(),
        status: 'pending',
        payment_status: 'pending',
        payment_method: 'invoice',
        notes: newOrder.notes,
      });
      setOrders(prev => [created, ...prev]);
      setSelected(created);
      setResult(null);
      setShowNewOrder(false);
      resetNewOrder();
      toast({ title: 'Order created', description: orderNum + ' — ready to invoice.' });
    } catch (e) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
    setCreating(false);
  };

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
      const payload = { order_id: selected.id, brand_key: brandKey, payment_method: paymentMethod, deposit_type: depositType, deposit_amount: Number(depositAmount) || 0, balance_due_date: balanceDueDate };
      if (sendEmail && email) { payload.send_email = true; payload.client_email = email; }
      const res = await base44.functions.invoke('generateInvoice', payload);
      const data = res.data || res;
      if (data.error) throw new Error(data.error);
      setResult(data);
      setHistoryKey(k => k + 1);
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
            {payField('ach_routing_number', 'ACH Routing Number')}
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

      {/* AI-Assisted Order Builder */}
      <div className="bg-white border-2 border-outback-red/30 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-outback-red" />
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal">AI-Assisted Order Builder</h3>
          </div>
          <button onClick={() => setShowAiBuilder(!showAiBuilder)} className="h-9 px-4 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider transition-colors">
            {showAiBuilder ? 'Hide' : 'Open Builder'}
          </button>
        </div>
        {showAiBuilder && (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">Upload client conversation screenshots. The AI will extract the client's details, requested items, pricing, and delivery info — then automatically create an order ready for invoicing.</p>
            <div>
              <label className="block text-xs font-bold uppercase text-muted-foreground mb-2">Optional — Select Product (guides AI)</label>
              <QuoteProductSearch onSelect={setAiProduct} />
              {aiProduct && (
                <div className="mt-2 flex gap-3 bg-outback-concrete p-3">
                  {aiProduct.images?.[0] && <img src={aiProduct.images[0]} alt="" className="w-12 h-12 object-cover shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-outback-charcoal truncate">{aiProduct.name}</div>
                    <div className="text-xs text-outback-red font-bold">${(aiProduct.sale_price || aiProduct.price || 0).toLocaleString()}</div>
                  </div>
                  <button onClick={() => setAiProduct(null)} className="text-red-500 text-xs">✕</button>
                </div>
              )}
            </div>
            <ConversationUpload files={conversationFiles} onFilesChange={setConversationFiles} />
            <button onClick={analyzeAndCreateOrder} disabled={analyzing || conversationFiles.length === 0} className="w-full h-12 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors">
              {analyzing ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing &amp; Creating Order...</> : <><Sparkles className="w-4 h-4" /> Analyze Chat &amp; Create Order</>}
            </button>
          </div>
        )}
      </div>

      {/* Order selection */}
      <div className="bg-white border-2 border-outback-charcoal/10 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-black text-base uppercase text-outback-charcoal">Select Order</h3>
          <button onClick={() => setShowNewOrder(true)} className="h-9 px-4 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center gap-2 transition-colors">
            <Plus className="w-3.5 h-3.5" /> New Order
          </button>
        </div>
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

          {/* Payment Method Selection */}
          <div className="mb-4">
            <label className="block text-xs font-bold uppercase text-muted-foreground mb-2">Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'wire', label: 'Wire Transfer' },
                { key: 'ach', label: 'ACH Transfer' },
                { key: 'credit_card', label: 'Credit Card' },
              ].map(method => (
                <button
                  key={method.key}
                  onClick={() => setPaymentMethod(method.key)}
                  className={`p-2.5 border-2 text-xs font-bold uppercase transition-all ${paymentMethod === method.key ? 'border-outback-red bg-outback-concrete text-outback-red' : 'border-outback-charcoal/10 text-outback-charcoal hover:border-outback-charcoal/30'}`}
                >
                  {method.label}
                </button>
              ))}
            </div>
          </div>

          {/* Deposit Configuration */}
          <div className="mb-4">
            <label className="block text-xs font-bold uppercase text-muted-foreground mb-2">Payment Schedule</label>
            <div className="grid grid-cols-3 gap-2 mb-2">
              {[
                { key: 'full', label: 'Full Payment' },
                { key: 'percentage', label: '% Deposit' },
                { key: 'fixed', label: 'Fixed Deposit' },
              ].map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setDepositType(opt.key)}
                  className={`p-2.5 border-2 text-xs font-bold uppercase transition-all ${depositType === opt.key ? 'border-outback-red bg-outback-concrete text-outback-red' : 'border-outback-charcoal/10 text-outback-charcoal hover:border-outback-charcoal/30'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {depositType !== 'full' && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">{depositType === 'percentage' ? 'Deposit %' : 'Deposit Amount ($)'}</label>
                  <input
                    type="number"
                    value={depositAmount}
                    onChange={e => setDepositAmount(e.target.value)}
                    placeholder={depositType === 'percentage' ? '50' : '5000'}
                    className="w-full h-9 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">Balance Due</label>
                  <input
                    type="text"
                    value={balanceDueDate}
                    onChange={e => setBalanceDueDate(e.target.value)}
                    placeholder="Before delivery"
                    className="w-full h-9 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none"
                  />
                </div>
              </div>
            )}
            {depositType !== 'full' && Number(depositAmount) > 0 && (
              <div className="mt-2 p-3 bg-outback-concrete text-xs flex justify-between">
                {depositType === 'percentage' ? (
                  <>
                    <span>Deposit: <strong className="text-outback-red">${Math.round((selected.total || 0) * (Number(depositAmount) || 0) / 100).toLocaleString()}</strong></span>
                    <span>Balance: <strong className="text-outback-red">${((selected.total || 0) - Math.round((selected.total || 0) * (Number(depositAmount) || 0) / 100)).toLocaleString()}</strong></span>
                  </>
                ) : (
                  <>
                    <span>Deposit: <strong className="text-outback-red">${(Number(depositAmount) || 0).toLocaleString()}</strong></span>
                    <span>Balance: <strong className="text-outback-red">${((selected.total || 0) - (Number(depositAmount) || 0)).toLocaleString()}</strong></span>
                  </>
                )}
              </div>
            )}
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

      {/* New order modal */}
      {showNewOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => !creating && setShowNewOrder(false)}>
          <div className="bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b-2 border-outback-charcoal/10 flex items-center justify-between sticky top-0 bg-white z-10">
              <h3 className="font-heading font-black text-base uppercase text-outback-charcoal">Create New Order</h3>
              <button onClick={() => setShowNewOrder(false)} disabled={creating}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-5">
              <p className="text-xs text-muted-foreground">For clients who didn't order through the website. Fill in the details below and the order will be created and ready to invoice immediately.</p>

              {/* Customer info */}
              <div>
                <h4 className="font-heading font-bold text-xs uppercase text-muted-foreground mb-3">Client Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Name *</label>
                    <input value={newOrder.customer_name} onChange={e => setNewOrder({ ...newOrder, customer_name: e.target.value })} className="w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Email *</label>
                    <input type="email" value={newOrder.customer_email} onChange={e => setNewOrder({ ...newOrder, customer_email: e.target.value })} className="w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Phone</label>
                    <input value={newOrder.customer_phone} onChange={e => setNewOrder({ ...newOrder, customer_phone: e.target.value })} className="w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
                  </div>
                </div>
              </div>

              {/* Line items */}
              <div>
                <h4 className="font-heading font-bold text-xs uppercase text-muted-foreground mb-3">Line Items</h4>
                <div className="space-y-2">
                  {newOrder.items.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <OrderLineItemSearch
                        onSelect={(product) => {
                          updateItem(idx, 'name', product.name);
                          updateItem(idx, 'price', product.sale_price || product.price || 0);
                        }}
                        onClear={() => updateItem(idx, 'name', '')}
                      />
                      <input type="number" min="1" value={item.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} placeholder="Qty" className="w-20 h-10 px-2 border border-outback-charcoal/15 rounded-none text-sm text-center focus:border-outback-red focus:outline-none" />
                      <input type="number" min="0" value={item.price} onChange={e => updateItem(idx, 'price', e.target.value)} placeholder="Price" className="w-28 h-10 px-2 border border-outback-charcoal/15 rounded-none text-sm text-right focus:border-outback-red focus:outline-none" />
                      <div className="w-28 h-10 flex items-center justify-end pr-3 font-mono font-semibold text-sm text-outback-charcoal border border-transparent">${newItemTotal(item).toLocaleString()}</div>
                      <button onClick={() => removeItem(idx)} disabled={newOrder.items.length === 1} className="w-10 h-10 flex items-center justify-center text-red-500 hover:bg-red-50 disabled:opacity-30 shrink-0"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
                <button onClick={addItem} className="mt-2 h-9 px-4 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center gap-2 transition-colors"><Plus className="w-3.5 h-3.5" /> Add Item</button>
              </div>

              {/* Extras */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Shipping Cost</label>
                  <input type="number" min="0" value={newOrder.shipping_cost} onChange={e => setNewOrder({ ...newOrder, shipping_cost: e.target.value })} className="w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Tax</label>
                  <input type="number" min="0" value={newOrder.tax} onChange={e => setNewOrder({ ...newOrder, tax: e.target.value })} className="w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Notes</label>
                <textarea value={newOrder.notes} onChange={e => setNewOrder({ ...newOrder, notes: e.target.value })} rows={2} className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
              </div>

              {/* Total */}
              <div className="border-t-2 border-outback-charcoal/10 pt-4 space-y-1">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span className="font-mono">${newSubtotal().toLocaleString()}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Shipping</span><span className="font-mono">${(Number(newOrder.shipping_cost) || 0).toLocaleString()}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax</span><span className="font-mono">${(Number(newOrder.tax) || 0).toLocaleString()}</span></div>
                <div className="flex justify-between pt-2"><span className="font-heading font-black uppercase">Total</span><span className="font-heading font-black text-xl text-outback-red">${newTotal().toLocaleString()}</span></div>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowNewOrder(false)} disabled={creating} className="flex-1 h-11 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider transition-colors">Cancel</button>
                <button onClick={createOrder} disabled={creating} className="flex-1 h-11 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors">
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Create &amp; Select
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History log */}
      <DocumentHistoryLog documentType="invoice" refreshKey={historyKey} />
    </div>
  );
}