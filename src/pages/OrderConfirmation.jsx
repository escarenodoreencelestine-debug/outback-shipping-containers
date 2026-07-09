import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, Truck, FileText, ArrowRight, Phone, ShieldCheck, Loader2, Download, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { buildOrderDocuments, uploadOrderDocuments, sendDocumentationEmail } from '@/utils/orderDocuments';
import PurchaseDocsBanner from '@/components/shared/PurchaseDocsBanner';

export default function OrderConfirmation() {
  const [params] = useSearchParams();
  const orderNumber = params.get('order') || 'OSC-00000000';
  const email = params.get('email') || '';
  const total = Number(params.get('total') || 0);
  const deliveryMethod = params.get('delivery') || 'tilt-bed';

  const [docStatus, setDocStatus] = useState('preparing'); // preparing | sent | error
  const [docLinks, setDocLinks] = useState([]);

  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 10);
  const deliveryDateString = deliveryDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const orders = await base44.entities.Order.filter({ order_number: orderNumber });
        const order = orders && orders[0];
        if (!order) { if (!cancelled) setDocStatus('error'); return; }

        const productIds = (order.items || []).map(i => i.product_id).filter(Boolean);
        const products = [];
        for (const pid of productIds) {
          try { products.push(await base44.entities.Product.get(pid)); } catch { /* skip */ }
        }

        const bundles = await buildOrderDocuments(order, products);
        const uploaded = await uploadOrderDocuments(bundles);

        const orderDate = new Date(order.created_date || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        await sendDocumentationEmail({
          to: order.customer_email || email,
          customerName: order.customer_name,
          orderNumber,
          orderDate,
          documents: uploaded,
        });

        if (!cancelled) { setDocLinks(uploaded); setDocStatus('sent'); }
      } catch {
        if (!cancelled) setDocStatus('error');
      }
    })();
    return () => { cancelled = true; };
  }, [orderNumber]);

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-12 md:py-20">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="font-heading font-black text-3xl md:text-4xl uppercase text-outback-charcoal">Order Confirmed!</h1>
          <p className="text-muted-foreground mt-3 text-sm md:text-base px-2">
            Thank you for your order. A confirmation email with your certification &amp; inspection documentation has been sent to <span className="font-medium text-outback-charcoal">{email}</span>. Our team will contact you shortly.
          </p>
        </motion.div>

        {/* Order details */}
        <div className="bg-gray-50 rounded-xl p-6 mb-4 border border-gray-100">
          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Order Number</div>
          <div className="font-heading font-black text-2xl text-outback-red mb-4">{orderNumber}</div>
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-outback-charcoal shrink-0" />
            <div>
              <div className="text-sm font-bold text-outback-charcoal">Estimated delivery: {deliveryDateString}</div>
              <div className="text-xs text-muted-foreground capitalize">{deliveryMethod.replace(/_/g, ' ')} Delivery</div>
            </div>
          </div>
        </div>

        {/* Documentation panel */}
        <div className="rounded-xl border border-gray-100 overflow-hidden mb-4">
          <div className="bg-gray-50 p-6">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-outback-red" />
              <h2 className="font-heading font-bold text-sm uppercase">Certification &amp; Inspection Documentation</h2>
            </div>
            {docStatus === 'preparing' && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 text-outback-red animate-spin" />
                Generating your product-specific, verified PDF documents…
              </div>
            )}
            {docStatus === 'sent' && (
              <>
                <p className="text-xs text-muted-foreground mb-4">
                  Your documents have been generated and emailed to <span className="font-medium text-outback-charcoal">{email}</span>. Download them directly below.
                </p>
                <div className="space-y-2">
                  {docLinks.map((d, i) => (
                    <a key={i} href={d.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 bg-white rounded-lg px-4 py-2.5 border border-gray-100 hover:border-outback-red/40 transition-colors">
                      <FileText className="w-4 h-4 text-outback-red shrink-0" />
                      <span className="text-sm text-outback-charcoal flex-1 min-w-0">
                        <span className="font-medium truncate block">{d.productName}</span>
                        <span className="text-xs text-muted-foreground">{d.name}</span>
                      </span>
                      <Download className="w-4 h-4 text-muted-foreground shrink-0" />
                    </a>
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

        {/* Bank Wire instructions */}
        <div className="bg-gray-50 rounded-xl p-6 mb-4 border border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-5 h-5 text-outback-charcoal" />
            <h2 className="font-heading font-bold text-sm uppercase">Bank Wire / ACH Instructions</h2>
          </div>
          <p className="text-xs text-muted-foreground mb-4">Please send your payment using the details below. Include your order number as the reference.</p>
          <div className="space-y-2">
            <div className="flex justify-between items-center bg-white rounded-lg px-4 py-2.5 border border-gray-100">
              <span className="text-xs text-muted-foreground">Bank</span>
              <span className="text-sm font-medium text-outback-charcoal">Outback Shipping Containers LLC</span>
            </div>
            <div className="flex justify-between items-center bg-white rounded-lg px-4 py-2.5 border border-gray-100">
              <span className="text-xs text-muted-foreground">Account Name</span>
              <span className="text-sm font-medium text-outback-charcoal">Outback Shipping Containers LLC</span>
            </div>
            <div className="flex justify-between items-center bg-white rounded-lg px-4 py-2.5 border border-gray-100">
              <span className="text-xs text-muted-foreground">Reference</span>
              <span className="text-sm font-mono font-bold text-outback-red">{orderNumber}</span>
            </div>
            <div className="flex justify-between items-center bg-white rounded-lg px-4 py-2.5 border border-gray-100">
              <span className="text-xs text-muted-foreground">Amount Due</span>
              <span className="text-sm font-mono font-bold text-outback-charcoal">${total.toLocaleString()}</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4">Bank account number and routing details will be emailed to you shortly. Contact us at <a href="tel:+18001234567" className="text-outback-red font-medium">1-800-123-4567</a> for immediate assistance.</p>
        </div>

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