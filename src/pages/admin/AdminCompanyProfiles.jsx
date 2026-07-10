import React, { useState, useEffect } from 'react';
import { Building2, Save, Loader2, CheckCircle2, Star } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';

const BRAND_LABELS = {
  outback: 'Outback Shipping Containers',
  leaselane: 'Lease Lane Containers',
};

export default function AdminCompanyProfiles() {
  const { toast } = useToast();
  const [profiles, setProfiles] = useState({ outback: null, leaselane: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);

  useEffect(() => {
    base44.entities.CompanyProfile.list()
      .then(list => {
        const map = { outback: null, leaselane: null };
        list.forEach(p => { map[p.brand_key] = p; });
        setProfiles(map);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const updateField = (brand, field, value) => {
    setProfiles(prev => ({
      ...prev,
      [brand]: { ...prev[brand], [field]: value },
    }));
  };

  const save = async (brand) => {
    const profile = profiles[brand];
    if (!profile) return;
    setSaving(brand);
    try {
      if (profile.id) {
        await base44.entities.CompanyProfile.update(profile.id, profile);
      } else {
        await base44.entities.CompanyProfile.create(profile);
      }
      toast({ title: 'Profile saved', description: BRAND_LABELS[brand] + ' company profile updated.' });
    } catch (e) {
      toast({ title: 'Save failed', description: e.message, variant: 'destructive' });
    }
    setSaving(null);
  };

  const setDefault = async (brand) => {
    setSaving(brand);
    try {
      const updates = [];
      Object.keys(profiles).forEach(b => {
        const p = profiles[b];
        if (!p) return;
        const newVal = b === brand;
        if (p.is_default !== newVal) {
          updates.push(base44.entities.CompanyProfile.update(p.id, { ...p, is_default: newVal }));
        }
      });
      await Promise.all(updates);
      setProfiles(prev => ({
        outback: prev.outback ? { ...prev.outback, is_default: brand === 'outback' } : prev.outback,
        leaselane: prev.leaselane ? { ...prev.leaselane, is_default: brand === 'leaselane' } : prev.leaselane,
      }));
      toast({ title: 'Default brand set', description: BRAND_LABELS[brand] + ' is now the default for new quotes.' });
    } catch (e) {
      toast({ title: 'Failed', description: e.message, variant: 'destructive' });
    }
    setSaving(null);
  };

  const inputCls = 'w-full h-10 px-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white';
  const labelCls = 'block text-[11px] font-heading font-bold uppercase tracking-wider text-outback-charcoal/60 mb-1';

  const renderProfile = (brand) => {
    const p = profiles[brand] || { brand_key: brand };
    return (
      <div key={brand} className="bg-white border-2 border-outback-charcoal/10 p-5 space-y-4">
        <div className="flex items-center justify-between border-b-2 border-outback-charcoal/10 pb-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${brand === 'outback' ? 'bg-outback-red' : 'bg-[#1E1E1E]'} text-white font-heading font-black text-sm flex items-center justify-center`}>
              {p.logo_text || (brand === 'outback' ? 'OC' : 'LL')}
            </div>
            <div>
              <h3 className="font-heading font-black text-base uppercase text-outback-charcoal">{BRAND_LABELS[brand]}</h3>
              {p.is_default && <span className="text-[10px] font-bold uppercase text-outback-red flex items-center gap-1"><Star className="w-3 h-3 fill-outback-red" /> Default Brand</span>}
            </div>
          </div>
          {!p.is_default && p.id && (
            <button onClick={() => setDefault(brand)} className="text-[10px] font-heading font-bold uppercase text-muted-foreground hover:text-outback-red">Set as Default</button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><label className={labelCls}>Company Name</label><input className={inputCls} value={p.company_name || ''} onChange={e => updateField(brand, 'company_name', e.target.value)} /></div>
          <div><label className={labelCls}>Logo Text (2-3 chars)</label><input className={inputCls} maxLength={3} value={p.logo_text || ''} onChange={e => updateField(brand, 'logo_text', e.target.value)} /></div>
          <div><label className={labelCls}>Website</label><input className={inputCls} value={p.website || ''} onChange={e => updateField(brand, 'website', e.target.value)} /></div>
          <div><label className={labelCls}>Founder / Rep Name</label><input className={inputCls} value={p.founder_name || ''} onChange={e => updateField(brand, 'founder_name', e.target.value)} /></div>
          <div><label className={labelCls}>Title</label><input className={inputCls} value={p.founder_title || ''} onChange={e => updateField(brand, 'founder_title', e.target.value)} /></div>
          <div><label className={labelCls}>Phone</label><input className={inputCls} value={p.phone || ''} onChange={e => updateField(brand, 'phone', e.target.value)} /></div>
          <div><label className={labelCls}>Email</label><input className={inputCls} value={p.email || ''} onChange={e => updateField(brand, 'email', e.target.value)} /></div>
          <div className="col-span-2"><label className={labelCls}>Address</label><input className={inputCls} value={p.address || ''} onChange={e => updateField(brand, 'address', e.target.value)} /></div>
          <div><label className={labelCls}>D-U-N-S #</label><input className={inputCls} value={p.duns || ''} onChange={e => updateField(brand, 'duns', e.target.value)} /></div>
          <div><label className={labelCls}>EIN</label><input className={inputCls} value={p.ein || ''} onChange={e => updateField(brand, 'ein', e.target.value)} /></div>
          <div className="col-span-2"><label className={labelCls}>Default Payment Terms</label><textarea className="w-full px-3 py-2 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none bg-white min-h-[70px]" value={p.payment_terms || ''} onChange={e => updateField(brand, 'payment_terms', e.target.value)} /></div>
        </div>

        <button
          onClick={() => save(brand)}
          disabled={saving === brand}
          className="w-full h-10 bg-outback-charcoal hover:bg-outback-red text-white font-heading font-bold uppercase text-[11px] tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-40"
        >
          {saving === brand ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save {BRAND_LABELS[brand]} Profile
        </button>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-outback-red" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Company Profiles"
        subtitle="Manage branding and business details for each brand. Changes appear in all newly generated quotes."
        icon={Building2}
      />
      <div className="bg-outback-concrete border-2 border-outback-charcoal/10 p-4 flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 text-outback-red shrink-0 mt-0.5" />
        <p className="text-sm text-outback-charcoal">
          The <strong>default brand</strong> is pre-selected when creating a new quote. Update any field below and save — all future quotes will use the latest information automatically.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderProfile('outback')}
        {renderProfile('leaselane')}
      </div>
    </div>
  );
}