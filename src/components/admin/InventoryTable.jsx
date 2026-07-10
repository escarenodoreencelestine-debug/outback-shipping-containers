import React from 'react';
import { Check } from 'lucide-react';

const CONDITIONS = ['New', 'Used', 'Refurbished', 'Like New'];
const STATUSES = ['active', 'draft', 'sold_out'];

const STATUS_COLORS = {
  active: 'bg-green-100 text-green-700',
  draft: 'bg-amber-100 text-amber-700',
  sold_out: 'bg-red-100 text-red-700',
};

const selectCls = 'h-8 px-2 border border-outback-charcoal/15 rounded-none text-xs text-outback-charcoal bg-white focus:border-outback-red focus:outline-none cursor-pointer';
const inputCls = 'w-20 h-8 px-2 border border-outback-charcoal/15 rounded-none text-xs text-outback-charcoal text-right focus:border-outback-red focus:outline-none';

export default function InventoryTable({ products, changes, selectedIds, onToggle, onToggleAll, onEdit, loading }) {
  if (loading) {
    return <div className="bg-white rounded-xl border-2 border-outback-charcoal/10 p-8 text-center text-sm text-muted-foreground">Loading inventory...</div>;
  }
  if (!products.length) {
    return <div className="bg-white rounded-xl border-2 border-outback-charcoal/10 p-8 text-center text-sm text-muted-foreground">No products match your filters.</div>;
  }

  const allSelected = products.length > 0 && products.every(p => selectedIds.has(p.id));
  const gv = (p, field) => changes[p.id]?.[field] ?? p[field];

  return (
    <div className="bg-white rounded-xl border-2 border-outback-charcoal/10 overflow-hidden overflow-x-auto">
      <table className="w-full min-w-[900px]">
        <thead>
          <tr className="bg-outback-concrete border-b-2 border-outback-charcoal/10">
            <th className="px-3 py-3 w-10">
              <input type="checkbox" checked={allSelected} onChange={onToggleAll} className="w-4 h-4 accent-outback-red cursor-pointer" />
            </th>
            <th className="text-left px-3 py-3 font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal">Product</th>
            <th className="text-left px-3 py-3 font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal whitespace-nowrap">Condition</th>
            <th className="text-right px-3 py-3 font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal whitespace-nowrap">Stock</th>
            <th className="text-right px-3 py-3 font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal whitespace-nowrap">Price</th>
            <th className="text-right px-3 py-3 font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal whitespace-nowrap">Sale Price</th>
            <th className="text-left px-3 py-3 font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outback-charcoal/5">
          {products.map(p => {
            const dirty = !!changes[p.id];
            const selected = selectedIds.has(p.id);
            return (
              <tr key={p.id} className={`transition-colors ${dirty ? 'bg-amber-50/60' : 'hover:bg-outback-concrete/40'} ${selected ? 'bg-outback-red/5' : ''}`}>
                <td className="px-3 py-2.5">
                  <input type="checkbox" checked={selected} onChange={() => onToggle(p.id)} className="w-4 h-4 accent-outback-red cursor-pointer" />
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt="" className="w-9 h-9 object-cover shrink-0 rounded" />
                    ) : (
                      <div className="w-9 h-9 bg-outback-concrete shrink-0 rounded flex items-center justify-center text-[10px] font-bold text-muted-foreground">N/A</div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-outback-charcoal truncate max-w-[220px]">{p.name}</div>
                      <div className="text-[11px] text-muted-foreground">{p.sku || '—'} · {p.category || '—'}</div>
                    </div>
                    {dirty && <span className="w-2 h-2 bg-amber-500 rounded-full shrink-0" title="Unsaved changes" />}
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <select value={gv(p, 'condition')} onChange={e => onEdit(p.id, 'condition', e.target.value)} className={selectCls}>
                    {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </td>
                <td className="px-3 py-2.5">
                  <input type="number" min="0" value={gv(p, 'stock_quantity') ?? 0} onChange={e => onEdit(p.id, 'stock_quantity', Number(e.target.value))} className={inputCls} />
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center justify-end gap-0.5">
                    <span className="text-xs text-muted-foreground">$</span>
                    <input type="number" min="0" step="0.01" value={gv(p, 'price') ?? 0} onChange={e => onEdit(p.id, 'price', Number(e.target.value))} className={inputCls} />
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center justify-end gap-0.5">
                    <span className="text-xs text-muted-foreground">$</span>
                    <input type="number" min="0" step="0.01" value={gv(p, 'sale_price') ?? ''} onChange={e => onEdit(p.id, 'sale_price', e.target.value ? Number(e.target.value) : null)} className={inputCls} placeholder="—" />
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <select value={gv(p, 'status')} onChange={e => onEdit(p.id, 'status', e.target.value)} className={`${selectCls} font-medium ${STATUS_COLORS[gv(p, 'status')] || ''}`}>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}