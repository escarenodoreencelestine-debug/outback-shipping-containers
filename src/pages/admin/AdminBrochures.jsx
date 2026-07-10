import React, { useState, useEffect } from 'react';
import { FileText, Download, Loader2, Building2, Sparkles, Mail, Eye, Copy } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { triggerFileDownload } from '@/utils/fileDownload';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import QuoteProductSearch from '@/components/admin/QuoteProductSearch';

const BRAND_LABELS = { outback: 'Outback Shipping Containers', leaselane: 'Lease Lane Containers' };
const BRAND_BADGE = { outback: 'bg-outback-red', leaselane: 'bg-[#E20B13]' };

export default function AdminBrochures() {
  const { toast } = useToast();
  const [brandKey, setBrandKey] = useState('leaselane');
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [emailModal, setEmailModal] = useState(false);
  const [clientEmail, setClientEmail] = useState('');
  const [emailing, setEmailing] = useState(false);

  const handleProductSelect = (p) => {
    setProduct(p);
    setResult(null);
  };

  const generateBrochure = async (sendEmail = false, email = '') => {
    if (!product) { toast({ title: 'Select a product first', variant: 'destructive' }); return; }
    setLoading(true);
    if (sendEmail) setEmailing(true);
    try {
      const payload = { product_id: product.id, brand_key: brandKey };
      if (sendEmail && email) { payload.send_email = true; payload.client_email = email; }
      const res = await base44.functions.invoke('generateBrochure', payload);
      const data = res.data || res;
      if (data.error) throw new Error(data.error);
      setResult(data);
      if (sendEmail) {
        toast({ title: 'Brochure generated & emailed', description: `Sent to ${email}` });
        setEmailModal(false);
        setClientEmail('');
      } else {
        toast({ title: 'Brochure generated', description: data.product_name });
      }
    } catch (e) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
    setLoading(false);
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
      <AdminPageHeader title="Brochure Generator" subtitle="Generate branded PDF product brochures for either company — download or email directly to clients." icon={FileText} />

      {/* Brand selection */}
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

      {/* Product search */}
      <div className="bg-white border-2 border-outback-charcoal/10 p-5">
        <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-4">Select Product</h3>
        <QuoteProductSearch onSelect={handleProductSelect} />
        {product && (
          <div className="mt-4 flex gap-4 bg-outback-concrete p-4">
            {product.images?.[0] && <img src={product.images[0]} alt="" className="w-24 h-24 object-cover shrink-0" />}
            <div className="flex-1 min-w-0">
              <div className="font-heading font-bold text-sm text-outback-charcoal">{product.name}</div>
              <div className="text-xs text-muted-foreground mt-1">{product.sku && `SKU: ${product.sku} · `}{product.category}{product.size && ` · ${product.size}`}{product.condition && ` · ${product.condition}`}</div>
              <div className="text-sm font-bold text-outback-red mt-1">${(product.sale_price || product.price || 0).toLocaleString()}</div>
              {product.short_description && <div className="text-xs text-muted-foreground mt-2 line-clamp-2">{product.short_description}</div>}
            </div>
          </div>
        )}
      </div>

      {/* Generate button */}
      {product && !result && (
        <button onClick={() => generateBrochure(false)} disabled={loading} className="w-full h-14 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-sm tracking-wider flex items-center justify-center gap-3 transition-colors">
          {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating Brochure...</> : <><Sparkles className="w-5 h-5" /> Generate {BRAND_LABELS[brandKey]} Brochure</>}
        </button>
      )}

      {/* Result */}
      {result && (
        <div className="bg-white border-2 border-outback-red p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 flex items-center justify-center"><span className="text-green-600 text-xl">&#10003;</span></div>
            <div>
              <h3 className="font-heading font-black text-lg uppercase text-outback-charcoal">Brochure Ready</h3>
              <p className="text-sm text-muted-foreground">
                {result.product_name} · <span className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase ${BRAND_BADGE[result.brand]} text-white`}>{BRAND_LABELS[result.brand]}</span>
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button onClick={() => triggerFileDownload(result.file_url, `Brochure-${result.product_name}.pdf`)} className="h-11 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Download className="w-4 h-4" /> Download PDF</button>
            <button onClick={() => window.open(result.file_url, '_blank')} className="h-11 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Eye className="w-4 h-4" /> Preview</button>
            <button onClick={copyLink} className="h-11 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Copy className="w-4 h-4" /> Copy Link</button>
            <button onClick={() => setEmailModal(true)} className="h-11 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Mail className="w-4 h-4" /> Email to Client</button>
          </div>
        </div>
      )}

      {/* Email modal */}
      {emailModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setEmailModal(false)}>
          <div className="bg-white max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-4">Email Brochure to Client</h3>
            <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Client Email Address</label>
            <input type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} placeholder="client@example.com" className="w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setEmailModal(false)} className="flex-1 h-10 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider transition-colors">Cancel</button>
              <button onClick={() => generateBrochure(true, clientEmail)} disabled={!clientEmail || emailing} className="flex-1 h-10 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors">
                {emailing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}