import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, Truck, FileText, ArrowRight, Phone, ShieldCheck, Loader2, Download, AlertCircle, Clock, CreditCard, Landmark } from 'lucide-react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { buildOrderDocuments, uploadOrderDocuments, sendDocumentationEmail } from '@/utils/orderDocuments';
import { triggerFileDownload } from '@/utils/fileDownload';
import { getPaymentSettings } from '@/utils/paymentSettings';
import PurchaseDocsBanner from '@/components/shared/PurchaseDocsBanner';
import BankDetails from '@/components/checkout/BankDetails';

export default function OrderConfirmation() {
  const [params] = useSearchParams();
  const orderNumber = params.get('order') || 'OSC-00000000';
  const method = params.get('method') || 'bank_wire';
  const isBank = /bank|wire|ach/i.test(method);

  const [order, setOrder] = useState(null);
  const [settings, setSettings] = useState(null);
  const [docStatus, setDocStatus] = useState('preparing');
  const [docLinks, setDocLinks] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const orders = await base44.entities.Order.filter({ order_number: orderNumber });
        const o = orders && orders[0];
        if (o) setOrder(o);
        setSettings(await getPaymentSettings());
      } catch { /* ignore */ }
    })();
  }, [orderNumber]);

  useEffect(() => {
    let cancelled = false;
    if (!order) return;
    (async () => {
      try {
        const productIds = (order.items || []).map(i => i.product_id).filter(Boolean);
        const products = [];
        for (const pid of productIds) {
          try { products.push(await base44.entities.Product.get(pid)); } catch { /* skip */ }
        }
        const bundles = await buildOrderDocuments(order, products);
        const uploaded = await uploadOrderDocuments(bundles);
        const orderDate = new Date(order.created_date || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        await sendDocumentationEmail({ to: order.customer_email, customerName: order.customer_name, orderNumber, orderDate, documents: uploaded });
        if (!cancelled) { setDocLinks(uploaded); setDocStatus('sent'); }
      } catch {
        if (!cancelled) setDocStatus('error');
      }
    })();
    return () => { cancelled = true; };
  }, [order, orderNumber]);

  const total = order?.total ?? Number(params.get('total') || 0);
  const estimated = order?.estimated_delivery || null;

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-10 md:py-16">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="font-heading font-black text-3xl md:text-4xl uppercase text-outback-charcoal">Order Confirmed</h1>
          <p className="text-muted-foreground mt-3 text-sm md:text-base px-2">
            Thank you for your order. A confirmation email has been sent to <span className="font-medium text-outback-charcoal">{order?.customer_email || ''}</span>.
          </p>
        </motion.div>

        {/* Status + order number */}
        <div className="bg-outback-concrete rounded-xl p-6 mb-4 border border-outback-charcoal/10">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Order Number</div>
            <span className="inline-flex items-center gap-1.5 bg-outback-charcoal text-white text-[10px] font-heading font-bold uppercase tracking-wide px-2.5 py-1 rounded">
              <Clock className="w-3 h-3 text-[#FFD500]" /> On Hold
            </span>
          </div>
          <div className="font-heading font-black text-2xl text-outback-red mb-4">{orderNumber}</div>
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-outback-charcoal shrink-0" />
            <div>
              <div className="text-sm font-bold text-outback-charcoal">Estimated delivery: {estimated || '5–10 business days'}</div>
              <div className="text-xs text-muted-foreground capitalize">{(order?.delivery_method_key || params.get('delivery') || 'tilt-bed').replace(/_/g, ' ')} delivery</div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-outback-charcoal/10 flex items-center gap-2 text-xs text-muted-foreground">
            {isBank ? <Landmark className="w-4 h-4 text-outback-red" /> : <CreditCard className="w-4 h-4 text-outback-red" />}
            <span>Payment via {isBank ? 'Bank Wire / ACH' : 'Credit / Debit Card'} — order is <strong className="text-outback-charcoal">On Hold</strong> until payment is confirmed, then moves to <strong className="text-outback-charcoal">Processing</strong>.</span>
          </div>
        </div>

        {/* Documentation panel */}
        <div className="rounded-xl border border-outback-charcoal/10 overflow-hidden mb-4">
          <div className="bg-outback-concrete p-6">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-outback-red" />
              <h2 className="font-heading font-bold text-sm uppercase text-outback-charcoal">Certification &amp; Inspection Documentation</h2>
            </div>
            {docStatus === 'preparing' && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 text-outback-red animate-spin" /> Generating your product-specific, verified PDF documents…
              </div>
            )}
            {docStatus === 'sent' && (
              <>
                <p className="text-xs text-muted-foreground mb-4">Your documents have been generated and emailed. Download them below.</p>
                <div className="space-y-2">
                  {docLinks.map((d, i) => (
                    <button key={i} onClick={() => triggerFileDownload(d.url, d.filename)} className="w-full flex items-center gap-3 bg-white rounded-lg px-4 py-2.5 border border-outback-charcoal/10 hover:border-outback-red/40 transition-colors text-left">
                      <FileText className="w-4 h-4 text-outback-red shrink-0" />
                      <span className="text-sm text-outback-charcoal flex-1 min-w-0">
                        <span className="font-medium truncate block">{d.productName}</span>
                        <span className="text-xs text-muted-foreground">{d.name}</span>
                      </span>
                      <Download className="w-4 h-4 text-muted-foreground shrink-0" />
                    </button>
                  ))}
                </div>
              </>
            )}
            {docStatus === 'error' && (
              <div className="flex items-start gap-2 text-xs text-muted-foreground">
                <AlertCircle className="w-4 h-4 text-outback-red shrink-0 mt-0.5" />
                <span>Your documentation will be prepared and emailed by our team shortly. For immediate access, contact us at <a href="tel:+18001234567" className="text-outback-red font-medium">1-800-123-4567</a>.</span>
              </div>
            )}
          </div>
          <PurchaseDocsBanner compact />
        </div>

        {/* Payment section — method specific */}
        {isBank ? (
          <div className="bg-white rounded-xl p-6 mb-4 border-2 border-outback-charcoal/10">
            <div className="flex items-center gap-2 mb-4">
              <Landmark className="w-5 h-5 text-outback-charcoal" />
              <h2 className="font-heading font-bold text-sm uppercase text-outback-charcoal">Bank Wire / ACH Payment</h2>
            </div>
            <div className="flex items-center justify-between bg-outback-concrete rounded-lg px-4 py-2.5 mb-4 border border-outback-charcoal/10">
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Amount Due</span>
              <span className="font-mono font-bold text-lg text-outback-charcoal">${total.toLocaleString()}</span>
            </div>
            <BankDetails settings={settings} orderNumber={orderNumber} notificationEmail={settings?.notification_email} />
          </div>
        ) : (
          <div className="bg-white rounded-xl p-6 mb-4 border-2 border-outback-charcoal/10">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="w-5 h-5 text-outback-charcoal" />
              <h2 className="font-heading font-bold text-sm uppercase text-outback-charcoal">Credit / Debit Card Payment</h2>
            </div>
            <div className="bg-outback-concrete rounded-lg p-4 text-sm text-outback-charcoal/80 leading-relaxed">
              After placing your order, a sales agent will contact you shortly with a secure payment link or invoice so you can complete your payment safely. Once payment is confirmed, your order status changes from <strong className="text-outback-charcoal">On Hold</strong> to <strong className="text-outback-charcoal">Processing</strong>.
            </div>
          </div>
        )}

        <Link to="/shop" className="w-full h-12 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors">
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>

        <div className="text-center mt-6">
          <a href="tel:+18001234567" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-outback-red transition-colors">
            <Phone className="w-4 h-4" /> Need help? Call 1-800-123-4567
          </a>
        </div>
      </div>
    </div>
  );
}