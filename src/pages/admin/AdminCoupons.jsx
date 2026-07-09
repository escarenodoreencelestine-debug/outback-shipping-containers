import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminTable from '@/components/admin/AdminTable';
import AdminStatusBadge from '@/components/admin/AdminStatusBadge';

const EMPTY = { code: '', discount_type: 'percentage', discount_value: 0, min_order: 0, max_uses: null, used_count: 0, active: true, expires_at: '' };

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = () => { setLoading(true); base44.entities.Coupon.filter({}, '-created_date', 100).then(setCoupons).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const update = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const openNew = () => { setForm(EMPTY); setEditing('new'); };
  const openEdit = (c) => { setForm({ ...EMPTY, ...c, expires_at: c.expires_at || '' }); setEditing(c.id); };
  const close = () => { setEditing(null); setForm(EMPTY); };

  const save = async () => {
    if (!form.code || !form.discount_value) { toast({ title: 'Required', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      const data = { ...form, expires_at: form.expires_at || null };
      if (editing === 'new') await base44.entities.Coupon.create(data);
      else await base44.entities.Coupon.update(editing, data);
      toast({ title: 'Saved!' }); close(); load();
    } catch { toast({ title: 'Error', variant: 'destructive' }); }
    setSaving(false);
  };

  const remove = async (id) => { if (!confirm('Delete this coupon?')) return; try { await base44.entities.Coupon.delete(id); toast({ title: 'Deleted' }); load(); } catch { toast({ title: 'Error', variant: 'destructive' }); } };

  const inputCls = "w-full h-10 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm outline-none focus:border-outback-red";

  const columns = [
    { key: 'code', label: 'Code', render: c => <span className="font-mono font-bold text-outback-charcoal uppercase">{c.code}</span> },
    { key: 'discount', label: 'Discount', render: c => <span className="text-sm">{c.discount_type === 'percentage' ? `${c.discount_value}%` : `$${c.discount_value}`}</span> },
    { key: 'min_order', label: 'Min Order', render: c => <span className="font-mono text-xs">${(c.min_order || 0).toLocaleString()}</span> },
    { key: 'used_count', label: 'Used', render: c => <span className="font-mono text-xs">{c.used_count}/{c.max_uses || '∞'}</span> },
    { key: 'expires_at', label: 'Expires', render: c => <span className="text-xs">{c.expires_at || '—'}</span> },
    { key: 'active', label: 'Active', render: c => <AdminStatusBadge status={c.active ? 'active' : 'cancelled'} /> },
  ];

  return (
    <div>
      <AdminPageHeader title="Coupons" subtitle={`${coupons.length} coupons`} action={<button onClick={openNew} className="h-10 px-4 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm rounded-lg flex items-center gap-2"><Plus className="w-4 h-4" /> Add Coupon</button>} />

      <AdminTable columns={columns} data={coupons} loading={loading} emptyMessage="No coupons yet." actions={c => (
        <div className="flex items-center justify-end gap-2">
          <button onClick={() => openEdit(c)} className="w-8 h-8 rounded-lg hover:bg-outback-concrete flex items-center justify-center"><Pencil className="w-4 h-4" /></button>
          <button onClick={() => remove(c.id)} className="w-8 h-8 rounded-lg hover:bg-red-50 hover:text-red-600 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
        </div>
      )} />

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={close}>
          <div className="bg-white rounded-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b-2 border-outback-charcoal/10 flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg uppercase">{editing === 'new' ? 'Add Coupon' : 'Edit Coupon'}</h2>
              <button onClick={close}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Code *</label><input value={form.code} onChange={e => update('code', e.target.value.toUpperCase())} className={inputCls} placeholder="SUMMER10" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Type</label><select value={form.discount_type} onChange={e => update('discount_type', e.target.value)} className={inputCls}><option value="percentage">Percentage</option><option value="fixed">Fixed Amount</option></select></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Value *</label><input type="number" value={form.discount_value} onChange={e => update('discount_value', Number(e.target.value))} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Min Order ($)</label><input type="number" value={form.min_order} onChange={e => update('min_order', Number(e.target.value))} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Max Uses</label><input type="number" value={form.max_uses || ''} onChange={e => update('max_uses', e.target.value ? Number(e.target.value) : null)} className={inputCls} placeholder="∞" /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Expires</label><input type="date" value={form.expires_at} onChange={e => update('expires_at', e.target.value)} className={inputCls} /></div>
              </div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={e => update('active', e.target.checked)} className="w-4 h-4" /> Active</label>
            </div>
            <div className="px-6 py-4 border-t-2 border-outback-charcoal/10 flex gap-3">
              <button onClick={save} disabled={saving} className="h-10 px-6 bg-outback-red hover:bg-red-700 disabled:opacity-50 text-white font-heading font-bold uppercase text-sm rounded-lg">{saving ? 'Saving...' : 'Save'}</button>
              <button onClick={close} className="h-10 px-6 border-2 border-outback-charcoal/10 rounded-lg text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}