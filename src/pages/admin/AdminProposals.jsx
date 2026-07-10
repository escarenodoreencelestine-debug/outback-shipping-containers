import React, { useState, useEffect } from 'react';
import { FileText, Download, Mail, Loader2, Sparkles, ChevronRight, ChevronLeft, History, Copy, Eye, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { triggerFileDownload } from '@/utils/fileDownload';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import QuoteProductSearch from '@/components/admin/QuoteProductSearch';
import ConversationUpload from '@/components/admin/ConversationUpload';
import { PROPOSAL_ANALYSIS_SCHEMA, buildProposalAnalysisPrompt } from '@/utils/documentAnalysis';
import DocumentHistoryLog from '@/components/admin/DocumentHistoryLog';

const BRAND_LABELS = { outback: 'Outback Shipping Containers', leaselane: 'Lease Lane Containers' };
const BRAND_BADGE = { outback: 'bg-outback-red', leaselane: 'bg-[#E20B13]' };
const DEFAULT_DATA = {
  client_name: '', client_company: '', client_address: '', client_email: '',
  product_name: '', product_size: '', product_category: '', condition: '',
  project_summary: '', features: [], delivery_address: '', delivery_included: true,
  delivery_notes: '', scope_of_work: '', line_items: [], total: 0,
};

export default function AdminProposals() {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [brandKey, setBrandKey] = useState('leaselane');
  const [profiles, setProfiles] = useState({});
  const [product, setProduct] = useState(null);
  const [conversationFiles, setConversationFiles] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [data, setData] = useState(DEFAULT_DATA);
  const [featureInput, setFeatureInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [emailModal, setEmailModal] = useState(false);
  const [clientEmail, setClientEmail] = useState('');
  const [emailing, setEmailing] = useState(false);
  const [historyKey, setHistoryKey] = useState(0);

  useEffect(() => {
    base44.entities.CompanyProfile.list()
      .then(list => {
        const map = {};
        list.forEach(p => { map[p.brand_key] = p; });
        setProfiles(map);
        const def = list.find(p => p.is_default) || list.find(p => p.brand_key === 'leaselane');
        if (def) setBrandKey(def.brand_key);
      })
      .catch(() => {});
  }, []);

  const handleProductSelect = (p) => {
    setProduct(p);
    if (p) {
      setData(prev => ({
        ...prev,
        product_name: p.name,
        product_size: p.size || '',
        product_category: p.category || '',
        condition: p.condition || '',
        features: p.features || [],
        project_summary: prev.project_summary || (`This proposal outlines the specifications, features, and scope of work for the ${p.name} as discussed with the client. All features listed below are included in the customized estimate.`),
        line_items: [{ name: p.name, amount: p.sale_price || p.price || 0 }],
        total: p.sale_price || p.price || 0,
      }));
    }
  };

  const analyzeConversation = async (skipUpload = false) => {
    if (!skipUpload && conversationFiles.length === 0) {
      toast({ title: 'Upload conversation files', description: 'Or click "Skip — Enter Manually"', variant: 'destructive' });
      return;
    }
    setAnalyzing(true);
    try {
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
          prompt: buildProposalAnalysisPrompt(product, profile),
          file_urls: signedUrls,
          response_json_schema: PROPOSAL_ANALYSIS_SCHEMA,
          model: 'claude_sonnet_4_6',
        });
        setAnalysis(llmRes);
        const ci = llmRes.client_info || {};
        const di = llmRes.delivery || {};
        const pi = llmRes.product_info || {};
        setData(prev => ({
          ...prev,
          client_name: ci.name || prev.client_name,
          client_company: ci.company || '',
          client_address: ci.address || '',
          client_email: ci.email || '',
          product_name: prev.product_name || pi.name || '',
          product_size: prev.product_size || pi.size || '',
          product_category: prev.product_category || pi.category || '',
          condition: prev.condition || pi.condition || '',
          project_summary: llmRes.project_summary || prev.project_summary,
          features: llmRes.features?.length ? llmRes.features : prev.features,
          delivery_address: di.address || '',
          delivery_included: di.included !== undefined ? di.included : prev.delivery_included,
          delivery_notes: di.notes || '',
          scope_of_work: llmRes.scope_of_work || prev.scope_of_work,
          line_items: llmRes.line_items?.length ? llmRes.line_items : prev.line_items,
          total: llmRes.total || prev.total,
        }));
      }
      setStep(4);
      toast({ title: skipUpload ? 'Manual mode' : 'Analysis complete', description: skipUpload ? 'Enter details manually' : 'Review extracted information below' });
    } catch (e) {
      toast({ title: 'Analysis failed', description: e.message, variant: 'destructive' });
    }
    setAnalyzing(false);
  };

  const addFeature = () => {
    if (!featureInput.trim()) return;
    setData(prev => ({ ...prev, features: [...prev.features, featureInput.trim()] }));
    setFeatureInput('');
  };
  const removeFeature = (idx) => setData(prev => ({ ...prev, features: prev.features.filter((_, i) => i !== idx) }));

  const addLineItem = () => setData(prev => ({ ...prev, line_items: [...prev.line_items, { name: '', amount: 0 }] }));
  const updateLineItem = (idx, key, val) => setData(prev => ({ ...prev, line_items: prev.line_items.map((it, i) => i === idx ? { ...it, [key]: key === 'amount' ? Number(val) || 0 : val } : it) }));
  const removeLineItem = (idx) => setData(prev => ({ ...prev, line_items: prev.line_items.filter((_, i) => i !== idx) }));
  const recalcTotal = () => setData(prev => ({ ...prev, total: prev.line_items.reduce((s, i) => s + (Number(i.amount) || 0), 0) }));

  const generateProposal = async (sendEmail = false, email = '') => {
    if (!data.client_name) { toast({ title: 'Missing client name', variant: 'destructive' }); return; }
    setLoading(true);
    if (sendEmail) setEmailing(true);
    try {
      const payload = { brand_key: brandKey, data };
      if (sendEmail && email) { payload.send_email = true; payload.client_email = email; }
      const res = await base44.functions.invoke('generateProposal', payload);
      const d = res.data || res;
      if (d.error) throw new Error(d.error);
      setResult(d);
      setStep(5);
      setHistoryKey(k => k + 1);
      toast({ title: sendEmail ? 'Proposal generated & emailed' : 'Proposal generated', description: `#${d.proposal_number}` });
    } catch (e) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
    setLoading(false);
    setEmailing(false);
  };

  const copyLink = () => {
    if (result?.file_url) { navigator.clipboard.writeText(result.file_url); toast({ title: 'Link copied' }); }
  };

  const reset = () => {
    setStep(1); setProduct(null); setConversationFiles([]); setAnalysis(null);
    setData(DEFAULT_DATA); setResult(null);
  };

  const inputCls = 'w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white';

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Proposal Generator" subtitle="AI-assisted workflow — upload client conversations, auto-extract project details, and generate professional branded proposals." icon={FileText} />

      {/* Stepper */}
      <div className="flex items-center gap-1 bg-white border-2 border-outback-charcoal/10 p-2 overflow-x-auto">
        {['Company', 'Product', 'Upload', 'Review', 'Complete'].map((label, i) => (
          <React.Fragment key={label}>
            <button onClick={() => step >= i + 1 && setStep(i + 1)} className={`flex items-center gap-2 px-3 py-2 shrink-0 transition-colors ${step === i + 1 ? 'bg-outback-red text-white' : step > i + 1 ? 'text-outback-charcoal' : 'text-muted-foreground'}`}>
              <span className={`w-6 h-6 flex items-center justify-center text-xs font-bold ${step === i + 1 ? 'bg-white text-outback-red' : step > i + 1 ? 'bg-green-100 text-green-700' : 'bg-outback-concrete text-muted-foreground'}`}>{step > i + 1 ? '✓' : i + 1}</span>
              <span className="font-heading font-bold text-[10px] uppercase tracking-wider">{label}</span>
            </button>
            {i < 4 && <ChevronRight className="w-3 h-3 text-muted-foreground shrink-0" />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 1: Company */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-outback-charcoal/10 p-5">
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-4">Step 1 — Select Company</h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(BRAND_LABELS).map(([key, label]) => {
                const isActive = brandKey === key;
                return (
                  <button key={key} onClick={() => setBrandKey(key)} className={`flex items-center gap-3 p-4 border-2 transition-all ${isActive ? 'border-outback-red bg-outback-concrete' : 'border-outback-charcoal/10 hover:border-outback-charcoal/30'}`}>
                    <div className={`w-12 h-12 ${BRAND_BADGE[key]} text-white font-heading font-black text-base flex items-center justify-center shrink-0`}>
                      {profiles[key]?.logo_text || (key === 'outback' ? 'OC' : 'LL')}
                    </div>
                    <div className="text-left">
                      <div className={`font-heading font-black text-sm uppercase ${isActive ? 'text-outback-red' : 'text-outback-charcoal'}`}>{label}</div>
                      <div className="text-xs text-muted-foreground">{profiles[key]?.company_name || 'Loading...'}</div>
                    </div>
                    {isActive && <div className="ml-auto w-5 h-5 bg-outback-red text-white rounded-full flex items-center justify-center text-xs shrink-0">✓</div>}
                  </button>
                );
              })}
            </div>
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
            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="h-10 px-5 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider transition-colors">Skip — Custom Product</button>
              <button onClick={() => product && setStep(3)} disabled={!product} className="h-10 px-6 bg-outback-charcoal hover:bg-outback-red disabled:opacity-40 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center gap-2 transition-colors">Next <ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Upload */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-outback-charcoal/10 p-5">
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-1">Step 3 — Upload Client Conversation</h3>
            <p className="text-xs text-muted-foreground mb-4">Upload screenshots of texts, WhatsApp, emails, or PDFs. AI will extract project details, features, and delivery requirements.</p>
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
          <div className="bg-white border-2 border-outback-charcoal/10 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-black text-base uppercase text-outback-charcoal">Step 4 — Review &amp; Edit</h3>
              <button onClick={() => setStep(3)} className="h-9 px-4 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center gap-2 transition-colors"><ChevronLeft className="w-3.5 h-3.5" /> Back</button>
            </div>

            {analysis?.summary && (
              <div className="bg-outback-concrete p-3 border-l-4 border-outback-red mb-4">
                <p className="text-xs text-muted-foreground"><strong className="text-outback-charcoal">AI Summary:</strong> {analysis.summary}</p>
              </div>
            )}

            {/* Client info */}
            <h4 className="font-heading font-bold text-xs uppercase text-muted-foreground mb-3">Client Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
              <div><label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Name *</label><input value={data.client_name} onChange={e => setData({ ...data, client_name: e.target.value })} className={inputCls} /></div>
              <div><label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Company</label><input value={data.client_company} onChange={e => setData({ ...data, client_company: e.target.value })} className={inputCls} /></div>
              <div><label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Email</label><input type="email" value={data.client_email} onChange={e => setData({ ...data, client_email: e.target.value })} className={inputCls} /></div>
              <div><label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Delivery Address</label><input value={data.delivery_address} onChange={e => setData({ ...data, delivery_address: e.target.value })} className={inputCls} /></div>
            </div>

            {/* Project summary */}
            <h4 className="font-heading font-bold text-xs uppercase text-muted-foreground mb-3">Project Summary</h4>
            <textarea value={data.project_summary} onChange={e => setData({ ...data, project_summary: e.target.value })} rows={3} className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none mb-5" />

            {/* Features */}
            <h4 className="font-heading font-bold text-xs uppercase text-muted-foreground mb-3">Included Features &amp; Customizations</h4>
            <div className="space-y-2 mb-3">
              {data.features.map((f, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="flex-1 text-sm text-outback-charcoal bg-outback-concrete px-3 py-2">{f}</span>
                  <button onClick={() => removeFeature(idx)} className="w-8 h-8 flex items-center justify-center text-red-500 hover:bg-red-50">✕</button>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mb-5">
              <input value={featureInput} onChange={e => setFeatureInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addFeature())} placeholder="Add a feature..." className={inputCls} />
              <button onClick={addFeature} className="h-10 px-4 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-[10px] tracking-wider transition-colors">Add</button>
            </div>

            {/* Delivery */}
            <h4 className="font-heading font-bold text-xs uppercase text-muted-foreground mb-3">Delivery</h4>
            <div className="space-y-3 mb-5">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={data.delivery_included} onChange={e => setData({ ...data, delivery_included: e.target.checked })} className="w-4 h-4 accent-outback-red" /> Delivery costs included in proposal</label>
              <textarea value={data.delivery_notes} onChange={e => setData({ ...data, delivery_notes: e.target.value })} rows={2} placeholder="Delivery notes..." className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
            </div>

            {/* Scope of work */}
            <h4 className="font-heading font-bold text-xs uppercase text-muted-foreground mb-3">Scope of Work</h4>
            <textarea value={data.scope_of_work} onChange={e => setData({ ...data, scope_of_work: e.target.value })} rows={3} className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none mb-5" />

            {/* Line items */}
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-heading font-bold text-xs uppercase text-muted-foreground">Pricing Summary</h4>
              <button onClick={addLineItem} className="h-8 px-3 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center gap-1 transition-colors"><Plus className="w-3 h-3" /> Add Item</button>
            </div>
            <div className="space-y-2 mb-3">
              {data.line_items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input value={item.name} onChange={e => updateLineItem(idx, 'name', e.target.value)} placeholder="Item description" className="flex-1 h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
                  <div className="relative w-32">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                    <input type="number" value={item.amount} onChange={e => updateLineItem(idx, 'amount', e.target.value)} onBlur={recalcTotal} className="w-full h-10 pl-7 pr-3 border border-outback-charcoal/15 rounded-none text-sm text-right focus:border-outback-red focus:outline-none" />
                  </div>
                  <button onClick={() => removeLineItem(idx)} className="w-10 h-10 flex items-center justify-center text-red-500 hover:bg-red-50">✕</button>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center border-t-2 border-outback-charcoal/10 pt-3 mb-5">
              <span className="font-heading font-black uppercase text-sm">Total</span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                <input type="number" value={data.total} onChange={e => setData({ ...data, total: Number(e.target.value) || 0 })} className="w-40 h-10 pl-7 pr-3 border-2 border-outback-red rounded-none text-sm text-right font-bold focus:outline-none" />
              </div>
            </div>

            <button onClick={() => generateProposal(false)} disabled={loading} className="w-full h-14 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-sm tracking-wider flex items-center justify-center gap-3 transition-colors">
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><FileText className="w-5 h-5" /> Generate {BRAND_LABELS[brandKey]} Proposal</>}
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Complete */}
      {step === 5 && result && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-outback-red p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-green-100 flex items-center justify-center"><span className="text-green-600 text-xl">✓</span></div>
              <div>
                <h3 className="font-heading font-black text-lg uppercase text-outback-charcoal">Proposal Ready</h3>
                <p className="text-sm text-muted-foreground">#{result.proposal_number}{result.emailed && <span className="text-green-600 font-medium ml-2">· Emailed</span>}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button onClick={() => triggerFileDownload(result.file_url, `Proposal-${result.proposal_number}.pdf`)} className="h-11 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Download className="w-4 h-4" /> Download PDF</button>
              <button onClick={() => window.open(result.file_url, '_blank')} className="h-11 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Eye className="w-4 h-4" /> Preview</button>
              <button onClick={copyLink} className="h-11 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Copy className="w-4 h-4" /> Copy Link</button>
              {!result.emailed && (
                <button onClick={() => { setClientEmail(data.client_email || ''); setEmailModal(true); }} className="h-11 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-[10px] tracking-wider flex items-center justify-center gap-2 transition-colors"><Mail className="w-4 h-4" /> Email to Client</button>
              )}
            </div>
          </div>
          <button onClick={reset} className="w-full h-11 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors"><Plus className="w-4 h-4" /> New Proposal</button>
        </div>
      )}

      {/* Email modal */}
      {emailModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setEmailModal(false)}>
          <div className="bg-white max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-4">Email Proposal to Client</h3>
            <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Client Email Address</label>
            <input type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} placeholder="client@example.com" className={inputCls} />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setEmailModal(false)} className="flex-1 h-10 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider transition-colors">Cancel</button>
              <button onClick={() => generateProposal(true, clientEmail)} disabled={!clientEmail || emailing} className="flex-1 h-10 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors">
                {emailing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History log */}
      <DocumentHistoryLog documentType="proposal" refreshKey={historyKey} />
    </div>
  );
}