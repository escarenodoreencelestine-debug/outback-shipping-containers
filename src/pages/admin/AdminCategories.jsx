import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminTable from '@/components/admin/AdminTable';

const EMPTY = { name: '', slug: '', description: '', image: '', sort_order: 0, product_count: 0 };

export default function AdminCategories() {
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = () => { setLoading(true); base44.entities.Category.list('sort_order', 100).then(setCats).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const update = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const openNew = () => { setForm(EMPTY); setEditing('new'); };
  const openEdit = (c) => { setForm({ ...EMPTY, ...c }); setEditing(c.id); };
  const close = () => { setEditing(null); setForm(EMPTY); };

  const save = async () => {
    if (!form.name) { toast({ title: 'Required', variant: 'destructive' }); return; }
    const slug = form.slug || form.name.toLowerCase().replace(/\s+/g, '-');
    setSaving(true);
    try {
      const data = { ...form, slug };
      if (editing === 'new') await base44.entities.Category.create(data);
      else await base44.entities.Category.update(editing, data);
      toast({ title: 'Saved!' }); close(); load();
    } catch { toast({ title: 'Error', variant: 'destructive' }); }
    setSaving(false);
  };

  const remove = async (id) => { if (!confirm('Delete this category?')) return; try { await base44.entities.Category.delete(id); toast({ title: 'Deleted' }); load(); } catch { toast({ title: 'Error', variant: 'destructive' }); } };

  const inputCls = "w-full h-10 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm outline-none focus:border-outback-red";

  const columns = [
    { key: 'name', label: 'Name', render: c => <div className="flex items-center gap-3">{c.image && <img src={c.image} alt="" className="w-10 h-10 rounded object-cover" />}<span className="font-medium text-sm text-outback-charcoal">{c.name}</span></div> },
    { key: 'slug', label: 'Slug', render: c => <span className="font-mono text-xs">{c.slug}</span> },
    { key: 'product_count', label: 'Products', render: c => <span className="font-mono text-xs">{c.product_count}</span> },
    { key: 'sort_order', label: 'Order', render: c => <span className="font-mono text-xs">{c.sort_order}</span> },
  ];

  return (
    <div>
      <AdminPageHeader title="Categories" subtitle={`${cats.length} categories`} action={<button onClick={openNew} className="h-10 px-4 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm rounded-lg flex items-center gap-2"><Plus className="w-4 h-4" /> Add Category</button>} />

      <AdminTable columns={columns} data={cats} loading={loading} emptyMessage="No categories yet." actions={c => (
        <div className="flex items-center justify-end gap-2">
          <button onClick={() => openEdit(c)} className="w-8 h-8 rounded-lg hover:bg-outback-concrete flex items-center justify-center"><Pencil className="w-4 h-4" /></button>
          <button onClick={() => remove(c.id)} className="w-8 h-8 rounded-lg hover:bg-red-50 hover:text-red-600 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
        </div>
      )} />

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={close}>
          <div className="bg-white rounded-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b-2 border-outback-charcoal/10 flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg uppercase">{editing === 'new' ? 'Add Category' : 'Edit Category'}</h2>
              <button onClick={close}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Name *</label><input value={form.name} onChange={e => update('name', e.target.value)} className={inputCls} /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Slug (auto-generated if empty)</label><input value={form.slug} onChange={e => update('slug', e.target.value)} className={inputCls} /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Image URL</label><input value={form.image} onChange={e => update('image', e.target.value)} className={inputCls} /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Description</label><textarea value={form.description} onChange={e => update('description', e.target.value)} rows={3} className="w-full px-3 py-2 border-2 border-outback-charcoal/10 rounded-lg text-sm resize-none" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Sort Order</label><input type="number" value={form.sort_order} onChange={e => update('sort_order', Number(e.target.value))} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Product Count</label><input type="number" value={form.product_count} onChange={e => update('product_count', Number(e.target.value))} className={inputCls} /></div>
              </div>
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