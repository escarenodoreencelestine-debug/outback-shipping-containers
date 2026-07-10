import React, { useState, useEffect } from 'react';
import { FileText, Download, Mail, Loader2, Plus, Trash2, Building2, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { triggerFileDownload } from '@/utils/fileDownload';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import QuoteProductSearch from '@/components/admin/QuoteProductSearch';

const BRAND_LABELS = {
  outback: 'Outback Shipping Containers',
  leaselane: 'Lease Lane Containers',
};

const BRAND_BADGE = {
  outback: 'bg-outback-red',
  leaselane: 'bg-[#E20B13]',
};

const DEFAULT_CLIENT = { name: '', email: '', phone: '', address: '' };
const DEFAULT_ITEM = { name: '', description: '', qty: 1, unit_price: 0, specifications: [], included_items: [], key_benefits: [], not_included: [], image: '', product_link: '' };
const DEFAULT_DELIVERY = { method: 'Flatbed Truck (Standard Tilt-Bed Freight)', handling_days: '1-3 Business Days', transit_days: '3-7 Business Days', estimated_arrival: '4-10 Business Days' };

function mapProductToItem(product) {
  const specs = [];
  if (product.sku) specs.push(['SKU', product.sku]);
  if (product.condition) specs.push(['Condition', product.condition]);
  if (product.size) specs.push(['Size', product.size]);
  if (product.category) specs.push(['Category', product.category]);
  if (product.container_id) specs.push(['Container ID', product.container_id]);
  if (product.weight) specs.push(['Weight', product.weight]);
  if (product.warranty) specs.push(['Warranty', product.warranty]);
  if (product.specifications && typeof product.specifications === 'object') {
    Object.entries(product.specifications).forEach(([k, v]) => { if (v != null) specs.push([k, String(v)]); });
  }
  if (product.dimensions && typeof product.dimensions === 'object') {
    Object.entries(product.dimensions).forEach(([k, v]) => { if (v != null) specs.push([k.charAt(0).toUpperCase() + k.slice(1), String(v)]); });
  }
  const productUrl = typeof window !== 'undefined' ? `${window.location.origin}/product/${product.id}` : `/product/${product.id}`;
  specs.push(['Product Link', productUrl]);
  return {
    name: product.name || '',
    description: product.short_description || product.description || '',
    qty: 1,
    unit_price: product.sale_price || product.price || 0,
    specifications: specs,
    included_items: product.features || [],
    key_benefits: product.applications || [],
    not_included: ['Site-specific preparations (level foundation, utility connections)', 'Offloading equipment (crane or specialized lifting service if required)'],
    image: product.images?.[0] || '',
    product_link: productUrl,
    delivery_estimate: product.delivery_estimate || '',
  };
}

export default function AdminQuotes() {
  const { toast } = useToast();
  const [brandKey, setBrandKey] = useState('outback');
  const [profiles, setProfiles] = useState({});
  const [profilesLoading, setProfilesLoading] = useState(true);
  const [client, setClient] = useState(DEFAULT_CLIENT);
  const [items, setItems] = useState([{ ...DEFAULT_ITEM }]);
  const [shippingCost, setShippingCost] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [validityDays, setValidityDays] = useState(30);
  const [paymentTerms, setPaymentTerms] = useState('');
  const [delivery, setDelivery] = useState(DEFAULT_DELIVERY);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    base44.entities.CompanyProfile.list()
      .then(list => {
        const map = {};
        list.forEach(p => { map[p.brand_key] = p; });
        setProfiles(map);
        const def = list.find(p => p.is_default) || list.find(p => p.brand_key === 'outback');
        if (def) { setBrandKey(def.brand_key); setPaymentTerms(def.payment_terms || ''); }
      })
      .catch(() => {})
      .finally(() => setProfilesLoading(false));
  }, []);

  const currentProfile = profiles[brandKey];

  const handleBrandChange = (key) => {
    setBrandKey(key);
    const p = profiles[key];
    if (p) setPaymentTerms(p.payment_terms || '');
  };

  const subtotal = items.reduce((s, i) => s + (Number(i.unit_price) || 0) * (Number(i.qty) || 1), 0);
  const total = subtotal + (Number(shippingCost) || 0) - (Number(discount) || 0) + (Number(tax) || 0);

  const updateItem = (idx, field, value) => setItems(prev => prev.map((it, i) => i === idx ? { ...it, [field]: value } : it));

  const handleProductSelect = (idx, product) => {
    if (!product) { updateItem(idx, 'image', ''); updateItem(idx, 'product_link', ''); return; }
    const mapped = mapProductToItem(product);
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, ...mapped } : it));
    if (mapped.delivery_estimate) setDelivery(prev => ({ ...prev, estimated_arrival: mapped.delivery_estimate }));
    toast({ title: 'Product auto-filled', description: `${product.name} details imported.` });
  };

  const updateSpec = (itemIdx, specIdx, field, value) => {
    setItems(prev => prev.map((it, i) => {
      if (i !== itemIdx) return it;
      const specs = [...(it.specifications || [])];
      specs[specIdx] = [field === 0 ? value : specs[specIdx]?.[0] || '', field === 1 ? value : specs[specIdx]?.[1] || ''];
      return { ...it, specifications: specs };
    }));
  };

  const updateListField = (itemIdx, field, value) => setItems(prev => prev.map((it, i) => i === itemIdx ? { ...it, [field]: value.split('\n').filter(Boolean) } : it));
  const addItem = () => setItems(prev => [...prev, { ...DEFAULT_ITEM }]);
  const removeItem = (idx) => setItems(prev => prev.filter((_, i) => i !== idx));
  const addSpec = (idx) => setItems(prev => prev.map((it, i) => i === idx ? { ...it, specifications: [...(it.specifications || []), ['', '']] } : it));
  const removeSpec = (itemIdx, specIdx) => setItems(prev => prev.map((it, i) => i === itemIdx ? { ...it, specifications: (it.specifications || []).filter((_, s) => s !== specIdx) } : it));

  const buildPayload = (sendEmail) => {
    const profile = profiles[brandKey] || {};
    return {
      company: { ...profile, name: profile.company_name, brand_key: brandKey },
      client, items,
      shipping_cost: Number(shippingCost) || 0,
      discount: Number(discount) || 0,
      tax: Number(tax) || 0,
      total,
      validity_days: Number(validityDays) || 30,
      payment_terms: paymentTerms,
      delivery, notes,
      send_email: sendEmail,
    };
  };

  const generateQuote = async (sendEmail) => {
    if (!client.name || !client.email) { toast({ title: 'Missing client info', description: 'Client name and email are required.', variant: 'destructive' }); return; }
    if (!items[0]?.name) { toast({ title: 'Missing item', description: 'At least one item with a name is required.', variant: 'destructive' }); return; }
    setLoading(true);
    try {
      const res = await base44.functions.invoke('generateQuote', buildPayload(sendEmail));
      const data = res.data || res;
      if (data.error) throw new Error(data.error);
      setResult(data);
      toast({ title: sendEmail ? 'Quote generated & emailed' : 'Quote generated', description: `#${data.quote_number} · $${data.total.toLocaleString()}${sendEmail ? ` → ${client.email}` : ''}` });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Could not generate quote.', variant: 'destructive' });
    }
    setLoading(false);
  };

  const inputCls = 'w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white';
  const labelCls = 'block text-[11px] font-heading font-bold uppercase tracking-wider text-outback-charcoal/60 mb-1';
  const cardCls = 'bg-white border-2 border-outback-charcoal/10 p-5 space-y-4';

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Quote Generator" subtitle="Search products to auto-fill details, adjust pricing, and email branded quotes directly to clients." icon={FileText} />

      {/* Brand Selector */}
      <div className="bg-white border-2 border-outback-charcoal/10 p-5">
        <label className={labelCls}>Select Company / Brand</label>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(BRAND_LABELS).map(([key, label]) => {
            const isActive = brandKey === key;
            return (
              <button key={key} onClick={() => handleBrandChange(key)} className={`flex items-center gap-3 p-4 border-2 transition-all ${isActive ? 'border-outback-red bg-outback-concrete' : 'border-outback-charcoal/10 hover:border-outback-charcoal/30'}`}>
                <div className={`w-12 h-12 ${BRAND_BADGE[key]} text-white font-heading font-black text-base flex items-center justify-center shrink-0`}>
                  {profiles[key]?.logo_text || (key === 'outback' ? 'OC' : 'LL')}
                </div>
                <div className="text-left">
                  <div className={`font-heading font-black text-sm uppercase ${isActive ? 'text-outback-red' : 'text-outback-charcoal'}`}>{label}</div>
                  <div className="text-xs text-muted-foreground">{profiles[key]?.company_name || 'Loading...'}</div>
                </div>
                {isActive && <div className="ml-auto w-5 h-5 bg-outback-red text-white rounded-full flex items-center justify-center text-xs shrink-0">&#10003;</div>}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Company details auto-fill from the <Link to="/admin/company-profiles" className="text-outback-red font-medium hover:underline">Company Profiles</Link> page.</p>
      </div>

      {/* Company Info Summary */}
      {currentProfile && (
        <div className="bg-white border-2 border-outback-charcoal/10 p-5">
          <div className="flex items-center gap-2 border-b-2 border-outback-charcoal/10 pb-3 mb-4">
            <Building2 className="w-4 h-4 text-outback-red" />
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal">{currentProfile.company_name}</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><div className="text-[10px] font-bold uppercase text-muted-foreground">Phone</div><div className="text-outback-charcoal">{currentProfile.phone || '—'}</div></div>
            <div><div className="text-[10px] font-bold uppercase text-muted-foreground">Email</div><div className="text-outback-charcoal truncate">{currentProfile.email || '—'}</div></div>
            <div><div className="text-[10px] font-bold uppercase text-muted-foreground">Address</div><div className="text-outback-charcoal">{currentProfile.address || '—'}</div></div>
            <div><div className="text-[10px] font-bold uppercase text-muted-foreground">Website</div><div className="text-outback-charcoal">{currentProfile.website || '—'}</div></div>
            {currentProfile.founder_name && <div><div className="text-[10px] font-bold uppercase text-muted-foreground">Representative</div><div className="text-outback-charcoal">{currentProfile.founder_name}, {currentProfile.founder_title}</div></div>}
            {currentProfile.duns && <div><div className="text-[10px] font-bold uppercase text-muted-foreground">D-U-N-S</div><div className="text-outback-charcoal">{currentProfile.duns}</div></div>}
            {currentProfile.ein && <div><div className="text-[10px] font-bold uppercase text-muted-foreground">EIN</div><div className="text-outback-charcoal">{currentProfile.ein}</div></div>}
          </div>
        </div>
      )}

      {/* Result banner */}
      {result && (
        <div className="bg-white border-2 border-outback-red p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex-1">
            <div className="font-heading font-bold text-sm uppercase text-outback-charcoal">Quote Ready — {result.quote_number}</div>
            <div className="text-sm text-muted-foreground mt-1">Total: <span className="font-bold text-outback-red">${result.total.toLocaleString()}</span>{result.emailed && <span className="text-green-600 font-medium ml-3">&#10003; Emailed to {client.email}</span>}</div>
          </div>
          <button onClick={() => triggerFileDownload(result.file_url, `Quote-${result.quote_number}.pdf`)} className="h-10 px-5 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-[11px] tracking-wider flex items-center gap-2 transition-colors"><Download className="w-4 h-4" /> Download PDF</button>
        </div>
      )}

      {/* Client + Delivery / Pricing + Terms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={cardCls}>
          <h3 className="font-heading font-black text-base uppercase text-outback-charcoal border-b-2 border-outback-charcoal/10 pb-3">Client Details</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><label className={labelCls}>Client Name *</label><input className={inputCls} value={client.name} onChange={e => setClient({ ...client, name: e.target.value })} /></div>
            <div><label className={labelCls}>Email *</label><input className={inputCls} type="email" value={client.email} onChange={e => setClient({ ...client, email: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={client.phone} onChange={e => setClient({ ...client, phone: e.target.value })} /></div>
            <div className="col-span-2"><label className={labelCls}>Delivery Address</label><input className={inputCls} value={client.address} onChange={e => setClient({ ...client, address: e.target.value })} /></div>
          </div>
          <h3 className="font-heading font-black text-base uppercase text-outback-charcoal border-b-2 border-outback-charcoal/10 pb-3 pt-4">Delivery</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><label className={labelCls}>Delivery Method</label><input className={inputCls} value={delivery.method} onChange={e => setDelivery({ ...delivery, method: e.target.value })} /></div>
            <div><label className={labelCls}>Handling Days</label><input className={inputCls} value={delivery.handling_days} onChange={e => setDelivery({ ...delivery, handling_days: e.target.value })} /></div>
            <div><label className={labelCls}>Transit Time</label><input className={inputCls} value={delivery.transit_days} onChange={e => setDelivery({ ...delivery, transit_days: e.target.value })} /></div>
            <div className="col-span-2"><label className={labelCls}>Estimated Arrival</label><input className={inputCls} value={delivery.estimated_arrival} onChange={e => setDelivery({ ...delivery, estimated_arrival: e.target.value })} /></div>
          </div>
        </div>
        <div className={cardCls}>
          <h3 className="font-heading font-black text-base uppercase text-outback-charcoal border-b-2 border-outback-charcoal/10 pb-3">Pricing</h3>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>Shipping Cost ($)</label><input type="number" min="0" step="0.01" className={inputCls} value={shippingCost} onChange={e => setShippingCost(e.target.value)} /></div>
            <div><label className={labelCls}>Discount ($)</label><input type="number" min="0" step="0.01" className={inputCls} value={discount} onChange={e => setDiscount(e.target.value)} /></div>
            <div><label className={labelCls}>Tax ($)</label><input type="number" min="0" step="0.01" className={inputCls} value={tax} onChange={e => setTax(e.target.value)} /></div>
            <div><label className={labelCls}>Quote Validity (Days)</label><input type="number" min="1" className={inputCls} value={validityDays} onChange={e => setValidityDays(e.target.value)} /></div>
          </div>
          <div className="bg-outback-concrete p-4 mt-3 flex items-center justify-between">
            <span className="font-heading font-bold text-sm uppercase text-outback-charcoal">Total</span>
            <span className="font-heading font-black text-xl text-outback-red">${total.toLocaleString()}</span>
          </div>
          <h3 className="font-heading font-black text-base uppercase text-outback-charcoal border-b-2 border-outback-charcoal/10 pb-3 pt-4">Payment Terms &amp; Notes</h3>
          <div><label className={labelCls}>Payment Terms</label><textarea className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white min-h-[80px]" value={paymentTerms} onChange={e => setPaymentTerms(e.target.value)} /></div>
          <div><label className={labelCls}>Additional Notes</label><textarea className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white min-h-[60px]" placeholder="Any extra notes for the client" value={notes} onChange={e => setNotes(e.target.value)} /></div>
        </div>
      </div>

      {/* Quoted Items */}
      <div className="bg-white border-2 border-outback-charcoal/10 p-5 space-y-6">
        <div className="flex items-center justify-between border-b-2 border-outback-charcoal/10 pb-3">
          <h3 className="font-heading font-black text-base uppercase text-outback-charcoal">Quoted Items</h3>
          <button onClick={addItem} className="h-9 px-4 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5 transition-colors"><Plus className="w-3.5 h-3.5" /> Add Item</button>
        </div>
        {items.map((item, idx) => (
          <div key={idx} className="border-2 border-outback-charcoal/10 p-4 space-y-3 relative">
            <div className="flex items-center justify-between">
              <span className="font-heading font-bold text-xs uppercase text-outback-red">Item {idx + 1}</span>
              {items.length > 1 && <button onClick={() => removeItem(idx)} className="text-muted-foreground hover:text-outback-red"><Trash2 className="w-4 h-4" /></button>}
            </div>
            <div>
              <label className={labelCls}>Smart Product Search</label>
              <QuoteProductSearch onSelect={(p) => handleProductSelect(idx, p)} />
            </div>
            {item.image && (
              <div className="flex items-center gap-3 bg-outback-concrete p-3">
                <img src={item.image} alt="" className="w-16 h-16 object-cover" />
                <div className="text-xs text-muted-foreground">
                  <ImageIcon className="w-3 h-3 inline mr-1" /> Product image imported from catalog
                  {item.product_link && <a href={item.product_link} target="_blank" rel="noopener noreferrer" className="ml-2 text-outback-red hover:underline inline-flex items-center gap-1">View on site <ExternalLink className="w-3 h-3" /></a>}
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-3"><label className={labelCls}>Product Name</label><input className={inputCls} value={item.name} onChange={e => updateItem(idx, 'name', e.target.value)} /></div>
              <div className="md:col-span-3"><label className={labelCls}>Description</label><textarea className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white min-h-[60px]" value={item.description} onChange={e => updateItem(idx, 'description', e.target.value)} /></div>
              <div><label className={labelCls}>Quantity</label><input type="number" min="1" className={inputCls} value={item.qty} onChange={e => updateItem(idx, 'qty', e.target.value)} /></div>
              <div><label className={labelCls}>Final Agreed Price ($)</label><input type="number" min="0" step="0.01" className={inputCls} value={item.unit_price} onChange={e => updateItem(idx, 'unit_price', e.target.value)} /></div>
              <div><label className={labelCls}>Line Total</label><div className="h-10 px-3 flex items-center font-bold text-outback-red text-sm border border-outback-charcoal/15 bg-outback-concrete">${((Number(item.unit_price) || 0) * (Number(item.qty) || 1)).toLocaleString()}</div></div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={labelCls + ' mb-0'}>Specifications (Category → Details)</label>
                <button onClick={() => addSpec(idx)} className="text-[10px] font-heading font-bold uppercase text-outback-red hover:underline flex items-center gap-1"><Plus className="w-3 h-3" /> Add</button>
              </div>
              {(item.specifications || []).map((spec, sIdx) => (
                <div key={sIdx} className="flex gap-2 mb-2">
                  <input className={inputCls + ' flex-1'} placeholder="Category" value={spec?.[0] || ''} onChange={e => updateSpec(idx, sIdx, 0, e.target.value)} />
                  <input className={inputCls + ' flex-[2]'} placeholder="Details" value={spec?.[1] || ''} onChange={e => updateSpec(idx, sIdx, 1, e.target.value)} />
                  <button onClick={() => removeSpec(idx, sIdx)} className="px-2 text-muted-foreground hover:text-outback-red"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div><label className={labelCls}>What's Included (one per line)</label><textarea className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-xs focus:border-outback-red focus:outline-none bg-white min-h-[80px]" value={(item.included_items || []).join('\n')} onChange={e => updateListField(idx, 'included_items', e.target.value)} /></div>
              <div><label className={labelCls}>Key Benefits (one per line)</label><textarea className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-xs focus:border-outback-red focus:outline-none bg-white min-h-[80px]" value={(item.key_benefits || []).join('\n')} onChange={e => updateListField(idx, 'key_benefits', e.target.value)} /></div>
              <div><label className={labelCls}>Not Included (one per line)</label><textarea className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-xs focus:border-outback-red focus:outline-none bg-white min-h-[80px]" value={(item.not_included || []).join('\n')} onChange={e => updateListField(idx, 'not_included', e.target.value)} /></div>
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={() => generateQuote(false)} disabled={loading || profilesLoading} className="flex-1 h-12 bg-outback-charcoal hover:bg-outback-red disabled:opacity-40 text-white font-heading font-bold uppercase text-sm tracking-wider flex items-center justify-center gap-2 transition-colors">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />} Generate PDF Quote
        </button>
        <button onClick={() => generateQuote(true)} disabled={loading || profilesLoading} className="flex-1 h-12 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-sm tracking-wider flex items-center justify-center gap-2 transition-colors">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mail className="w-5 h-5" />} Generate &amp; Email to Client
        </button>
      </div>
    </div>
  );
}