import React, { useState } from 'react';
import { X, Layers, Tag, DollarSign, PackageCheck } from 'lucide-react';

const CONDITIONS = ['New', 'Used', 'Refurbished', 'Like New'];
const STATUSES = ['active', 'draft', 'sold_out'];

const btnCls = 'h-8 px-3 bg-outback-charcoal text-white text-xs font-heading font-bold uppercase tracking-wider rounded-none hover:bg-outback-red transition-colors disabled:opacity-40';
const inputCls = 'h-8 px-2 border border-outback-charcoal/15 rounded-none text-xs text-outback-charcoal bg-white focus:border-outback-red focus:outline-none';

export default function InventoryBulkBar({ selectedCount, onApply, onClear }) {
  const [stockVal, setStockVal] = useState('');
  const [condVal, setCondVal] = useState('');
  const [statusVal, setStatusVal] = useState('');
  const [priceMode, setPriceMode] = useState('percent');
  const [priceVal, setPriceVal] = useState('');

  if (selectedCount === 0) return null;

  return (
    <div className="bg-outback-charcoal rounded-xl p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-outback-red" />
          <span className="text-white font-heading font-bold text-sm uppercase tracking-wide">
            {selectedCount} product{selectedCount !== 1 ? 's' : ''} selected
          </span>
        </div>
        <button onClick={onClear} className="text-white/60 hover:text-white p-1"><X className="w-4 h-4" /></button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Bulk stock */}
        <div className="bg-white/5 rounded-lg p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <PackageCheck className="w-3.5 h-3.5 text-outback-red" />
            <span className="text-white/80 text-[11px] font-heading font-bold uppercase tracking-wider">Set Stock</span>
          </div>
          <div className="flex gap-1.5">
            <input type="number" min="0" value={stockVal} onChange={e => setStockVal(e.target.value)} placeholder="Qty" className={`${inputCls} w-full`} />
            <button disabled={!stockVal} onClick={() => { onApply('stock_quantity', Number(stockVal)); setStockVal(''); }} className={btnCls}>Apply</button>
          </div>
        </div>

        {/* Bulk condition */}
        <div className="bg-white/5 rounded-lg p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <Tag className="w-3.5 h-3.5 text-outback-red" />
            <span className="text-white/80 text-[11px] font-heading font-bold uppercase tracking-wider">Set Condition</span>
          </div>
          <div className="flex gap-1.5">
            <select value={condVal} onChange={e => setCondVal(e.target.value)} className={`${inputCls} w-full`}>
              <option value="">Select...</option>
              {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button disabled={!condVal} onClick={() => { onApply('condition', condVal); setCondVal(''); }} className={btnCls}>Apply</button>
          </div>
        </div>

        {/* Bulk status */}
        <div className="bg-white/5 rounded-lg p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <Tag className="w-3.5 h-3.5 text-outback-red" />
            <span className="text-white/80 text-[11px] font-heading font-bold uppercase tracking-wider">Set Status</span>
          </div>
          <div className="flex gap-1.5">
            <select value={statusVal} onChange={e => setStatusVal(e.target.value)} className={`${inputCls} w-full`}>
              <option value="">Select...</option>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button disabled={!statusVal} onClick={() => { onApply('status', statusVal); setStatusVal(''); }} className={btnCls}>Apply</button>
          </div>
        </div>

        {/* Bulk pricing */}
        <div className="bg-white/5 rounded-lg p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <DollarSign className="w-3.5 h-3.5 text-outback-red" />
            <span className="text-white/80 text-[11px] font-heading font-bold uppercase tracking-wider">Adjust Pricing</span>
          </div>
          <div className="flex gap-1.5">
            <select value={priceMode} onChange={e => setPriceMode(e.target.value)} className={`${inputCls} w-20`}>
              <option value="percent">± %</option>
              <option value="fixed">Set $</option>
            </select>
            <input type="number" step="0.01" value={priceVal} onChange={e => setPriceVal(e.target.value)} placeholder={priceMode === 'percent' ? 'e.g. 10' : 'e.g. 5000'} className={`${inputCls} w-full`} />
            <button disabled={!priceVal} onClick={() => { onApply('pricing', { mode: priceMode, value: Number(priceVal) }); setPriceVal(''); }} className={btnCls}>Apply</button>
          </div>
          {priceMode === 'percent' && <p className="text-[10px] text-white/40 mt-1">Use negative to decrease (e.g. -10)</p>}
        </div>
      </div>
    </div>
  );
}