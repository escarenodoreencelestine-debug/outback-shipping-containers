import React, { useState } from 'react';
import { AlertTriangle, Check, Plus, Trash2, ChevronDown, ChevronUp, FileText, Mail, Loader2, Download } from 'lucide-react';
import ConfidenceBadge from '@/components/admin/ConfidenceBadge';

const inputCls = 'w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white';
const labelCls = 'block text-[11px] font-heading font-bold uppercase tracking-wider text-outback-charcoal/60 mb-1';
const cardCls = 'bg-white border-2 border-outback-charcoal/10 p-5 space-y-3';

export default function QuoteReview({
  analysis, product, client, setClient,
  modifications, setModifications,
  unitPrice, setUnitPrice, qty, setQty,
  shippingCost, setShippingCost, discount, setDiscount, tax, setTax,
  delivery, setDelivery,
  notes, setNotes, internalNotes, setInternalNotes,
  paymentTerms, setPaymentTerms, validityDays, setValidityDays,
  onGenerate, onGenerateEmail, loading,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const conf = analysis?.confidence || {};
  const comp = modifications || { additions: [], changes: [], unconfirmed: [], conflicts: [], alreadyIncluded: [] };

  const modCosts = [...(comp.additions || []), ...(comp.changes || [])].reduce((s, m) => s + (Number(m.cost) || 0), 0);
  const subtotal = (Number(unitPrice) || 0) * (Number(qty) || 1) + modCosts;
  const total = subtotal + (Number(shippingCost) || 0) - (Number(discount) || 0) + (Number(tax) || 0);

  const updateMod = (field, idx, key, val) => {
    setModifications(prev => ({
      ...prev,
      [field]: (prev[field] || []).map((m, i) => i === idx ? { ...m, [key]: val } : m),
    }));
  };
  const removeMod = (field, idx) => {
    setModifications(prev => ({ ...prev, [field]: (prev[field] || []).filter((_, i) => i !== idx) }));
  };
  const addAddition = () => {
    setModifications(prev => ({ ...prev, additions: [...(prev.additions || []), { feature: '', cost: 0, notes: '' }] }));
  };
  const approveUnconfirmed = (idx) => {
    const item = (comp.unconfirmed || [])[idx];
    setModifications(prev => ({
      ...prev,
      unconfirmed: (prev.unconfirmed || []).filter((_, i) => i !== idx),
      additions: [...(prev.additions || []), { feature: item?.feature || '', cost: 0, notes: item?.reason || '' }],
    }));
  };

  return (
    <div className="space-y-5">
      {/* AI Summary */}
      {analysis?.summary && (
        <div className="bg-white border-2 border-outback-red/20 p-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-outback-red" />
            <h3 className="font-heading font-black text-sm uppercase text-outback-charcoal">AI Conversation Summary</h3>
          </div>
          <p className="text-sm text-outback-charcoal/80 leading-relaxed">{analysis.summary}</p>
        </div>
      )}

      {/* Client Info */}
      <div className={cardCls}>
        <h3 className="font-heading font-black text-base uppercase text-outback-charcoal border-b-2 border-outback-charcoal/10 pb-3">Client Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            ['name', 'Client Name', 'name'], ['email', 'Email', 'email'],
            ['phone', 'Phone', 'phone'], ['address', 'Delivery Address', 'address'],
          ].map(([key, label, confKey]) => (
            <div key={key}>
              <div className="flex items-center justify-between mb-1">
                <label className={labelCls + ' mb-0'}>{label}</label>
                <ConfidenceBadge level={conf[confKey]} />
              </div>
              <input className={inputCls} value={client[key] || ''} onChange={e => setClient({ ...client, [key]: e.target.value })} />
            </div>
          ))}
        </div>
      </div>

      {/* Product Info */}
      {product && (
        <div className={cardCls}>
          <h3 className="font-heading font-black text-base uppercase text-outback-charcoal border-b-2 border-outback-charcoal/10 pb-3">Selected Product</h3>
          <div className="flex gap-4">
            {product.images?.[0] && <img src={product.images[0]} alt="" className="w-20 h-20 object-cover shrink-0" />}
            <div className="flex-1 min-w-0">
              <div className="font-heading font-bold text-sm text-outback-charcoal">{product.name}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {product.sku && <span>SKU: {product.sku} · </span>}
                {product.category && <span>{product.category}</span>}
                {product.size && <span> · {product.size}</span>}
                {product.condition && <span> · {product.condition}</span>}
              </div>
              <div className="text-sm font-bold text-outback-red mt-1">${(product.sale_price || product.price || 0).toLocaleString()}</div>
            </div>
          </div>
        </div>
      )}

      {/* Already Included */}
      {(comp.alreadyIncluded?.length > 0 || (product?.features?.length > 0)) && (
        <div className="bg-white border-2 border-green-200 p-5">
          <h3 className="font-heading font-black text-sm uppercase text-green-700 mb-3 flex items-center gap-2"><Check className="w-4 h-4" /> Already Included</h3>
          <div className="flex flex-wrap gap-2">
            {(comp.alreadyIncluded?.length ? comp.alreadyIncluded : product?.features || []).map((f, i) => (
              <span key={i} className="px-3 py-1.5 bg-green-50 text-green-700 text-xs font-medium border border-green-200">{typeof f === 'string' ? f : f}</span>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">These features are standard — no additional charge.</p>
        </div>
      )}

      {/* Requested Additions */}
      <div className="bg-white border-2 border-outback-charcoal/10 p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-heading font-black text-sm uppercase text-outback-charcoal">Requested Additions</h3>
          <button onClick={addAddition} className="text-[10px] font-heading font-bold uppercase text-outback-red hover:underline flex items-center gap-1"><Plus className="w-3 h-3" /> Add</button>
        </div>
        {(comp.additions || []).length === 0 ? (
          <p className="text-xs text-muted-foreground">No additions. Click "Add" to create a custom modification.</p>
        ) : (comp.additions || []).map((m, idx) => (
          <div key={idx} className="flex flex-col md:flex-row gap-2 mb-2 pb-2 border-b border-outback-charcoal/5 last:border-0">
            <input className={inputCls + ' md:flex-1'} placeholder="Feature (e.g. Spray foam insulation)" value={m.feature || ''} onChange={e => updateMod('additions', idx, 'feature', e.target.value)} />
            <div className="flex gap-2">
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                <input type="number" min="0" step="0.01" className={inputCls + ' w-28 pl-6'} placeholder="Cost" value={m.cost || 0} onChange={e => updateMod('additions', idx, 'cost', e.target.value)} />
              </div>
              <button onClick={() => removeMod('additions', idx)} className="px-2 text-muted-foreground hover:text-outback-red"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Requested Changes */}
      {(comp.changes || []).length > 0 && (
        <div className="bg-white border-2 border-outback-charcoal/10 p-5">
          <h3 className="font-heading font-black text-sm uppercase text-outback-charcoal mb-3">Requested Changes</h3>
          {(comp.changes || []).map((m, idx) => (
            <div key={idx} className="flex flex-col md:flex-row gap-2 mb-2 pb-2 border-b border-outback-charcoal/5 last:border-0">
              <input className={inputCls + ' md:flex-1'} placeholder="Feature to change" value={m.feature || ''} onChange={e => updateMod('changes', idx, 'feature', e.target.value)} />
              <input className={inputCls + ' md:w-32'} placeholder="From" value={m.change_from || ''} onChange={e => updateMod('changes', idx, 'change_from', e.target.value)} />
              <input className={inputCls + ' md:w-32'} placeholder="To" value={m.change_to || ''} onChange={e => updateMod('changes', idx, 'change_to', e.target.value)} />
              <div className="flex gap-2">
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                  <input type="number" min="0" step="0.01" className={inputCls + ' w-24 pl-6'} value={m.cost || 0} onChange={e => updateMod('changes', idx, 'cost', e.target.value)} />
                </div>
                <button onClick={() => removeMod('changes', idx)} className="px-2 text-muted-foreground hover:text-outback-red"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Unconfirmed Items */}
      {(comp.unconfirmed || []).length > 0 && (
        <div className="bg-white border-2 border-amber-200 p-5">
          <h3 className="font-heading font-black text-sm uppercase text-amber-700 mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Needs Review — Unconfirmed Items</h3>
          {(comp.unconfirmed || []).map((m, idx) => (
            <div key={idx} className="bg-amber-50 border border-amber-200 p-3 mb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="text-sm font-medium text-outback-charcoal">{m.feature}</p>
                  <p className="text-xs text-amber-700 mt-1">⚠ {m.reason || 'Needs review'}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => approveUnconfirmed(idx)} className="text-[10px] font-heading font-bold uppercase text-green-700 hover:underline">Approve</button>
                  <button onClick={() => removeMod('unconfirmed', idx)} className="px-1 text-muted-foreground hover:text-outback-red"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Conflicts */}
      {(comp.conflicts || []).length > 0 && (
        <div className="bg-white border-2 border-red-200 p-5">
          <h3 className="font-heading font-black text-sm uppercase text-red-700 mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Conflicts / Missing Information</h3>
          {(comp.conflicts || []).map((m, idx) => (
            <div key={idx} className="bg-red-50 border border-red-200 p-3 mb-2">
              <p className="text-sm font-medium text-outback-charcoal">{m.feature}</p>
              <p className="text-xs text-red-700 mt-1">⚠ {m.conflict}</p>
            </div>
          ))}
        </div>
      )}

      {/* Pricing */}
      <div className={cardCls}>
        <h3 className="font-heading font-black text-base uppercase text-outback-charcoal border-b-2 border-outback-charcoal/10 pb-3">Pricing Breakdown</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div><label className={labelCls}>Unit Price ($)</label><input type="number" min="0" step="0.01" className={inputCls} value={unitPrice} onChange={e => setUnitPrice(e.target.value)} /></div>
          <div><label className={labelCls}>Quantity</label><input type="number" min="1" className={inputCls} value={qty} onChange={e => setQty(e.target.value)} /></div>
          <div><label className={labelCls}>Shipping ($)</label><input type="number" min="0" step="0.01" className={inputCls} value={shippingCost} onChange={e => setShippingCost(e.target.value)} /></div>
          <div><label className={labelCls}>Discount ($)</label><input type="number" min="0" step="0.01" className={inputCls} value={discount} onChange={e => setDiscount(e.target.value)} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div><label className={labelCls}>Tax / Fees ($)</label><input type="number" min="0" step="0.01" className={inputCls} value={tax} onChange={e => setTax(e.target.value)} /></div>
          <div className="flex items-end">
            <div className="w-full bg-outback-concrete p-3 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-heading font-bold uppercase text-muted-foreground">Modifications</div>
                <div className="text-sm font-bold text-outback-charcoal">${modCosts.toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-heading font-bold uppercase text-muted-foreground">Total</div>
                <div className="font-heading font-black text-xl text-outback-red">${total.toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Options */}
      <div className="bg-white border-2 border-outback-charcoal/10">
        <button onClick={() => setShowAdvanced(!showAdvanced)} className="w-full flex items-center justify-between p-4 font-heading font-bold text-sm uppercase text-outback-charcoal">
          Advanced Options {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showAdvanced && (
          <div className="p-5 pt-0 space-y-4">
            <div><label className={labelCls}>Payment Terms</label><textarea className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white min-h-[70px]" value={paymentTerms} onChange={e => setPaymentTerms(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Delivery Method</label><input className={inputCls} value={delivery.method || ''} onChange={e => setDelivery({ ...delivery, method: e.target.value })} /></div>
              <div><label className={labelCls}>Estimated Arrival</label><input className={inputCls} value={delivery.estimated_arrival || ''} onChange={e => setDelivery({ ...delivery, estimated_arrival: e.target.value })} /></div>
              <div><label className={labelCls}>Quote Validity (Days)</label><input type="number" min="1" className={inputCls} value={validityDays} onChange={e => setValidityDays(e.target.value)} /></div>
            </div>
            <div><label className={labelCls}>Client-Facing Notes</label><textarea className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white min-h-[50px]" value={notes} onChange={e => setNotes(e.target.value)} /></div>
            <div><label className={labelCls}>Internal Notes (private)</label><textarea className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-outback-concrete min-h-[50px]" placeholder="Not shown in the quote" value={internalNotes} onChange={e => setInternalNotes(e.target.value)} /></div>
          </div>
        )}
      </div>

      {/* Generate Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={onGenerate} disabled={loading} className="flex-1 h-12 bg-outback-charcoal hover:bg-outback-red disabled:opacity-40 text-white font-heading font-bold uppercase text-sm tracking-wider flex items-center justify-center gap-2 transition-colors">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />} Generate PDF Quote
        </button>
        <button onClick={onGenerateEmail} disabled={loading} className="flex-1 h-12 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-sm tracking-wider flex items-center justify-center gap-2 transition-colors">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mail className="w-5 h-5" />} Generate &amp; Email
        </button>
      </div>
    </div>
  );
}