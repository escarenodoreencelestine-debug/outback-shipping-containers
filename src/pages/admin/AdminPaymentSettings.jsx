import React, { useState, useEffect } from 'react';
import { Landmark, Save, Check, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { getPaymentSettings, clearPaymentSettingsCache } from '@/utils/paymentSettings';

const FIELDS = [
  { key: 'bank_name', label: 'Bank Name', placeholder: 'e.g. First National Bank' },
  { key: 'account_name', label: 'Account Name', placeholder: 'e.g. Outback Shipping Containers LLC' },
  { key: 'account_number', label: 'Account Number', placeholder: 'e.g. 9876543210' },
  { key: 'routing_number', label: 'Routing Number (Wire)', placeholder: 'e.g. 026009593' },
  { key: 'ach_routing_number', label: 'ACH Routing Number', placeholder: 'e.g. 021000021' },
  { key: 'notification_email', label: 'Payment Confirmation Email', placeholder: 'e.g. payments@outbackshippingcontainers.com' },
];

export default function AdminPaymentSettings() {
  const [brandKey, setBrandKey] = useState('outback');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    getPaymentSettings(brandKey).then(setForm);
  }, [brandKey]);

  const update = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        brand_key: brandKey,
        bank_name: form.bank_name,
        account_name: form.account_name,
        account_number: form.account_number,
        routing_number: form.routing_number,
        ach_routing_number: form.ach_routing_number,
        payment_window_hours: 72,
        notification_email: form.notification_email,
      };
      if (form.id) {
        await base44.entities.PaymentSetting.update(form.id, payload);
      } else {
        const created = await base44.entities.PaymentSetting.create(payload);
        setForm(prev => ({ ...prev, id: created.id }));
      }
      clearPaymentSettingsCache();
      toast({ title: 'Saved', description: 'Payment settings updated. Checkout, confirmation page & emails will use the new details.' });
    } catch {
      toast({ title: 'Error', description: 'Could not save settings.', variant: 'destructive' });
    }
    setSaving(false);
  };

  if (!form) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 text-outback-red animate-spin" /></div>;
  }

  return (
    <div>
      <AdminPageHeader title="Payment Settings" subtitle="Bank details used on checkout, order confirmation & emails" />

      <div className="bg-white rounded-xl border-2 border-outback-charcoal/10 p-4 mb-4">
        <div className="grid grid-cols-2 gap-3">
          {Object.entries({ outback: 'Outback Shipping Containers', leaselane: 'Lease Lane Containers' }).map(([key, label]) => (
            <button key={key} onClick={() => { setBrandKey(key); clearPaymentSettingsCache(); }} className={`flex items-center gap-3 p-3 border-2 transition-all ${brandKey === key ? 'border-outback-red bg-outback-concrete' : 'border-outback-charcoal/10 hover:border-outback-charcoal/30'}`}>
              <div className={`w-10 h-10 ${key === 'outback' ? 'bg-outback-red' : 'bg-[#E20B13]'} text-white font-heading font-black text-sm flex items-center justify-center shrink-0`}>{key === 'outback' ? 'OC' : 'LL'}</div>
              <div className="text-left">
                <div className={`font-heading font-bold text-xs uppercase ${brandKey === key ? 'text-outback-red' : 'text-outback-charcoal'}`}>{label}</div>
              </div>
              {brandKey === key && <div className="ml-auto w-5 h-5 bg-outback-red text-white rounded-full flex items-center justify-center text-xs shrink-0">&#10003;</div>}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-xl bg-white rounded-xl border-2 border-outback-charcoal/10 p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-10 h-10 bg-outback-charcoal rounded-lg flex items-center justify-center">
            <Landmark className="w-5 h-5 text-[#FFD500]" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-sm uppercase text-outback-charcoal">Bank Wire / ACH Details</h2>
            <p className="text-xs text-muted-foreground">Customers see exactly these fields when paying by bank transfer.</p>
          </div>
        </div>

        <div className="space-y-4">
          {FIELDS.map(f => (
            <div key={f.key}>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{f.label}</label>
              <input
                value={form[f.key] || ''}
                onChange={e => update(f.key, e.target.value)}
                placeholder={f.placeholder}
                className="w-full h-11 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm font-mono outline-none focus:border-outback-red transition-colors"
              />
            </div>
          ))}
        </div>

        <button
          onClick={save}
          disabled={saving}
          className="w-full h-12 mt-6 bg-outback-red hover:bg-red-700 disabled:opacity-50 text-white font-heading font-bold uppercase text-sm tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
        <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-green-600" /> Changes instantly update the checkout page, confirmation page, and all future confirmation emails.
        </p>
      </div>
    </div>
  );
}