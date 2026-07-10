import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { Search, Save, Loader2, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import InventoryStats from '@/components/admin/InventoryStats';
import InventoryTable from '@/components/admin/InventoryTable';
import InventoryBulkBar from '@/components/admin/InventoryBulkBar';

const CONDITIONS = ['', 'New', 'Used', 'Refurbished', 'Like New'];
const STATUSES = ['', 'active', 'draft', 'sold_out'];

const filterCls = 'h-9 px-3 border border-outback-charcoal/15 rounded-none text-sm text-outback-charcoal bg-white focus:border-outback-red focus:outline-none cursor-pointer';

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [fCondition, setFCondition] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [fCategory, setFCategory] = useState('');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [changes, setChanges] = useState({});
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = () => {
    setLoading(true);
    base44.entities.Product.filter({}, '-created_date', 500)
      .then(setProducts)
      .catch(() => toast({ title: 'Error', description: 'Could not load products.', variant: 'destructive' }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const categories = useMemo(() => {
    const set = new Set(products.map(p => p.category).filter(Boolean));
    return Array.from(set).sort();
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter(p => {
      if (search) {
        const q = search.toLowerCase();
        if (!(p.name?.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q))) return false;
      }
      if (fCondition && p.condition !== fCondition) return false;
      if (fStatus && p.status !== fStatus) return false;
      if (fCategory && p.category !== fCategory) return false;
      return true;
    });
  }, [products, search, fCondition, fStatus, fCategory]);

  const dirtyCount = Object.keys(changes).length;

  const onEdit = useCallback((pid, field, value) => {
    setChanges(prev => {
      const next = { ...prev };
      if (!next[pid]) next[pid] = {};
      next[pid] = { ...next[pid], [field]: value };
      const orig = products.find(p => p.id === pid);
      if (orig && JSON.stringify(next[pid]) === JSON.stringify({ [field]: orig[field] })) {
        delete next[pid][field];
        if (Object.keys(next[pid]).length === 0) delete next[pid];
      }
      return next;
    });
  }, [products]);

  const toggleSelect = (pid) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(pid)) next.delete(pid); else next.add(pid);
      return next;
    });
  };

  const toggleAll = () => {
    setSelectedIds(prev => {
      const allSelected = filtered.length > 0 && filtered.every(p => prev.has(p.id));
      if (allSelected) return new Set();
      return new Set(filtered.map(p => p.id));
    });
  };

  const clearSelection = () => setSelectedIds(new Set());

  const applyBulk = (type, value) => {
    setChanges(prev => {
      const next = { ...prev };
      selectedIds.forEach(pid => {
        const p = products.find(x => x.id === pid);
        if (!p) return;
        if (!next[pid]) next[pid] = {};
        if (type === 'pricing') {
          const basePrice = Number(p.sale_price) || Number(p.price) || 0;
          const baseSale = Number(p.sale_price) || Number(p.price) || 0;
          if (value.mode === 'percent') {
            const newPrice = Math.round(basePrice * (1 + value.value / 100) * 100) / 100;
            next[pid].price = newPrice;
            if (p.sale_price) next[pid].sale_price = Math.round(baseSale * (1 + value.value / 100) * 100) / 100;
          } else {
            next[pid].price = value.value;
            if (p.sale_price) next[pid].sale_price = value.value;
          }
        } else {
          next[pid][type] = value;
        }
        const origFields = Object.keys(next[pid]);
        const hasRealChange = origFields.some(f => next[pid][f] !== p[f]);
        if (!hasRealChange) { delete next[pid]; }
      });
      return next;
    });
    toast({ title: 'Bulk update staged', description: `Applied to ${selectedIds.size} product(s). Review and save.` });
  };

  const saveAll = async () => {
    const ids = Object.keys(changes);
    if (!ids.length) return;
    setSaving(true);
    try {
      const updates = ids.map(id => ({ id, ...changes[id] }));
      await base44.entities.Product.bulkUpdate(updates);
      toast({ title: 'Saved!', description: `${ids.length} product(s) updated successfully.` });
      setChanges({});
      load();
    } catch {
      toast({ title: 'Error', description: 'Could not save changes.', variant: 'destructive' });
    }
    setSaving(false);
  };

  const discardAll = () => {
    setChanges({});
    toast({ title: 'Changes discarded' });
  };

  return (
    <div>
      <AdminPageHeader
        title="Inventory Management"
        subtitle="Update stock levels, set container conditions, and manage pricing in bulk."
        action={
          <div className="flex items-center gap-2">
            {dirtyCount > 0 && (
              <button onClick={discardAll} className="h-9 px-4 border border-outback-charcoal/20 text-outback-charcoal text-sm font-heading font-bold uppercase tracking-wider rounded-none hover:bg-outback-concrete transition-colors">
                Discard
              </button>
            )}
            <button onClick={saveAll} disabled={!dirtyCount || saving} className="h-9 px-5 bg-outback-red text-white text-sm font-heading font-bold uppercase tracking-wider rounded-none hover:bg-outback-charcoal transition-colors disabled:opacity-40 flex items-center gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {dirtyCount > 0 ? `Save ${dirtyCount} Change${dirtyCount !== 1 ? 's' : ''}` : 'No Changes'}
            </button>
          </div>
        }
      />

      <InventoryStats products={products} />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or SKU..." className="w-full h-9 pl-10 pr-3 border border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red focus:outline-none" />
        </div>
        <select value={fCondition} onChange={e => setFCondition(e.target.value)} className={filterCls}>
          {CONDITIONS.map(c => <option key={c} value={c}>{c || 'All Conditions'}</option>)}
        </select>
        <select value={fStatus} onChange={e => setFStatus(e.target.value)} className={filterCls}>
          {STATUSES.map(s => <option key={s} value={s}>{s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All Statuses'}</option>)}
        </select>
        <select value={fCategory} onChange={e => setFCategory(e.target.value)} className={filterCls}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        {(search || fCondition || fStatus || fCategory) && (
          <button onClick={() => { setSearch(''); setFCondition(''); setFStatus(''); setFCategory(''); }} className="h-9 px-3 text-sm text-muted-foreground hover:text-outback-red flex items-center gap-1">
            <X className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      <InventoryBulkBar selectedCount={selectedIds.size} onApply={applyBulk} onClear={clearSelection} />

      <InventoryTable
        products={filtered}
        changes={changes}
        selectedIds={selectedIds}
        onToggle={toggleSelect}
        onToggleAll={toggleAll}
        onEdit={onEdit}
        loading={loading}
      />

      {filtered.length > 0 && (
        <p className="text-xs text-muted-foreground mt-3">
          Showing {filtered.length} of {products.length} products
          {dirtyCount > 0 && ` · ${dirtyCount} unsaved change${dirtyCount !== 1 ? 's' : ''}`}
        </p>
      )}
    </div>
  );
}