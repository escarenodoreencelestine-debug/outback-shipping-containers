import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, X, Search, Sparkles } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminTable from '@/components/admin/AdminTable';
import AdminStatusBadge from '@/components/admin/AdminStatusBadge';
import UploadedDocumentsEditor from '@/components/admin/UploadedDocumentsEditor';

const CATEGORIES = ['20FT Containers', '40FT Containers', 'High Cube', 'Reefer', 'Open Side', 'Double Door', 'Open Top', 'Flat Rack', 'Container Offices', 'Container Homes', 'Container Pools', 'Custom Containers'];
const CONDITIONS = ['New', 'Used', 'Refurbished', 'Like New'];
const SIZES = ['10FT', '20FT', '40FT', '45FT', '53FT'];

const EMPTY = { name: '', sku: '', description: '', short_description: '', price: 0, sale_price: null, category: '20FT Containers', condition: 'New', size: '20FT', container_type: '', images: [], features: [], applications: [], status: 'active', featured: false, best_seller: false, new_arrival: false, stock_quantity: 0, warranty: '', delivery_estimate: '', uploaded_documents: [] };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [imageInput, setImageInput] = useState('');
  const [featureInput, setFeatureInput] = useState('');
  const [appInput, setAppInput] = useState('');
  const [enriching, setEnriching] = useState(false);
  const { toast } = useToast();

  const load = () => {
    setLoading(true);
    base44.entities.Product.filter({}, '-created_date', 100)
      .then(setProducts)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = search ? products.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase())) : products;

  const openNew = () => { setForm(EMPTY); setEditing('new'); };
  const openEdit = (p) => { setForm({ ...EMPTY, ...p, images: p.images || [], features: p.features || [], applications: p.applications || [], uploaded_documents: p.uploaded_documents || [] }); setEditing(p.id); };
  const close = () => { setEditing(null); setForm(EMPTY); setImageInput(''); setFeatureInput(''); setAppInput(''); };

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const addImage = () => { if (imageInput.trim()) { update('images', [...form.images, imageInput.trim()]); setImageInput(''); } };
  const removeImage = (i) => update('images', form.images.filter((_, idx) => idx !== i));
  const addFeature = () => { if (featureInput.trim()) { update('features', [...form.features, featureInput.trim()]); setFeatureInput(''); } };
  const removeFeature = (i) => update('features', form.features.filter((_, idx) => idx !== i));
  const addApp = () => { if (appInput.trim()) { update('applications', [...form.applications, appInput.trim()]); setAppInput(''); } };
  const removeApp = (i) => update('applications', form.applications.filter((_, idx) => idx !== i));

  const save = async () => {
    if (!form.name || !form.price) { toast({ title: 'Required fields missing', description: 'Name and price are required.', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      if (editing === 'new') await base44.entities.Product.create(form);
      else await base44.entities.Product.update(editing, form);
      toast({ title: 'Saved!', description: 'Product saved successfully.' });
      close(); load();
    } catch {
      toast({ title: 'Error', description: 'Could not save product.', variant: 'destructive' });
    }
    setSaving(false);
  };

  const remove = async (id) => {
    if (!confirm('Delete this product?')) return;
    try { await base44.entities.Product.delete(id); toast({ title: 'Deleted' }); load(); }
    catch { toast({ title: 'Error', description: 'Could not delete.', variant: 'destructive' }); }
  };

  const enrichAll = async () => {
    setEnriching(true);
    try {
      const res = await base44.functions.invoke('enrichProduct', { all: true });
      const d = res.data || res || {};
      toast({ title: 'Enrichment complete', description: `${d.updated || 0} product(s) updated · ${d.skipped || 0} already complete.` });
      load();
    } catch {
      toast({ title: 'Enrichment failed', description: 'Could not enrich products. Make sure you are signed in as admin.', variant: 'destructive' });
    }
    setEnriching(false);
  };

  const inputCls = "w-full h-10 px-3 border-2 border-outback-charcoal/10 rounded-lg text-sm outline-none focus:border-outback-red transition-colors";

  const columns = [
    { key: 'name', label: 'Name', render: p => <div><div className="font-medium text-outback-charcoal">{p.name}</div><div className="text-xs font-mono text-muted-foreground">{p.sku || '—'}</div>{p.container_id && <div className="text-[10px] font-mono text-outback-red">{p.container_id}</div>}</div> },
    { key: 'category', label: 'Category', render: p => <span className="text-xs">{p.category}</span> },
    { key: 'price', label: 'Price', render: p => <span className="font-mono font-semibold text-outback-charcoal">${(p.sale_price || p.price)?.toLocaleString()}</span> },
    { key: 'condition', label: 'Condition', render: p => <span className="text-xs">{p.condition}</span> },
    { key: 'stock', label: 'Stock', render: p => <span className="font-mono">{p.stock_quantity}</span> },
    { key: 'status', label: 'Status', render: p => <AdminStatusBadge status={p.status} /> },
  ];

  return (
    <div>
      <AdminPageHeader
        title="Products"
        subtitle={`${products.length} products in catalog`}
        action={<div className="flex items-center gap-2"><button onClick={enrichAll} disabled={enriching} className="h-10 px-4 border-2 border-outback-charcoal/15 hover:border-outback-charcoal/40 text-outback-charcoal font-heading font-bold uppercase text-sm rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"><Sparkles className="w-4 h-4 text-outback-red" /> {enriching ? 'Enriching...' : 'Enrich All'}</button><button onClick={openNew} className="h-10 px-4 bg-outback-red hover:bg-red-700 text-white font-heading font-bold uppercase text-sm rounded-lg flex items-center gap-2 transition-colors"><Plus className="w-4 h-4" /> Add Product</button></div>}
      />

      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="w-full h-10 pl-10 pr-3 bg-white border-2 border-outback-charcoal/10 rounded-lg text-sm outline-none focus:border-outback-red" />
      </div>

      <AdminTable
        columns={columns}
        data={filtered}
        loading={loading}
        emptyMessage="No products yet. Click 'Add Product' to create your first."
        actions={p => (
          <div className="flex items-center justify-end gap-2">
            <button onClick={() => openEdit(p)} className="w-8 h-8 rounded-lg hover:bg-outback-concrete flex items-center justify-center"><Pencil className="w-4 h-4" /></button>
            <button onClick={() => remove(p.id)} className="w-8 h-8 rounded-lg hover:bg-red-50 hover:text-red-600 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
          </div>
        )}
      />

      {/* Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" onClick={close}>
          <div className="bg-white rounded-xl w-full max-w-3xl my-8 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b-2 border-outback-charcoal/10 flex items-center justify-between sticky top-0 bg-white z-10">
              <h2 className="font-heading font-bold text-lg uppercase">{editing === 'new' ? 'Add Product' : 'Edit Product'}</h2>
              <button onClick={close}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2"><label className="text-xs font-medium text-muted-foreground mb-1 block">Name *</label><input value={form.name} onChange={e => update('name', e.target.value)} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">SKU</label><input value={form.sku} onChange={e => update('sku', e.target.value)} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Container Type</label><input value={form.container_type} onChange={e => update('container_type', e.target.value)} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Category</label><select value={form.category} onChange={e => update('category', e.target.value)} className={inputCls}><option value="">—</option>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Condition</label><select value={form.condition} onChange={e => update('condition', e.target.value)} className={inputCls}>{CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Size</label><select value={form.size} onChange={e => update('size', e.target.value)} className={inputCls}>{SIZES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Price *</label><input type="number" value={form.price} onChange={e => update('price', Number(e.target.value))} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Sale Price</label><input type="number" value={form.sale_price || ''} onChange={e => update('sale_price', e.target.value ? Number(e.target.value) : null)} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Stock Qty</label><input type="number" value={form.stock_quantity} onChange={e => update('stock_quantity', Number(e.target.value))} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Status</label><select value={form.status} onChange={e => update('status', e.target.value)} className={inputCls}><option value="active">Active</option><option value="draft">Draft</option><option value="sold_out">Sold Out</option></select></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Warranty</label><input value={form.warranty} onChange={e => update('warranty', e.target.value)} className={inputCls} /></div>
                <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Delivery Estimate</label><input value={form.delivery_estimate} onChange={e => update('delivery_estimate', e.target.value)} className={inputCls} /></div>
              </div>

              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Short Description</label><input value={form.short_description} onChange={e => update('short_description', e.target.value)} className={inputCls} /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Description</label><textarea value={form.description} onChange={e => update('description', e.target.value)} rows={4} className="w-full px-3 py-2 border-2 border-outback-charcoal/10 rounded-lg text-sm outline-none focus:border-outback-red resize-none" /></div>

              {/* Images */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Images (URLs)</label>
                <div className="flex gap-2 mb-2"><input value={imageInput} onChange={e => setImageInput(e.target.value)} placeholder="Paste image URL" className={inputCls} /><button type="button" onClick={addImage} className="h-10 px-4 bg-outback-charcoal text-white rounded-lg text-sm">Add</button></div>
                {form.images.length > 0 && <div className="space-y-2">{form.images.map((img, i) => <div key={i} className="flex items-center gap-2 bg-outback-concrete rounded-lg p-2"><img src={img} alt="" className="w-12 h-12 object-cover rounded" /><span className="text-xs truncate flex-1 text-muted-foreground">{img}</span><button type="button" onClick={() => removeImage(i)}><X className="w-4 h-4" /></button></div>)}</div>}
              </div>

              {/* Features */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Features</label>
                <div className="flex gap-2 mb-2"><input value={featureInput} onChange={e => setFeatureInput(e.target.value)} placeholder="Add feature" className={inputCls} /><button type="button" onClick={addFeature} className="h-10 px-4 bg-outback-charcoal text-white rounded-lg text-sm">Add</button></div>
                {form.features.length > 0 && <div className="flex flex-wrap gap-2">{form.features.map((f, i) => <span key={i} className="bg-outback-concrete px-3 py-1 rounded-lg text-xs flex items-center gap-2">{f}<button type="button" onClick={() => removeFeature(i)}><X className="w-3 h-3" /></button></span>)}</div>}
              </div>

              {/* Applications */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Applications</label>
                <div className="flex gap-2 mb-2"><input value={appInput} onChange={e => setAppInput(e.target.value)} placeholder="Add application" className={inputCls} /><button type="button" onClick={addApp} className="h-10 px-4 bg-outback-charcoal text-white rounded-lg text-sm">Add</button></div>
                {form.applications.length > 0 && <div className="flex flex-wrap gap-2">{form.applications.map((a, i) => <span key={i} className="bg-outback-concrete px-3 py-1 rounded-lg text-xs flex items-center gap-2">{a}<button type="button" onClick={() => removeApp(i)}><X className="w-3 h-3" /></button></span>)}</div>}
              </div>

              {/* Third-Party Documents */}
              <UploadedDocumentsEditor documents={form.uploaded_documents} onChange={(docs) => update('uploaded_documents', docs)} />

              {/* Flags */}
              <div className="flex flex-wrap gap-4">
                {[{ k: 'featured', l: 'Featured' }, { k: 'best_seller', l: 'Best Seller' }, { k: 'new_arrival', l: 'New Arrival' }].map(f => (
                  <label key={f.k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form[f.k]} onChange={e => update(f.k, e.target.checked)} className="w-4 h-4" /> {f.l}</label>
                ))}
              </div>
            </div>
            <div className="px-6 py-4 border-t-2 border-outback-charcoal/10 flex gap-3 sticky bottom-0 bg-white">
              <button onClick={save} disabled={saving} className="h-10 px-6 bg-outback-red hover:bg-red-700 disabled:opacity-50 text-white font-heading font-bold uppercase text-sm rounded-lg transition-colors">{saving ? 'Saving...' : 'Save Product'}</button>
              <button onClick={close} className="h-10 px-6 border-2 border-outback-charcoal/10 rounded-lg text-sm font-medium">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}