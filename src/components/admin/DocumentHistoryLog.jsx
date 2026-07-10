import React, { useState, useEffect } from 'react';
import { Download, Mail, Eye, Loader2, FileText, Receipt } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { triggerFileDownload } from '@/utils/fileDownload';

const BRAND_BADGE = { outback: 'bg-outback-red', leaselane: 'bg-[#E20B13]' };
const BRAND_LABEL = { outback: 'OC', leaselane: 'LL' };

export default function DocumentHistoryLog({ documentType, refreshKey }) {
  const { toast } = useToast();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resendId, setResendId] = useState(null);
  const [resendEmail, setResendEmail] = useState('');
  const [sending, setSending] = useState(false);

  const fetchRecords = () => {
    setLoading(true);
    base44.entities.GeneratedDocument.filter({ document_type: documentType }, '-created_date', 50)
      .then(setRecords)
      .catch(() => setRecords([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRecords(); }, [refreshKey, documentType]);

  const handleResend = async () => {
    if (!resendEmail) return;
    setSending(true);
    try {
      const res = await base44.functions.invoke('resendDocument', { document_id: resendId, email: resendEmail });
      const d = res.data || res;
      if (d.error) throw new Error(d.error);
      toast({ title: 'Document resent', description: 'Sent to ' + resendEmail });
      setResendId(null);
      setResendEmail('');
      fetchRecords();
    } catch (e) {
      toast({ title: 'Resend failed', description: e.message, variant: 'destructive' });
    }
    setSending(false);
  };

  const title = documentType === 'proposal' ? 'Proposals' : 'Invoices';
  const Icon = documentType === 'proposal' ? FileText : Receipt;

  return (
    <div className="bg-white border-2 border-outback-charcoal/10">
      <div className="flex items-center justify-between p-4 border-b-2 border-outback-charcoal/10">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-outback-red" />
          <h3 className="font-heading font-black text-sm uppercase text-outback-charcoal">History — Generated {title}</h3>
        </div>
        <span className="text-xs text-muted-foreground">{records.length} document{records.length !== 1 ? 's' : ''}</span>
      </div>

      {loading ? (
        <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-outback-red" /></div>
      ) : records.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">No {title.toLowerCase()} generated yet.</div>
      ) : (
        <div className="divide-y divide-outback-charcoal/5 max-h-[500px] overflow-y-auto">
          {records.map(rec => (
            <div key={rec.id} className="p-4 flex items-center gap-4 hover:bg-outback-concrete/50 transition-colors">
              <div className={`w-10 h-10 ${BRAND_BADGE[rec.brand_key] || 'bg-outback-charcoal'} text-white font-heading font-black text-xs flex items-center justify-center shrink-0`}>
                {BRAND_LABEL[rec.brand_key] || '?'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-heading font-bold text-sm text-outback-charcoal">{rec.document_number}</span>
                  {rec.emailed && <span className="text-[10px] text-green-600 font-bold uppercase bg-green-50 px-1.5 py-0.5">Emailed</span>}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {rec.client_name}{rec.product_name ? ' · ' + rec.product_name : ''}{rec.total ? ' · $' + Number(rec.total).toLocaleString() : ''}
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5">
                  {new Date(rec.created_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  {rec.client_email ? ' · ' + rec.client_email : ''}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => triggerFileDownload(rec.pdf_url, `${rec.document_number}.pdf`)} className="w-8 h-8 flex items-center justify-center text-outback-charcoal hover:bg-outback-concrete transition-colors" title="Download PDF"><Download className="w-4 h-4" /></button>
                <button onClick={() => window.open(rec.pdf_url, '_blank')} className="w-8 h-8 flex items-center justify-center text-outback-charcoal hover:bg-outback-concrete transition-colors" title="Preview"><Eye className="w-4 h-4" /></button>
                <button onClick={() => { setResendId(rec.id); setResendEmail(rec.client_email || ''); }} className="w-8 h-8 flex items-center justify-center text-outback-red hover:bg-red-50 transition-colors" title="Resend Email"><Mail className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {resendId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setResendId(null)}>
          <div className="bg-white max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-heading font-black text-base uppercase text-outback-charcoal mb-4">Resend Document</h3>
            <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">Recipient Email</label>
            <input type="email" value={resendEmail} onChange={e => setResendEmail(e.target.value)} placeholder="client@example.com" className="w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setResendId(null)} className="flex-1 h-10 bg-white border-2 border-outback-charcoal/15 hover:border-outback-red text-outback-charcoal font-heading font-bold uppercase text-xs tracking-wider transition-colors">Cancel</button>
              <button onClick={handleResend} disabled={!resendEmail || sending} className="flex-1 h-10 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-colors">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}