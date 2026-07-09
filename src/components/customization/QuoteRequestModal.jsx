import React, { useState } from 'react';
import { X, Upload, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { CATEGORIES, calculateConfigPrice, buildSpecLines } from '@/utils/configuratorData';

export default function QuoteRequestModal({ open, onClose, category, config, refNumber }) {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '', fileName: '' });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (!open) return null;

  const cat = CATEGORIES.find(c => c.id === category);
  const priceData = calculateConfigPrice(category, config);
  const specLines = buildSpecLines(category, config, priceData);
  const optionsSummary = specLines.filter(l => !['Category', 'Configuration Reference', 'Estimated Build Time', 'Estimated Delivery Time', 'Estimated Total', 'External Dimensions (L×W×H)'].includes(l.label)).map(l => `${l.label}: ${l.value}`).join('\n');

  const handleSubmit = async () => {
    if (!form.name || !form.email) {
      toast({ title: 'Please enter your name and email', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      await base44.entities.ContactSubmission.create({
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject: `Custom Config Quote — ${refNumber}`,
        message: `Configuration Reference: ${refNumber}\nCategory: ${cat.label}\nEstimated Cost: $${priceData.total.toLocaleString()}\n\nSelected Options:\n${optionsSummary}\n\nCustomer Notes: ${form.notes}\n\nSpec Sheet: ${form.fileName || 'Customer will attach separately'}`,
        status: 'new',
      });
      setDone(true);
      toast({ title: 'Quote request submitted!', description: 'Our team will review your configuration.' });
    } catch {
      toast({ title: 'Submission failed', description: 'Please try again or contact us directly.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const close = () => { setDone(false); setForm({ name: '', email: '', phone: '', notes: '', fileName: '' }); onClose(); };

  return (
    <div className="fixed inset-0 z-[200] bg-black/70 flex items-center justify-center p-4" onClick={close}>
      <div className="bg-white max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="bg-outback-charcoal p-5 flex items-center justify-between">
          <div>
            <h2 className="font-heading font-black text-lg uppercase text-white">Request a Quote</h2>
            <p className="text-[10px] text-[#FFD500] font-mono uppercase tracking-wider mt-0.5">Ref: {refNumber}</p>
          </div>
          <button onClick={close} className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/10"><X className="w-5 h-5" /></button>
        </div>

        {done ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto mb-4" />
            <h3 className="font-heading font-black text-xl uppercase text-outback-charcoal mb-2">Request Received</h3>
            <p className="text-sm text-muted-foreground mb-4">Your configuration <span className="font-mono font-bold text-outback-charcoal">{refNumber}</span> has been submitted. An Outback specialist will contact you shortly with an official quotation.</p>
            <button onClick={close} className="h-11 px-8 bg-outback-charcoal text-white font-heading font-bold uppercase text-sm tracking-wider hover:bg-outback-red transition-colors">Close</button>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div className="flex items-start gap-2 bg-[#FFD500]/10 border-l-4 border-[#FFD500] p-3">
              <AlertCircle className="w-4 h-4 text-outback-charcoal shrink-0 mt-0.5" />
              <p className="text-xs text-outback-charcoal leading-relaxed">
                Please download your <strong>Specification Sheet</strong> before submitting. It contains all selections and specifications for your customized design. Attach it so our team receives your exact configuration.
              </p>
            </div>

            <div className="bg-outback-concrete p-3 border-2 border-outback-charcoal/10">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Configuration Summary</div>
              <div className="font-heading font-bold text-sm text-outback-charcoal">{cat.label}</div>
              <div className="font-mono text-xs text-outback-red font-bold">Est. ${priceData.total.toLocaleString()}</div>
            </div>

            <Field label="Full Name *">
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full h-11 px-3 border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Email *">
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full h-11 px-3 border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red" />
              </Field>
              <Field label="Phone">
                <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full h-11 px-3 border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red" />
              </Field>
            </div>
            <Field label="Notes for our team">
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} className="w-full p-3 border-2 border-outback-charcoal/10 rounded-none text-sm outline-none focus:border-outback-red resize-none" />
            </Field>

            <label className="block">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1.5 flex items-center gap-1.5"><FileText className="w-3 h-3 text-outback-red" /> Attach Specification Sheet (PDF)</div>
              <div className="border-2 border-dashed border-outback-charcoal/20 p-4 text-center cursor-pointer hover:border-outback-red transition-colors">
                <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-1" />
                <span className="text-xs text-muted-foreground">{form.fileName || 'Click to upload your downloaded spec sheet'}</span>
                <input type="file" accept=".pdf" className="hidden" onChange={e => setForm({ ...form, fileName: e.target.files?.[0]?.name || 'File attached' })} />
              </div>
            </label>

            <button onClick={handleSubmit} disabled={submitting}
              className="w-full h-12 bg-outback-red hover:bg-red-700 disabled:opacity-50 text-white font-heading font-bold uppercase text-sm tracking-wider transition-colors flex items-center justify-center gap-2">
              {submitting ? 'Submitting...' : 'Submit Quote Request'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1.5">{label}</div>
      {children}
    </label>
  );
}