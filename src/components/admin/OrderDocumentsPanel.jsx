import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { FileText, Download, Mail, Loader2, Truck } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { triggerFileDownload } from '@/utils/fileDownload';

export default function OrderDocumentsPanel({ order, onRefresh }) {
  const [loading, setLoading] = useState(null);
  const [emailing, setEmailing] = useState(null);
  const [companyEmail, setCompanyEmail] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    base44.entities.CompanyProfile.filter({}, '-created_date', 10).then(profiles => {
      const defaultProfile = profiles.find(p => p.is_default) || profiles[0];
      if (defaultProfile) setCompanyEmail(defaultProfile.email || '');
    }).catch(() => {});
  }, []);

  const generateDoc = async (type) => {
    setLoading(type);
    try {
      const fnName = type === 'invoice' ? 'generateInvoice' : 'generateBillOfSale';
      const res = await base44.functions.invoke(fnName, { order_id: order.id, send_email: false });
      const data = res.data || res;
      if (data.error) throw new Error(data.error);
      toast({ title: `${type === 'invoice' ? 'Invoice' : 'Bill of Sale'} generated`, description: 'Document is ready for review.' });
      onRefresh();
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Could not generate document.', variant: 'destructive' });
    }
    setLoading(null);
  };

  const emailClient = async (documentId, type) => {
    if (!documentId) { toast({ title: 'No document', description: 'Generate the document first.', variant: 'destructive' }); return; }
    const key = type + '_client';
    setEmailing(key);
    try {
      const res = await base44.functions.invoke('resendDocument', { document_id: documentId, email: order.customer_email });
      const data = res.data || res;
      if (data.error) throw new Error(data.error);
      toast({ title: 'Emailed to client', description: order.customer_email });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Could not send email.', variant: 'destructive' });
    }
    setEmailing(null);
  };

  const emailShipping = async () => {
    if (!companyEmail) { toast({ title: 'No email', description: 'Company email not configured in Company Profiles.', variant: 'destructive' }); return; }
    setEmailing('shipping');
    try {
      const res = await base44.functions.invoke('sendShippingNotification', { order_id: order.id, email: companyEmail });
      const data = res.data || res;
      if (data.error) throw new Error(data.error);
      toast({ title: 'Emailed to shipping team', description: companyEmail });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Could not send email.', variant: 'destructive' });
    }
    setEmailing(null);
  };

  const renderSection = (type, title) => {
    const pdfUrl = type === 'invoice' ? order.invoice_pdf_url : order.bill_of_sale_pdf_url;
    const docId = type === 'invoice' ? order.invoice_document_id : order.bill_of_sale_document_id;
    const docNum = type === 'invoice' ? order.invoice_number : null;
    const isLoading = loading === type;
    const fileLabel = type === 'invoice' ? 'Invoice' : 'BillOfSale';

    return (
      <div className="border-t-2 border-outback-charcoal/10 pt-4">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="w-4 h-4 text-outback-red" />
          <h3 className="font-heading font-bold text-sm uppercase text-outback-charcoal">{title}</h3>
          {pdfUrl && <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-green-100 text-green-700 rounded">Ready</span>}
        </div>
        {pdfUrl ? (
          <div className="space-y-3">
            <div className="bg-outback-concrete rounded-lg p-3 flex items-center gap-3">
              <FileText className="w-5 h-5 text-outback-red shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-outback-charcoal">{docNum ? `Invoice ${docNum}` : title} ready</div>
                <div className="text-xs text-muted-foreground">Review and send when ready</div>
              </div>
              <button
                onClick={() => triggerFileDownload(pdfUrl, `${fileLabel}-${order.order_number || order.id}.pdf`)}
                className="h-8 px-3 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-[10px] tracking-wider rounded-lg flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => emailClient(docId, type)}
                disabled={emailing === type + '_client'}
                className="flex-1 h-10 bg-outback-red hover:bg-red-700 disabled:opacity-40 text-white font-heading font-bold uppercase text-[11px] tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                {emailing === type + '_client' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Email to Client
              </button>
              <button
                onClick={() => generateDoc(type)}
                disabled={isLoading}
                className="h-10 px-4 border-2 border-outback-charcoal/20 hover:bg-outback-concrete disabled:opacity-40 text-outback-charcoal font-heading font-bold uppercase text-[11px] tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />} Regenerate
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => generateDoc(type)}
            disabled={isLoading}
            className="w-full h-10 bg-outback-charcoal hover:bg-outback-red disabled:opacity-40 text-white font-heading font-bold uppercase text-[11px] tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />} Generate {title}
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      {renderSection('invoice', 'Invoice')}
      {renderSection('bos', 'Bill of Sale')}
      {(order.invoice_pdf_url || order.bill_of_sale_pdf_url) && (
        <div className="border-t-2 border-outback-charcoal/10 pt-4">
          <button
            onClick={emailShipping}
            disabled={emailing === 'shipping'}
            className="w-full h-10 bg-outback-charcoal hover:bg-outback-red disabled:opacity-40 text-white font-heading font-bold uppercase text-[11px] tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            {emailing === 'shipping' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />} Email All Documents to Shipping Team
          </button>
        </div>
      )}
    </>
  );
}