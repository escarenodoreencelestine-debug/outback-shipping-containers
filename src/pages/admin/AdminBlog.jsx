import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminTable from '@/components/admin/AdminTable';
import AdminStatusBadge from '@/components/admin/AdminStatusBadge';

const EMPTY = { title: '', excerpt: '', content: '', cover_image: '', category: '', author: 'Outback Team', status: 'draft', featured: false, read_time: 5 };

export default function AdminBlog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = () => { setLoading(true); base44.entities.BlogPost.filter({}, '-created_date', 100).then(setPosts).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const update = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const openNew = () => { setForm(EMPTY); setEditing('new'); };
  const openEdit = (p) => { setForm({ ...EMPTY, ...p }); setEditing(p.id); };
  const close = () => { setEditing(null); setForm(EMPTY); };

  const save = async () => {
    if (!form.title || !form.content) { toast({ title: 'Required', description: 'Title and content required.', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      if (editing === 'new') await base44.entities.BlogPost.create(form);
      else await base44.entities.BlogPost.update(editing, form);
      toast({ title: 'Saved!' }); close(); load();
    } catch { toast({ title: 'Error', variant: 'destructive' }); }
    setSaving(false);
  };

  const remove = async (id) => { if (!confirm('Delete this post?')) return; try { await base44.entities.BlogPost.delete(id); toast({ title: 'Deleted' }); load(); } catch { toast({ title: 'Error', variant: 'destructive' }); } };

  const inputCls = "w-full h-10 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm outline-none focus:border-outback-red";

  const columns = [
    { key: 'title', label: 'Title', render: p => <div className="font-medium text-sm text-outback-charcoal line-clamp-1">{p.title}</div> },
    { key: 'category', label: 'Category', render: p => <span className="text-xs">{p.category || '—'}</span> },
    { key: 'author', label: 'Author', render: p => <span className="text-xs">{p.author}</span> },
    { key: 'read_time', label: 'Read Time', render: p => <span className="text-xs font-mono">{p.read_time} min</span> },
    { key: 'status', label: 'Status', render: p => <AdminStatusBadge status={p.status} /> },
  ];

  return (
    <div>
      <AdminPageHeader title="Blog Posts" subtitle={`${posts.length} posts`} action={<button onClick={openNew} className="h-10 px-4 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm rounded-lg flex items-center gap-2"><Plus className="w-4 h-4" /> Add Post</button>} />

      <AdminTable columns={columns} data={posts} loading={loading} emptyMessage="No blog posts yet." actions={p => (
        <div className="flex items-center justify-end gap-2">
          <button onClick={() => openEdit(p)} className="w-8 h-8 rounded-lg hover:bg-outback-concrete flex items-center justify-center"><Pencil className="w-4 h-4" /></button>
          <button onClick={() => remove(p.id)} className="w-8 h-8 rounded-lg hover:bg-red-50 hover:text-red-600 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
        </div>
      )} />

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={close}>
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b-2 border-outback-charcoal/10 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="font-heading font-bold text-lg uppercase">{editing === 'new' ? 'Add Post' : 'Edit Post'}</h2>
              <button onClick={close}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Title *</label><input value={form.title} onChange={e => update('title', e.target.value)} className={inputCls} /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Cover Image URL</label><input value={form.cover_image} onChange={e => update('cover_image', e.target.value)} className={inputCls} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Category</label><input value={form.category} onChange={e => update('category', e.target.value)} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Author</label><input value={form.author} onChange={e => update('author', e.target.value)} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Read Time (min)</label><input type="number" value={form.read_time} onChange={e => update('read_time', Number(e.target.value))} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Status</label><select value={form.status} onChange={e => update('status', e.target.value)} className={inputCls}><option value="draft">Draft</option><option value="published">Published</option></select></div>
              </div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Excerpt</label><textarea value={form.excerpt} onChange={e => update('excerpt', e.target.value)} rows={2} className="w-full px-3 py-2 border-2 border-outback-charcoal/10 rounded-lg text-sm resize-none" /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Content (Markdown) *</label><textarea value={form.content} onChange={e => update('content', e.target.value)} rows={10} className="w-full px-3 py-2 border-2 border-outback-charcoal/10 rounded-lg text-sm font-mono resize-none" /></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={e => update('featured', e.target.checked)} className="w-4 h-4" /> Featured</label>
            </div>
            <div className="px-6 py-4 border-t-2 border-outback-charcoal/10 flex gap-3 sticky bottom-0 bg-white">
              <button onClick={save} disabled={saving} className="h-10 px-6 bg-outback-red hover:bg-red-700 disabled:opacity-50 text-white font-heading font-bold uppercase text-sm rounded-lg">{saving ? 'Saving...' : 'Save'}</button>
              <button onClick={close} className="h-10 px-6 border-2 border-outback-charcoal/10 rounded-lg text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}