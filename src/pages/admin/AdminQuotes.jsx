import React, { useState, useEffect } from 'react';
import { FileText, Download, Mail, Loader2, Building2, Sparkles, ChevronRight, ChevronLeft, History, Copy, Eye, Plus, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { triggerFileDownload } from '@/utils/fileDownload';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import QuoteProductSearch from '@/components/admin/QuoteProductSearch';
import QuoteStepper from '@/components/admin/QuoteStepper';
import ConversationUpload from '@/components/admin/ConversationUpload';
import QuoteReview from '@/components/admin/QuoteReview';
import { ANALYSIS_SCHEMA, buildAnalysisPrompt } from '@/utils/quoteAnalysis';

const BRAND_LABELS = { outback: 'Outback Shipping Containers', leaselane: 'Lease Lane Containers' };
const BRAND_BADGE = { outback: 'bg-outback-red', leaselane: 'bg-[#E20B13]' };
const DEFAULT_CLIENT = { name: '', email: '', phone: '', address: '' };
const DEFAULT_DELIVERY = { method: 'Flatbed Truck (Standard Tilt-Bed Freight)', handling_days: '1-3 Business Days', transit_days: '3-7 Business Days', estimated_arrival: '4-10 Business Days' };
const EMPTY_MODS = { additions: [], changes: [], unconfirmed: [], conflicts: [], alreadyIncluded: [] };

function buildSpecs(product) {
  const specs = [];
  if (product.sku) specs.push(['SKU', product.sku]);
  if (product.condition) specs.push(['Condition', product.condition]);
  if (product.size) specs.push(['Size', product.size]);
  if (product.category) specs.push(['Category', product.category]);
  if (product.warranty) specs.push(['Warranty', product.warranty]);
  if (product.specifications) Object.entries(product.specifications).forEach(([k, v]) => { if (v != null) specs.push([k, String(v)]); });
  if (product.dimensions) Object.entries(product.dimensions).forEach(([k, v]) => { if (v != null) specs.push([k.charAt(0).toUpperCase() + k.slice(1), String(v)]); });
  const url = typeof window !== 'undefined' ? `${window.location.origin}/product/${product.id}` : `/product/${product.id}`;
  specs.push(['Product Link', url]);
  return specs;
}

export default function AdminQuotes() {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [brandKey, setBrandKey] = useState('outback');
  const [profiles, setProfiles] = useState({});
  const [profilesLoading, setProfilesLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [conversationFiles, setConversationFiles] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [client, setClient] = useState(DEFAULT_CLIENT);
  const [modifications, setModifications] = useState(EMPTY_MODS);
  const [unitPrice, setUnitPrice] = useState(0);
  const [qty, setQty] = useState(1);
  const [shippingCost, setShippingCost] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [validityDays, setValidityDays] = useState(30);
  const [paymentTerms, setPaymentTerms] = useState('');
  const [delivery, setDelivery] = useState(DEFAULT_DELIVERY);
  const [notes, setNotes] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [quoteRecords, setQuoteRecords] = useState([]);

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
    loadQuoteRecords();
  }, []);

  const loadQuoteRecords = () => {
    base44.entities.QuoteRecord.list('-created_date', 8)
      .then(setQuoteRecords)
      .catch(() => {});
  };

  const handleBrandChange = (key) => {
    setBrandKey(key);
    const p = profiles[key];
    if (p) setPaymentTerms(p.payment_terms || '');
  };

  const handleProductSelect = (p) => {
    setProduct(p);
    if (p) {
      setUnitPrice(p.sale_price || p.price || 0);
      setQty(1);
      if (p.delivery_estimate) setDelivery(prev => ({ ...prev, estimated_arrival: p.delivery_estimate }));
    }
  };

  const analyzeConversation = async (skipUpload = false) => {
    if (!product) { toast({ title: 'Select a product first', variant: 'destructive' }); return; }
    if (!skipUpload && conversationFiles.length === 0) {
      toast({ title: 'Upload conversation files', description: 'Or click "Skip — Enter Manually"', variant: 'destructive' });
      return;
    }
    setAnalyzing(true);
    try {
      let result = null;
      if (!skipUpload) {
        const signedUrls = [];
        for (const file of conversationFiles) {
          if (file.url) { signedUrls.push(file.url); }
          else {
            const res = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: file.uri });
            signedUrls.push(res.signed_url);
          }
        }
        const profile = profiles[brandKey] || {};
        const llmRes = await base44.integrations.Core.InvokeLLM({
          prompt: buildAnalysisPrompt(product, profile),
          file_urls: signedUrls,
          response_json_schema: ANALYSIS_SCHEMA,
          model: 'claude_sonnet_4_6',
        });
        result = llmRes;
        setAnalysis(result);
        // Auto-fill client info
        const ci = result.client_info || {};
        setClient({
          name: ci.name || '',
          email: ci.email || '',
          phone: ci.phone || '',
          address: [ci.address, ci.zip_code].filter(Boolean).join(' '),
        });
        // Auto-fill modifications
        const comp = result.comparison || {};
        setModifications({
          additions: (comp.requested_additions || []).map(m => ({ feature: m.feature || '', cost: m.estimated_cost || 0, notes: m.notes || '' })),
          changes: (comp.requested_changes || []).map(m => ({ feature: m.feature || '', change_from: m.change_from || '', change_to: m.change_to || '', cost: m.estimated_cost || 0, notes: m.notes || '' })),
          unconfirmed: comp.unconfirmed || [],
          conflicts: comp.conflicts || [],
          alreadyIncluded: comp.already_included || [],
        });
        // Auto-fill notes & delivery
        if (result.special_instructions) setNotes(result.special_instructions);
        if (result.delivery_requirements) setDelivery(prev => ({ ...prev, method: result.delivery_requirements }));
        if (result.product_request?.quantity) {
          const q = parseInt(result.product_request.quantity);
          if (!isNaN(q) && q > 0) setQty(q);
        }
        if (result.deadline) setInternalNotes('Client deadline: ' + result.deadline);
      }
      setStep(4);
      toast({ title: skipUpload ? 'Manual mode' : 'Analysis complete', description: skipUpload ? 'Enter details manually' : 'Review extracted information below' });
    } catch (e) {
      toast({ title: 'Analysis failed', description: e.message, variant: 'destructive' });
    }
    setAnalyzing(false);
  };

  const buildItems = () => {
    const items = [{
      name: product.name,
      description: product.short_description || product.description || '',
      qty: Number(qty) || 1,
      unit_price: Number(unitPrice) || 0,
      specifications: buildSpecs(product),
      included_items: [...(product.features || []), ...(modifications.alreadyIncluded || [])],
      key_benefits: product.applications || [],
      not_included: ['Site-specific preparations (level foundation, utility connections)', 'Offloading equipment if required'],
      image: product.images?.[0] || '',
      product_link: `${window.location.origin}/product/${product.id}`,
    }];
    (modifications.additions || []).filter(m => (Number(m.cost) || 0) > 0).forEach(m => {
      items.push({ name: `Addition: ${m.feature}`, description: m.notes || '', qty: 1, unit_price: Number(m.cost) || 0 });
    });
    (modifications.changes || []).filter(m => (Number(m.cost) || 0) > 0).forEach(m => {
      items.push({ name: `Change: ${m.feature}`, description: `${m.change_from || 'standard'} → ${m.change_to || 'custom'}`, qty: 1, unit_price: Number(m.cost) || 0 });
    });
    return items;
  };

  const generateQuote = async (sendEmail) => {
    if (!client.name || !client.email) { toast({ title: 'Missing client info', description: 'Name and email required', variant: 'destructive' }); return; }
    setLoading(true);
    try {
      const items = buildItems();
      const profile = profiles[brandKey] || {};
      const modCosts = [...(modifications.additions || []), ...(modifications.changes || [])].reduce((s, m) => s + (Number(m.cost) || 0), 0);
      const subtotal = (Number(unitPrice) || 0) * (Number(qty) || 1) + modCosts;
      const total = subtotal + (Number(shippingCost) || 0) - (Number(discount) || 0) + (Number(tax) || 0);
      const payload = {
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
      const res = await base44.functions.invoke('generateQuote', payload);
      const data = res.data || res;
      if (data.error) throw new Error(data.error);
      setResult(data);
      // Save to QuoteRecord
      await base44.entities.QuoteRecord.create({
        quote_number: data.quote_number,
        brand_key: brandKey,
        company_name: profile.company_name,
        status: sendEmail ? 'sent' : 'generated',
        client_name: client.name,
        client_email: client.email,
        client_phone: client.phone,
        client_address: client.address,
        product_id: product?.id,
        product_name: product?.name,
        product_snapshot: product,
        items,
        conversation_files: conversationFiles.map(f => f.uri),
        ai_analysis: analysis,
        shipping_cost: Number(shippingCost) || 0,
        discount: Number(discount) || 0,
        tax: Number(tax) || 0,
        total: data.total,
        validity_days: Number(validityDays) || 30,
        payment_terms: paymentTerms,
        delivery,
        notes,
        internal_notes: internalNotes,
        pdf_url: data.file_url,
        sent_date: sendEmail ? new Date().toISOString() : null,
      });
      loadQuoteRecords();
      setStep(5);
      toast({ title: sendEmail ? 'Quote generated & emailed' : 'Quote generated', description: `#${data.quote_number} · $${data.total.toLocaleString()}` });
    } catch (e) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
    setLoading(false);
  };

  const copyLink = () => {
    if (result?.file_url) {
      navigator.clipboard.writeText(result.file_url);
      toast({ title: 'Link copied to clipboard' });
    }
  };

  const resetQuote = () => {
    setStep(1); setProduct(null); setConversationFiles([]); setAnalysis(null);
    setClient(DEFAULT_CLIENT); setModifications(EMPTY_MODS); setUnitPrice(0); setQty(1);
    setShippingCost(0); setDiscount(0); setTax(0); setNotes(''); setInternalNotes('');
    setResult(null); setDelivery(DEFAULT_DELIVERY);
  };

  const approveProposal = async (quoteId) => {
    try {
      await base44.entities.QuoteRecord.update(quoteId, { proposal_status: 'approved' });
      toast({ title: 'Proposal approved', description: 'The proposal PDF will be emailed to the client automatically. A 3-day follow-up reminder has been scheduled for the sales team.' });
      loadQuoteRecords();
    } catch (e) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
  };

  const currentProfile = profiles[brandKey];
  const inputCls = 'w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white';

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Quote Generator" subtitle="AI-assisted workflow — upload client conversations, auto-extract requirements, and generate professional branded quotes." icon={FileText} />
      <QuoteStepper current={step} onStepClick={setStep} />

      {/* Step 1: Company */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-outback-charcoal/10 p-5">
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-4">Step 1 — Select Company</h3>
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
            <p className="mt-3 text-xs text-muted-foreground">Company details auto-fill from <Link to="/admin/company-profiles" className="text-outback-red font-medium hover:underline">Company Profiles</Link>.</p>
          </div>
          <div className="flex justify-end">
            <button onClick={() => setStep(2)} className="h-10 px-6 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center gap-2 transition-colors">Next <ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      )}

      {/* Step 2: Product */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-outback-charcoal/10 p-5">
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-4">Step 2 — Select Product</h3>
            <QuoteProductSearch onSelect={handleProductSelect} />
            {product && (
              <div className="mt-4 flex gap-4 bg-outback-concrete p-4">
                {product.images?.[0] && <img src={product.images[0]} alt="" className="w-20 h-20 object-cover shrink-0" />}
                <div className="flex-1 min-w-0">
                  <div className="font-heading font-bold text-sm text-outback-charcoal">{product.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">{product.sku && `SKU: ${product.sku} · `}{product.category}{product.size && ` · ${product.size}`}{product.condition && ` · ${product.condition}`}</div>
                  <div className="text-sm font-bold text-outback-red mt-1">${(product.sale_price || product.price || 0).toLocaleString()}</div>
                </div>
              </div>
            )}
          </div>
          <div className="flex justify-between">
            <button onClick={() => setStep(1)} className="h-10 px-6 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider flex items-center gap-2 transition-colors"><ChevronLeft className="w-4 h-4" /> Back</button>
            <button onClick={() => product && setStep(3)} disabled={!product} className="h-10 px-6 bg-outback-charcoal hover:bg-outback-red disabled:opacity-40 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center gap-2 transition-colors">Next <ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      )}

      {/* Step 3: Upload */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-outback-charcoal/10 p-5">
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-1">Step 3 — Upload Client Conversation</h3>
            <p className="text-xs text-muted-foreground mb-4">Upload screenshots of texts, WhatsApp, emails, or PDFs. AI will extract client requirements and compare with product specs.</p>
            <ConversationUpload files={conversationFiles} onFilesChange={setConversationFiles} />
          </div>
          <div className="flex flex-col sm:flex-row justify-between gap-3">
            <button onClick={() => setStep(2)} className="h-10 px-6 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider flex items-center gap-2 transition-colors"><ChevronLeft className="w-4 h-4" /> Back</button>
            <div className="flex gap-3">
              <button onClick={() => analyzeConversation(true)} disabled={analyzing} className="h-10 px-5 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider transition-colors">Skip — Enter Manually</button>
              <button onClick={() => analyzeConversation(false)} disabled={analyzing || conversationFiles.length === 0} className="h-10 px-6 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center gap-2 transition-colors">
                {analyzing ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</> : <><Sparkles className="w-4 h-4" /> Analyze &amp; Prepare</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Review */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal">Step 4 — Review &amp; Edit</h3>
            <button onClick={() => setStep(3)} className="h-9 px-4 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center gap-2 transition-colors"><ChevronLeft className="w-3.5 h-3.5" /> Back</button>
          </div>
          <QuoteReview
            analysis={analysis} product={product}
            client={client} setClient={setClient}
            modifications={modifications} setModifications={setModifications}
            unitPrice={unitPrice} setUnitPrice={setUnitPrice}
            qty={qty} setQty={setQty}
            shippingCost={shippingCost} setShippingCost={setShippingCost}
            discount={discount} setDiscount={setDiscount}
            tax={tax} setTax={setTax}
            delivery={delivery} setDelivery={setDelivery}
            notes={notes} setNotes={setNotes}
            internalNotes={internalNotes} setInternalNotes={setInternalNotes}
            paymentTerms={paymentTerms} setPaymentTerms={setPaymentTerms}
            validityDays={validityDays} setValidityDays={setValidityDays}
            onGenerate={() => generateQuote(false)}
            onGenerateEmail={() => generateQuote(true)}
            loading={loading}
          />
        </div>
      )}

      {/* Step 5: Complete */}
      {step === 5 && result && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-outback-red p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-green-100 flex items-center justify-center"><span className="text-green-600 text-xl">&#10003;</span></div>
              <div>
                <h3 className="font-heading font-black text-lg uppercase text-outback-charcoal">Quote Ready</h3>
                <p className="text-sm text-muted-foreground">#{result.quote_number} · Total: <span className="font-bold text-outback-red">${result.total.toLocaleString()}</span>{result.emailed && <span className="text-green-600 font-medium ml-2">· Emailed to {client.email}</span>}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button onClick={() => triggerFileDownload(result.file_url, `Quote-${result.quote_number}.pdf`)} className="h-11 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Download className="w-4 h-4" /> Download PDF</button>
              <button onClick={() => window.open(result.file_url, '_blank')} className="h-11 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Eye className="w-4 h-4" /> Preview</button>
              <button onClick={copyLink} className="h-11 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Copy className="w-4 h-4" /> Copy Link</button>
              {!result.emailed && (
                <button onClick={() => generateQuote(true)} disabled={loading} className="h-11 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Email to Client
                </button>
              )}
            </div>
          </div>
          <button onClick={resetQuote} className="w-full h-11 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors"><Plus className="w-4 h-4" /> New Quote</button>
        </div>
      )}

      {/* Quote History */}
      {quoteRecords.length > 0 && (
        <div className="bg-white border-2 border-outback-charcoal/10 p-5">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-4 h-4 text-outback-red" />
            <h3 className="font-heading font-black text-sm uppercase text-outback-charcoal">Recent Quotes</h3>
          </div>
          <div className="space-y-2">
            {quoteRecords.map(r => (
              <div key={r.id} className="flex items-center gap-3 p-3 bg-outback-concrete hover:bg-white border border-outback-charcoal/5 transition-colors">
                <div className={`w-8 h-8 ${BRAND_BADGE[r.brand_key] || 'bg-outback-red'} text-white font-heading font-bold text-[10px] flex items-center justify-center shrink-0`}>
                  {r.brand_key === 'leaselane' ? 'LL' : 'OC'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-outback-charcoal truncate">{r.client_name} — {r.product_name || 'Product'}</div>
                  <div className="text-xs text-muted-foreground">{r.quote_number} · ${r.total?.toLocaleString() || '0'} · {new Date(r.created_date).toLocaleDateString()}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                  <span className={`text-[10px] font-heading font-bold uppercase px-2 py-1 ${r.status === 'sent' ? 'bg-green-100 text-green-700' : r.status === 'generated' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>{r.status}</span>
                  {r.proposal_status && r.proposal_status !== 'pending' && (
                    <span className={`text-[10px] font-heading font-bold uppercase px-2 py-1 ${r.proposal_status === 'sent' ? 'bg-green-100 text-green-700' : r.proposal_status === 'approved' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>PROP: {r.proposal_status}</span>
                  )}
                  {r.pdf_url && <button onClick={() => window.open(r.pdf_url, '_blank')} className="text-outback-red hover:underline text-xs font-bold" title="View Quote PDF"><Eye className="w-4 h-4" /></button>}
                  {r.proposal_pdf_url && (
                    <button onClick={() => window.open(r.proposal_pdf_url, '_blank')} className="text-blue-600 hover:underline text-xs font-bold" title="Review Proposal PDF"><FileText className="w-4 h-4" /></button>
                  )}
                  {r.proposal_pdf_url && r.proposal_status === 'generated' && (
                    <button onClick={() => approveProposal(r.id)} className="h-7 px-3 bg-outback-red hover:bg-red-700 text-white text-[10px] font-heading font-bold uppercase tracking-wider flex items-center gap-1 transition-colors">
                      <Mail className="w-3 h-3" /> Approve &amp; Send
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}