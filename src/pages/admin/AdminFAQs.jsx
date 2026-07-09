import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, X, ChevronUp, ChevronDown } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminTable from '@/components/admin/AdminTable';

const EMPTY = { question: '', answer: '', category: 'General', sort_order: 0 };

export default function AdminFAQs() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = () => { setLoading(true); base44.entities.FAQ.list('sort_order', 100).then(setFaqs).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const update = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const openNew = () => { setForm(EMPTY); setEditing('new'); };
  const openEdit = (f) => { setForm({ ...EMPTY, ...f }); setEditing(f.id); };
  const close = () => { setEditing(null); setForm(EMPTY); };

  const save = async () => {
    if (!form.question || !form.answer) { toast({ title: 'Required', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      if (editing === 'new') await base44.entities.FAQ.create(form);
      else await base44.entities.FAQ.update(editing, form);
      toast({ title: 'Saved!' }); close(); load();
    } catch { toast({ title: 'Error', variant: 'destructive' }); }
    setSaving(false);
  };

  const remove = async (id) => { if (!confirm('Delete this FAQ?')) return; try { await base44.entities.FAQ.delete(id); toast({ title: 'Deleted' }); load(); } catch { toast({ title: 'Error', variant: 'destructive' }); } };

  const move = async (faq, dir) => {
    const newOrder = faq.sort_order + dir;
    try { await base44.entities.FAQ.update(faq.id, { sort_order: newOrder }); load(); } catch { toast({ title: 'Error', variant: 'destructive' }); }
  };

  const inputCls = "w-full h-10 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm outline-none focus:border-outback-red";

  const columns = [
    { key: 'sort_order', label: 'Order', render: f => <span className="font-mono text-xs">{f.sort_order}</span> },
    { key: 'question', label: 'Question', render: f => <span className="text-sm font-medium text-outback-charcoal line-clamp-1">{f.question}</span> },
    { key: 'answer', label: 'Answer', render: f => <span className="text-xs text-muted-foreground line-clamp-2 max-w-xs">{f.answer}</span> },
    { key: 'category', label: 'Category', render: f => <span className="text-xs">{f.category}</span> },
  ];

  return (
    <div>
      <AdminPageHeader title="FAQs" subtitle={`${faqs.length} questions`} action={<button onClick={openNew} className="h-10 px-4 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm rounded-lg flex items-center gap-2"><Plus className="w-4 h-4" /> Add FAQ</button>} />

      <AdminTable columns={columns} data={faqs} loading={loading} emptyMessage="No FAQs yet." actions={f => (
        <div className="flex items-center justify-end gap-1">
          <button onClick={() => move(f, -1)} className="w-7 h-7 rounded hover:bg-outback-concrete flex items-center justify-center"><ChevronUp className="w-4 h-4" /></button>
          <button onClick={() => move(f, 1)} className="w-7 h-7 rounded hover:bg-outback-concrete flex items-center justify-center"><ChevronDown className="w-4 h-4" /></button>
          <button onClick={() => openEdit(f)} className="w-8 h-8 rounded-lg hover:bg-outback-concrete flex items-center justify-center"><Pencil className="w-4 h-4" /></button>
          <button onClick={() => remove(f.id)} className="w-8 h-8 rounded-lg hover:bg-red-50 hover:text-red-600 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
        </div>
      )} />

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={close}>
          <div className="bg-white rounded-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b-2 border-outback-charcoal/10 flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg uppercase">{editing === 'new' ? 'Add FAQ' : 'Edit FAQ'}</h2>
              <button onClick={close}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Question *</label><input value={form.question} onChange={e => update('question', e.target.value)} className={inputCls} /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Answer *</label><textarea value={form.answer} onChange={e => update('answer', e.target.value)} rows={4} className="w-full px-3 py-2 border-2 border-outback-charcoal/10 rounded-lg text-sm resize-none" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Category</label><input value={form.category} onChange={e => update('category', e.target.value)} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Sort Order</label><input type="number" value={form.sort_order} onChange={e => update('sort_order', Number(e.target.value))} className={inputCls} /></div>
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